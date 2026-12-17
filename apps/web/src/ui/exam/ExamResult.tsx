'use client';

import type { ChapterPack, MarkResult, Question, Response } from '@centum/content-schema/lite';
import { advise, rebuildPaper } from '@centum/exam';
import { mark } from '@centum/play';
import type { EventPayloads } from '@centum/progress-store';
import type { Template } from '@centum/generators';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { useChapterLoadFailures, useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { AnswerInput } from '@/ui/play/AnswerInput';
import { Feedback } from '@/ui/play/Feedback';
import { QuestionView } from '@/ui/play/QuestionView';
import { UNREADABLE } from '@/ui/play/unreadable';
import { Icon, type IconName } from '@/ui/primitives/Icon';
import { RichText } from '@/ui/rich/RichText';
import { DRILL_PREFIX } from './drill';
import { durationText, marksText, patternFor, signed } from './examRoom';
import './exam.css';
import './exam-result.css';

type ResultPayload = EventPayloads['exam_result'];

/** How long a just-submitted result (`fresh=1`) is waited for before the page says it is not on this device. */
const FRESH_WAIT_MS = 5000;
type Row = ResultPayload['rows'][number];
type Loaded = Record<string, { pack: ChapterPack; templates: Template[] }>;

const STATUS: Record<Row['status'], { words: string; icon: IconName }> = {
  correct: { words: 'Correct', icon: 'check' },
  wrong: { words: 'Wrong', icon: 'cross' },
  unanswered: { words: 'Not answered', icon: 'dash' },
};
const NOT_COUNTED: { words: string; icon: IconName } = { words: 'Not counted', icon: 'dash' };
const PARTLY: { words: string; icon: IconName } = { words: 'Partly right', icon: 'check' };

/** A multi-correct answer with some right options and no wrong one: status wrong, but it earned marks (Ruling 5). */
const partlyRight = (r: Row) => r.status === 'wrong' && r.marks > 0;

/** Headline figures, as a list of labelled values. */
function Glance({ stats }: { stats: { label: string; value: string }[] }) {
  const id = useId();
  return (
    <section className="card" aria-labelledby={id}>
      <h2 id={id} className="label result-glance-title">
        Your marks
      </h2>
      <ul className="result-stats">
        {stats.map((s) => (
          <li key={s.label} className="result-stat">
            <p className="label">{s.label}</p>
            <p className="result-stat-value">{s.value}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface Group {
  key: string;
  count: number;
  attempted: number;
  correct: number;
  score: number;
  max: number;
}

function groupRows(rows: Row[], keyOf: (r: Row) => string, maxOf: (r: Row) => number): Group[] {
  const map = new Map<string, Group>();
  for (const r of rows) {
    const key = keyOf(r);
    const g = map.get(key) ?? { key, count: 0, attempted: 0, correct: 0, score: 0, max: 0 };
    g.count += 1;
    if (r.status !== 'unanswered') g.attempted += 1;
    if (r.status === 'correct') g.correct += 1;
    g.score = Math.round((g.score + r.marks) * 100) / 100;
    g.max += maxOf(r);
    map.set(key, g);
  }
  return [...map.values()];
}

function GroupTable({ caption, head, groups, name }: { caption: string; head: string; groups: Group[]; name: (key: string) => string }) {
  const id = useId();
  return (
    <section className="card" aria-labelledby={id}>
      <h2 id={id}>{caption}</h2>
      <table className="result-table" aria-labelledby={id}>
        <thead>
          <tr>
            <th scope="col">{head}</th>
            <th scope="col">Questions</th>
            <th scope="col">Attempted</th>
            <th scope="col">Correct</th>
            <th scope="col">Marks</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g) => (
            <tr key={g.key}>
              <th scope="row">{name(g.key)}</th>
              <td>{g.count}</td>
              <td>{g.attempted}</td>
              <td>{g.correct}</td>
              <td>{marksText(g.score, g.max)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="page-stack exam-result">
      <h1>{title}</h1>
      {children}
    </div>
  );
}

function Links({ children }: { children?: ReactNode }) {
  return (
    <div className="row-wrap">
      {children}
      <Link className="btn btn-secondary" href="/exam/">
        Back to the exam room
      </Link>
      <Link className="btn btn-ghost" href="/progress/">
        Your progress
      </Link>
    </div>
  );
}

/** A finished test: marks, the tables, time against the budget, the advice and a review of every question. */
function TestResult({ result, titles, loaded, loading, timeUp }: { result: ResultPayload; titles: { id: string; title: string }[]; loaded: Loaded; loading: boolean; timeUp: boolean }) {
  const pattern = patternFor(result.patternId, titles);
  const rows = result.rows;
  const questions = useMemo(
    () => (loading ? null : rows.map((r) => rebuildPaper(Object.values(loaded), [r.questionId])[0] ?? null)),
    [loading, loaded, rows],
  );
  const ids = useId();

  const correct = rows.filter((r) => r.status === 'correct').length;
  const wrong = rows.filter((r) => r.status === 'wrong').length;
  const partly = rows.filter(partlyRight).length;
  const attempted = correct + wrong;
  const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
  const lost = Math.round(-rows.reduce((s, r) => s + Math.min(0, r.marks), 0) * 100) / 100;
  const perRowMax = (r: Row) => pattern?.sections.find((s) => s.label === r.section)?.marks.correct ?? (rows.length ? result.maxScore / rows.length : 0);
  const negative = pattern ? pattern.sections.some((s) => s.marks.wrong < 0 || s.marks.typedWrong < 0) : rows.some((r) => r.marks < 0);
  const indexed = rows.map((r, i) => ({ r, n: i + 1, q: questions?.[i] ?? null }));
  const skip = indexed.filter(({ r }) => r.status === 'wrong' && !partlyRight(r) && r.timeMs > result.budgetMs).sort((x, y) => y.r.timeMs - x.r.timeMs);
  const easy = indexed.filter(({ r, q }) => r.status === 'unanswered' && q?.difficulty === 'easy');
  const advice = advise({ negative, accuracy, attempted, total: rows.length, lost, skipNextTime: skip.length, missedEasy: easy.length });
  const sections = groupRows(rows, (r) => r.section, perRowMax);
  const chapters = groupRows(rows, (r) => r.chapterId, perRowMax);
  const scale = Math.max(result.budgetMs * 1.5, ...rows.map((r) => r.timeMs), 1);

  return (
    <Page title={result.title}>
      {timeUp && <p className="exam-note">Time ran out, so the test was submitted with the answers saved so far.</p>}
      <Glance
        stats={[
          { label: 'Marks', value: marksText(result.score, result.maxScore) },
          { label: 'Accuracy', value: attempted ? `${accuracy}%` : 'Nothing answered' },
          { label: 'Correct', value: String(correct) },
          ...(partly > 0 ? [{ label: 'Partly right', value: String(partly) }] : []),
          { label: 'Wrong', value: String(wrong - partly) },
          { label: 'Not answered', value: String(rows.length - attempted) },
          { label: 'Time used', value: durationText(result.finishedAt - result.startedAt) },
        ]}
      />

      {sections.length > 1 && <GroupTable caption="By section" head="Section" groups={sections} name={(k) => k} />}
      {chapters.length > 1 && <GroupTable caption="By chapter" head="Chapter" groups={chapters} name={(k) => titles.find((t) => t.id === k)?.title ?? k} />}

      <section className="card" aria-labelledby={`${ids}-time`}>
        <h2 id={`${ids}-time`}>Time per question</h2>
        <p className="soft small">
          Each bar is the time spent on one question; the line across it marks the budget. The budget is {durationText(result.budgetMs)} a question.
        </p>
        <ol className="time-bars">
          {rows.map((r, i) => {
            const over = r.timeMs > result.budgetMs;
            return (
              <li key={r.questionId} className={over ? 'time-row over' : 'time-row'}>
                <span className="time-label">
                  Question {i + 1}
                  <span className="sr-only">: </span>
                </span>
                <span className="time-track" aria-hidden="true">
                  <span className="time-fill" style={{ width: `${(r.timeMs / scale) * 100}%` }} />
                  <span className="time-budget" style={{ left: `${(result.budgetMs / scale) * 100}%` }} />
                </span>
                <span className="time-text">
                  {durationText(r.timeMs)}
                  {over ? ', over the budget' : ''}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="card" aria-labelledby={`${ids}-advice`}>
        <h2 id={`${ids}-advice`}>What to change next time</h2>
        <ul className="exam-rules">
          {advice.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {skip.length > 0 && (
          <div>
            <h3 id={`${ids}-skip`} className="label">
              Skip next time
            </h3>
            <ul className="exam-rules" aria-labelledby={`${ids}-skip`}>
              {skip.map(({ r, n }) => (
                <li key={r.questionId}>
                  <a href={`#q-${n}`}>Question {n}</a>: wrong after {durationText(r.timeMs)}
                </li>
              ))}
            </ul>
          </div>
        )}
        {easy.length > 0 && (
          <div>
            <h3 id={`${ids}-easy`} className="label">
              Easy ones left
            </h3>
            <ul className="exam-rules" aria-labelledby={`${ids}-easy`}>
              {easy.map(({ r, n }) => (
                <li key={r.questionId}>
                  <a href={`#q-${n}`}>Question {n}</a>: easy, not answered
                </li>
              ))}
            </ul>
          </div>
        )}
        {wrong > 0 && (
          <p>
            Wrong answers are in <Link href="/practice/mistakes/">Mistakes</Link>, with why each one happens, until you get a similar question right.
          </p>
        )}
      </section>

      <section className="card review" aria-labelledby={`${ids}-review`}>
        <h2 id={`${ids}-review`}>Review every question</h2>
        {questions === null ? (
          <p className="soft" role="status">
            Loading the questions…
          </p>
        ) : (
          indexed.map(({ r, n, q }) => <ReviewItem key={r.questionId} n={n} row={r} question={q} />)
        )}
      </section>

      <Links />
    </Page>
  );
}

function ReviewItem({ n, row, question }: { n: number; row: Row; question: Question | null }) {
  const id = useId();
  const response = (row.response ?? null) as Response | null;
  const marked = question && response ? (mark(question, response) as MarkResult | undefined) : undefined;
  // An answer given but not readable (an integer typed as 5.0) was not counted: say so, and what to type.
  const notCounted = row.status === 'unanswered' && marked?.unreadable ? (marked.ask ?? UNREADABLE) : null;
  const status = notCounted !== null ? NOT_COUNTED : partlyRight(row) ? PARTLY : STATUS[row.status];
  const result: MarkResult = marked && row.status !== 'unanswered' ? marked : { correct: false, score: 0, maxScore: 1 };
  return (
    <article id={`q-${n}`} className={`review-item review-${partlyRight(row) ? 'partly' : row.status}`} aria-labelledby={id} tabIndex={-1}>
      <h3 id={id} className="review-head">
        <Icon name={status.icon} size={18} />
        {`Question ${n} · ${status.words} · ${signed(row.marks)}`}
      </h3>
      {question ? (
        <>
          <QuestionView question={question} meta={false} />
          <AnswerInput question={question} value={response} onChange={() => undefined} disabled marked revealed />
          <Feedback question={question} result={result} unanswered={row.status === 'unanswered'} {...(notCounted !== null ? { notCounted } : {})} />
        </>
      ) : (
        <p className="soft">This question has changed since the test, so it cannot be shown here.</p>
      )}
    </article>
  );
}

const DRILL_STATUS: Record<Row['status'], { words: string; icon: IconName }> = {
  correct: { words: 'Right', icon: 'check' },
  wrong: { words: 'Wrong', icon: 'cross' },
  unanswered: { words: 'Not reached', icon: 'dash' },
};

/** A formula drill: its score, its time and the formulas it asked. Its rows are cards, not questions. */
function DrillResult({ result, loaded }: { result: ResultPayload; loaded: Loaded }) {
  const chapterId = result.patternId.slice(DRILL_PREFIX.length);
  const pack = loaded[chapterId]?.pack;
  const card = (id: unknown) => (typeof id === 'string' ? pack?.cards.find((c) => c.id === id) : undefined);
  const ids = useId();
  return (
    <Page title={result.title}>
      <Glance
        stats={[
          { label: 'Score', value: marksText(result.score, result.maxScore) },
          { label: 'Time used', value: durationText(result.finishedAt - result.startedAt) },
        ]}
      />
      <section className="card" aria-labelledby={ids}>
        <h2 id={ids}>The formulas</h2>
        {!pack ? (
          <p className="soft" role="status">
            Loading the formulas…
          </p>
        ) : (
          <ol className="drill-list" aria-label="The formulas it asked">
            {result.rows.map((r) => {
              const asked = card(r.questionId);
              const chosen = r.status === 'wrong' ? card((r.response as { cardId?: unknown } | null)?.cardId) : undefined;
              const status = DRILL_STATUS[r.status];
              return (
                <li key={r.questionId} className={`drill-item drill-${r.status}`}>
                  <span className="drill-status">
                    <Icon name={status.icon} size={16} /> {status.words}
                  </span>
                  {asked ? (
                    <span>
                      <strong>
                        <RichText text={asked.front} />
                      </strong>
                      : <RichText text={asked.back} />
                      {chosen && (
                        <span className="soft">
                          {' '}
                          (you chose <RichText text={chosen.back} />)
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="soft">A formula no longer in this chapter</span>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>
      <Links>
        <Link className="btn btn-primary" href={`/exam/drill/?chapter=${encodeURIComponent(chapterId)}`}>
          Drill again
        </Link>
      </Links>
    </Page>
  );
}

/**
 * The analysis of a finished test or drill (plan Phase B W4 Task 3), `/exam/result/?id=<examId>`, read from its
 * `exam_result` event; a test's questions are rebuilt by id for the review. The Progress page links here.
 */
export function ExamResult() {
  const params = useSearchParams();
  const examId = params.get('id') ?? '';
  const timeUp = params.get('timeup') === '1';
  // Just submitted: the store may not have the new result yet, so wait for it (a while) before saying there is none.
  const fresh = params.get('fresh') === '1';
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    if (!fresh) return;
    const timer = setTimeout(() => setWaited(true), FRESH_WAIT_MS);
    return () => clearTimeout(timer);
  }, [fresh]);
  const { active, ready: storeReady, events } = useStore();
  const { chapters, ready } = useChapters();
  const mine = useMemo(() => chapters.filter((c) => c.classLevel === active?.classLevel && c.subject === active?.subject), [chapters, active]);
  const titles = useMemo(() => mine.map((c) => ({ id: c.id, title: c.title })), [mine]);
  const result = useMemo(
    () => events.find((e) => e.type === 'exam_result' && (e.payload as { examId?: unknown }).examId === examId)?.payload as ResultPayload | undefined,
    [events, examId],
  );
  // Only the chapters this result needs are loaded: a drill's one chapter, or the chapters of a test's questions.
  const needed = useMemo(() => {
    if (!result) return [];
    const ids = new Set(result.patternId.startsWith(DRILL_PREFIX) ? [result.patternId.slice(DRILL_PREFIX.length)] : result.rows.map((r) => r.chapterId));
    return chapters.filter((c) => ids.has(c.id));
  }, [chapters, result]);
  const loaded = useLoadedChapters(needed);
  const failed = useChapterLoadFailures();
  const loading = !ready || needed.some((c) => !loaded[c.id] && !failed.some((f) => f.id === c.id));

  if (!active) return null;
  if (!storeReady || (!result && fresh && !waited)) {
    return (
      <Page title="Test result">
        <p className="soft" role="status">
          {storeReady ? 'Loading your result…' : 'Loading…'}
        </p>
      </Page>
    );
  }
  if (!result) {
    return (
      <Page title="Test result">
        <section className="card">
          <p>There is no result with this link on this device. Results stay on the device the test was taken on.</p>
          <Links />
        </section>
      </Page>
    );
  }
  if (result.patternId.startsWith(DRILL_PREFIX)) return <DrillResult result={result} loaded={loaded} />;
  return <TestResult result={result} titles={titles} loaded={loaded} loading={loading} timeUp={timeUp} />;
}
