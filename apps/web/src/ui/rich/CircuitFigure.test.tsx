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

  it('draws the AC symbols: a source as a circle with a sine, a coil of humps, a capacitor as two equal plates', () => {
    const lcr: Figure = { type: 'circuit', scene: 'lcr-series', params: {}, labels: { V: '220 V', I: 'i' }, ariaSummary: 'A series LCR circuit.' };
    const { container } = render(<CircuitFigure figure={lcr} />);
    const source = container.querySelector('[data-part="ac-source"]');
    expect(source?.querySelector('circle')).toBeTruthy();
    expect(source?.querySelector('.circuit-sine')).toBeTruthy();
    expect((container.querySelector('[data-part="inductor"] path')?.getAttribute('d') ?? '').match(/A/g)).toHaveLength(4);
    const plates = [...container.querySelectorAll('[data-part="capacitor"] .circuit-plate')];
    expect(plates).toHaveLength(2);
    const length = (l: Element) => Math.hypot(Number(l.getAttribute('x2')) - Number(l.getAttribute('x1')), Number(l.getAttribute('y2')) - Number(l.getAttribute('y1')));
    expect(length(plates[0]!)).toBe(length(plates[1]!));
    expect(container.querySelectorAll('[data-part="arrow"]')).toHaveLength(1);
    const printed = [...container.querySelectorAll('svg text')].map((t) => t.textContent);
    expect(printed.sort()).toEqual(['220 V', 'i']);
  });

  it('draws a transformer core and a labelled voltage span', () => {
    const t: Figure = { type: 'circuit', scene: 'transformer', params: {}, labels: { Vs: 'Vs' }, ariaSummary: 'A transformer.' };
    const { container } = render(<CircuitFigure figure={t} />);
    expect(container.querySelectorAll('[data-part="core"] line')).toHaveLength(2);
    expect(container.querySelectorAll('[data-part="inductor"]')).toHaveLength(2);
    expect(container.querySelector('[data-part="span"]')?.textContent).toBe('Vs');
  });

  it('draws a capacitor network: two equal plates per capacitor, and a battery with a switch and a labelled slab (plan 2C)', () => {
    const series: Figure = { type: 'circuit', scene: 'cap-series', params: {}, labels: { C1: '2 μF', E: '12 V' }, ariaSummary: 'Three capacitors in series.' };
    const { container } = render(<CircuitFigure figure={series} />);
    expect(container.querySelectorAll('[data-part="capacitor"]')).toHaveLength(3);
    expect([...container.querySelectorAll('svg text')].map((t) => t.textContent).sort()).toEqual(['12 V', '2 μF']);
    cleanup();
    const open: Figure = { type: 'circuit', scene: 'cap-battery', params: { closed: 0 }, labels: { K: 'K = 3', S: 'S' }, ariaSummary: 'A capacitor and a battery with the switch open.' };
    const second = render(<CircuitFigure figure={open} />).container;
    expect(second.querySelector('[data-part="switch"]')?.getAttribute('data-closed')).toBe('false');
    expect(second.querySelector('[data-part="dielectric"] rect')).toBeTruthy();
    expect([...second.querySelectorAll('svg text')].map((t) => t.textContent).sort()).toEqual(['K = 3', 'S']);
  });

  it('draws diodes as a triangle and a bar, and terminals only when labelled (plan 2D)', () => {
    const half: Figure = { type: 'circuit', scene: 'half-wave', params: {}, labels: { D: 'D', RL: 'R_L', X: 'X' }, ariaSummary: 'A half-wave rectifier.' };
    const { container } = render(<CircuitFigure figure={half} />);
    const diode = container.querySelector('[data-part="diode"]');
    expect(diode?.querySelector('polygon')).toBeTruthy();
    expect(diode?.querySelectorAll('line').length).toBeGreaterThanOrEqual(1);
    expect(container.querySelectorAll('[data-part="terminal"]')).toHaveLength(1);
    expect([...container.querySelectorAll('svg text')].map((t) => t.textContent).sort()).toEqual(['D', 'R_L', 'X']);
    cleanup();
    const full: Figure = { type: 'circuit', scene: 'full-wave', params: {}, labels: {}, ariaSummary: 'A centre-tap full-wave rectifier.' };
    const second = render(<CircuitFigure figure={full} />).container;
    expect(second.querySelectorAll('[data-part="diode"]')).toHaveLength(2);
    expect(second.querySelectorAll('svg text')).toHaveLength(0);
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
