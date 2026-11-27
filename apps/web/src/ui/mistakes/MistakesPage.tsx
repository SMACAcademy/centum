'use client';

import type { Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { parseGenId, rebuildQuestionsSafe } from './rebuild';
import { useMemo, useState } from 'react';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { QuestionRun } from '@/ui/play/QuestionRun';
import { Button } from '@/ui/primitives/Button';
import { MistakeItem } from './MistakeItem';

/**
 * The Mistakes notebook (master prompt §7.5): every open mistake with the right answer and why, a cause to tag, and
 * a review run. A mistake clears only when its question is answered right in a later session, which the review is.
 */
export function MistakesPage() {
  const { active, progress } = useStore();
  const { chapters } = useChapters();
  const open = useMemo(() => (progress?.mistakes ?? []).filter((m) => m.open), [progress]);
  const needed = chapters.filter((c) => open.some((m) => m.chapterId === c.id));
  const loaded = useLoadedChapters(needed);
  const [reviewing, setReviewing] = useState<string | null>(null);

  const items = open.map((m) => {
    const chapter = loaded[m.chapterId];
    if (!chapter) return { mistake: m, question: null as Question | null, changed: false, fresh: null as Question | null, ready: false };
    const { question, changed } = rebuildQuestionsSafe(chapter.pack, chapter.templates, m.questionId);
    // A changed template still has a current version: review the same pattern with the same seed, fresh.
    const gen = parseGenId(m.questionId);
    const t = gen ? chapter.templates.find((x) => x.id === gen.templateId) : undefined;
    const fresh = question ?? (t && gen ? buildQuestion(t, gen.seed).question : null);
    return { mistake: m, question, changed, fresh, ready: true };
  });

  if (!progress || !active) return <p className="soft">Loading…</p>;
  const reviewQuestions = items.map((i) => i.fresh).filter((q): q is Question => q !== null);
  const firstPack = items[0] ? loaded[items[0].mistake.chapterId] : undefined;

  if (reviewing && firstPack) {
    return (
      <div className="page-stack">
        <h1>Review mistakes</h1>
        <QuestionRun
          key={reviewing}
          practice
          pack={firstPack.pack}
          templates={firstPack.templates}
          plan={{ sessionId: reviewing, levelId: 'practice:mistakes', chapterId: firstPack.pack.chapter.id, levelKind: 'mixed', seed: reviewing, questions: reviewQuestions, hintsOpen: false, passMark: 0 }}
        />
        <Button variant="ghost" onClick={() => setReviewing(null)}>
          Back to Mistakes
        </Button>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <h1>Mistakes</h1>
      <p className="soft">
        {open.length} to clear · {progress.mistakesCorrected} cleared so far. A mistake clears when you get it right in a later session.
      </p>
      {open.length === 0 ? (
        <p>No mistakes to clear. Wrong answers you make will appear here with the reason and the right answer.</p>
      ) : (
        <>
          <Button variant="primary" disabled={reviewQuestions.length === 0} onClick={() => setReviewing(`${active.id}:practice:mistakes:${Date.now()}`)}>
            Review these mistakes
          </Button>
          <ul className="mistake-list">
            {items.map((i) => (i.ready ? <MistakeItem key={i.mistake.questionId} mistake={i.mistake} question={i.question} changed={i.changed} /> : null))}
          </ul>
        </>
      )}
    </div>
  );
}
