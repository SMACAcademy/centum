'use client';

import type { ExamTag, Question } from '@centum/content-schema/lite';
import { useId } from 'react';
import { FigureView } from '@/ui/rich/FigureView';
import { RichText } from '@/ui/rich/RichText';
import './question-view.css';

const EXAM_NAME: Record<ExamTag, string> = {
  cbse11: 'Board',
  cbse12: 'Board',
  'jee-main': 'JEE Main',
  'jee-adv': 'JEE Adv',
  neet: 'NEET',
  cuet: 'CUET',
  other: 'Entrance',
};

/** "Board · JEE Main · 2 marks · Medium": exams (each once), marks and difficulty as one line of text (Phase A W4 Task 4). */
function questionMeta(q: Question): string {
  const exams = [...new Set(q.exams.map((e) => EXAM_NAME[e]))];
  const marks = `${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}`;
  const difficulty = q.difficulty[0]!.toUpperCase() + q.difficulty.slice(1);
  return [...exams, marks, difficulty].join(' · ');
}

/**
 * The question itself: one meta line, its case study (a box above the prompt, with the case's figure), the prompt
 * with maths, figure and the conventions it relies on. The exam room leaves out the meta line (`meta={false}`): its
 * practice marks are not the paper's marks, which the exam screens show themselves.
 */
export function QuestionView({ question: q, meta = true }: { question: Question; meta?: boolean }) {
  const caseTitle = useId();
  return (
    <div className="question" data-testid="question" data-question-id={q.id}>
      {meta && (
        <p className="question-meta soft small" data-testid="question-meta">
          {questionMeta(q)}
        </p>
      )}
      {q.case && (
        <div className="case-study" role="group" aria-labelledby={caseTitle}>
          <p id={caseTitle} className="case-study-title">
            Case study: {q.case.title}
          </p>
          <RichText as="div" text={q.case.text} />
          {q.case.figure && <FigureView figure={q.case.figure} />}
        </div>
      )}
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
      {q.figure && <FigureView figure={q.figure} />}
      {q.conventions.length > 0 && <p className="soft small">{q.conventions.join(' ')}</p>}
    </div>
  );
}
