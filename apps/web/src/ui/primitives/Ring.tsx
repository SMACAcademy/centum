import type { SubjectHue } from '@centum/progress-store';
import type { ReactNode } from 'react';

export type RingHue = 'primary' | SubjectHue | 'good' | 'warn';

interface RingBase {
  /** 0 to 100; values outside are clamped. */
  value: number;
  size: number;
  stroke: number;
  hue?: RingHue;
  /** Shown in the middle (e.g. the number). */
  children?: ReactNode;
}

/** A ring that measures something: read by screen readers as "label: value of 100". */
interface MeasureRing extends RingBase {
  /** What the ring measures, read with its value by screen readers. */
  label: string;
  decorative?: false;
}

/** A decorative ring (the brand mark): hidden from screen readers, with no role and no label (backlog M11). */
interface DecorativeRing extends RingBase {
  decorative: true;
  label?: never;
}

type RingProps = MeasureRing | DecorativeRing;

/** Centum's signature: a circle that fills towards 100 (design spec §1). */
export function Ring({ value, size, stroke, hue = 'primary', label, decorative, children }: RingProps) {
  const v = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = (v / 100) * c;
  const mid = size / 2;
  // Two half-circle arcs from 12 o'clock, clockwise, so the fill starts at the top with no transform.
  const arc = `M ${mid} ${mid - r} A ${r} ${r} 0 1 1 ${mid} ${mid + r} A ${r} ${r} 0 1 1 ${mid} ${mid - r}`;
  return (
    <span className="c-ring" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        {...(decorative ? { 'aria-hidden': true, focusable: false } : { role: 'img', 'aria-label': `${label}: ${Math.round(v)} of 100` })}
      >
        <circle data-part="track" cx={mid} cy={mid} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        {v > 0 && (
          <path
            data-part="progress"
            d={arc}
            fill="none"
            stroke={`var(--${hue})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${filled} ${c}`}
          />
        )}
      </svg>
      {children !== undefined && (
        <span className="c-ring-centre" aria-hidden="true">
          {children}
        </span>
      )}
    </span>
  );
}
