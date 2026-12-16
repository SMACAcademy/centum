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
beforeAll(async () => {
  const { pack } = await CHAPTERS.find((c) => c.id === 'phy12-01')!.load();
  spec = pack.labs!.find((l) => l.id === 'phy12-01.lab.fields')! as LabSpec;
  lab = await LAB_MODELS[spec.simulation.model]!();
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
