import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Ring } from './Ring';

function progressDash(container: HTMLElement): number {
  const arc = container.querySelector('[data-part="progress"]');
  return Number((arc?.getAttribute('stroke-dasharray') ?? '').split(' ')[0]);
}

describe('Ring drawing', () => {
  // The arc starts at 12 o'clock from its own path, so no rotation (and no transform maths) is needed.
  // (The black square once seen around rings came from a class-name clash with Tailwind's `ring` utility; the
  // end-to-end test "progress rings draw no box outline" pins that.)
  it('uses no transform anywhere', () => {
    const { container } = render(<Ring value={40} size={120} stroke={12} label="Progress" />);
    expect(container.querySelectorAll('[transform]')).toHaveLength(0);
  });

  it('starts the progress arc at 12 o clock', () => {
    const { container } = render(<Ring value={40} size={120} stroke={12} label="Progress" />);
    const d = container.querySelector('path[data-part="progress"]')?.getAttribute('d') ?? '';
    expect(d.replace(/\s+/g, ' ').trim().startsWith('M 60 6 ')).toBe(true);
  });

  it('draws the track in the line colour so it shows on grey cards too', () => {
    const { container } = render(<Ring value={40} size={120} stroke={12} label="Progress" />);
    expect(container.querySelector('[data-part="track"]')?.getAttribute('stroke')).toBe('var(--line)');
  });
});

describe('Ring', () => {
  it('labels the ring with its value for screen readers', () => {
    const { container } = render(<Ring value={68} size={120} stroke={12} label="Chapter Full-Marks progress" />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toContain('68');
  });

  it('fills the arc in proportion to the value', () => {
    const { container } = render(<Ring value={68} size={120} stroke={12} label="Progress" />);
    const r = (120 - 12) / 2;
    expect(progressDash(container)).toBeCloseTo(0.68 * 2 * Math.PI * r, 0);
  });

  it('clamps values outside 0 to 100', () => {
    const over = render(<Ring value={140} size={100} stroke={10} label="Over" />);
    const under = render(<Ring value={-5} size={100} stroke={10} label="Under" />);
    const full = 2 * Math.PI * 45;
    expect(progressDash(over.container)).toBeCloseTo(full, 0);
    expect(progressDash(under.container)).toBe(0);
    expect(over.container.querySelector('svg')?.getAttribute('aria-label')).toContain('100');
  });
});

describe('decorative Ring (backlog M11)', () => {
  it('is hidden from screen readers, with no role and no label', () => {
    const { container } = render(<Ring decorative value={88} size={30} stroke={5} />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('role')).toBeNull();
    expect(svg.getAttribute('aria-label')).toBeNull();
    expect(container.querySelector('[data-part="progress"]')).not.toBeNull();
  });
});
