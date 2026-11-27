// Ported from Lumen apps/web/components/lab/ModeSwitch.tsx@2f04f77. Centum: toggle buttons (aria-pressed) on tokens;
// a mode's swatches keep their dash pattern, so modes are never told apart by colour alone.
'use client';

import type { Mode } from '@centum/lab';
import { useLab } from './lab-context';

export function ModeSwitch() {
  const { spec, ui, dispatch, emit } = useLab();
  if (spec.modes.length < 2) return null;
  return (
    <div role="group" aria-label="What to show" className="lab-seg lab-modes">
      {spec.modes.map((m) => (
        <button
          key={m.id}
          type="button"
          aria-pressed={ui.mode === m.id}
          title={m.description}
          className="lab-seg-btn"
          onClick={() => {
            dispatch({ type: 'setMode', mode: m.id });
            emit(`mode:${m.id}`);
          }}
        >
          {m.swatches && m.swatches.length > 0 && <ModeSwatches swatches={m.swatches} />}
          {m.label}
        </button>
      ))}
    </div>
  );
}

function ModeSwatches({ swatches }: { swatches: NonNullable<Mode['swatches']> }) {
  return (
    <span aria-hidden="true" className="lab-swatches">
      {swatches.map((s, i) => (
        <span key={i} className={`lab-swatch lab-swatch-${s.dash}`} style={{ '--role': `var(--lab-${s.color})` } as React.CSSProperties} />
      ))}
    </span>
  );
}
