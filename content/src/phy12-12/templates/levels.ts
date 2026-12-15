import type { LevelsFigure, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { BOHR_PRECISE, bohrTransition, levelTransition, transitionsFrom } from '@centum/modern-sim';
import { CBSE_ADV, CHAPTER, E, E1_STATED, H, TEX, agrees, agreesStated, given, n, numeric, preciseEV, readNumbers, show } from './kit';

/**
 * Energy levels and the photon from a jump (concept `energy-levels`, reprint 12.4.1 and 12.5) and the count of lines
 * (`line-spectra`). Every item gives photon **energies** or frequencies from stated level energies, never a hydrogen
 * line's wavelength: line spectra are qualitative only for CBSE. Hydrogen items state Eₙ = −13.6/n² eV and are checked
 * with modern-sim's `bohrTransition` at BOHR_PRECISE; an item that gives its own level energies is checked with
 * `levelTransition`; counts with `transitionsFrom`.
 */

const minus = (x: number, sig = 3) => show(x, sig).display.replace('-', '−');

/** Absorbing a photon (or a collision) to go up from n₁ to n₂. */
const UP: readonly (readonly [number, number])[] = [
  [1, 2],
  [1, 3],
  [2, 3],
  [2, 4],
  [3, 4],
  [1, 5],
  [2, 5],
  [3, 5],
];

export const excitationEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.excitation-energy`,
  chapterId: CHAPTER,
  conceptId: 'energy-levels',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const [n1, n2] = rng.pick(UP);
    const dE = E1_STATED * (1 / (n1 * n1) - 1 / (n2 * n2));
    return numeric({
      prompt: `How much energy must a hydrogen atom absorb to raise its electron from the level n = ${n1} to the level n = ${n2}, in eV? ${given('En')}`,
      hints: ['The energy needed is E(upper) − E(lower).', 'Subtracting a negative number adds it.'],
      working: [
        { title: 'Levels', text: `$E_{${n1}} = ${minus(-E1_STATED / (n1 * n1))}\\,\\text{eV}$, $E_{${n2}} = ${minus(-E1_STATED / (n2 * n2))}\\,\\text{eV}$` },
        { title: 'Difference', text: `$\\Delta E = E_{${n2}} - E_{${n1}} = 13.6\\left(\\dfrac{1}{${n1}^2} - \\dfrac{1}{${n2}^2}\\right)\\,\\text{eV}$` },
        { title: 'Answer', text: `$\\Delta E = ${show(dE, 3).tex}\\,\\text{eV}$` },
      ],
      explanation: 'The atom takes in exactly the difference between the two levels, no more and no less.',
      exact: dE,
      sig: 3,
      unit: 'eV',
      errors: [
        { value: -dE, mistake: 'Subtracted the wrong way round', why: 'Going up needs energy: E(upper) − E(lower) is positive.', misconceptionId: 'excitation-negative' },
        { value: E1_STATED / (n2 - n1) ** 2, mistake: 'Put the difference of the n values into −13.6/n²', why: 'Find each level’s energy first, then subtract.', misconceptionId: 'excitation-difference-n' },
        { value: E1_STATED / (n2 * n2), mistake: 'Gave the size of the upper level’s energy', why: 'The energy absorbed is the gap between the two levels.', misconceptionId: 'excitation-final-only' },
      ],
    });
  },
  verify: (q) => {
    const [n1, n2] = readNumbers(q.prompt);
    return agreesStated(q, preciseEV(bohrTransition({ from: n2!, to: n1!, constants: BOHR_PRECISE }).energy));
  },
};

const DOWN: readonly (readonly [number, number])[] = [
  [3, 2],
  [4, 2],
  [2, 1],
  [3, 1],
  [4, 3],
  [5, 2],
  [4, 1],
];

/** The hydrogen level diagram up to `top` with each level named and its energy printed, and the jump marked P. */
function hydrogenDiagram(top: number, from: number, to: number): LevelsFigure {
  const labels: Record<string, string> = { t1: 'P' };
  for (let k = 1; k <= top; k++) {
    labels[`n${k}`] = `n = ${k}`;
    labels[`E${k}`] = `${minus(-E1_STATED / (k * k))} eV`;
  }
  return {
    type: 'levels',
    scene: 'hydrogen',
    params: { levels: top, inf: 1, t1from: from, t1to: to },
    labels,
    ariaSummary: `Energy levels of hydrogen from n = 1 to n = ${top}, with their energies, and an arrow P for a jump from n = ${from} down to n = ${to}.`,
  };
}

export const emittedPhotonEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.emitted-photon-energy`,
  chapterId: CHAPTER,
  conceptId: 'energy-levels',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const [n2, n1] = rng.pick(DOWN);
    const dEeV = E1_STATED * (1 / (n1 * n1) - 1 / (n2 * n2));
    const dE = dEeV * E;
    return numeric({
      prompt: `The diagram shows some energy levels of hydrogen. The electron of a hydrogen atom falls from n = ${n2} to n = ${n1} (arrow P) and the atom emits one photon. What is the energy of the photon, in J? ${given('En', 'eV')}`,
      figure: hydrogenDiagram(Math.max(4, n2), n2, n1),
      hints: ['By Bohr’s third postulate, hν = Eᵢ − E_f.', 'Find the difference in eV, then multiply by 1.6 × 10⁻¹⁹ J per eV.'],
      working: [
        { title: 'Third postulate', text: `$h\\nu = E_{${n2}} - E_{${n1}} = ${minus(-E1_STATED / (n2 * n2))} - (${minus(-E1_STATED / (n1 * n1))}) = ${show(dEeV, 3).tex}\\,\\text{eV}$` },
        { title: 'In joules', text: `$h\\nu = ${show(dEeV, 4).tex}\\times${TEX.e}\\,\\text{J}$` },
        { title: 'Answer', text: `$h\\nu = ${show(dE, 3).tex}\\,\\text{J}$` },
      ],
      explanation: 'One jump, one photon: it carries away exactly the energy difference between the two levels.',
      exact: dE,
      sig: 3,
      unit: 'J',
      unitChoices: ['J', 'eV'],
      errors: [
        { value: dEeV, mistake: 'Stopped at electronvolts', why: 'The question asks for joules: multiply by 1.6 × 10⁻¹⁹.', misconceptionId: 'photon-ev-not-j' },
        { value: dEeV / E, mistake: 'Divided by 1.6 × 10⁻¹⁹ instead of multiplying', why: 'From eV to joules, multiply.', misconceptionId: 'photon-ev-not-j' },
        { value: E1_STATED * (1 / (n1 * n1) + 1 / (n2 * n2)) * E, mistake: 'Added the sizes of the two energies', why: 'The photon carries the difference Eᵢ − E_f.', misconceptionId: 'photon-sum-levels' },
      ],
    });
  },
  verify: (q) => {
    const [n2, n1] = readNumbers(q.prompt);
    return agreesStated(q, preciseEV(bohrTransition({ from: n2!, to: n1!, constants: BOHR_PRECISE }).energy) * E);
  },
};

