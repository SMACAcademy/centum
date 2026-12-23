import { describe, expect, it } from 'vitest';
import { LAB_MODELS } from './registry';

describe('LAB_MODELS', () => {
  it('registers the circuit lab, the two optics labs (plan 2A Task 1), the four magnetism, induction and AC labs (plan 2B Task 2), the two electrostatics labs (plan 2C Task 1) and the four modern-physics labs (plan 2D Task 1) the three XI-3 motion-in-a-plane labs the XI-2 straight-line lab the two XI-4 laws-of-motion labs the two XI-5 work-energy labs the three XI-6 rotation labs the two XI-7 gravitation labs the two XI-8 elasticity labs the two XI-9 fluids labs the two XI-10 heat labs the two XI-11 thermodynamics labs the two XI-12 kinetic-theory labs the two XI-13 oscillation labs and the two XI-14 wave labs', () => {
    expect(Object.keys(LAB_MODELS).sort()).toEqual([
      'accircuit',
      'capacitor',
      'cmass',
      'collisions',
      'dccircuit',
      'efield',
      'energy-track',
      'flow',
      'fluids',
      'forces-block',
      'gasbox',
      'gasprocess',
      'heatengine',
      'heatflow',
      'hydrogen',
      'induction',
      'kinematics-1d',
      'lorentz',
      'magmatter',
      'materials',
      'moduli',
      'molecules',
      'nucleus',
      'orbitfield',
      'orbits',
      'pendulum',
      'photoelectric',
      'projectile',
      'pulleys',
      'rayoptics',
      'relmotion',
      'rolling',
      'rotation',
      'semiconductor',
      'sound',
      'spring',
      'thermal',
      'vector-2d',
      'wave',
      'waveoptics',
    ]);
  });

  it.each(Object.keys(LAB_MODELS))('%s loads a model and a renderer of that id', async (id) => {
    const lab = await LAB_MODELS[id]!();
    expect(lab.model.id).toBe(id);
    expect(lab.renderer.id).toBe(id);
  }, 30_000); // a lab module's first import is a cold transform, slow when the whole suite runs in parallel
});

describe('lab markers (plan 2B Task 1)', () => {
  it.each(Object.keys(LAB_MODELS))('%s carries its build marker in the object the registry returns', async (id) => {
    expect((await LAB_MODELS[id]!()).marker).toBe(`__labModule:${id}`);
  });
});
