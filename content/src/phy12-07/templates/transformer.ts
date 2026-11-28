import type { NumericQuestion } from '@centum/content-schema';
import { transformer } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, NAMES, agrees, circuit, figureClashes, n, numeric, precision, readNumbers, show } from './kit';

/**
 * The ideal transformer and power transmission (concept `transformer`): V_s/V_p = N_s/N_p, I_pV_p = I_sV_s, and the
 * I²R loss in a line. `verify` uses em-sim transformer, which finds the secondary voltage from the core flux (a
 * numerical derivative of N_s·Φ) and the currents from power in = power out.
 */

export const transformerVoltage: Template<NumericQuestion> = {
  id: `${CHAPTER}.transformer-voltage`,
  chapterId: CHAPTER,
  conceptId: 'transformer',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const Vp = rng.pick([110, 220, 230, 240]);
    const Np = rng.pick([100, 200, 400, 500, 1000, 2000]);
    const fits = [50, 100, 200, 500, 1000, 2500, 4000].filter((x) => x !== Np && (Vp * x) / Np >= 5 && (Vp * x) / Np <= 20000 && ((Vp * x) / Np) % 1 === 0);
    if (fits.length === 0) return null;
    const Ns = rng.pick(fits);
    const Vs = (Vp * Ns) / Np;
    const kind = Ns > Np ? 'step-up' : 'step-down';
    if (rng.bool()) {
      const figure = circuit('transformer', { Vp: `${Vp} V`, Np: `${Np}`, Ns: `${Ns}`, R: 'load' }, `A transformer with ${Np} primary turns and ${Ns} secondary turns, its primary on a ${Vp} V rms supply and its secondary across a load.`);
      if (figureClashes(figure, Vs)) return null;
      return numeric({
        prompt: `An ideal ${kind} transformer has ${Np} turns on its primary and ${Ns} turns on its secondary. Its primary is connected to an AC supply of rms voltage ${Vp} V, as shown. What is the rms voltage across its secondary?`,
        figure,
        conventions: [precision(3)],
        hints: ['Every turn of both coils has the same emf, so the voltages are in the ratio of the turns.'],
        working: [
          { title: 'Formula', text: '$\\dfrac{V_s}{V_p} = \\dfrac{N_s}{N_p}$' },
          { title: 'Substitute', text: `$V_s = ${Vp}\\times\\dfrac{${Ns}}{${Np}}$` },
          { title: 'Answer', text: `$V_s = ${show(Vs, 3).tex}\\,\\text{V}$` },
        ],
        explanation: `With ${Ns > Np ? 'more' : 'fewer'} turns on the secondary the voltage is ${Ns > Np ? 'stepped up' : 'stepped down'}.`,
        exact: Vs,
        sig: 3,
        unit: 'V',
        unitChoices: ['V', 'A', 'W'],
        errors: [
          { value: (Vp * Np) / Ns, mistake: 'Turned the turns ratio upside down', why: 'V_s/V_p = N_s/N_p: the coil with more turns has the larger voltage.', misconceptionId: 'ratio-inverted' },
          { value: Vp * Ns, mistake: 'Multiplied by the secondary turns alone', why: 'It is the ratio N_s/N_p that matters.', misconceptionId: 'ratio-inverted' },
        ],
      });
    }
    // A whole number of turns is shown without a decimal point: 50 turns to 2 significant figures, not “50.0”.
    const turnsSig = Ns < 100 ? 2 : 3;
    return numeric({
      prompt: `A ${kind} transformer is to give an rms output of ${Vs} V from a ${Vp} V (rms) supply. Its primary has ${Np} turns. How many turns should its secondary have?`,
      conventions: ['Take the transformer as ideal.', `Give the answer as a whole number of turns, to ${turnsSig} significant figures.`],
      hints: ['N_s/N_p = V_s/V_p.'],
      working: [
        { title: 'Formula', text: '$N_s = N_p\\dfrac{V_s}{V_p}$' },
        { title: 'Substitute', text: `$N_s = ${Np}\\times\\dfrac{${Vs}}{${Vp}}$` },
        { title: 'Answer', text: `$N_s = ${show(Ns, turnsSig).tex}$` },
      ],
      explanation: 'The voltage per turn is the same in both coils, so the turns are in the ratio of the voltages.',
      exact: Ns,
      sig: turnsSig,
      unit: '1',
      errors: [{ value: (Np * Vp) / Vs, mistake: 'Turned the voltage ratio upside down', why: 'More output voltage needs more secondary turns: N_s = N_p V_s/V_p.', misconceptionId: 'ratio-inverted' }],
    });
  },
  verify: (q) => {
    if (q.unit === 'V') {
      const [Np, Ns, Vp] = readNumbers(q.prompt);
      return agrees(q, transformer({ Np: Np!, Ns: Ns!, Vp: Vp! }).Vs);
    }
    const [Vs, Vp, Np] = readNumbers(q.prompt);
    return agrees(q, q.exact!) && Math.abs(transformer({ Np: Np!, Ns: q.exact!, Vp: Vp! }).Vs - Vs!) <= 1e-6 * Vs!;
  },
};

