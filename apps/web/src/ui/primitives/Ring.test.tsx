import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Ring } from './Ring';

function progressDash(container: HTMLElement): number {
  const arc = container.querySelector('circle[data-part="progress"]');
  return Number((arc?.getAttribute('stroke-dasharray') ?? '').split(' ')[0]);
}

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
