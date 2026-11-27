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
});
