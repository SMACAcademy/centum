'use client';

import { useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface RadioOption<T extends string> {
  id: T;
  children: ReactNode;
}

interface RadioGroupProps<T extends string> {
  label: string;
  options: RadioOption<T>[];
  value: T | null;
  onChange(id: T): void;
  disabled?: boolean;
  className?: string;
  optionClassName?(checked: boolean): string;
}

const NEXT = new Set(['ArrowDown', 'ArrowRight']);
const PREVIOUS = new Set(['ArrowUp', 'ArrowLeft']);

/**
 * A WAI-ARIA radio group of buttons (backlog 1B): one tab stop (the chosen option, or the first when none is), arrow
 * keys move to the next or previous option and choose it, wrapping at the ends, and Home and End go to the first and
 * last. Space or Enter on an option chooses it, as any button.
 */
export function RadioGroup<T extends string>({ label, options, value, onChange, disabled, className, optionClassName }: RadioGroupProps<T>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const chosen = options.findIndex((o) => o.id === value);
  const tabStop = chosen >= 0 ? chosen : 0;

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (disabled || options.length === 0) return;
    const n = options.length;
    const to = NEXT.has(e.key) ? (i + 1) % n : PREVIOUS.has(e.key) ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    onChange(options[to]!.id);
    buttons.current[to]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={label} className={className}>
      {options.map((o, i) => (
        <button
          key={o.id}
          ref={(el) => {
            buttons.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          tabIndex={i === tabStop ? 0 : -1}
          disabled={disabled}
          className={optionClassName?.(value === o.id)}
          onClick={() => onChange(o.id)}
          onKeyDown={(e) => onKeyDown(e, i)}
        >
          {o.children}
        </button>
      ))}
    </div>
  );
}
