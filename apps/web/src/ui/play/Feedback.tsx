'use client';

import { AR_OPTIONS, STATEMENT_OPTIONS, type MarkResult, type Question } from '@centum/content-schema/lite';
import { minusSign } from '@centum/play';
import { Icon } from '@/ui/primitives/Icon';
import { RichText } from '@/ui/rich/RichText';
import { matchOptionName, matchPairsText } from './AnswerInput';


function answerText(q: Question): string {
  switch (q.kind) {
    case 'mcq':
      return `(${q.answer.toUpperCase()}) ${q.options.find((o) => o.id === q.answer)?.text ?? ''}`;
    case 'ar':
      return `Option ${q.answer}: ${AR_OPTIONS[q.answer]}`;
    case 'numeric':
      return `${minusSign(q.display)}${q.unit && q.unit !== '1' ? ` ${q.unit}` : ''}`;
    case 'order':
      return q.answer.map((id, i) => `${i + 1}. ${q.items.find((x) => x.id === id)?.text ?? ''}`).join('\n');
    case 'long':
      return q.model.map((m) => m.text).join('\n');
    case 'integer':
      return `${minusSign(String(q.answer))}${q.unit && q.unit !== '1' ? ` ${q.unit}` : ''}`;
    case 'statements':
      return `Option ${q.answer}: ${STATEMENT_OPTIONS[q.answer]}`;
    case 'match': {
      const at = q.options.findIndex((o) => o.id === q.answer);
      return at < 0 ? '' : `${matchOptionName(at)}: ${matchPairsText(q, q.options[at]!.pairs)}`;
    }
    case 'multi':
      return q.options
        .filter((o) => q.answer.includes(o.id))
        .map((o) => `(${o.id.toUpperCase()}) ${o.text}`)
        .join('\n');
  }
}

/** The verdict in words, for the screen-reader announcement and the heading alike. */
export function verdictText(result: MarkResult): string {
  return result.correct ? 'Correct' : result.score > 0 ? `Partly right: ${result.score} of ${result.maxScore}` : 'Not quite';
}

/**
 * After an answer: the verdict with a glyph and words (never colour alone), the named mistake and why it happens,
 * the right answer, and the working in the form the examiner marks. An exam question left blank (`unanswered`) reads
 * "Not answered", or "Not counted: <what to type>" when its answer could not be read (`notCounted`), and still gets
 * the answer and the working.
 */
export function Feedback({ question: q, result, unanswered = false, notCounted }: { question: Question; result: MarkResult; unanswered?: boolean; notCounted?: string }) {
  return (
    <section className={result.correct ? 'feedback good' : unanswered ? 'feedback' : 'feedback bad'}>
      <h3 className="feedback-verdict" tabIndex={-1} data-focus="verdict">
        <Icon name={result.correct ? 'check' : unanswered ? 'dash' : 'cross'} />{' '}
        {unanswered ? (notCounted !== undefined ? `Not counted: ${notCounted}` : 'Not answered') : verdictText(result)}
      </h3>
      {result.feedback && (
        <div className="feedback-mistake">
          <p>
            <strong>{result.feedback.mistake}</strong>
          </p>
          <RichText as="p" text={result.feedback.why} />
        </div>
      )}
      {/* A board answer's model points, each with its marks, are already in the tick list above (review Important 7). */}
      {!result.correct && q.kind !== 'long' && (
        <div>
          <p className="label">Answer</p>
          <RichText as="p" text={answerText(q)} />
        </div>
      )}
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
