'use client';

import type { MarkResult, Question } from '@centum/content-schema';
import { AR_OPTIONS } from '@centum/content-schema/lite';
import { Icon } from '@/ui/primitives/Icon';
import { RichText } from '@/ui/rich/RichText';
import './feedback.css';

const marksText = (marks: number) => `${marks} ${marks === 1 ? 'mark' : 'marks'}`;

function answerText(q: Question): string {
  switch (q.kind) {
    case 'mcq':
      return `(${q.answer.toUpperCase()}) ${q.options.find((o) => o.id === q.answer)?.text ?? ''}`;
    case 'ar':
      return `Option ${q.answer}: ${AR_OPTIONS[q.answer]}`;
    case 'numeric':
      return `${q.display}${q.unit && q.unit !== '1' ? ` ${q.unit}` : ''}`;
    case 'order':
      return q.answer.map((id, i) => `${i + 1}. ${q.items.find((x) => x.id === id)?.text ?? ''}`).join('\n');
    case 'long':
      return q.model.map((m) => m.text).join('\n');
  }
}

/** The verdict in words, for the screen-reader announcement and the heading alike. */
export function verdictText(result: MarkResult): string {
  return result.correct ? 'Correct' : result.score > 0 ? `Partly right: ${result.score} of ${result.maxScore}` : 'Not quite';
}

/**
 * After an answer: the verdict with a glyph and words (never colour alone), the named mistake and why it happens,
 * the right answer, and the working in the form the examiner marks.
 */
export function Feedback({ question: q, result }: { question: Question; result: MarkResult }) {
  return (
    <section className={result.correct ? 'feedback good' : 'feedback bad'}>
      <h3 className="feedback-verdict" tabIndex={-1} data-focus="verdict">
        <Icon name={result.correct ? 'check' : 'cross'} /> {verdictText(result)}
      </h3>
      {result.feedback && (
        <div className="feedback-mistake">
          <p>
            <strong>{result.feedback.mistake}</strong>
          </p>
          <RichText as="p" text={result.feedback.why} />
        </div>
      )}
      {!result.correct &&
        (q.kind === 'long' ? (
          <div>
            <p className="label">Model answer</p>
            {/* Each point with the marks it earns, as the board marking scheme gives them (Phase A Ruling 8). */}
            <ol className="model-points">
              {q.model.map((m, i) => (
                <li key={i}>
                  <RichText text={m.text} /> <span className="soft small">({marksText(m.marks)})</span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div>
            <p className="label">Answer</p>
            <RichText as="p" text={answerText(q)} />
          </div>
        ))}
      <ol className="working">
        {q.working.map((w, i) => (
          <li key={i}>
            <strong>{w.title}:</strong> <RichText text={w.text} />
          </li>
        ))}
      </ol>
      {q.explanation && <RichText as="p" className="soft" text={q.explanation} />}
    </section>
  );
}
