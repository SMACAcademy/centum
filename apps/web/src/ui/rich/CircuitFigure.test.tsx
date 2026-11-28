import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { CircuitFigure as Figure, Question } from '@centum/content-schema';
import { circuitFigure, figureTexts } from '@centum/lab-render/figures';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { QuestionView } from '@/ui/play/QuestionView';
import { CircuitFigure } from './CircuitFigure';

const figure: Figure = {
  type: 'circuit',
  scene: 'cell-load',
  params: {},
  labels: { E: '6 V', r: '1 Ω' },
  ariaSummary: 'A cell of EMF 6 V and internal resistance 1 ohm drives a load R.',
};

let question: Question;
beforeAll(async () => {
  const { pack } = await FIXTURE_CHAPTERS[0]!.load();
  question = { ...pack.handwritten[0]!, figure };
});
afterEach(cleanup);

describe('CircuitFigure', () => {
  it('draws an SVG that scales to its box, with each part of the scene', () => {
    const { container } = render(<CircuitFigure figure={figure} />);
    const svg = screen.getByRole('img', { name: figure.ariaSummary });
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(svg.getAttribute('viewBox')).toBe('0 0 320 220');
    // cell-load: two resistors (r and R) and one cell.
    expect(container.querySelectorAll('[data-part="resistor"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-part="cell"]')).toHaveLength(1);
  });

  it('prints exactly the labels the figure gives, so it never shows a value it was not given', () => {
    const { container } = render(<CircuitFigure figure={figure} />);
    const printed = [...container.querySelectorAll('svg text')].map((t) => t.textContent);
    expect(printed.sort()).toEqual(figureTexts(circuitFigure(figure)).sort());
    expect(printed).toContain('6 V');
    expect(printed).not.toContain('R');
  });

  it('draws a cell as a long (+) plate and a short plate', () => {
    const { container } = render(<CircuitFigure figure={figure} />);
    const plates = [...container.querySelectorAll('[data-part="cell"] .circuit-plate')];
    expect(plates).toHaveLength(2);
    const length = (l: Element) => Math.hypot(Number(l.getAttribute('x2')) - Number(l.getAttribute('x1')), Number(l.getAttribute('y2')) - Number(l.getAttribute('y1')));
    expect(length(plates[0]!)).not.toBe(length(plates[1]!));
  });

  it('lists the printed labels for screen readers', () => {
    render(<CircuitFigure figure={figure} />);
    expect(screen.getByRole('list', { name: /labels in the diagram/i }).textContent).toContain('6 V');
  });

  it('draws a meter as a circle with its letter, and a node as a dot with its letter', () => {
    const wheatstone: Figure = { type: 'circuit', scene: 'wheatstone', params: {}, labels: {}, ariaSummary: 'A Wheatstone bridge.' };
    const { container } = render(<CircuitFigure figure={wheatstone} />);
    const meter = container.querySelector('[data-part="meter"]');
    expect(meter?.querySelector('circle')).toBeTruthy();
    expect(meter?.textContent).toBe('G');
    expect(container.querySelectorAll('[data-part="node"] circle').length).toBeGreaterThan(0);
  });

  it('an unknown scene renders a plain fallback (the summary and labels) instead of throwing', () => {
    const ghost = { type: 'circuit', scene: 'ghost', params: {}, labels: { E: '6 V' }, ariaSummary: 'A cell drives a load.' } as unknown as Figure;
    const { container } = render(<CircuitFigure figure={ghost} />);
    expect(container.querySelector('svg')).toBeNull();
    expect(screen.getByText('A cell drives a load.')).toBeTruthy();
    expect(screen.getByText('6 V')).toBeTruthy();
  });
});

describe('QuestionView', () => {
  it('QuestionView draws a circuit figure with its aria summary', () => {
    render(<QuestionView question={question} />);
    expect(screen.getByRole('img', { name: figure.ariaSummary })).toBeTruthy();
  });
});
