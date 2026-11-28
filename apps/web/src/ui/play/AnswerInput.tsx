'use client';

import { AR_OPTIONS, type Question, type Response } from '@centum/content-schema/lite';
import { makeRng } from '@centum/generators';
import { useId, useState } from 'react';
import { RichText } from '@/ui/rich/RichText';

/** The response a question starts with: nothing chosen, or (for ordering) a shuffled order that is never already right. */
export function initialResponse(q: Question): Response | null {
  if (q.kind === 'order') {
    let ids = makeRng(q.id).shuffle(q.items.map((i) => i.id));
    if (ids.every((id, i) => id === q.answer[i])) ids = [...ids.slice(1), ids[0]!];
    return { kind: 'order', ids };
  }
  if (q.kind === 'long') return { kind: 'long', ticked: [] };
  return null;
}

interface Props {
  question: Question;
  value: Response | null;
  onChange(r: Response): void;
  disabled?: boolean;
  /** For a long answer, the model steps show only after the learner has written their own answer. */
  revealed?: boolean;
}

/** One input per question kind. Every control works by touch, mouse and keyboard; nothing depends on hover. */
export function AnswerInput({ question: q, value, onChange, disabled, revealed }: Props) {
  const name = useId();
  const [, rerender] = useState(0);

  if (q.kind === 'mcq' || q.kind === 'ar') {
    const options = q.kind === 'mcq' ? q.options.map((o) => ({ id: o.id, text: o.text, tag: o.id.toUpperCase() })) : (['A', 'B', 'C', 'D'] as const).map((id) => ({ id, text: AR_OPTIONS[id], tag: id }));
    const chosen = value && (value.kind === 'mcq' || value.kind === 'ar') ? value.option : null;
    return (
      <div role="radiogroup" aria-label="Options" className="options">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={chosen === o.id}
            disabled={disabled}
            className={chosen === o.id ? 'option on' : 'option'}
            onClick={() => onChange(q.kind === 'mcq' ? { kind: 'mcq', option: o.id as 'a' } : { kind: 'ar', option: o.id as 'A' })}
          >
            <span className="option-key" aria-hidden="true">
              {o.tag}
            </span>
            <RichText text={o.text} />
          </button>
        ))}
      </div>
    );
  }

  if (q.kind === 'numeric') {
    const current = value?.kind === 'numeric' ? value : { kind: 'numeric' as const, text: '' };
    return (
      <div className="numeric">
        <input
          id={`${name}-n`}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-label="Your answer"
          value={current.text}
          disabled={disabled}
          onChange={(e) => onChange({ ...current, text: e.target.value })}
        />
        {q.unitChoices ? (
          <select aria-label="Unit" value={current.unit ?? ''} disabled={disabled} onChange={(e) => onChange({ ...current, unit: e.target.value })}>
            <option value="">Unit…</option>
            {q.unitChoices.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        ) : (
          q.unit !== '1' && <span className="numeric-unit">{q.unit}</span>
        )}
      </div>
    );
  }

  if (q.kind === 'order') {
    const ids = value?.kind === 'order' ? value.ids : q.items.map((i) => i.id);
    const move = (from: number, to: number) => {
      const next = [...ids];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item!);
      onChange({ kind: 'order', ids: next });
      rerender((n) => n + 1);
    };
    return (
      <ol className="order-list">
        {ids.map((id, i) => (
          <li key={id} className="order-item">
            <RichText text={q.items.find((x) => x.id === id)?.text ?? ''} />
            <span className="order-moves">
              <button type="button" className="btn btn-ghost" disabled={disabled || i === 0} aria-label={`Move step ${i + 1} up`} onClick={() => move(i, i - 1)}>
                ↑
              </button>
              <button type="button" className="btn btn-ghost" disabled={disabled || i === ids.length - 1} aria-label={`Move step ${i + 1} down`} onClick={() => move(i, i + 1)}>
                ↓
              </button>
            </span>
          </li>
        ))}
      </ol>
    );
  }

  // long: tick the model steps you wrote
  const ticked = value?.kind === 'long' ? value.ticked : [];
  if (!revealed) return <p className="soft small">Write your answer on paper first, then show the model answer and tick the points you made.</p>;
  return (
    <fieldset className="long-steps">
      <legend>Tick each point your answer made</legend>
      {q.model.map((step, i) => (
        <label key={i} className="long-step">
          <input
            type="checkbox"
            checked={ticked.includes(i)}
            disabled={disabled}
            onChange={(e) => onChange({ kind: 'long', ticked: e.target.checked ? [...ticked, i] : ticked.filter((t) => t !== i) })}
          />
          <RichText text={step.text} />
          <span className="soft small">
            {step.marks} {step.marks === 1 ? 'mark' : 'marks'}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
