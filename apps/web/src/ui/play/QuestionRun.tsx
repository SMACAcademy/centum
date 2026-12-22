'use client';

import type { ChapterPack, Response } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { fixesMistake, similarQuestion, type SessionPlan } from '@centum/learning';
import { createSession, eventsForAttempt, eventsForCompletion, eventsForStart, reduce, sameAsRetry, type SessionAction, type SessionAttempt, type SessionState, summary } from '@centum/play';
import { useCallback, useEffect, useRef, useState } from 'react';
import { REMOVED_ELSEWHERE, useStore } from '@/state/StoreProvider';
import { Button } from '@/ui/primitives/Button';
import { Icon } from '@/ui/primitives/Icon';
import { AnswerInput, initialResponse } from './AnswerInput';
import { clearClock, restoreClock, saveClock } from './challengeClock';
import { Countdown } from './Countdown';
import { Feedback, verdictText } from './Feedback';
import { HintPanel } from './HintPanel';
import { ProgressBar } from '@/ui/primitives/ProgressBar';
import { LevelResult } from './LevelResult';
import { QuestionView } from './QuestionView';
import { SeeInLab } from './SeeInLab';
import { UNREADABLE } from './unreadable';
import './question-run.css';

const TRY_AGAIN = 'Not quite. Try once more.';
/** Exam answers are attempts at level `exam:<patternId>` (plan Phase B Interfaces). */
const EXAM_LEVEL_PREFIX = 'exam:';

interface Props {
  pack: ChapterPack;
  templates: Template[];
  plan: SessionPlan;
  resumeAttempts?: SessionAttempt[];
  onRetry?(): void;
  /** A practice run (mistake review): attempts are written, but no level result and no level XP. */
  practice?: boolean;
  /** A new try: its session_started is written in the same transaction as its first answer (backlog 1B). */
  startOnFirstAnswer?: boolean;
}

/**
 * Plays a question level. The session is a pure reducer; every new attempt is written once, in one transaction, as
 * soon as it happens, so leaving at any moment loses nothing (master prompt §8.3; plan 1B Review Focus 2).
 */
