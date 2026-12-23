import type { GraphFigure as Graph } from '@centum/content-schema';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GraphFigure } from './GraphFigure';

const figure: Graph = {
  type: 'graph',
  xLabel: 'Time',
  yLabel: 'Distance',
  xUnit: 's',
  yUnit: 'm',
  x: [0, 10],
  y: [0, 100],
  series: [
    { label: 'Car', points: [[0, 0], [10, 100]], style: 'solid' },
    { label: 'Bike', points: [[0, 0], [10, 50]], style: 'dashed' },
  ],
  ariaSummary: 'Two straight lines from the origin; the car covers 100 m and the bike 50 m in 10 s.',
};

describe('GraphFigure', () => {
  afterEach(cleanup);

  it('draws one path per series', () => {
    const { container } = render(<GraphFigure figure={figure} />);
    expect(container.querySelectorAll('path[data-series]')).toHaveLength(2);
  });

  it('uses its summary as the accessible name', () => {
    const { container } = render(<GraphFigure figure={figure} />);
    expect(container.querySelector('svg')?.getAttribute('role')).toBe('img');
    expect(container.querySelector('svg')?.getAttribute('aria-label')).toBe(figure.ariaSummary);
  });

  it('labels the axes with their units', () => {
    const { container } = render(<GraphFigure figure={figure} />);
    expect(container.textContent).toContain('Time (s)');
    expect(container.textContent).toContain('Distance (m)');
  });

  it('draws a dashed series with a dash pattern', () => {
    const { container } = render(<GraphFigure figure={figure} />);
    const dashed = container.querySelector('path[data-series="Bike"]');
    expect(dashed?.getAttribute('stroke-dasharray')).toBeTruthy();
    expect(container.querySelector('path[data-series="Car"]')?.getAttribute('stroke-dasharray')).toBeNull();
  });

  it('writes a plain 0 where an axis passes through zero, with a true minus sign, and draws the zero lines', () => {
    for (const X of [0.02, 0.05, 0.1, 0.2]) {
      const across: Graph = { ...figure, x: [-1.5 * X, 1.5 * X], y: [-10, 10], gridStep: [X / 2, 5] };
      const { container } = render(<GraphFigure figure={across} />);
      const marks = [...container.querySelectorAll('.graph-tick')].map((t) => t.textContent);
      expect(marks).toHaveLength(7 + 5);
      expect(marks.slice(0, 7)).toEqual([-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map((k) => String(Number((k * X).toPrecision(6))).replace('-', '−')));
      expect(container.querySelectorAll('[data-zero]')).toHaveLength(2);
      cleanup();
    }
    expect(render(<GraphFigure figure={figure} />).container.querySelectorAll('[data-zero]')).toHaveLength(0);
  });
});
