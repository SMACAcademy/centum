'use client';

import type { ExamTag, Question } from '@centum/content-schema';
import { Chip, type ChipKind } from '@/ui/primitives/Chip';
import { CircuitFigure } from '@/ui/rich/CircuitFigure';
import { GraphFigure } from '@/ui/rich/GraphFigure';
import { RichText } from '@/ui/rich/RichText';

const EXAM_CHIP: Record<ExamTag, [ChipKind, string]> = {
  cbse11: ['board', 'Board'],
  cbse12: ['board', 'Board'],
  'jee-main': ['jee-main', 'JEE Main'],
  'jee-adv': ['jee-adv', 'JEE Adv'],
  neet: ['neet', 'NEET'],
  cuet: ['entrance', 'CUET'],
  other: ['entrance', 'Entrance'],
};

/** The question itself: exam chips, marks, difficulty, prompt with maths, figure and the conventions it relies on. */
export function QuestionView({ question: q }: { question: Question }) {
  const chips = [...new Map(q.exams.map((e) => [EXAM_CHIP[e][1], EXAM_CHIP[e]])).values()];
  return (
    <div className="question" data-testid="question" data-question-id={q.id}>
      <div className="row-wrap">
        {chips.map(([kind, label]) => (
          <Chip key={label} kind={kind}>
            {label}
          </Chip>
        ))}
        <Chip kind="neutral">
          {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
        </Chip>
        <Chip kind="neutral">{q.difficulty[0]!.toUpperCase() + q.difficulty.slice(1)}</Chip>
      </div>
      <div className="question-prompt" tabIndex={-1}>
        <RichText as="div" text={q.prompt} />
      </div>
      {q.kind === 'ar' && (
        <div className="ar-pair">
          <p>
            <strong>Assertion (A):</strong> <RichText text={q.assertion} />
          </p>
          <p>
            <strong>Reason (R):</strong> <RichText text={q.reason} />
          </p>
        </div>
      )}
      {q.figure?.type === 'graph' && <GraphFigure figure={q.figure} />}
      {q.figure?.type === 'circuit' && <CircuitFigure figure={q.figure} />}
      {q.conventions.length > 0 && <p className="soft small">{q.conventions.join(' ')}</p>}
    </div>
  );
}