/** No 2.3 eV: that gap is the reprint's own exercise (rulings-2-phy12-12 R2-11). */
const GAPS = [1.5, 2.0, 2.5, 2.8, 3.0, 4.0] as const;
const LOWER = [5.0, 6.2, 7.4, 8.0, 9.5] as const;

/** The frequency of the photon from a jump between two stated levels of an atom (not hydrogen’s own lines). */
export const transitionFrequency: Template<NumericQuestion> = {
  id: `${CHAPTER}.transition-frequency`,
  chapterId: CHAPTER,
  conceptId: 'energy-levels',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const gap = rng.pick(GAPS);
    const b = rng.pick(LOWER);
    const a = Number(n(b - gap, 2));
    const dE = (b - a) * E;
    const nu = dE / H;
    const figure: LevelsFigure = {
      type: 'levels',
      scene: 'custom',
      params: { y1: -b, y2: -a, t1from: 2, t1to: 1 },
      labels: { E1: `−${n(b, 2)} eV`, E2: `−${n(a, 2)} eV`, t1: 'photon' },
      ariaSummary: `Two energy levels of an atom, at −${n(a, 2)} eV and −${n(b, 2)} eV, with an arrow down from the upper to the lower.`,
    };
    return numeric({
      prompt: `An electron in an atom falls from a level of energy −${n(a, 2)} eV to a level of energy −${n(b, 2)} eV, and the atom emits one photon. What is the frequency of the photon, in Hz? ${given('h', 'eV')}`,
      figure,
      hints: ['hν = Eᵢ − E_f.', 'Put the energy in joules before dividing by h.'],
      working: [
        { title: 'Energy', text: `$h\\nu = -${n(a, 2)} - (-${n(b, 2)}) = ${n(b - a, 2)}\\,\\text{eV} = ${show(dE, 3).tex}\\,\\text{J}$` },
        { title: 'Formula', text: '$\\nu = \\dfrac{E_i - E_f}{h}$' },
        { title: 'Answer', text: `$\\nu = \\dfrac{${show(dE, 3).tex}}{${TEX.h}}\\,\\text{Hz} = ${show(nu, 3).tex}\\,\\text{Hz}$` },
      ],
      explanation: 'The frequency depends only on the gap between the two levels.',
      exact: nu,
      sig: 3,
      unit: 'Hz',
      errors: [
        { value: (b - a) / H, mistake: 'Used the energy in eV as joules', why: 'h is in J s, so the energy must be in joules.', misconceptionId: 'photon-ev-not-j' },
        { value: ((a + b) * E) / H, mistake: 'Added the sizes of the two energies', why: 'The photon carries the difference Eᵢ − E_f.', misconceptionId: 'photon-sum-levels' },
        { value: dE * H, mistake: 'Multiplied by h instead of dividing', why: 'E = hν, so ν = E/h.', misconceptionId: 'frequency-times-h' },
      ],
    });
  },
  verify: (q) => {
    const [upper, lower] = readNumbers(q.prompt);
    return agrees(q, levelTransition({ from: upper! * E, to: lower! * E }).frequency);
  },
};

