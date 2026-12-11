import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import { CURVE_SCENES, type CurveFigure as Figure, type Question } from '@centum/content-schema/lite';
import { curveFigure, figureTexts } from '@centum/lab-render/figures';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { QuestionView } from '@/ui/play/QuestionView';
import { CurveFigure } from './CurveFigure';
import { FigureView } from './FigureView';

const figure: Figure = {
  type: 'curve',
  scene: 'stopping-frequency',
  params: { nu0: 5, nu0b: 7 },
  labels: { x: 'ν', y: 'V₀', nu0: 'ν₀', curve1: 'metal A', curve2: 'metal B', intercept: '−φ₀/e' },
  ariaSummary: 'Stopping potential against frequency for two metals: parallel straight lines.',
};

let question: Question;
beforeAll(async () => {
  const { pack } = await FIXTURE_CHAPTERS[0]!.load();
  question = { ...pack.handwritten[0]!, figure };
});
afterEach(cleanup);

describe('CurveFigure', () => {
  it('draws two axes with arrowheads, the two lines, and the dashed intercept extension', () => {
    const { container } = render(<CurveFigure figure={figure} />);
    expect(screen.getByRole('img', { name: figure.ariaSummary }).tagName.toLowerCase()).toBe('svg');
    expect(container.querySelectorAll('[data-part="axis"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-part="axis"] polygon')).toHaveLength(2);
    expect(container.querySelectorAll('[data-part="curve"]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-part="curve"][data-dashed="true"]')).toHaveLength(1);
  });

  it('prints exactly the labels the figure gives, and no tick numbers', () => {
    const { container } = render(<CurveFigure figure={figure} />);
    const printed = [...container.querySelectorAll('svg text')].map((t) => t.textContent);
    expect(printed.sort()).toEqual(figureTexts(curveFigure(figure)).sort());
    expect(printed.sort()).toEqual(Object.values(figure.labels).sort());
  });

  it('draws every scene without throwing', () => {
    for (const scene of Object.keys(CURVE_SCENES)) {
      const { container } = render(<CurveFigure figure={{ type: 'curve', scene, params: {}, labels: {}, ariaSummary: scene }} />);
      expect(container.querySelector('svg'), scene).toBeTruthy();
      cleanup();
    }
  });

  it('a figure it cannot draw renders a plain fallback (the summary and labels) instead of throwing', () => {
    const bad = { ...figure, scene: 'compton' } as Figure;
    const { container } = render(<CurveFigure figure={bad} />);
    expect(container.querySelector('svg')).toBeNull();
    expect(screen.getByText(figure.ariaSummary)).toBeTruthy();
    expect(screen.getByText('metal A')).toBeTruthy();
  });

  it('FigureView routes a curve figure here, and QuestionView shows it', () => {
    const { container } = render(<FigureView figure={figure} />);
    expect(container.querySelectorAll('[data-part="axis"]')).toHaveLength(2);
    cleanup();
    render(<QuestionView question={question} />);
    expect(screen.getByRole('img', { name: figure.ariaSummary })).toBeTruthy();
  });
});
