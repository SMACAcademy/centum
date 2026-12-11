import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { LevelsFigure as Figure, Question } from '@centum/content-schema/lite';
import { figureTexts, levelsFigure } from '@centum/lab-render/figures';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { QuestionView } from '@/ui/play/QuestionView';
import { FigureView } from './FigureView';
import { LevelsFigure } from './LevelsFigure';

const figure: Figure = {
  type: 'levels',
  scene: 'hydrogen',
  params: { levels: 3, t1from: 3, t1to: 2 },
  labels: { n1: 'n = 1', n2: 'n = 2', n3: 'n = 3', E1: '−13.6 eV', E2: '−3.40 eV', t1: 'A' },
  ariaSummary: 'Hydrogen levels n = 1 to 3 and n = ∞, with a transition A from n = 3 to n = 2.',
};

let question: Question;
beforeAll(async () => {
  const { pack } = await FIXTURE_CHAPTERS[0]!.load();
  question = { ...pack.handwritten[0]!, figure };
});
afterEach(cleanup);

describe('LevelsFigure', () => {
  it('draws one line per level (∞ dashed) and one arrow per labelled transition', () => {
    const { container } = render(<LevelsFigure figure={figure} />);
    expect(screen.getByRole('img', { name: figure.ariaSummary }).tagName.toLowerCase()).toBe('svg');
    expect(container.querySelectorAll('[data-part="level"]')).toHaveLength(4);
    expect(container.querySelectorAll('[data-part="level"][data-dashed="true"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-part="transition"]')).toHaveLength(1);
  });

  it('prints exactly the labels the figure gives', () => {
    const { container } = render(<LevelsFigure figure={figure} />);
    const printed = [...container.querySelectorAll('svg text')].map((t) => t.textContent);
    expect(printed.sort()).toEqual(figureTexts(levelsFigure(figure)).sort());
    expect(printed.sort()).toEqual(['A', 'n = 1', 'n = 2', 'n = 3', '−13.6 eV', '−3.40 eV'].sort());
  });

  it('lists the printed labels for screen readers', () => {
    render(<LevelsFigure figure={figure} />);
    expect(screen.getByRole('list', { name: /labels in the diagram/i }).textContent).toContain('−3.40 eV');
  });

  it('a figure it cannot draw renders a plain fallback (the summary and labels) instead of throwing', () => {
    const bad = { ...figure, params: { t1from: 9, t1to: 1 } } as Figure;
    const { container } = render(<LevelsFigure figure={bad} />);
    expect(container.querySelector('svg')).toBeNull();
    expect(screen.getByText(figure.ariaSummary)).toBeTruthy();
    expect(screen.getByText('−13.6 eV')).toBeTruthy();
  });

  it('FigureView routes a levels figure here, and QuestionView shows it', () => {
    const { container } = render(<FigureView figure={figure} />);
    expect(container.querySelectorAll('[data-part="level"]')).toHaveLength(4);
    cleanup();
    render(<QuestionView question={question} />);
    expect(screen.getByRole('img', { name: figure.ariaSummary })).toBeTruthy();
  });
});
