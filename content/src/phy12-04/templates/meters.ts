import type { NumericQuestion } from '@centum/content-schema';
import { dcOperatingPoint } from '@centum/circuit-sim';
import { galvanometer } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, NAMES, agrees, n, numeric, readNumbers, show } from './kit';

/**
 * Converting a galvanometer (concept `galvanometer`, reprint 4.10). Each answer is re-found with @centum/em-sim's
 * galvanometer, which searches for the shunt or series resistance by DC solves of the meter at full scale, never
 * with S = IgG/(I − Ig) or R = V/Ig − G. Figures label the galvanometer and the range, never the resistance asked for.
 */

const G_VALUES = [20, 25, 40, 50, 60, 80, 100, 120];
const sig = (k: number, unit: string) => [`Give the answer in ${unit}, to ${k} significant figures.`];

export const shunt: Template<NumericQuestion> = {
  id: `${CHAPTER}.shunt`,
  chapterId: CHAPTER,
  conceptId: 'galvanometer',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const G = rng.pick(G_VALUES);
    const Ig = rng.pick([1, 2, 4, 5, 10]);
    const I = rng.pick([0.5, 1, 2, 5, 10]);
    if (I / (Ig / 1000) < 50) return null;
    const S = ((Ig / 1000) * G) / (I - Ig / 1000);
    return numeric({
      prompt: `A galvanometer of resistance ${G} Ω gives a full-scale deflection for a current of ${Ig} mA. What shunt resistance converts it into an ammeter that reads up to ${n(I)} A?`,
      figure: { type: 'circuit', scene: 'galvanometer-shunt', params: {}, labels: { G: `${G} Ω`, Ig: `${Ig} mA`, I: `${n(I)} A` }, ariaSummary: `A current of ${n(I)} A enters, splits between the galvanometer of ${G} Ω, which takes ${Ig} mA, and the shunt in parallel with it, and leaves.` },
      conventions: sig(3, 'Ω'),
      hints: ['At full scale Ig flows through the coil and I − Ig through the shunt.', 'The shunt is in parallel with the coil, so both have the same p.d.: Ig G = (I − Ig) S.'],
      working: [
        { title: 'Same p.d.', text: '$I_g G = (I - I_g)S \\Rightarrow S = \\dfrac{I_g G}{I - I_g}$' },
        { title: 'Substitute', text: `$S = \\dfrac{${n(Ig / 1000)}\\times${G}}{${n(I)} - ${n(Ig / 1000)}}$` },
        { title: 'Answer', text: `$S = ${show(S, 3).tex}\\,\\Omega$, in parallel with the coil` },
      ],
      explanation: 'The shunt is small, so most of the current bypasses the coil, and the ammeter as a whole has a very small resistance, as an ammeter in series must.',
      exact: S,
      sig: 3,
      unit: 'Ω',
      errors: [
        { value: (G * (I - Ig / 1000)) / (Ig / 1000), mistake: 'Turned the ratio upside down', why: 'The shunt carries the larger current, so it is the smaller resistance: S = IgG/(I − Ig).', misconceptionId: 'shunt-inverted' },
        { value: G / (I / (Ig / 1000)), mistake: 'Divided by I instead of I − Ig', why: 'The shunt carries only I − Ig.', misconceptionId: 'shunt-uses-i' },
      ],
    });
  },
  verify: (q) => {
    const [G, Ig, I] = readNumbers(q.prompt);
    return agrees(q, galvanometer({ G: G!, Ig: Ig! / 1000 }).toAmmeter(I!).shunt);
  },
};

export const seriesResistance: Template<NumericQuestion> = {
  id: `${CHAPTER}.series-resistance`,
  chapterId: CHAPTER,
  conceptId: 'galvanometer',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const G = rng.pick(G_VALUES);
    const Ig = rng.pick([1, 2, 4, 5, 10]);
    const V = rng.pick([1, 2, 3, 5, 10, 15, 20, 50]);
    if (V / (Ig / 1000) < 5 * G) return null;
    const R = V / (Ig / 1000) - G;
    return numeric({
      prompt: `A galvanometer of resistance ${G} Ω gives a full-scale deflection for a current of ${Ig} mA. What resistance must be joined in series with it to make a voltmeter that reads up to ${V} V?`,
      figure: { type: 'circuit', scene: 'galvanometer-series', params: {}, labels: { G: `${G} Ω`, Ig: `${Ig} mA`, V: `${V} V` }, ariaSummary: `The galvanometer of ${G} Ω in series with a resistor between A and B; ${V} V across the pair drives ${Ig} mA through them.` },
      conventions: sig(4, 'Ω'),
      hints: ['At full scale Ig flows through both the coil and the series resistor.', 'V = Ig(G + R).'],
      working: [
        { title: 'Full scale', text: '$V = I_g(G + R) \\Rightarrow R = \\dfrac{V}{I_g} - G$' },
        { title: 'Substitute', text: `$R = \\dfrac{${V}}{${n(Ig / 1000)}} - ${G}$` },
        { title: 'Answer', text: `$R = ${show(R, 4).tex}\\,\\Omega$, in series with the coil` },
      ],
      explanation: 'The large series resistance means the voltmeter draws very little current, so it hardly disturbs the circuit it measures.',
      exact: R,
      sig: 4,
      unit: 'Ω',
      errors: [
        { value: V / (Ig / 1000), mistake: 'Forgot to take away the coil’s resistance', why: 'The full-scale current flows through G and R together.', misconceptionId: 'series-forgets-g' },
        { value: V / (Ig / 1000) + G, mistake: 'Added the coil’s resistance', why: 'V/Ig is the total, G + R; R is that minus G.', misconceptionId: 'series-added-g' },
      ],
    });
  },
  verify: (q) => {
    const [G, Ig, V] = readNumbers(q.prompt);
    return agrees(q, galvanometer({ G: G!, Ig: Ig! / 1000 }).toVoltmeter(V!).series);
  },
};

