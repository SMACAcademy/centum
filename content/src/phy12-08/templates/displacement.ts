import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CHAPTER, ENTRANCE, EPS0, MU0, agrees, eps0Tex, mu0NumTex, mu0Tex, n, numeric, readNumbers, readPiTerms, show, tex, withoutPi } from './kit';

/**
 * Displacement current in numbers (concept `displacement-current-calc`, Entrance only: CBSE asks the basic idea).
 * ε₀ and μ₀ are printed from @centum/facts. Each verify reads the printed numbers back and takes a second route.
 */

const CALC = 'A calculator may be used. Give the answer to 2 significant figures.';

export const idFieldRate: Template<NumericQuestion> = {
  id: `${CHAPTER}.id-field-rate`,
  chapterId: CHAPTER,
  conceptId: 'displacement-current-calc',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    const Acm = rng.pick([100, 150, 200, 250, 400, 500]);
    const rate = rng.pick([1.5, 2, 3, 4, 5, 6, 8]) * 10 ** rng.pick([10, 11, 12]);
    const A = Acm * 1e-4;
    const id = EPS0 * A * rate;
    return numeric({
      prompt: `The plates of a parallel-plate capacitor each have an area of ${Acm} cm². While it charges, the uniform electric field between them grows at $${tex(rate)}$ V m⁻¹ s⁻¹. Find the displacement current between the plates. Take $\\varepsilon_0 = ${eps0Tex}$.`,
      conventions: [CALC],
      hints: ['i_d = ε₀ dΦ_E/dt, and Φ_E = EA for a uniform field.', 'Convert cm² to m²: 1 cm² = 10⁻⁴ m².'],
      working: [
        { title: 'Formula', text: '$i_d = \\varepsilon_0\\dfrac{d\\Phi_E}{dt} = \\varepsilon_0A\\dfrac{dE}{dt}$' },
        { title: 'Substitute', text: `$i_d = ${tex(EPS0)}\\times${tex(A)}\\times${tex(rate)}$` },
        { title: 'Answer', text: `$i_d = ${show(id, 2).tex}\\,\\text{A}$` },
      ],
      explanation: 'This equals the conduction current in the leads at that moment.',
      exact: id,
      sig: 2,
      unit: 'A',
      unitChoices: ['A', 'V', 'C'],
      errors: [
        { value: EPS0 * Acm * rate, mistake: 'Left the area in cm²', why: 'ε₀ is in SI units, so the area must be in m².', misconceptionId: 'area-units-cm2' },
        { value: (A * rate) / EPS0, mistake: 'Divided by ε₀', why: 'i_d = ε₀ × (rate of change of flux).', misconceptionId: 'eps-divided' },
      ],
    });
  },
  verify: (q) => {
    const [Acm, rate, eps0] = readNumbers(q.prompt);
    // Second route: the charge on a plate is Q = ε₀EA, so dQ/dt = ε₀A dE/dt.
    const dQdt = eps0! * (rate! * Acm! * 1e-4);
    return agrees(q, dQdt);
  },
};

export const idCapacitor: Template<NumericQuestion> = {
  id: `${CHAPTER}.id-capacitor`,
  chapterId: CHAPTER,
  conceptId: 'displacement-current-calc',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 3,
  generate(rng) {
    const Rcm = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const dmm = rng.pick([1, 2, 4, 5]);
    const rate = rng.pick([1, 2, 5]) * 10 ** rng.pick([6, 7, 8]);
    const R = Rcm / 100;
    const d = dmm / 1000;
    const C = (EPS0 * Math.PI * R * R) / d;
    const id = C * rate;
    return numeric({
      prompt: `A capacitor has two circular plates of radius ${Rcm} cm, ${dmm} mm apart in air. The potential difference across it rises steadily at $${tex(rate)}$ V s⁻¹. Find the displacement current between its plates. Take $\\varepsilon_0 = ${eps0Tex}$.`,
      conventions: [CALC],
      hints: ['C = ε₀A/d with A = πR².', 'i_d = C dV/dt, which equals ε₀A dE/dt with E = V/d.'],
      working: [
        { title: 'Capacitance', text: `$C = \\dfrac{\\varepsilon_0\\pi R^2}{d} = \\dfrac{${tex(EPS0)}\\times\\pi\\times(${n(R, 3)})^2}{${tex(d)}} = ${show(C, 3).tex}\\,\\text{F}$` },
        { title: 'Formula', text: '$i_d = C\\dfrac{dV}{dt}$' },
        { title: 'Answer', text: `$i_d = ${show(C, 3).tex}\\times${tex(rate)} = ${show(id, 2).tex}\\,\\text{A}$` },
      ],
      explanation: 'A steadily rising voltage means a steady charging current, and the displacement current between the plates matches it.',
      exact: id,
      sig: 2,
      unit: 'A',
      unitChoices: ['A', 'F', 'V'],
      errors: [
        { value: ((EPS0 * Math.PI * R) / d) * rate, mistake: 'Did not square the radius', why: 'The plate area is πR².', misconceptionId: 'radius-not-squared' },
        { value: ((EPS0 * Math.PI * R * R) / dmm) * rate, mistake: 'Left the gap in mm', why: 'With ε₀ in SI units, d must be in metres.', misconceptionId: 'gap-not-converted' },
        { value: ((EPS0 * Math.PI * Rcm * Rcm) / d) * rate, mistake: 'Left the radius in cm', why: 'With ε₀ in SI units, R must be in metres.', misconceptionId: 'area-units-cm2' },
      ],
    });
  },
  verify: (q) => {
    const [Rcm, dmm, rate, eps0] = readNumbers(q.prompt);
    // Second route: E = V/d, so dE/dt = (dV/dt)/d, and i_d = ε₀A dE/dt.
    const dEdt = rate! / (dmm! / 1000);
    const area = Math.PI * (Rcm! / 100) ** 2;
    return agrees(q, eps0! * area * dEdt);
  },
};