export const transformerCurrent: Template<NumericQuestion> = {
  id: `${CHAPTER}.transformer-current`,
  chapterId: CHAPTER,
  conceptId: 'transformer',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const Vp = rng.pick([220, 230, 240]);
    const Np = rng.pick([500, 1000, 2000, 4000]);
    const Ns = rng.pick([50, 100, 200, 250]);
    const Vs = (Vp * Ns) / Np;
    const who = rng.pick(NAMES);
    if (rng.bool()) {
      const Is = rng.pick([1, 2, 4, 5, 8, 10]);
      const Ip = (Is * Ns) / Np;
      return numeric({
        prompt: `${who}’s ideal step-down transformer has ${Np} primary turns and ${Ns} secondary turns, with its primary on ${Vp} V (rms) mains. A lamp connected to its secondary draws an rms current of ${Is} A. What rms current flows in the primary?`,
        conventions: [precision(3)],
        hints: ['For an ideal transformer, power in = power out: I_pV_p = I_sV_s.', 'So I_p/I_s = N_s/N_p.'],
        working: [
          { title: 'Formula', text: '$I_p = I_s\\dfrac{N_s}{N_p}$' },
          { title: 'Substitute', text: `$I_p = ${Is}\\times\\dfrac{${Ns}}{${Np}}$` },
          { title: 'Answer', text: `$I_p = ${show(Ip, 3).tex}\\,\\text{A}$` },
        ],
        explanation: 'Stepping the voltage down steps the current up in the same ratio, so the primary carries the smaller current.',
        exact: Ip,
        sig: 3,
        unit: 'A',
        unitChoices: ['A', 'V', 'W'],
        errors: [
          { value: (Is * Np) / Ns, mistake: 'Used the turns ratio the voltage way', why: 'The currents go the other way from the voltages: I_p/I_s = N_s/N_p.', misconceptionId: 'current-ratio-same' },
          { value: Is, mistake: 'Took the same current in both coils', why: 'Power in = power out, so the current changes in the opposite ratio to the voltage.', misconceptionId: 'step-up-more-power' },
        ],
      });
    }
    const P = rng.pick([22, 44, 60, 100, 110, 220]);
    const Ip = P / Vp;
    return numeric({
      prompt: `An ideal transformer with ${Np} primary turns and ${Ns} secondary turns runs from ${Vp} V (rms) mains and delivers ${P} W to a load on its secondary. What rms current does its primary draw?`,
      conventions: ['Take the load as purely resistive.', precision(3)],
      hints: ['An ideal transformer loses nothing: the input power equals the output power.', 'I_p = P/V_p.'],
      working: [
        { title: 'Power', text: `$I_pV_p = P = ${P}\\,\\text{W}$` },
        { title: 'Substitute', text: `$I_p = \\dfrac{${P}}{${Vp}}$` },
        { title: 'Answer', text: `$I_p = ${show(Ip, 3).tex}\\,\\text{A}$` },
      ],
      explanation: `The secondary gives ${n(Vs)} V, so it carries ${n(P / Vs, 3)} A; the primary carries the same power at the higher voltage.`,
      exact: Ip,
      sig: 3,
      unit: 'A',
      unitChoices: ['A', 'V', 'W'],
      errors: [
        { value: P / Vs, mistake: 'Gave the secondary current', why: 'The primary works at V_p, so I_p = P/V_p.', misconceptionId: 'current-ratio-same' },
        { value: ((P / Vp) * Np) / Ns, mistake: 'Scaled the current by N_p/N_s', why: 'The power is the same on both sides; at V_p it needs P/V_p.', misconceptionId: 'step-up-more-power' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    if (/lamp/.test(q.prompt)) {
      const [Np, Ns, Vp, Is] = nums;
      return agrees(q, q.exact!) && Math.abs(transformer({ Np: Np!, Ns: Ns!, Vp: Vp!, Ip: q.exact! }).Is! - Is!) <= 1e-6 * Is!;
    }
    const [Np, Ns, Vp, P] = nums;
    return agrees(q, q.exact!) && Math.abs(transformer({ Np: Np!, Ns: Ns!, Vp: Vp!, Ip: q.exact! }).power! - P!) <= 1e-9 * P!;
  },
};

export const transmissionLoss: Template<NumericQuestion> = {
  id: `${CHAPTER}.transmission-loss`,
  chapterId: CHAPTER,
  conceptId: 'transformer',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const PkW = rng.pick([100, 200, 400, 500, 1000]);
    const V1 = rng.pick([1000, 2000, 4000, 5000]);
    const r = rng.pick([1, 2, 4, 5, 10]);
    const k = rng.pick([10, 20, 25, 50]);
    const V2 = V1 * k;
    const P = PkW * 1000;
    const I1 = P / V1;
    const I2 = P / V2;
    const loss = I2 * I2 * r;
    if (I1 * I1 * r >= P) return null;
    if (loss < 1) return null;
    return numeric({
      prompt: `A generating station produces ${PkW} kW at ${V1} V. A step-up transformer of turns ratio 1 : ${k} raises the voltage before the power is sent along lines of total resistance ${r} Ω. How much power is lost as heat in the lines?`,
      conventions: ['Voltages and currents are rms values; the transformer is ideal and the power factor is 1.', precision(3)],
      hints: ['The line carries the current I = P/V at the stepped-up voltage.', 'The heat lost is I²r in the lines.'],
      working: [
        { title: 'Line voltage', text: `$V = ${k}\\times${V1} = ${show(V2, 3).tex}\\,\\text{V}$` },
        { title: 'Line current', text: `$I = \\dfrac{P}{V} = \\dfrac{${show(P, 3).tex}}{${show(V2, 3).tex}} = ${n(I2, 3)}\\,\\text{A}$` },
        { title: 'Loss', text: `$P_\\text{loss} = I^2 r = ${n(I2, 3)}^2\\times${r}$` },
        { title: 'Answer', text: `$P_\\text{loss} = ${show(loss, 3).tex}\\,\\text{W}$` },
      ],
      explanation: `Sent at ${V1} V the line would carry ${n(I1)} A and lose ${show(I1 * I1 * r, 3).display} W: stepping up by ${k} cuts the current ${k} times and the loss ${k * k} times.`,
      exact: loss,
      sig: 3,
      unit: 'W',
      unitChoices: ['W', 'A', 'V'],
      errors: [
        { value: I1 * I1 * r, mistake: 'Used the generator’s voltage', why: 'The lines carry the current at the stepped-up voltage.', misconceptionId: 'loss-uses-line-voltage' },
        { value: (V2 * V2) / r, mistake: 'Used V²/r with the line voltage', why: 'The sending voltage is not across the lines; only the small drop Ir is.', misconceptionId: 'loss-uses-line-voltage' },
        { value: (I1 * I1 * r) / k, mistake: 'Cut the loss by the turns ratio', why: 'The loss goes as I², so cutting the current k times cuts the loss k² times.', misconceptionId: 'loss-linear-in-current' },
      ],
    });
  },
  verify: (q) => {
    const [PkW, V1, , k, r] = readNumbers(q.prompt);
    const P = PkW! * 1000;
    const t = transformer({ Np: 1, Ns: k!, Vp: V1!, Ip: P / V1! });
    return agrees(q, t.Is! * t.Is! * r!);
  },
};

export const transformerTemplates = [transformerVoltage, transformerCurrent, transmissionLoss] as Template[];
