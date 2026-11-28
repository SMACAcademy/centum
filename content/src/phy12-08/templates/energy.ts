import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { C, CHAPTER, ENTRANCE, EPS0, MU0, agrees, cTex, eps0Tex, mu0NumTex, mu0Tex, n, near, numeric, readNumbers, readPiTerms, show, tex, withoutPi } from './kit';

/**
 * Energy density and intensity (concept `em-energy`, Entrance only; the 2026-27 text does not teach them). Constants
 * are printed from @centum/facts. Each verify recomputes from the printed numbers and checks the other field's form.
 */

const CALC = 'A calculator may be used. Give the answer to 2 significant figures.';
const CALC3 = 'A calculator may be used. Give the answer to 3 significant figures.';

export const energyDensity: Template<NumericQuestion> = {
  id: `${CHAPTER}.energy-density`,
  chapterId: CHAPTER,
  conceptId: 'em-energy',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    if (rng.bool()) {
      const E0 = rng.pick([10, 20, 30, 50, 60, 100, 150, 200, 300, 500, 1000]);
      const u = 0.5 * EPS0 * E0 * E0;
      return numeric({
        prompt: `A plane electromagnetic wave in vacuum has an electric field of amplitude ${E0} V m⁻¹. Find its average energy density, counting both the electric and the magnetic field. Take $\\varepsilon_0 = ${eps0Tex}$.`,
        conventions: [CALC],
        hints: ['Each field holds half the energy, and averaging sin² over a cycle gives ½.', 'So ⟨u⟩ = ½ε₀E₀².'],
        working: [
          { title: 'Formula', text: '$\\langle u\\rangle = \\tfrac{1}{2}\\varepsilon_0E_0^2$' },
          { title: 'Substitute', text: `$\\langle u\\rangle = \\tfrac{1}{2}\\times${tex(EPS0)}\\times${E0}^2$` },
          { title: 'Answer', text: `$\\langle u\\rangle = ${show(u, 2).tex}\\,\\text{J m}^{-3}$` },
        ],
        explanation: 'The electric and magnetic fields carry equal shares; the ½ comes from averaging over a cycle.',
        exact: u,
        sig: 2,
        unit: 'J/m³',
        errors: [
          { value: EPS0 * E0 * E0, mistake: 'Left out the ½ from averaging', why: 'sin² averages to ½ over a cycle.', misconceptionId: 'average-half-missing' },
          { value: 0.25 * EPS0 * E0 * E0, mistake: 'Counted only the electric field', why: 'The magnetic field holds an equal share, so the total is twice the electric part.', misconceptionId: 'one-share-only' },
        ],
      });
    }
    const BuT = rng.pick([0.1, 0.2, 0.3, 0.5, 1, 2]);
    const B0 = BuT * 1e-6;
    const u = (B0 * B0) / (2 * MU0);
    return numeric({
      prompt: `A plane electromagnetic wave in vacuum has a magnetic field of amplitude ${n(BuT)} µT. Find its average energy density, counting both the electric and the magnetic field. Take $\\mu_0 = ${mu0Tex}$.`,
      conventions: [CALC],
      hints: ['Each field holds half the energy, and averaging sin² over a cycle gives ½.', 'So ⟨u⟩ = B₀²/(2μ₀). Convert µT to T first.'],
      working: [
        { title: 'Formula', text: '$\\langle u\\rangle = \\dfrac{B_0^2}{2\\mu_0}$' },
        { title: 'Substitute', text: `$\\langle u\\rangle = \\dfrac{(${tex(B0)})^2}{2\\times${mu0NumTex}}$` },
        { title: 'Answer', text: `$\\langle u\\rangle = ${show(u, 2).tex}\\,\\text{J m}^{-3}$` },
      ],
      explanation: 'Written with B₀ the same average energy density is B₀²/(2μ₀); with E₀ = cB₀ it equals ½ε₀E₀².',
      exact: u,
      sig: 2,
      unit: 'J/m³',
      errors: [
        { value: (B0 * B0) / MU0, mistake: 'Left out the ½ from averaging', why: 'sin² averages to ½ over a cycle.', misconceptionId: 'average-half-missing' },
        { value: (B0 * B0) / (4 * MU0), mistake: 'Counted only the magnetic field', why: 'The electric field holds an equal share, so the total is twice the magnetic part.', misconceptionId: 'one-share-only' },
      ],
    });
  },
  verify: (q) => {
    if (q.prompt.includes('µT')) {
      const [mu0OverPi] = readPiTerms(q.prompt);
      const [BuT] = readNumbers(withoutPi(q.prompt));
      const B0 = BuT! * 1e-6;
      // Second route: the same energy written with E₀ = cB₀ and ε₀ = 1/(μ₀c²).
      const E0 = C * B0;
      return agrees(q, (B0 * B0) / (2 * mu0OverPi! * Math.PI)) && near(q.exact!, 0.5 * (1 / (MU0 * C * C)) * E0 * E0, 1e-9);
    }
    const [E0, eps0] = readNumbers(q.prompt);
    // Second route: the same energy written with B₀ = E₀/c, ⟨u⟩ = B₀²/(2μ₀), which agrees to within μ₀ε₀c² ≈ 0.9986.
    return agrees(q, 0.5 * eps0! * E0! * E0!) && near(q.exact!, (E0! / C) ** 2 / (2 * MU0), 0.003);
  },
};

