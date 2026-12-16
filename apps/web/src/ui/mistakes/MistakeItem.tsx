'use client';

import { STATEMENT_OPTIONS, type Question, type Response } from '@centum/content-schema/lite';
import type { Mistake } from '@centum/learning';
import { mark } from '@centum/play';
import type { MissTag } from '@centum/progress-store';
import { useStore } from '@/state/StoreProvider';
import { matchPairsText } from '@/ui/play/AnswerInput';
import { Feedback } from '@/ui/play/Feedback';
import { QuestionView } from '@/ui/play/QuestionView';
import { RichText } from '@/ui/rich/RichText';

/** The causes a learner can name for a miss (master prompt §7.5). */
export const MISS_TAGS: [MissTag, string][] = [
  ['concept', 'Did not get the idea'],
  ['forgot-formula', 'Forgot the formula'],
  ['wrong-formula', 'Used the wrong formula'],
  ['sign', 'Sign or convention'],
  ['calculation', 'Calculation slip'],
  ['units', 'Units'],
  ['misread', 'Misread the question'],
  ['careless', 'Careless'],
  ['time', 'Ran out of time'],
];

function describe(response: unknown, q: Question): string {
  const r = response as Response | null;
  if (!r) return '—';
  switch (r.kind) {
    case 'mcq':
      return q.kind === 'mcq' ? `(${r.option.toUpperCase()}) ${q.options.find((o) => o.id === r.option)?.text ?? ''}` : r.option;
    case 'ar':
      return `Option ${r.option}`;
    case 'numeric':
      return `${r.text}${r.unit ? ` ${r.unit}` : ''}`;
    case 'order':
      // The steps' own words in the order given, not their ids (backlog 1B).
      return r.ids.map((id) => (q.kind === 'order' ? (q.items.find((i) => i.id === id)?.text ?? id) : id)).join(' → ');
    case 'long':
      return `${r.ticked.length} points ticked`;
    case 'integer':
      return r.text;
    case 'statements':
      return `Option ${r.option}: ${STATEMENT_OPTIONS[r.option] ?? ''}`;
    case 'match': {
      const chosen = q.kind === 'match' ? q.options.find((o) => o.id === r.option) : undefined;
      return q.kind === 'match' && chosen ? `(${r.option}) ${matchPairsText(q, chosen.pairs)}` : `(${r.option})`;
    }
    case 'multi':
      return r.options.map((id) => `(${id.toUpperCase()}) ${q.kind === 'multi' ? (q.options.find((o) => o.id === id)?.text ?? '') : ''}`.trim()).join('\n') || 'Nothing chosen';
    case 'timeout':
      return 'Time ran out';
    case 'skip':
      return 'Skipped';
  }
}

/** One open mistake: the question, what was entered, the named mistake with why, the right answer, and its cause. */
export function MistakeItem({ mistake, question, changed, removed }: { mistake: Mistake; question: Question | null; changed: boolean; removed: boolean }) {
  const { active, write } = useStore();
  const tag = (t: MissTag) => active && void write([{ type: 'mistake_tagged', learnerId: active.id, at: Date.now(), payload: { sessionId: mistake.sessionId, questionId: mistake.questionId, tag: t } }]);
  if (removed) {
    return (
      <li className="card mistake">
        <p>
          <strong>This question was removed</strong> from the chapter, so it can no longer be reviewed.
        </p>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => active && void write([{ type: 'mistake_dismissed', learnerId: active.id, at: Date.now(), payload: { key: mistake.key } }])}
        >
          Dismiss it
        </button>
      </li>
    );
  }
  if (changed || !question) {
    return (
      <li className="card mistake">
        <p>
          <strong>This question was updated</strong> since you answered it, so its old answer is not shown. The review below gives you a fresh
          version of the same pattern.
        </p>
      </li>
    );
  }
  return (
    <li className="card mistake">
      <QuestionView question={question} />
      <p>
        <span className="label">Your answer</span> <RichText text={describe(mistake.response, question)} />
      </p>
      <Feedback question={question} result={mark(question, mistake.response as Response)} />
      <div className="row-wrap" role="group" aria-label="What went wrong?">
        <span className="label">What went wrong?</span>
        {MISS_TAGS.map(([t, label]) => (
          <button key={t} type="button" className={mistake.tag === t ? 'chip chip-board' : 'chip'} aria-pressed={mistake.tag === t} onClick={() => tag(t)}>
            {label}
          </button>
        ))}
      </div>
    </li>
  );
}
