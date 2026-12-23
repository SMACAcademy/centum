import { CHAPTERS } from '@centum/content';
import type { LabSpec } from '@centum/content-schema';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { LabView } from './LabView';
import { LAB_MODELS, type LabModule } from './registry';
import { stubCanvas } from './testing';

/** Phase A W1 Task 1: the XII-1 dipole angle is stored in degrees, shows as stored, and its slider reaches 180°. */
let spec: LabSpec;
let lab: LabModule;
let orbits: LabSpec;
let orbitsLab: LabModule;
beforeAll(async () => {
  const { pack } = await CHAPTERS.find((c) => c.id === 'phy12-01')!.load();
  spec = pack.labs!.find((l) => l.id === 'phy12-01.lab.fields')! as LabSpec;
  lab = await LAB_MODELS[spec.simulation.model]!();
  orbits = (await CHAPTERS.find((c) => c.id === 'phy11-07')!.load()).pack.labs!.find((l) => l.id === 'phy11-07.lab.orbits')! as LabSpec;
  orbitsLab = await LAB_MODELS[orbits.simulation.model]!();
  stubCanvas();
}, 30_000);
beforeEach(() => document.documentElement.setAttribute('data-motion', 'reduce'));
afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute('data-motion');
});

const dipoleSlider = () => screen.getByRole('slider', { name: /angle of the dipole to the field/i }) as HTMLInputElement;

describe('a degree-stored angle control (XII-1 dipole θ)', () => {
  it('announces its stored value, 60°, not the value read as radians', () => {
    render(<LabView spec={spec} lab={lab} initialTab="play" />);
    expect(dipoleSlider().getAttribute('aria-valuetext')).toBe('60°');
  });

  it('its slider reaches its last value, 180°', () => {
    render(<LabView spec={spec} lab={lab} initialTab="play" />);
    expect(dipoleSlider().max).toBe('180');
  });

  it('its preset chips show the angles as written', () => {
    render(<LabView spec={spec} lab={lab} initialTab="play" />);
    for (const text of ['30°', '180°']) expect(screen.getAllByRole('button', { name: text }).length).toBeGreaterThan(0);
  });
});

describe('a mode that lists its variables (XI-3, 23 Dec)', () => {
  it('shows only those variables', () => {
    const [first, ...rest] = spec.variables;
    const modes = spec.modes.map((m, i) => (i === 0 ? { ...m, variables: [first!.id] } : m));
    const { container } = render(<LabView spec={{ ...spec, modes }} lab={lab} initialTab="play" initialMode={spec.modes[0]!.id} />);
    const names = [...container.querySelectorAll('.lab-var-name')].map((n) => n.textContent);
    expect(names).toContain(first!.name);
    for (const v of rest) expect(names).not.toContain(v.name);
  });
});

describe('a mode that lists its readouts (XI-2, 23 Dec)', () => {
  it('shows only those quantities in the live values', () => {
    const headline = spec.quantities.filter((q) => q.headline);
    const [kept, ...dropped] = headline;
    const modes = spec.modes.map((m, i) => (i === 0 ? { ...m, quantities: [kept!.id] } : m));
    const { container } = render(<LabView spec={{ ...spec, modes }} lab={lab} initialTab="play" initialMode={spec.modes[0]!.id} />);
    const values = container.querySelector('.lab-values')!.textContent ?? '';
    expect(values).toContain(kept!.name);
    for (const q of dropped) expect(values).not.toContain(q.name);
  });
});

describe('a readout made of words (XI-8, 23 Dec)', () => {
  it('is set as words, not in the large figures, so a phrase does not stack up in its card', () => {
    const { container } = render(<LabView spec={orbits} lab={orbitsLab} initialTab="play" initialMode="launch" />);
    expect([...container.querySelectorAll('.lab-value-words')].map((e) => e.textContent)).toEqual(['an ellipse']);
    expect(container.querySelectorAll('.lab-value-number').length).toBeGreaterThan(1);
  });
});

describe('exam form items that name their modes (XI-4, 23 Dec)', () => {
  it('shows a mode only its own items and the shared ones', () => {
    const [first, second] = spec.modes;
    const examForm = [
      { title: 'Shared', md: 'everywhere' },
      { title: 'Formula', md: 'first scene', modes: [first!.id] },
      { title: 'Formula', md: 'second scene', modes: [second!.id] },
    ];
    const { container } = render(<LabView spec={{ ...spec, examForm }} lab={lab} initialTab="play" initialMode={first!.id} />);
    const exam = container.querySelector('.lab-exam')!.textContent ?? '';
    expect(exam).toContain('everywhere');
    expect(exam).toContain('first scene');
    expect(exam).not.toContain('second scene');
  });
});
