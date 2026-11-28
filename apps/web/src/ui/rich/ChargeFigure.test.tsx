import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { ChargeFigure as Figure, Question } from '@centum/content-schema/lite';
import { chargeFigure, figureTexts } from '@centum/lab-render/figures';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { QuestionView } from '@/ui/play/QuestionView';
import { ChargeFigure } from './ChargeFigure';
import { FigureView } from './FigureView';

const figure: Figure = {
  type: 'charges',
  scene: 'triangle',
  params: { s1: 1, s2: -1, s3: 1 },
  labels: { q1: '+2 μC', q2: '−2 μC', q3: '+2 μC', a: '10 cm' },
  ariaSummary: 'Three charges at the corners of an equilateral triangle of side 10 cm.',
};

let question: Question;
beforeAll(async () => {
  const { pack } = await FIXTURE_CHAPTERS[0]!.load();
  question = { ...pack.handwritten[0]!, figure };
});
afterEach(cleanup);

describe('ChargeFigure', () => {
  it('draws an SVG with one circle per charge, signed by its param', () => {
    const { container } = render(<ChargeFigure figure={figure} />);
    const svg = screen.getByRole('img', { name: figure.ariaSummary });
    expect(svg.tagName.toLowerCase()).toBe('svg');
    const charges = [...container.querySelectorAll('[data-part="charge"]')];
    expect(charges).toHaveLength(3);
    expect(charges.map((c) => c.getAttribute('data-sign'))).toEqual(['1', '-1', '1']);
  });

  it('prints exactly the labels the figure gives (a sign is drawn, not printed), and no arrow it was not given', () => {
    const { container } = render(<ChargeFigure figure={figure} />);
    const printed = [...container.querySelectorAll('svg text')].map((t) => t.textContent);
    expect(printed.sort()).toEqual(figureTexts(chargeFigure(figure)).sort());
    expect(printed.sort()).toEqual(['+2 μC', '+2 μC', '10 cm', '−2 μC']);
    expect(container.querySelector('[data-part="vector"]')).toBeNull();
  });

  it('draws a labelled force arrow and a dipole in a uniform field', () => {
    const force = render(<ChargeFigure figure={{ ...figure, labels: { ...figure.labels, F: 'F' } }} />).container;
    expect(force.querySelectorAll('[data-part="vector"]')).toHaveLength(1);
    cleanup();
    const dipole: Figure = { type: 'charges', scene: 'dipole', params: { tilt: 30 }, labels: { E0: 'E', theta: '30°', p: 'p' }, ariaSummary: 'A dipole at 30° to a uniform field.' };
    const { container } = render(<ChargeFigure figure={dipole} />);
    expect(container.querySelectorAll('[data-part="field"] line').length).toBeGreaterThan(1);
    expect(container.querySelector('[data-part="angle"]')).toBeTruthy();
    expect(container.querySelectorAll('[data-part="vector"]')).toHaveLength(1);
  });

  it('lists the printed labels for screen readers', () => {
    render(<ChargeFigure figure={figure} />);
    expect(screen.getByRole('list', { name: /labels in the diagram/i }).textContent).toContain('10 cm');
  });

  it('an unknown scene renders a plain fallback (the summary and labels) instead of throwing', () => {
    const ghost = { ...figure, scene: 'hexagon' } as Figure;
    const { container } = render(<ChargeFigure figure={ghost} />);
    expect(container.querySelector('svg')).toBeNull();
    expect(screen.getByText(figure.ariaSummary)).toBeTruthy();
    expect(screen.getByText('10 cm')).toBeTruthy();
  });

  it('draws every scene without throwing', () => {
    for (const scene of ['line', 'triangle', 'square', 'dipole']) {
      const { container } = render(<ChargeFigure figure={{ type: 'charges', scene, params: {}, labels: {}, ariaSummary: scene }} />);
      expect(container.querySelector('svg')).toBeTruthy();
      cleanup();
    }
  });

  it('FigureView routes a charge figure here, and QuestionView shows it', () => {
    const { container } = render(<FigureView figure={figure} />);
    expect(container.querySelectorAll('[data-part="charge"]')).toHaveLength(3);
    cleanup();
    render(<QuestionView question={question} />);
    expect(screen.getByRole('img', { name: figure.ariaSummary })).toBeTruthy();
  });
});
