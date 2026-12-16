import './ProgressBar.css';

/** Past this many steps, one segment per step would shrink to dots on a 320 px phone, so the bar is drawn whole. */
const MAX_STEP_SEGMENTS = 24;

export interface ProgressBarProps {
  /** Steps done (or the step reached); clamped to 0..max. */
  value: number;
  /** Steps in all. */
  max: number;
  /** What the bar measures, read by screen readers ("Progress through the level"). */
  label: string;
  /** How screen readers read the value ("Step 2 of 5"); without it they read the number. */
  valueText?: string;
  /**
   * Segment sizes, summing to `max` (a lesson's concepts, say). Without them the bar has one segment per step, or one
   * continuous segment past 24 steps.
   */
  groups?: number[];
}

/** A segmented progress bar (plan Phase A, W4 Task 2): a styled `role="progressbar"` in place of the native <progress>. */
export function ProgressBar({ value, max, label, valueText, groups }: ProgressBarProps) {
  const total = Math.max(0, max);
  const v = Math.min(total, Math.max(0, Number.isFinite(value) ? value : 0));
  const sizes = groups && groups.length > 0 ? groups : total <= MAX_STEP_SEGMENTS ? Array.from({ length: total }, () => 1) : [total];
  let start = 0;
  const segments = sizes.map((size) => {
    const share = size > 0 ? Math.min(1, Math.max(0, (v - start) / size)) : 0;
    start += size;
    return share;
  });
  return (
    <div
      className="progress-bar"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={v}
      {...(valueText ? { 'aria-valuetext': valueText } : {})}
    >
      {segments.map((share, i) => (
        <span key={i} className="progress-bar-seg" style={{ flexGrow: sizes[i] }}>
          <span data-part="fill" className="progress-bar-fill" style={{ width: `${Math.round(share * 1000) / 10}%` }} />
        </span>
      ))}
    </div>
  );
}
