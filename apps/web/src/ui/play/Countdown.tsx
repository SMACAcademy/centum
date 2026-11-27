'use client';

/** The challenge clock (master prompt §7.2): seconds left, read out politely when it reaches 10. */
export function Countdown({ remainingMs }: { remainingMs: number }) {
  const seconds = Math.max(0, Math.ceil(remainingMs / 1000));
  return (
    <p className={seconds <= 10 ? 'countdown low' : 'countdown'} aria-live={seconds <= 10 ? 'polite' : 'off'}>
      <span className="label">Time left</span> <span className="countdown-value">{seconds}s</span>
    </p>
  );
}
