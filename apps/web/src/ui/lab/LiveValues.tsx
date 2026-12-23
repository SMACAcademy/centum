// Ported from Lumen apps/web/components/lab/LiveValues.tsx@2f04f77. Centum: restyled on tokens; the role colour is a
// side bar only (text stays in ink), and the polite announcement speaks at most once a second (plan 1C §8.5).
'use client';

import type { LabSpec, Mode, Quantity } from '@centum/lab';
import { useEffect, useRef, useState } from 'react';
import { LabSymbol, RaisedText } from './LabSymbol';
import { formatQuantity } from './format';
import { useLab } from './lab-context';
import { useLabSelector, useLabSnapshot } from './useLabSession';

/** The shortest gap between two announcements, ms. */
export const ANNOUNCE_GAP_MS = 1000;

/** Hover and focus handlers that emphasise a quantity's layer in the drawing. */
export function useHighlight(quantity: Quantity | undefined) {
  const { dispatch } = useLab();
  const layer = quantity?.highlight ?? null;
  return {
    onMouseEnter: () => layer && dispatch({ type: 'setHighlight', layer }),
    onMouseLeave: () => layer && dispatch({ type: 'setHighlight', layer: null }),
    onFocus: () => layer && dispatch({ type: 'setHighlight', layer }),
    onBlur: () => layer && dispatch({ type: 'setHighlight', layer: null }),
  };
}

/** The quantities a mode reads out: the ones it names, or all of them. A lab with several scenes names each scene's own. */
export function modeQuantities(spec: LabSpec, mode: Mode): Quantity[] {
  return mode.quantities ? spec.quantities.filter((q) => mode.quantities!.includes(q.id)) : spec.quantities;
}

/** The big, always-visible readouts. */
export function LiveValues() {
  const { spec, mode } = useLab();
  const headline = modeQuantities(spec, mode).filter((q) => q.headline);
  return (
    <>
      <div className="lab-values" aria-label="Live values" role="group">
        {headline.map((q) => (
          <HeadlineValue key={q.id} quantity={q} />
        ))}
      </div>
      <ValueAnnouncer quantities={headline} />
    </>
  );
}

/**
 * Screen-reader announcement of the headline values. Silent while playing (sixty updates a second would be noise);
 * otherwise it speaks a change at once, then at most once a second with the latest values.
 */
function ValueAnnouncer({ quantities }: { quantities: Quantity[] }) {
  const { session, ui } = useLab();
  const message = useLabSelector(session, (snap) => (snap.playback.playing ? '' : quantities.map((q) => `${q.symbol} = ${formatQuantity(q, snap.results, ui.angleUnit)}`).join(', ')));
  const [spoken, setSpoken] = useState('');
  const baseline = useRef(message);
  const lastAt = useRef(Number.NEGATIVE_INFINITY);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    // Nothing to say while playing, or before the learner has changed anything.
    if (!message || message === baseline.current) return;
    const say = () => {
      lastAt.current = Date.now();
      baseline.current = message;
      setSpoken(message);
    };
    const wait = lastAt.current + ANNOUNCE_GAP_MS - Date.now();
    if (wait <= 0) say();
    else timer.current = setTimeout(say, wait);
  }, [message]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true" data-testid="lab-announcer">
      {spoken}
    </p>
  );
}

function HeadlineValue({ quantity }: { quantity: Quantity }) {
  const { session, ui, mode } = useLab();
  const snap = useLabSnapshot(session);
  const handlers = useHighlight(quantity);
  // Dim a reading whose layer the current mode does not show.
  const hidden = quantity.highlight !== undefined && !mode.layers.includes(quantity.highlight);
  return (
    <div tabIndex={quantity.highlight ? 0 : undefined} {...handlers} title={quantity.meaning} className={`lab-value${hidden ? ' lab-dim' : ''}`} style={{ '--role': `var(--lab-${quantity.color})` } as React.CSSProperties}>
      <div className="lab-value-name">
        <span className="lab-symbol"><LabSymbol text={quantity.symbol} /></span> <span className="soft small">{quantity.name}</span>
      </div>
      <div className={quantity.format.kind === 'label' ? 'lab-value-words' : 'lab-value-number'}><RaisedText text={formatQuantity(quantity, snap.results, ui.angleUnit)} /></div>
    </div>
  );
}

/** Secondary measurements, from the spec's other quantities. */
export function ResultsPanel() {
  const { spec, session, ui, mode } = useLab();
  const snap = useLabSnapshot(session);
  const others = modeQuantities(spec, mode).filter((q) => !q.headline);
  if (others.length === 0) return null;
  return (
    <dl className="lab-results" aria-label="Measurements">
      {others.map((q) => (
        <ResultRow key={q.id} quantity={q} value={formatQuantity(q, snap.results, ui.angleUnit)} />
      ))}
    </dl>
  );
}

function ResultRow({ quantity, value }: { quantity: Quantity; value: string }) {
  const handlers = useHighlight(quantity);
  return (
    <div tabIndex={quantity.highlight ? 0 : undefined} {...handlers} title={quantity.meaning} className="lab-result">
      <dt>
        <span className="lab-symbol"><LabSymbol text={quantity.symbol} /></span> <span className="soft small">{quantity.name}</span>
      </dt>
      <dd><RaisedText text={value} /></dd>
    </div>
  );
}
