'use client';

import { AR_OPTIONS, type Question, type Response } from '@centum/content-schema/lite';
import { makeRng } from '@centum/generators';
import { Fragment, useId, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '@/ui/primitives/Icon';
import { RadioGroup } from '@/ui/primitives/RadioGroup';
import { FigureView } from '@/ui/rich/FigureView';
import { RichText } from '@/ui/rich/RichText';
import './answer-input.css';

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
  /** The answer was checked: options show which was chosen and which is right, with a glyph and words. */
  marked?: boolean;
}

/** A board answer's suggested writing time: about 1.8 minutes a mark, rounded, at least 2 (Phase A Ruling 8). */
function writingMinutes(marks: number): number {
  return Math.max(2, Math.round(1.8 * marks));
}

const marksText = (marks: number) => `${marks} ${marks === 1 ? 'mark' : 'marks'}`;

/** After checking, an option's mark in words (never colour alone): null when it is neither chosen nor right. */
function optionMark(id: string, chosen: string | null, answer: string): { right: boolean; words: string } | null {
  if (id === answer) return { right: true, words: id === chosen ? 'Your answer, correct' : 'Correct answer' };
  return id === chosen ? { right: false, words: 'Your answer' } : null;
}

/** One input per question kind. Every control works by touch, mouse and keyboard; nothing depends on hover. */
export function AnswerInput({ question: q, value, onChange, disabled, revealed, marked }: Props) {
  const name = useId();
  const [, rerender] = useState(0);
  // Ordering: the moved step keeps focus on the arrow that moved it, or on its other arrow once it reaches an end
  // (backlog 1B). The buttons are found after the list re-renders in its new order.
  const moveButtons = useRef(new Map<string, HTMLButtonElement | null>());
  const refocus = useRef<{ id: string; dir: 'up' | 'down' } | null>(null);
  useLayoutEffect(() => {
    const want = refocus.current;
    if (!want) return;
    refocus.current = null;
    const same = moveButtons.current.get(`${want.id}:${want.dir}`);
    const other = moveButtons.current.get(`${want.id}:${want.dir === 'up' ? 'down' : 'up'}`);
    (same && !same.disabled ? same : other)?.focus();
  });

  if (q.kind === 'mcq' || q.kind === 'ar') {
    const options = q.kind === 'mcq' ? q.options.map((o) => ({ id: o.id, text: o.text, tag: o.id.toUpperCase() })) : (['A', 'B', 'C', 'D'] as const).map((id) => ({ id, text: AR_OPTIONS[id], tag: id }));
    const chosen = value && (value.kind === 'mcq' || value.kind === 'ar') ? value.option : null;
    return (
      <RadioGroup
        label="Options"
        className="options"
        value={chosen}
        disabled={disabled}
        optionClassName={(on) => (on ? 'option on' : 'option')}
        onChange={(id) => onChange(q.kind === 'mcq' ? { kind: 'mcq', option: id as 'a' } : { kind: 'ar', option: id as 'A' })}
        options={options.map((o) => {
          const m = marked ? optionMark(o.id, chosen, q.answer) : null;
          return {
            id: o.id,
            children: (
              <>
                <span className="option-key" aria-hidden="true">
                  {o.tag}
                </span>
                <RichText text={o.text} />
                {m && (
                  <span className={m.right ? 'option-mark right' : 'option-mark wrong'}>
                    <Icon name={m.right ? 'check' : 'cross'} size={18} /> {m.words}
                  </span>
                )}
              </>
            ),
          };
        })}
      />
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
          aria-describedby={!q.unitChoices && q.unit !== '1' ? `${name}-u` : undefined}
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
          q.unit !== '1' && (
            <span id={`${name}-u`} className="numeric-unit">
              {q.unit}
            </span>
          )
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
      refocus.current = { id: item!, dir: to < from ? 'up' : 'down' };
      onChange({ kind: 'order', ids: next });
      rerender((n) => n + 1);
    };
    return (
      <ol className="order-list">
        {ids.map((id, i) => (
          <li key={id} className="order-item">
            <RichText text={q.items.find((x) => x.id === id)?.text ?? ''} />
            <span className="order-moves">
              <button
                ref={(el) => {
                  moveButtons.current.set(`${id}:up`, el);
                }}
                type="button"
                className="btn btn-ghost"
                disabled={disabled || i === 0}
                aria-label={`Move step ${i + 1} up`}
                onClick={() => move(i, i - 1)}
              >
                ↑
              </button>
              <button
                ref={(el) => {
                  moveButtons.current.set(`${id}:down`, el);
                }}
                type="button"
                className="btn btn-ghost"
                disabled={disabled || i === ids.length - 1}
                aria-label={`Move step ${i + 1} down`}
                onClick={() => move(i, i + 1)}
              >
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
  if (!revealed) {
    return (
      <p className="soft small">
        Write it on paper (about {writingMinutes(q.marks)} min for {marksText(q.marks)}), then show the model answer and tick the points you made.
      </p>
    );
  }
  return (
    <fieldset className="long-steps">
      <legend>Tick each point your answer made</legend>
      {q.model.map((step, i) => (
        <Fragment key={i}>
          <label className="long-step">
            <input
              type="checkbox"
              checked={ticked.includes(i)}
              disabled={disabled}
              onChange={(e) => onChange({ kind: 'long', ticked: e.target.checked ? [...ticked, i] : ticked.filter((t) => t !== i) })}
            />
            <RichText text={step.text} />
            <span className="soft small">{marksText(step.marks)}</span>
          </label>
          {/* The sketch this point asks for, outside the label so tapping it does not tick the point. */}
          {step.figure && <FigureView figure={step.figure} />}
        </Fragment>
      ))}
    </fieldset>
  );
}
