import type { ReactNode } from 'react';

export type RingHue = 'primary' | 'phy' | 'chem' | 'math' | 'bio' | 'good' | 'warn';

interface RingProps {
  /** 0 to 100; values outside are clamped. */
  value: number;
  size: number;
  stroke: number;
  hue?: RingHue;
  /** What the ring measures, read with its value by screen readers. */
  label: string;
  /** Shown in the middle (e.g. the number). */
  children?: ReactNode;
}

/** Centum's signature: a circle that fills towards 100 (design spec §1). */
export function Ring({ value, size, stroke, hue = 'primary', label, children }: RingProps) {
  const v = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = (v / 100) * c;
  return (
    <span className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${label}: ${Math.round(v)} of 100`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle
          data-part="progress"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`var(--${hue})`}
          strokeWidth={stroke}
          strokeLinecap={v > 0 ? 'round' : 'butt'}
          strokeDasharray={`${filled} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      {children !== undefined && (
        <span className="ring-centre" aria-hidden="true">
          {children}
        </span>
      )}
    </span>
  );
}
