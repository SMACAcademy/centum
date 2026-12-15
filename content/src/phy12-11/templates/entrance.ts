import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { photonMomentum, photonRate } from '@centum/modern-sim';
import { C, CHAPTER, ENTRANCE, agrees, given, numeric, readNumbers, show } from './kit';
import { einsteinEntrance } from './einstein';

/**
 * Entrance extras (content-plan §3.3): the force of a light beam on a surface, from the photons' momentum. Not in
 * the CBSE text, so tagged JEE only and kept off every CBSE level. Verified by counting photons a second with
 * @centum/modern-sim and adding up the momentum each one hands over (once when absorbed, twice when reflected).
 */

export const lightForce: Template<NumericQuestion> = {
  id: `${CHAPTER}.light-force`,
  chapterId: CHAPTER,
  conceptId: 'radiation-pressure',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    const P = rng.pick([3, 6, 9, 12, 15, 30, 45, 60] as const);
    const surface = rng.pick(['absorbs', 'reflects'] as const);
    const factor = surface === 'absorbs' ? 1 : 2;
    const F = (factor * P) / C;
    return numeric({
      prompt: `A parallel beam of light of power ${P} W falls normally on a flat surface that ${surface === 'absorbs' ? 'absorbs all of it' : 'reflects all of it straight back'}. What force does the beam exert on the surface, in N? ${given('c')}`,
      hints: ['The beam carries momentum P/c each second.', surface === 'absorbs' ? 'An absorbing surface takes all of that momentum.' : 'A reflecting surface reverses it, so it takes twice that momentum.'],
      working: [
        { title: 'Momentum a second', text: '$\\dfrac{dp}{dt} = \\dfrac{P}{c}$ for the beam' },
        { title: 'Force', text: surface === 'absorbs' ? '$F = \\dfrac{P}{c}$' : '$F = \\dfrac{2P}{c}$' },
        { title: 'Answer', text: `$F = ${show(F, 3).tex}\\,\\text{N}$` },
      ],
      explanation: 'Each photon carries momentum h/λ; the force is the momentum handed over each second.',
      exact: F,
      sig: 3,
      unit: 'N',
      errors: [
        surface === 'absorbs'
          ? { value: (2 * P) / C, mistake: 'Doubled the momentum for an absorbing surface', why: 'Only a reflected photon has its momentum reversed.', misconceptionId: 'absorb-double' }
          : { value: P / C, mistake: 'Used P/c for a reflecting surface', why: 'Reflection reverses each photon’s momentum, a change of 2h/λ.', misconceptionId: 'reflect-no-double' },
        { value: factor * P * C, mistake: 'Multiplied by c', why: 'F = P/c (or 2P/c).', misconceptionId: 'force-times-c' },
      ],
    });
  },
  verify: (q) => {
    const [P] = readNumbers(q.prompt);
    // Any wavelength gives the same force: count photons a second and the momentum each hands over.
    const light = { wavelength: 500e-9 };
    const handed = /reflects/.test(q.prompt) ? 2 : 1;
    return agrees(q, photonRate(P!, light) * photonMomentum(light) * handed, 1e-9);
  },
};

export const entranceTemplates: Template[] = [lightForce, ...einsteinEntrance] as Template[];
