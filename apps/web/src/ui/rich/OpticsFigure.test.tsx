import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { OpticsFigure as Figure, LessonBlock, Question } from '@centum/content-schema';
import { figureTexts, opticsFigure } from '@centum/lab-render/figures';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { QuestionView } from '@/ui/play/QuestionView';
import { FigureView } from './FigureView';
import { OpticsFigure } from './OpticsFigure';

const figure: Figure = {
  type: 'optics',
  scene: 'concave-mirror',
  params: { u: -30, f: -10, rays: 1 },
  labels: { object: 'O', F: 'F', u: '30 cm' },
  ariaSummary: 'An object 30 cm in front of a concave mirror of focal length 10 cm.',
};

let question: Question;
beforeAll(async () => {
  const { pack } = await FIXTURE_CHAPTERS[0]!.load();
  question = { ...pack.handwritten[0]!, figure };
});
afterEach(cleanup);

describe('OpticsFigure', () => {
  it('draws an SVG with the mirror, the object and the rays up to the mirror', () => {
    const { container } = render(<OpticsFigure figure={figure} />);
    const svg = screen.getByRole('img', { name: figure.ariaSummary });
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(container.querySelectorAll('[data-part="mirror"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-part="object"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-part="ray"]')).toHaveLength(2);
  });

  it('prints exactly the labels the figure gives, and draws no image for a "find v" figure', () => {
    const { container } = render(<OpticsFigure figure={figure} />);
    const printed = [...container.querySelectorAll('svg text')].map((t) => t.textContent);
    expect(printed.sort()).toEqual(figureTexts(opticsFigure(figure)).sort());
    expect(printed.sort()).toEqual(['30 cm', 'F', 'O']);
    expect(container.querySelector('[data-part="object"][data-image="true"]')).toBeNull();
  });

  it('draws a virtual image dashed', () => {
    const virtual: Figure = { ...figure, params: { u: -5, f: -10 }, labels: { image: 'I' } };
    const { container } = render(<OpticsFigure figure={virtual} />);
    const image = container.querySelector('[data-part="object"][data-image="true"]');
    expect(image?.getAttribute('data-virtual')).toBe('true');
    expect(image?.querySelector('.optics-virtual')).toBeTruthy();
  });

  it('lists the printed labels for screen readers', () => {
    render(<OpticsFigure figure={figure} />);
    expect(screen.getByRole('list', { name: /labels in the diagram/i }).textContent).toContain('30 cm');
  });

  it('an unknown scene renders a plain fallback (the summary and labels) instead of throwing', () => {
    const ghost = { ...figure, scene: 'ghost' } as Figure;
    const { container } = render(<OpticsFigure figure={ghost} />);
    expect(container.querySelector('svg')).toBeNull();
    expect(screen.getByText(figure.ariaSummary)).toBeTruthy();
    expect(screen.getByText('30 cm')).toBeTruthy();
  });

  it('draws every scene without throwing', () => {
    for (const scene of ['convex-lens', 'concave-lens', 'concave-mirror', 'convex-mirror', 'refraction-slab', 'tir', 'prism', 'ydse', 'single-slit']) {
      const { container } = render(<OpticsFigure figure={{ type: 'optics', scene, params: {}, labels: {}, ariaSummary: scene }} />);
      expect(container.querySelector('svg')).toBeTruthy();
      cleanup();
    }
  });
});

describe('FigureView dispatches on the figure type', () => {
  it('draws an optics figure, a circuit figure and a graph', () => {
    const blocks: Extract<LessonBlock, { type: 'figure' }>['figure'][] = [
      figure,
      { type: 'circuit', scene: 'cell-load', params: {}, labels: { E: '6 V' }, ariaSummary: 'A cell and a load.' },
      { type: 'graph', xLabel: 't', yLabel: 'x', xUnit: 's', yUnit: 'm', x: [0, 10], y: [0, 10], series: [{ label: 'x', points: [[0, 0], [10, 10]], style: 'solid' }], ariaSummary: 'A straight line.' },
    ];
    for (const f of blocks) {
      render(<FigureView figure={f} />);
      expect(screen.getByRole('img', { name: f.ariaSummary })).toBeTruthy();
      cleanup();
    }
  });

  it('QuestionView draws an optics figure with its aria summary', () => {
    render(<QuestionView question={question} />);
    expect(screen.getByRole('img', { name: figure.ariaSummary })).toBeTruthy();
  });
});