/** How many different lines atoms excited to level n can give on the way down. */
export const lineCount: Template<NumericQuestion> = {
  id: `${CHAPTER}.line-count`,
  chapterId: CHAPTER,
  conceptId: 'line-spectra',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const top = rng.pick([3, 4, 5, 6] as const);
    const count = (top * (top - 1)) / 2;
    return numeric({
      prompt: `A gas of hydrogen atoms is excited so that some atoms reach the level n = ${top}. The atoms return to the ground state by every possible route of downward jumps. How many different spectral lines can the gas emit?`,
      conventions: ['Give the answer as a whole number.'],
      hints: ['Every pair of levels from 1 to n gives one line.', 'Count the pairs: n(n − 1)/2.'],
      working: [
        { title: 'Pairs', text: `Each jump joins two of the ${top} levels, and every pair can occur: $\\dfrac{${top}(${top}-1)}{2}$.` },
        { title: 'Answer', text: `${count} lines` },
      ],
      explanation: 'One atom gives one photon per jump, but a gas of many atoms takes every route at once, so every pair of levels shows up as a line.',
      exact: count,
      sig: count >= 10 ? 2 : 1,
      unit: '1',
      errors: [
        { value: top - 1, mistake: 'Counted only one route down, a level at a time', why: 'Atoms can also skip levels; every pair of levels gives a line.', misconceptionId: 'lines-one-path' },
        { value: (top * (top + 1)) / 2, mistake: 'Counted each level with itself', why: 'A jump needs two different levels: n(n − 1)/2.', misconceptionId: 'lines-overcount' },
        { value: top, mistake: 'Gave the level number', why: 'The number of lines counts pairs of levels, not levels.', misconceptionId: 'lines-level-number' },
      ],
    });
  },
  verify: (q) => {
    const [top] = readNumbers(q.prompt);
    return agrees(q, transitionsFrom(top!).length);
  },
};

/** No 12.5 eV: that beam on room-temperature hydrogen is the reprint's own exercise (rulings-2-phy12-12 R2-11). */
const BEAMS = [12.2, 12.3, 12.9, 13.0, 13.1] as const;

/** Electrons of a stated energy excite ground-state hydrogen; how many lines can the gas then give? */
export const electronImpact: Template<NumericQuestion> = {
  id: `${CHAPTER}.electron-impact`,
  chapterId: CHAPTER,
  conceptId: 'line-spectra',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const beam = rng.pick(BEAMS);
    let top = 1;
    while (E1_STATED * (1 - 1 / ((top + 1) * (top + 1))) <= beam) top++;
    const count = (top * (top - 1)) / 2;
    return numeric({
      prompt: `Hydrogen gas at room temperature, its atoms in the ground state, is bombarded with electrons of energy ${beam.toFixed(1)} eV. Find the highest level the atoms can be raised to, and then the number of different spectral lines the gas can emit as the atoms return to the ground state. ${given('En')}`,
      conventions: ['Give the number of lines as a whole number.'],
      hints: ['An atom can take up to the electron’s energy: find the highest n with 13.6(1 − 1/n²) eV within it.', 'Then count every pair of levels from 1 to that n.'],
      working: [
        // Four figures, so the comparison reads true (13.06 ≤ 13.1, not 13.1 ≤ 13.1; rulings-2-phy12-12 R2-12).
        { title: 'Highest level', text: `$E_${top} - E_1 = ${show(E1_STATED * (1 - 1 / (top * top)), 4).tex}\\,\\text{eV} \\le ${beam.toFixed(1)}\\,\\text{eV} < E_${top + 1} - E_1 = ${show(E1_STATED * (1 - 1 / ((top + 1) * (top + 1))), 4).tex}\\,\\text{eV}$, so $n = ${top}$.` },
        { title: 'Lines', text: `$\\dfrac{${top}(${top}-1)}{2} = ${count}$` },
      ],
      explanation: 'The electrons can give any part of their energy, but the atom only takes the exact gaps between its levels.',
      exact: count,
      sig: count >= 10 ? 2 : 1,
      unit: '1',
      errors: [
        { value: top, mistake: 'Gave the highest level instead of the number of lines', why: 'The question asks how many lines: count the pairs of levels.', misconceptionId: 'lines-level-number' },
        { value: top - 1, mistake: 'Counted only one route down, a level at a time', why: 'Atoms can also skip levels; every pair of levels gives a line.', misconceptionId: 'lines-one-path' },
        { value: (top * (top + 1)) / 2, mistake: 'Counted each level with itself', why: 'A jump needs two different levels: n(n − 1)/2.', misconceptionId: 'lines-overcount' },
      ],
    });
  },
  verify: (q) => {
    const [beam] = readNumbers(q.prompt);
    let top = 1;
    while (preciseEV(bohrTransition({ from: top + 1, to: 1, constants: BOHR_PRECISE }).energy) <= beam!) top++;
    return agrees(q, transitionsFrom(top).length);
  },
};

export const levelTemplates: Template[] = [excitationEnergy, emittedPhotonEnergy, transitionFrequency, lineCount, electronImpact] as Template[];
