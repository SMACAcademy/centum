'use client';

import { paletteState, type Attempt, type PaletteState } from '@centum/exam';
import { useEffect, useRef } from 'react';
import { Icon } from '@/ui/primitives/Icon';
import './palette.css';

export const STATE_WORDS: Record<PaletteState, string> = {
  answered: 'Answered',
  'not-answered': 'Not answered',
  'not-visited': 'Not visited',
  marked: 'Marked for review',
  'answered-marked': 'Answered and marked for review',
};

/** The legend's order: what counts first, then what is left, then what is marked. */
const ORDER: PaletteState[] = ['answered', 'not-answered', 'not-visited', 'marked', 'answered-marked'];

/** Each state's shape and glyph, so it reads without colour (WCAG 1.4.1): squares are plain, circles are marked. */
const LOOK: Record<PaletteState, { shape: 'square' | 'dashed' | 'circle'; glyph: 'none' | 'dash' | 'check' | 'flag' | 'flag-check' }> = {
  'not-visited': { shape: 'dashed', glyph: 'none' },
  'not-answered': { shape: 'square', glyph: 'dash' },
  answered: { shape: 'square', glyph: 'check' },
  marked: { shape: 'circle', glyph: 'flag' },
  'answered-marked': { shape: 'circle', glyph: 'flag-check' },
};

function Glyph({ state }: { state: PaletteState }) {
  const { glyph } = LOOK[state];
  if (glyph === 'none') return null;
  return (
    <span className="pal-glyph" aria-hidden="true">
      {glyph === 'dash' && <Icon name="dash" size={12} />}
      {(glyph === 'check' || glyph === 'flag-check') && <Icon name="check" size={12} />}
      {(glyph === 'flag' || glyph === 'flag-check') && <Icon name="flag" size={12} />}
    </span>
  );
}

/** A sample of a state's look, for the legend. */
function Sample({ state }: { state: PaletteState }) {
  return (
    <span className={`pal pal-${state} pal-sample`} data-shape={LOOK[state].shape} aria-hidden="true">
      <Glyph state={state} />
    </span>
  );
}

interface Props {
  attempt: Attempt;
  /** The region's id, for the phone toggle's aria-controls. */
  id: string;
  /** On a phone the palette is a sheet: open or not. On wider screens it is always shown beside the question. */
  open: boolean;
  onGo(index: number): void;
  onClose(): void;
}

/**
 * The question palette (plan Phase B W4 Task 2): a grid of numbered buttons in five states, each told apart by words,
 * a shape and a glyph, with a legend and counts. On a phone it opens as a sheet over the question.
 */
export function Palette({ attempt, id, open, onGo, onClose }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const sheet = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open]);

  const states = attempt.items.map(({ question }) => paletteState(attempt, question));
  const sections = [...new Set(attempt.items.map((i) => i.section))];
  const count = (s: PaletteState) => states.filter((x) => x === s).length;

  return (
    <>
      {open && <div className="palette-backdrop" aria-hidden="true" onClick={onClose} />}
      {/* Open (the phone sheet), it is a modal dialog: Tab stays inside, Escape closes it; the run makes the rest inert. */}
      <section
        ref={sheet}
        id={id}
        className={open ? 'palette card open' : 'palette card'}
        role={open ? 'dialog' : undefined}
        aria-modal={open ? true : undefined}
        aria-labelledby={`${id}-h`}
        onKeyDown={(e) => {
          if (!open) return;
          if (e.key === 'Escape') {
            e.stopPropagation();
            onClose();
          } else if (e.key === 'Tab') {
            const stops = [...(sheet.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? [])];
            const first = stops[0];
            const last = stops[stops.length - 1];
            const at = stops.indexOf(document.activeElement as HTMLElement);
            if (!first || !last) return;
            if (e.shiftKey && at <= 0) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && at === stops.length - 1) {
              e.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <div className="palette-head">
          <h2 id={`${id}-h`} ref={heading} tabIndex={-1}>
            Question palette
          </h2>
          <button type="button" className="btn btn-ghost palette-close" aria-label="Close the palette" onClick={onClose}>
            <Icon name="cross" size={18} />
          </button>
        </div>
        {sections.map((section) => (
          <div key={section} className="palette-section">
            {sections.length > 1 && <h3 className="label">{section}</h3>}
            <ol className="palette-grid">
              {attempt.items.map((item, index) => {
                if (item.section !== section) return null;
                const state = states[index]!;
                const current = index === attempt.current;
                return (
                  <li key={item.question.id}>
                    <button
                      type="button"
                      className={`pal pal-${state}${current ? ' pal-current' : ''}`}
                      data-shape={LOOK[state].shape}
                      data-glyph={LOOK[state].glyph}
                      aria-label={`Question ${index + 1}, ${STATE_WORDS[state].toLowerCase()}${current ? ', current' : ''}`}
                      aria-current={current ? 'step' : undefined}
                      onClick={() => onGo(index)}
                    >
                      <span className="pal-number">{index + 1}</span>
                      <Glyph state={state} />
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
        <ul className="palette-legend" aria-label="Legend">
          {ORDER.map((s) => (
            <li key={s}>
              <Sample state={s} />
              <span>
                {STATE_WORDS[s]}: <strong>{count(s)}</strong>
              </span>
            </li>
          ))}
        </ul>
        <p className="soft small">An answered question marked for review still counts when you submit.</p>
      </section>
    </>
  );
}
