'use client';

import type { ChapterPack, MarkResult, Response } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { isUnlocked, planSession, resumePlan, type SessionPlan } from '@centum/learning';
import type { SessionAttempt } from '@centum/play';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { chapterIdOf, loadChapter, useChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { CardsRun } from './CardsRun';
import { LabRun } from './LabRun';
import { LessonRun } from './LessonRun';
import { QuestionRun } from './QuestionRun';

type Loaded = { pack: ChapterPack; templates: Template[] } | 'missing' | null;

/** `/play/?level=<levelId>`: loads the chapter, then runs the level, resuming an unfinished try with the same questions. */
export function PlayScreen() {
  const levelId = useSearchParams().get('level') ?? '';
  const { active, events, progress, settings, write } = useStore();
  const { chapters, ready } = useChapters();
  const [loaded, setLoaded] = useState<Loaded>(null);
  // `fresh`: a new try, whose session_started is written with its first answer, not on opening (backlog 1B).
  const [run, setRun] = useState<{ plan: SessionPlan; resume: SessionAttempt[]; fresh: boolean } | null>(null);
  const [retry, setRetry] = useState(0);
  const planned = useRef('');

  useEffect(() => {
    if (!ready) return;
    const entry = chapters.find((c) => c.id === chapterIdOf(levelId));
    if (!entry) return setLoaded('missing');
    let live = true;
    // A chapter whose code cannot load (offline, not saved) is named by the shell's ChapterLoadNotice.
    void loadChapter(entry).then((l) => live && l && setLoaded(l));
    return () => {
      live = false;
    };
  }, [ready, chapters, levelId]);

  const pack = loaded && loaded !== 'missing' ? loaded.pack : null;
  const level = pack?.ladder.find((l) => l.id === levelId);
  // Levels with no questions (as @centum/learning's isReadingLevel): the discover lab, the lesson and the cards.
  const reading = level?.kind === 'discover' || level?.kind === 'lesson' || level?.kind === 'cards';
  const unlocked = Boolean(pack && level && progress && isUnlocked(pack.ladder, level.id, progress.levels, settings.unlockAll));

  // Plan once per level and try: resume the open session if its questions are unchanged, otherwise start a new try.
  useEffect(() => {
    if (!active || !progress || !pack || !level || reading || !unlocked || loaded === 'missing' || !loaded) return;
    const key = `${levelId}#${retry}`;
    if (planned.current === key) return;
    planned.current = key;
    // This level's own unfinished try, rebuilt from its stored question ids (review I6, I7).
    const open = progress.openSessions[levelId] ?? null;
    void (async () => {
      if (open) {
        const resumed = resumePlan(pack, loaded.templates, level, open);
        if ('plan' in resumed) {
          const resume = events
            .filter((e) => e.type === 'attempt' && (e.payload as { sessionId?: string }).sessionId === open.sessionId)
            .map((e) => {
              const p = e.payload as { questionId: string; response: Response; result: MarkResult; hintsUsed: number; ms: number };
              return { questionId: p.questionId, response: p.response, result: p.result, hintsUsed: p.hintsUsed, ms: p.ms, at: e.at };
            });
          setRun({ plan: resumed.plan, resume, fresh: false });
          return;
        }
        await write([{ type: 'session_abandoned', learnerId: active.id, at: Date.now(), payload: { sessionId: resumed.abandon } }]);
      }
      const tries = events.filter((e) => e.type === 'session_started' && (e.payload as { levelId?: string }).levelId === levelId).length;
      // Nothing is written until the first answer: a level merely opened is not a try to resume. Opening it again
      // plans the same try (the same seed), so the questions do not change either.
      setRun({ plan: planSession(pack, loaded.templates, level, active.id, tries + 1), resume: [], fresh: true });
    })();
  }, [active, progress, pack, level, reading, unlocked, loaded, levelId, retry, events, write]);

  if (loaded === 'missing') {
    return (
      <div className="page-stack">
        <h1>Level not found</h1>
        <p>This level is not in any chapter that is ready.</p>
        <Link className="btn btn-primary" href="/learn/">
          Go to Learn
        </Link>
      </div>
    );
  }
  if (!pack || !level || !progress) {
    return (
      <p className="soft" role="status">
        Loading the level…
      </p>
    );
  }
  if (!unlocked) {
    const previous = pack.ladder[pack.ladder.findIndex((l) => l.id === level.id) - 1];
    return (
      <div className="page-stack">
        <h1>{level.title}</h1>
        <p>This level is locked. Pass “{previous?.title}” first, or turn on “Unlock all levels” in Me.</p>
        <Link className="btn btn-primary" href={`/learn/chapter/?id=${pack.chapter.id}`}>
          Back to chapter
        </Link>
      </div>
    );
  }
  if (level.kind === 'discover') return <LabRun key={levelId} pack={pack} levelId={levelId} />;
  if (level.kind === 'lesson') return <LessonRun key={levelId} pack={pack} levelId={levelId} />;
  if (level.kind === 'cards') return <CardsRun key={levelId} pack={pack} levelId={levelId} />;
  if (!run || loaded === null) {
    return (
      <p className="soft" role="status">
        Preparing your questions…
      </p>
    );
  }
  return (
    <div className="page-stack play">
      <div className="row-wrap">
        <Link href={`/learn/chapter/?id=${pack.chapter.id}`} className="soft small">
          ← {pack.chapter.title}
        </Link>
      </div>
      <h1>{level.title}</h1>
      {run.plan.questions.length === 0 ? (
        <p>No questions are ready for this level yet.</p>
      ) : (
        <QuestionRun
          key={run.plan.sessionId}
          pack={pack}
          templates={loaded.templates}
          plan={run.plan}
          resumeAttempts={run.resume}
          startOnFirstAnswer={run.fresh}
          onRetry={() => {
            setRun(null);
            setRetry((r) => r + 1);
          }}
        />
      )}
    </div>
  );
}
