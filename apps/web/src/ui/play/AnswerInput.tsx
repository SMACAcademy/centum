'use client';

import { AR_OPTIONS, STATEMENT_OPTIONS, type MatchQuestion, type OptionId, type Question, type Response } from '@centum/content-schema/lite';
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

/**
 * After checking, an option's mark in words (never colour alone): null when it is neither chosen nor right. Several
 * options may be chosen and several right (multi-correct).
 */
function optionMark(id: string, chosen: readonly string[], answer: readonly string[]): { right: boolean; words: string } | null {
  if (answer.includes(id)) return { right: true, words: chosen.includes(id) ? 'Your answer, correct' : 'Correct answer' };
  return chosen.includes(id) ? { right: false, words: 'Your answer' } : null;
}

function OptionMark({ mark }: { mark: { right: boolean; words: string } | null }) {
  if (!mark) return null;
  return (
    <span className={mark.right ? 'option-mark right' : 'option-mark wrong'}>
      <Icon name={mark.right ? 'check' : 'cross'} size={18} /> {mark.words}
    </span>
  );
}

/** List I is lettered A–D and List II numbered 1–4 by position, so an option reads "A–3, B–1, C–4, D–2". */
export function matchPairsText(q: MatchQuestion, pairs: Record<string, string>): string {
  return q.listI.map((item, i) => `${String.fromCharCode(65 + i)}–${q.listII.findIndex((x) => x.id === pairs[item.id]) + 1}`).join(', ');
}

/** A match option's name: "Option 1" to "Option 4" by position (its stored id stays a–d). */
export function matchOptionName(index: number): string {
  return `Option ${index + 1}`;
}

type ChoiceKind = 'mcq' | 'ar' | 'statements' | 'match';
type ChoiceResponse = Extract<Response, { kind: ChoiceKind }>;

/** The single-choice kinds as one radio group: MCQ, assertion–reason, Statement I/II and match. */
function ChoiceOptions({ q, value, onChange, disabled, marked }: { q: Extract<Question, { kind: ChoiceKind }>; value: Response | null; onChange(r: Response): void; disabled?: boolean; marked?: boolean }) {
  const options: { id: string; text: string; tag: string }[] =
    q.kind === 'mcq'
      ? q.options.map((o) => ({ id: o.id, text: o.text, tag: o.id.toUpperCase() }))
      : q.kind === 'ar'
        ? (['A', 'B', 'C', 'D'] as const).map((id) => ({ id, text: AR_OPTIONS[id], tag: id }))
        : q.kind === 'statements'
          ? (['A', 'B', 'C', 'D'] as const).map((id) => ({ id, text: STATEMENT_OPTIONS[id], tag: id }))
          : q.options.map((o, i) => ({ id: o.id, text: matchPairsText(q, o.pairs), tag: matchOptionName(i) }));
  // A match option is named in words ("Option 1"): a letter would read like List I's A–D beside it.
  const worded = q.kind === 'match';
  const chosen = value && value.kind === q.kind ? (value as ChoiceResponse).option : null;
  return (
    <RadioGroup
      label="Options"
      className="options"
      value={chosen}
      disabled={disabled}
      optionClassName={(on) => (on ? 'option on' : 'option')}
      onChange={(id) => onChange({ kind: q.kind, option: id } as ChoiceResponse)}
      options={options.map((o) => ({
        id: o.id,
        children: (
          <>
            {worded ? (
              <>
                <span className="option-key option-key-word">{o.tag}</span>{' '}
              </>
            ) : (
              <span className="option-key" aria-hidden="true">
                {o.tag}
              </span>
            )}
            <RichText text={o.text} />
            <OptionMark mark={marked ? optionMark(o.id, chosen ? [chosen] : [], [q.answer]) : null} />
          </>
        ),
      }))}
    />
  );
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

  if (q.kind === 'mcq' || q.kind === 'ar') return <ChoiceOptions q={q} value={value} onChange={onChange} disabled={disabled} marked={marked} />;

  if (q.kind === 'match') {
    return (
      <div className="match-answer">
        <div className="table-wrap">
          <table className="match-table">
            <caption className="sr-only">List I and List II</caption>
            <thead>
              <tr>
                <th scope="col">List I</th>
                <th scope="col">List II</th>
              </tr>
            </thead>
            <tbody>
              {q.listI.map((item, i) => (
                <tr key={item.id}>
                  <td>
                    <span className="match-key">{String.fromCharCode(65 + i)}</span> <RichText text={item.text} />
                  </td>
                  <td>
                    <span className="match-key">{i + 1}</span> <RichText text={q.listII[i]?.text ?? ''} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ChoiceOptions q={q} value={value} onChange={onChange} disabled={disabled} marked={marked} />
      </div>
    );
  }

  if (q.kind === 'statements') {
    return (
      <div className="statements-answer">
        <ol className="statements">
          {q.statements.map((s, i) => (
            <li key={i}>
              <strong>Statement {i === 0 ? 'I' : 'II'}:</strong> <RichText text={s} />
            </li>
          ))}
        </ol>
        <ChoiceOptions q={q} value={value} onChange={onChange} disabled={disabled} marked={marked} />
      </div>
    );
  }

  if (q.kind === 'integer') {
    const text = value?.kind === 'integer' ? value.text : '';
    return (
      <div className="numeric">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Your answer"
          aria-describedby={q.unit !== '1' ? `${name}-u` : undefined}
          value={text}
          disabled={disabled}
          onChange={(e) => onChange({ kind: 'integer', text: e.target.value })}
        />
        {q.unit !== '1' && (
          <span id={`${name}-u`} className="numeric-unit">
            {q.unit}
          </span>
        )}
      </div>
    );
  }

  if (q.kind === 'multi') {
    const chosen = value?.kind === 'multi' ? value.options : [];
    const toggle = (id: OptionId, on: boolean) => {
      const next = on ? [...chosen, id] : chosen.filter((x) => x !== id);
      // Kept in the options' own order, so the same choice always reads the same.
      onChange({ kind: 'multi', options: q.options.map((o) => o.id).filter((x) => next.includes(x)) });
    };
    return (
      <fieldset className="options multi-options">
        <legend className="soft small">One or more options are correct</legend>
        {q.options.map((o) => (
          <label key={o.id} className={chosen.includes(o.id) ? 'option on' : 'option'}>
            <input type="checkbox" checked={chosen.includes(o.id)} disabled={disabled} onChange={(e) => toggle(o.id, e.target.checked)} />
            <span className="option-key" aria-hidden="true">
              {o.id.toUpperCase()}
            </span>
            <RichText text={o.text} />
            <OptionMark mark={marked ? optionMark(o.id, chosen, q.answer) : null} />
          </label>
        ))}
      </fieldset>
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