export const intensity: Template<NumericQuestion> = {
  id: `${CHAPTER}.intensity`,
  chapterId: CHAPTER,
  conceptId: 'em-energy',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    if (rng.bool()) {
      const E0 = rng.pick([20, 50, 80, 100, 200, 300, 500, 1000]);
      const I = 0.5 * C * EPS0 * E0 * E0;
      return numeric({
        prompt: `A beam of light in vacuum is a plane wave whose electric field has amplitude ${E0} V m⁻¹. Find the intensity of the beam. Take $c = ${cTex}$ and $\\varepsilon_0 = ${eps0Tex}$.`,
        conventions: [CALC3],
        hints: ['The average energy density is ½ε₀E₀².', 'The energy moves at c, so I = ½cε₀E₀².'],
        working: [
          { title: 'Formula', text: '$I = \\langle u\\rangle c = \\tfrac{1}{2}c\\varepsilon_0E_0^2$' },
          { title: 'Substitute', text: `$I = \\tfrac{1}{2}\\times${tex(C)}\\times${tex(EPS0)}\\times${E0}^2$` },
          { title: 'Answer', text: `$I = ${show(I, 3).tex}\\,\\text{W m}^{-2}$` },
        ],
        explanation: 'Intensity is the energy crossing each square metre per second: the energy density carried along at c.',
        exact: I,
        sig: 3,
        unit: 'W/m²',
        unitChoices: ['W/m²', 'J/m³', 'V/m'],
        errors: [
          { value: 0.5 * EPS0 * E0 * E0, mistake: 'Gave the energy density', why: 'Intensity is the energy density times c.', misconceptionId: 'intensity-no-c' },
          { value: C * EPS0 * E0 * E0, mistake: 'Left out the ½ from averaging', why: 'sin² averages to ½ over a cycle.', misconceptionId: 'average-half-missing' },
        ],
      });
    }
    const I = rng.pick([10, 50, 100, 400, 1000, 1400]);
    const E0 = Math.sqrt((2 * I) / (C * EPS0));
    return numeric({
      prompt: `Light of intensity ${I} W m⁻² falls on a surface in vacuum. Treating it as a plane wave, find the amplitude of its electric field. Take $c = ${cTex}$ and $\\varepsilon_0 = ${eps0Tex}$.`,
      conventions: [CALC3],
      hints: ['I = ½cε₀E₀².', 'Rearrange: E₀ = √(2I/(cε₀)).'],
      working: [
        { title: 'Formula', text: '$E_0 = \\sqrt{\\dfrac{2I}{c\\varepsilon_0}}$' },
        { title: 'Substitute', text: `$E_0 = \\sqrt{\\dfrac{2\\times${I}}{${tex(C)}\\times${tex(EPS0)}}}$` },
        { title: 'Answer', text: `$E_0 = ${show(E0, 3).tex}\\,\\text{V m}^{-1}$` },
      ],
      explanation: 'The field amplitude grows only as the square root of the intensity.',
      exact: E0,
      sig: 3,
      unit: 'V/m',
      unitChoices: ['V/m', 'W/m²', 'T'],
      errors: [
        { value: (2 * I) / (C * EPS0), mistake: 'Forgot the square root', why: 'I is proportional to E₀², so E₀ needs a square root.', misconceptionId: 'intensity-root-forgotten' },
        { value: Math.sqrt(I / (C * EPS0)), mistake: 'Left out the ½ from averaging', why: 'I = ½cε₀E₀², so 2I goes under the root.', misconceptionId: 'average-half-missing' },
      ],
    });
  },
  verify: (q) => {
    const [x, c, eps0] = readNumbers(q.prompt);
    if (q.prompt.includes('Find the intensity')) {
      // Second route: intensity = (average energy density) × c.
      const u = 0.5 * eps0! * x! * x!;
      return agrees(q, u * c!);
    }
    // Second route: put the answer back into I = ½cε₀E₀².
    return agrees(q, Math.sqrt((2 * x!) / (c! * eps0!))) && near(0.5 * c! * eps0! * q.exact! ** 2, x!, 1e-9);
  },
};

export const energyTemplates = [energyDensity, intensity] as Template[];