export const ammeterResistance: Template<NumericQuestion> = {
  id: `${CHAPTER}.ammeter-resistance`,
  chapterId: CHAPTER,
  conceptId: 'galvanometer',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const G = rng.pick(G_VALUES);
    const Ig = rng.pick([1, 2, 4, 5, 10]);
    const I = rng.pick([0.5, 1, 2, 5, 10]);
    if (I / (Ig / 1000) < 20) return null;
    const S = ((Ig / 1000) * G) / (I - Ig / 1000);
    const RA = (S * G) / (S + G);
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} converts a galvanometer of resistance ${G} Ω, which reads full scale at ${Ig} mA, into an ammeter of range 0 to ${n(I)} A by fitting a shunt. What is the resistance of the ammeter so made?`,
      conventions: sig(3, 'Ω'),
      hints: ['First find the shunt: S = IgG/(I − Ig).', 'The ammeter is the coil and the shunt in parallel: R = SG/(S + G).'],
      working: [
        { title: 'Shunt', text: `$S = \\dfrac{I_g G}{I - I_g} = \\dfrac{${n(Ig / 1000)}\\times${G}}{${n(I)} - ${n(Ig / 1000)}} = ${show(S, 4).tex}\\,\\Omega$` },
        { title: 'In parallel', text: '$R_A = \\dfrac{SG}{S + G} = \\dfrac{I_g G}{I}$' },
        { title: 'Answer', text: `$R_A = \\dfrac{${n(Ig / 1000)}\\times${G}}{${n(I)}} = ${show(RA, 3).tex}\\,\\Omega$` },
      ],
      explanation: 'At full scale the p.d. across the meter is IgG, and the whole current I flows through it, so its resistance is IgG/I: tiny, as an ammeter’s should be.',
      exact: RA,
      sig: 3,
      unit: 'Ω',
      errors: [
        { value: S + G, mistake: 'Added the shunt and the coil in series', why: 'The shunt is in parallel with the coil.', misconceptionId: 'ammeter-series-sum' },
        { value: G, mistake: 'Gave the coil’s own resistance', why: 'The shunt in parallel lowers the meter’s resistance far below G.', misconceptionId: 'ammeter-ignores-shunt' },
      ],
    });
  },
  verify: (q) => {
    const [G, Ig, , I] = readNumbers(q.prompt);
    return agrees(q, galvanometer({ G: G!, Ig: Ig! / 1000 }).toAmmeter(I!).resistance);
  },
};

export const voltmeterRange: Template<NumericQuestion> = {
  id: `${CHAPTER}.voltmeter-range`,
  chapterId: CHAPTER,
  conceptId: 'galvanometer',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const G = rng.pick(G_VALUES);
    const Ig = rng.pick([1, 2, 5]);
    const V1 = rng.pick([1, 2, 3, 5]);
    const V2 = rng.pick([10, 15, 20, 30, 50]);
    const R1 = V1 / (Ig / 1000) - G;
    if (R1 < 4 * G) return null;
    const R2 = V2 / (Ig / 1000) - G;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who}’s voltmeter is a galvanometer of resistance ${G} Ω in series with a ${n(R1)} Ω resistor, and it reads up to ${V1} V. What series resistance would make the same galvanometer read up to ${V2} V instead?`,
      conventions: sig(4, 'Ω'),
      hints: ['The full-scale current is the same in both meters: Ig = V₁/(G + R₁).', 'Then R₂ = V₂/Ig − G.'],
      working: [
        { title: 'Full-scale current', text: `$I_g = \\dfrac{V_1}{G + R_1} = \\dfrac{${V1}}{${G} + ${n(R1)}} = ${show(Ig / 1000, 3).tex}\\,\\text{A}$` },
        { title: 'New resistor', text: `$R_2 = \\dfrac{V_2}{I_g} - G = \\dfrac{${V2}}{${n(Ig / 1000)}} - ${G}$` },
        { title: 'Answer', text: `$R_2 = ${show(R2, 4).tex}\\,\\Omega$` },
      ],
      explanation: 'The galvanometer fixes Ig; a voltmeter’s total resistance is its range divided by Ig, so it grows in proportion to the range, but the series resistor alone does not.',
      exact: R2,
      sig: 4,
      unit: 'Ω',
      errors: [
        { value: (R1 * V2) / V1, mistake: 'Scaled the series resistor by the ratio of the ranges', why: 'It is the total G + R that scales with the range, not R alone.', misconceptionId: 'voltmeter-range-scaled' },
        { value: V2 / (Ig / 1000) + G, mistake: 'Added the coil’s resistance', why: 'V₂/Ig is the total, G + R₂.', misconceptionId: 'series-added-g' },
      ],
    });
  },
  verify: (q) => {
    const [G, R1, V1, V2] = readNumbers(q.prompt);
    // The full-scale current from a DC solve of the first meter, then em-sim's search for the new series resistor.
    const r = dcOperatingPoint({
      elements: [
        { kind: 'V', id: 'src', pos: 'b', neg: '0', volts: V1! },
        { kind: 'R', id: 'R1', a: 'b', b: 'a', ohms: R1! },
        { kind: 'R', id: 'G', a: 'a', b: '0', ohms: G! },
      ],
    });
    if (!r.ok) return false;
    return agrees(q, galvanometer({ G: G!, Ig: r.elements.G!.current }).toVoltmeter(V2!).series, 1e-6);
  },
};

export const meterTemplates = [shunt, seriesResistance, ammeterResistance, voltmeterRange] as Template[];