export function QuestionRun({ pack, templates, plan, resumeAttempts = [], onRetry, practice = false, startOnFirstAnswer = false }: Props) {
  const { active, settings, progress, events, write, notice } = useStore();
  const [startedAt] = useState(() => Date.now());
  // A reload continues the countdown saved for this question instead of starting it again (backlog 1B).
  const [s, setS] = useState<SessionState>(() =>
    createSession(plan, settings.challengeTimer, startedAt, resumeAttempts, {
      timerRemainingMs: restoreClock(plan.sessionId, Math.min(resumeAttempts.length, plan.questions.length), startedAt),
    }),
  );
  const q = s.plan.questions[s.index];
  const [draft, setDraft] = useState<Response | null>(() => (q ? initialResponse(q) : null));
  const [revealed, setRevealed] = useState(false);
  const [similarDraft, setSimilarDraft] = useState<Response | null>(null);
  // "Try a similar question" found none for this question (every seed tried was rejected).
  const [noSimilar, setNoSimilar] = useState<string | null>(null);
  // A run belongs to the profile it started with; if another tab switches profile, nothing more is written (review I3).
  const [owner, setOwner] = useState(() => active?.id ?? null);
  useEffect(() => {
    if (owner === null && active) setOwner(active.id);
  }, [owner, active]);
  const switched = owner !== null && active?.id !== owner;
  const written = useRef(resumeAttempts.length);
  const region = useRef<HTMLElement>(null);
  const completed = useRef(false);
  const unstarted = useRef(startOnFirstAnswer);

  const dispatch = useCallback((a: SessionAction) => setS((cur) => reduce(cur, a)), []);

  // Write each new attempt exactly once (answers and timeouts alike).
  useEffect(() => {
    if (!active || active.id !== owner) return;
    while (written.current < s.attempts.length) {
      const i = written.current;
      written.current += 1;
      const a = s.attempts[i]!;
      const asked = s.plan.questions.find((x) => x.id === a.questionId);
      const fixes = fixesMistake(progress?.mistakes ?? [], { questionId: a.questionId, templateId: asked?.templateId ?? null }, s.plan.sessionId);
      // An answer in a test is not a try at practice: a question first met in a test still earns the first-try bonus.
      const firstTry = !events.some((e) => {
        if (e.type !== 'attempt') return false;
        const p = e.payload as { questionId?: string; levelId?: string };
        return p.questionId === a.questionId && !String(p.levelId).startsWith(EXAM_LEVEL_PREFIX);
      });
      const start = unstarted.current ? eventsForStart(s.plan, active.id, a.at) : [];
      unstarted.current = false;
      // If this write fails, the start goes with the next answer instead, so the try never lacks its start (1D review).
      void write([...start, ...eventsForAttempt(s, active.id, i, { fixesMistake: fixes, firstTry })]).then((saved) => {
        if (!saved && start.length > 0) unstarted.current = true;
      });
    }
    if (s.phase === 'done' && !completed.current && !practice) {
      completed.current = true;
      void write(eventsForCompletion(s, active.id, Boolean(progress?.levels[s.plan.levelId]?.passed), Date.now()));
    }
  }, [s, active, owner, progress, events, write, practice]);

  // Keyboard and screen-reader users keep their place (WCAG 2.4.3, review I9): after an answer focus moves to the
  // verdict, and after Next to the new question's prompt.
  const firstQuestion = useRef(true);
  useEffect(() => {
    const root = region.current;
    if (!root) return;
    if (s.phase === 'feedback') root.querySelector<HTMLElement>('[data-focus="verdict"]')?.focus();
    else if (s.phase === 'answering') {
      if (firstQuestion.current) firstQuestion.current = false;
      else root.querySelector<HTMLElement>('.question-prompt')?.focus();
    }
  }, [s.phase, s.index]);

  // The challenge clock is saved on this device whenever it starts, pauses or resumes, and cleared at the end, so a
  // reload continues it (backlog 1B). Between those moments it runs down predictably from the saved point.
  const latest = useRef(s);
  const savedAs = useRef('');
  useEffect(() => {
    latest.current = s;
    const as = `${s.index}:${s.phase}:${String(s.timer?.running)}`;
    if (savedAs.current === as) return;
    savedAs.current = as;
    if (s.phase === 'done') clearClock(s.plan.sessionId);
    else if (s.phase === 'answering' && s.timer) saveClock(s.plan.sessionId, s.index, s.timer);
  }, [s]);
  // Leaving the run inside the app (no hidden page) pauses the clock too, as hiding the tab does.
  useEffect(
    () => () => {
      const cur = latest.current;
      const paused = reduce(cur, { type: 'pause', now: Date.now() });
      if (paused.phase === 'answering' && paused.timer && cur.timer?.running) saveClock(paused.plan.sessionId, paused.index, paused.timer);
      savedAs.current = '';
    },
    [],
  );

  // The challenge clock ticks, and stops while the tab is hidden (master prompt §7.2).
  const hasTimer = s.timer !== null;
  useEffect(() => {
    if (!hasTimer) return;
    const tick = setInterval(() => dispatch({ type: 'tick', now: Date.now() }), 250);
    const onVisibility = () => {
      const action = { type: document.hidden ? 'pause' : 'resume', now: Date.now() } as const;
      // Saved at once: leaving or reloading hides the page and may not leave time for another render.
      const next = reduce(latest.current, action);
      if (next.phase === 'answering' && next.timer) saveClock(next.plan.sessionId, next.index, next.timer);
      dispatch(action);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(tick);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hasTimer, s.index, dispatch]);

  if (s.phase === 'done' && practice) {
    const sum = summary(s);
    return (
      <section className="level-result">
        <h2>Review done</h2>
        <p>
          {sum.score} of {sum.max} right. Mistakes you answered right are now cleared.
        </p>
      </section>
    );
  }
  if (s.phase === 'done') {
    const sum = summary(s);
    const xp = events.filter((e) => e.type === 'xp' && e.at >= startedAt).reduce((t, e) => t + Number((e.payload as { amount?: number }).amount ?? 0), 0);
    const i = pack.ladder.findIndex((l) => l.id === s.plan.levelId);
    return (
      <LevelResult
        {...sum}
        xp={xp}
        passMark={s.plan.passMark}
        nextLevelId={i >= 0 ? (pack.ladder[i + 1]?.id ?? null) : null}
        chapterId={pack.chapter.id}
        onRetry={() => onRetry?.()}
      />
    );
  }
  if (!q) return null;
  const last = s.phase === 'feedback' ? s.attempts[s.attempts.length - 1] : undefined;

  const similar = () => {
    const t = templates.find((x) => x.id === q.templateId);
    if (!t) return;
    const other = similarQuestion(t, q.id, (Date.now() % 1_000_000) + 1);
    if (!other) return setNoSimilar(q.id);
    setNoSimilar(null);
    setSimilarDraft(initialResponse(other));
    dispatch({ type: 'try_similar', question: other, now: Date.now() });
  };

  if (switched) {
    return (
      <p className="field-error" role="alert">
        {active
          ? 'The profile changed in another tab, so this level stopped. Your answers so far are saved to the profile that started it.'
          : REMOVED_ELSEWHERE}
      </p>
    );
  }
  return (
    <section ref={region} className="question-run" aria-label={`Question ${s.index + 1} of ${s.plan.questions.length}`}>
      <p className="sr-only" role="status" aria-live="polite">
        {last ? verdictText(last.result) : s.retry ? [TRY_AGAIN, s.retry.feedback?.mistake].filter(Boolean).join(' ') : ''}
      </p>
      {notice && (
        <p className="field-error" role="alert">
          {notice}
        </p>
      )}
      <div className="run-head">
        <ProgressBar value={s.index} max={s.plan.questions.length} label="Progress through the level" valueText={`Question ${s.index + 1} of ${s.plan.questions.length}`} />
        <span className="soft small">
          {s.index + 1} / {s.plan.questions.length}
        </span>
        {s.timer && s.phase === 'answering' && <Countdown remainingMs={s.timer.remainingMs} />}
      </div>
      <QuestionView question={q} />
      <AnswerInput question={q} value={last ? last.response : draft} onChange={setDraft} disabled={s.phase !== 'answering'} revealed={revealed || s.phase !== 'answering'} marked={s.phase !== 'answering'} />
      {s.unreadable && (
        <p className="field-error" role="alert">
          {s.ask ?? UNREADABLE}
        </p>
      )}
      {s.phase === 'answering' && s.retry && (
        <div className="retry" data-testid="retry">
          <p className="retry-head">
            <Icon name="cross" /> {TRY_AGAIN}
          </p>
          {s.retry.feedback && <p className="retry-mistake">{s.retry.feedback.mistake}</p>}
        </div>
      )}
      {s.phase === 'answering' && (
        <>
          <HintPanel
            hints={q.hints}
            shown={s.hintsShown}
            used={(s.plan.hintsOpen ? 0 : s.hintsShown) + (s.retry ? 1 : 0)}
            open={s.plan.hintsOpen}
            onHint={() => dispatch({ type: 'hint', now: Date.now() })}
          />
          <div className="row-wrap">
            {q.kind === 'long' && !revealed ? (
              <Button variant="primary" onClick={() => setRevealed(true)}>
                Show the model answer
              </Button>
            ) : (
              <Button variant="primary" disabled={!draft || sameAsRetry(s, draft)} onClick={() => draft && dispatch({ type: 'answer', response: draft, now: Date.now() })}>
                Check answer
              </Button>
            )}
          </div>
        </>
      )}
      {last && (
        <>
          <Feedback question={q} result={last.result} />
          <SeeInLab key={q.id} pack={pack} conceptId={q.conceptId} />
          {s.practice && (
            <div className="similar card" data-testid="similar-question">
              <p className="label">Similar question (not scored)</p>
              <QuestionView question={s.practice.question} />
              <AnswerInput question={s.practice.question} value={similarDraft} onChange={setSimilarDraft} disabled={Boolean(s.practice.result)} revealed marked={Boolean(s.practice.result)} />
              {s.practice.unreadable !== undefined && (
                <p className="field-error" role="alert">
                  {s.practice.unreadable || UNREADABLE}
                </p>
              )}
              {s.practice.result ? (
                <Feedback question={s.practice.question} result={s.practice.result} />
              ) : (
                <Button variant="secondary" disabled={!similarDraft} onClick={() => similarDraft && dispatch({ type: 'practice_answer', response: similarDraft, now: Date.now() })}>
                  Check this one
                </Button>
              )}
            </div>
          )}
          {noSimilar === q.id && !s.practice && (
            <p className="soft" role="status">
              No similar question this time.
            </p>
          )}
          <div className="row-wrap">
            {q.templateId && (
              <Button variant="ghost" onClick={similar}>
                Try a similar question
              </Button>
            )}
            <Button
              variant="primary"
              onClick={() => {
                const next = s.plan.questions[s.index + 1];
                setDraft(next ? initialResponse(next) : null);
                setRevealed(false);
                dispatch({ type: 'next', now: Date.now() });
              }}
            >
              {s.index + 1 < s.plan.questions.length ? 'Next question' : 'See result'}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