export const bBetweenPlates: Template<NumericQuestion> = {
  id: `${CHAPTER}.b-between-plates`,
  chapterId: CHAPTER,
  conceptId: 'displacement-current-calc',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 3,
  generate(rng) {
    const Rcm = rng.pick([4, 5, 8, 10, 12, 20]);
    const frac = rng.pick([0.25, 0.4, 0.5, 0.6, 0.75]);
    const rcm = Number((Rcm * frac).toFixed(2));
    const i = rng.pick([0.5, 1, 1.5, 2, 3, 5]);
    const R = Rcm / 100;
    const r = rcm / 100;
    const B = (MU0 * i * r) / (2 * Math.PI * R * R);
    return numeric({
      prompt: `A capacitor with circular plates of radius ${Rcm} cm is being charged by a steady current of ${n(i)} A. Treating the electric field between the plates as uniform, find the magnetic field between the plates at a distance of ${n(rcm)} cm from their common axis. Take $\\mu_0 = ${mu0Tex}$.`,
      conventions: [CALC],
      hints: ['The displacement current i is spread evenly over the plate area.', 'A loop of radius r encloses the fraction r²/R² of it: B(2πr) = μ₀ i r²/R².'],
      working: [
        { title: 'Ampère–Maxwell', text: '$B(2\\pi r) = \\mu_0 i\\dfrac{r^2}{R^2} \\;\\Rightarrow\\; B = \\dfrac{\\mu_0 i r}{2\\pi R^2}$' },
        { title: 'Substitute', text: `$B = \\dfrac{${mu0NumTex}\\times${n(i)}\\times${n(r, 4)}}{2\\pi\\times(${n(R, 3)})^2}$` },
        { title: 'Answer', text: `$B = ${show(B, 2).tex}\\,\\text{T}$` },
      ],
      explanation: 'Inside the plates B rises in proportion to r; at the edge it reaches μ₀i/(2πR), the same as just outside.',
      exact: B,
      sig: 2,
      unit: 'T',
      unitChoices: ['T', 'A', 'Wb'],
      errors: [
        { value: (MU0 * i) / (2 * Math.PI * r), mistake: 'Used the whole current for the loop', why: 'Only the fraction r²/R² of the displacement current passes through a loop inside the plates.', misconceptionId: 'full-current-inside' },
        { value: (MU0 * i) / (2 * Math.PI * R), mistake: 'Took the fraction as r/R', why: 'The current is spread over an area, so the fraction enclosed is r²/R².', misconceptionId: 'inside-ratio-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [mu0OverPi] = readPiTerms(q.prompt);
    const [Rcm, i, rcm] = readNumbers(withoutPi(q.prompt));
    // Second route: the enclosed current density is i/(πR²), so the enclosed current is that times πr².
    const enclosed = (i! / (Math.PI * (Rcm! / 100) ** 2)) * Math.PI * (rcm! / 100) ** 2;
    return agrees(q, (mu0OverPi! * Math.PI * enclosed) / (2 * Math.PI * (rcm! / 100)));
  },
};

export const displacementTemplates = [idFieldRate, idCapacitor, bBetweenPlates] as Template[];
