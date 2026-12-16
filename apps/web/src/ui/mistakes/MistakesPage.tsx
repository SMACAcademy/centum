'use client';

import type { ChapterPack, Question } from '@centum/content-schema';
import { MCQ_SUFFIX, rebuildPaper } from '@centum/exam';
import { SeedRejectedError, buildQuestion, type Template } from '@centum/generators';
import { rebuildQuestions } from '@centum/learning';
import { useMemo, useState } from 'react';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { QuestionRun } from '@/ui/play/QuestionRun';
import { Button } from '@/ui/primitives/Button';
import { MistakeItem } from './MistakeItem';

interface Review {
  sessionId: string;
  pack: ChapterPack;
  templates: Template[];
  questions: Question[];
}

/** A fresh seed of the same template: the review never re-serves the question whose answer is on this page. */
function freshQuestion(t: Template, avoid: string, start: number): Question | null {
  for (let seed = start; seed < start + 50; seed++) {
    try {
      const q = buildQuestion(t, seed).question;
      if (q.id !== avoid) return q;
    } catch (error) {
      if (!(error instanceof SeedRejectedError)) throw error;
    }
  }
  return null;
}

/**
 * The Mistakes notebook (master prompt §7.5): every open mistake with the right answer and why, a cause to tag, and a
 * review run. A generated mistake is reviewed with a fresh seed of its template and clears on a right answer in a
 * later session; a removed question can be dismissed (review I2).
 */
export function MistakesPage() {
  const { active, progress } = useStore();
  const { chapters } = useChapters();
  const open = useMemo(() => (progress?.mistakes ?? []).filter((m) => m.open), [progress]);
  const needed = chapters.filter((c) => open.some((m) => m.chapterId === c.id));
  const loaded = useLoadedChapters(needed);
  // Snapshotted when Review is pressed, so clearing the last mistake cannot unmount the run (review I2c).
  const [review, setReview] = useState<Review | null>(null);

  const items = open.map((m) => {
    const chapter = loaded[m.chapterId];
    if (!chapter) return { mistake: m, question: null as Question | null, changed: false, removed: false, ready: false };
    // A numeric question answered as its MCQ twin in a test rebuilds as that twin (Phase B W4).
    const twin = m.questionId.endsWith(MCQ_SUFFIX) ? (rebuildPaper([chapter], [m.questionId])[0] ?? null) : undefined;
    const r = twin === undefined ? rebuildQuestions(chapter.pack, chapter.templates, [m.questionId]) : { questions: twin ? [twin] : [], changed: twin ? [] : [m.questionId] };
    const templateGone = m.templateId !== null && !chapter.templates.some((t) => t.id === m.templateId);
    const removed = templateGone || (m.templateId === null && r.questions.length === 0);
    return { mistake: m, question: r.questions[0] ?? null, changed: r.changed.length > 0, removed, ready: true };
  });

  if (!progress || !active) return <p className="soft">Loading…</p>;

  const startReview = () => {
    const start = (Date.now() % 100_000) + 1;
    const questions: Question[] = [];
    const templates: Template[] = [];
    items.forEach((i, n) => {
      const chapter = loaded[i.mistake.chapterId];
      if (!chapter || i.removed) return;
      templates.push(...chapter.templates);
      const t = chapter.templates.find((x) => x.id === i.mistake.templateId);
      const q = t ? freshQuestion(t, i.mistake.questionId, start + n * 101) : i.question;
      if (q) questions.push(q);
    });
    const first = items.find((i) => !i.removed && loaded[i.mistake.chapterId]);
    if (!first || questions.length === 0) return;
    setReview({ sessionId: `${active.id}:practice:mistakes:${Date.now()}`, pack: loaded[first.mistake.chapterId]!.pack, templates, questions });
  };

  if (review) {
    return (
      <div className="page-stack">
        <h1>Review mistakes</h1>
        <QuestionRun
          key={review.sessionId}
          practice
          pack={review.pack}
          templates={review.templates}
          plan={{ sessionId: review.sessionId, levelId: 'practice:mistakes', chapterId: review.pack.chapter.id, levelKind: 'mixed', seed: review.sessionId, questions: review.questions, hintsOpen: false, passMark: 0 }}
        />
        <Button variant="ghost" onClick={() => setReview(null)}>
          Back to Mistakes
        </Button>
      </div>
    );
  }

  const reviewable = items.some((i) => i.ready && !i.removed);
  return (
    <div className="page-stack">
      <h1>Mistakes</h1>
      <p className="soft">
        {open.length} to clear · {progress.mistakesCorrected} cleared so far. A mistake clears when you get a similar question right in a later
        session.
      </p>
      {open.length === 0 ? (
        <p>No mistakes to clear. Wrong answers you make will appear here with the reason and the right answer.</p>
      ) : (
        <>
          <Button variant="primary" disabled={!reviewable} onClick={startReview}>
            Review these mistakes
          </Button>
          <ul className="mistake-list">
            {items.map((i) => (i.ready ? <MistakeItem key={i.mistake.key} mistake={i.mistake} question={i.question} changed={i.changed} removed={i.removed} /> : null))}
          </ul>
        </>
      )}
    </div>
  );
}
