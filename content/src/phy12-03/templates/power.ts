import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, ENTRANCE, NAMES, agrees, mcq, n, numeric, readNumbers, show } from './kit';

/** Electrical energy and power (concept `power`). */

export const powerV2R: Template<NumericQuestion> = {
  id: `${CHAPTER}.power-v2r`,
  chapterId: CHAPTER,
  conceptId: 'power',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const V = rng.pick([6, 9, 12, 24]);
    const R = rng.pick([2, 3, 4, 6, 8, 12, 18]);
    const P = (V * V) / R;
    return numeric({
      prompt: `A resistor of ${R} Ω is connected across a steady ${V} V supply. At what rate is heat produced in it?`,
      hints: ['The supply voltage and the resistance are known: use P = V²/R.'],
      working: [
        { title: 'Formula', text: '$P = \\dfrac{V^2}{R}$' },
        { title: 'Substitute', text: `$P = \\dfrac{${V}^2}{${R}}$` },
        { title: 'Answer', text: `$P = ${show(P, 3).tex}\\,\\text{W}$` },
      ],
      explanation: 'All the electrical energy delivered to a resistor becomes heat, at the rate V²/R.',
      exact: P,
      sig: 3,
      unit: 'W',
      unitChoices: ['W', 'J', 'V'],
      errors: [
        { value: V / R, mistake: 'Worked out V/R', why: 'V/R is the current. Power is V²/R, or VI.', misconceptionId: 'power-formula-mixed' },
        { value: V * V * R, mistake: 'Multiplied V² by R', why: 'A larger resistance on the same supply takes less power: divide by R.', misconceptionId: 'power-formula-mixed' },
      ],
    });
  },
  verify: (q) => {
    const [R, V] = readNumbers(q.prompt);
    return agrees(q, (V! * V!) / R!);
  },
};

export const energyCost: Template<NumericQuestion> = {
  id: `${CHAPTER}.energy-cost`,
  chapterId: CHAPTER,
  conceptId: 'power',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const P = rng.pick([500, 750, 1000, 1200, 1500, 2000]);
    const h = rng.pick([2, 3, 4, 5]);
    const days = 30;
    const rate = rng.pick([5, 6, 7, 8]);
    const kWh = (P / 1000) * h * days;
    const cost = kWh * rate;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who}’s family runs a ${P} W water heater for ${h} hours a day for ${days} days. Electricity costs ₹${rate} per kWh. What is the cost of running it?`,
      hints: ['Energy in kWh = power in kW × hours.', 'Multiply the energy by the rate.'],
      working: [
        { title: 'Energy', text: `$E = ${P / 1000}\\,\\text{kW}\\times${h}\\,\\text{h}\\times${days} = ${n(kWh)}\\,\\text{kWh}$` },
        { title: 'Cost', text: `$${n(kWh)}\\times${rate} = ${n(cost)}$` },
        { title: 'Answer', text: `₹${n(cost)}` },
      ],
      explanation: 'A kilowatt-hour is the energy used by a 1 kW appliance in one hour, so the bill is power × time × rate.',
      conventions: ['Give the answer in rupees, to 3 significant figures.'],
      exact: cost,
      sig: 3,
      unit: '₹',
      errors: [
        { value: P * h * days * rate, mistake: 'Used watts instead of kilowatts', why: 'The rate is per kilowatt-hour: divide the power in watts by 1000.', misconceptionId: 'kwh-is-power' },
        { value: kWh, mistake: 'Stopped at the energy', why: 'The energy in kWh must still be multiplied by the rate.', misconceptionId: 'kwh-is-power' },
      ],
    });
  },
  verify: (q) => {
    const [P, h, days, rate] = readNumbers(q.prompt);
    return agrees(q, (P! / 1000) * h! * days! * rate!);
  },
};

export const heaterVoltage: Template<NumericQuestion> = {
  id: `${CHAPTER}.heater-voltage`,
  chapterId: CHAPTER,
  conceptId: 'power',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const P1 = rng.pick([500, 800, 1000, 1500, 2000]);
    const V2 = rng.pick([198, 176, 165, 110, 200]);
    const P2 = P1 * (V2 / 220) ** 2;
    return numeric({
      prompt: `A heater is rated ${P1} W at 220 V. Assuming its resistance does not change, what power does it give on a ${V2} V supply?`,
      hints: ['Find R from the rating: R = V²/P.', 'At a fixed resistance, P is proportional to V².'],
      working: [
        { title: 'Resistance', text: `$R = \\dfrac{220^2}{${P1}} = ${show((220 * 220) / P1, 3).tex}\\,\\Omega$` },
        { title: 'New power', text: `$P = \\dfrac{${V2}^2}{R} = ${P1}\\times\\left(\\dfrac{${V2}}{220}\\right)^2$` },
        { title: 'Answer', text: `$P = ${show(P2, 3).tex}\\,\\text{W}$` },
      ],
      explanation: 'The resistance stays the same, so the power changes as the square of the voltage.',
      exact: P2,
      sig: 3,
      unit: 'W',
      errors: [
        { value: (P1 * V2) / 220, mistake: 'Scaled the power with V, not V²', why: 'With R fixed, P = V²/R: the ratio must be squared.', misconceptionId: 'power-linear-in-v' },
        { value: P1, mistake: 'Kept the rated power', why: 'The rating holds only at 220 V; on a lower voltage the heater gives less.', misconceptionId: 'power-formula-mixed' },
      ],
    });
  },
  verify: (q) => {
    const [P1, Vr, V2] = readNumbers(q.prompt);
    return agrees(q, P1! * (V2! / Vr!) ** 2);
  },
};

export const lineLoss: Template<NumericQuestion> = {
  id: `${CHAPTER}.line-loss`,
  chapterId: CHAPTER,
  conceptId: 'power',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const PkW = rng.pick([20, 40, 50, 100]);
    const V = rng.pick([2000, 4000, 5000, 10000]);
    const Rc = rng.pick([0.5, 1, 2, 4]);
    const I = (PkW * 1000) / V;
    const loss = I * I * Rc;
    return numeric({
      prompt: `A small power station sends ${PkW} kW to a village at ${V} V through cables of total resistance ${Rc} Ω. How much power is lost as heat in the cables?`,
      hints: ['The current in the cables is I = P/V.', 'The loss is I²R in the cables.'],
      working: [
        { title: 'Current', text: `$I = \\dfrac{P}{V} = \\dfrac{${PkW * 1000}}{${V}} = ${n(I)}\\,\\text{A}$` },
        { title: 'Loss', text: `$P_c = I^2R_c = ${n(I)}^2\\times${Rc}$` },
        { title: 'Answer', text: `$P_c = ${show(loss, 2).tex}\\,\\text{W}$` },
      ],
      explanation: 'For a given power, a higher transmission voltage means a smaller current and so a much smaller I²R loss.',
      exact: loss,
      sig: 2,
      unit: 'W',
      errors: [
        { value: (V * V) / Rc, mistake: 'Used V²/R with the supply voltage', why: 'The supply voltage is not across the cables; only the small drop IR_c is.', misconceptionId: 'high-v-more-loss' },
        { value: I * Rc, mistake: 'Stopped at the voltage drop IR', why: 'IR_c is the drop in the cables; the power lost is I²R_c.', misconceptionId: 'power-formula-mixed' },
      ],
    });
  },
  verify: (q) => {
    const [PkW, V, Rc] = readNumbers(q.prompt);
    const I = (PkW! * 1000) / V!;
    return agrees(q, I * I * Rc!);
  },
};

export const bulbsSeries: Template<McqQuestion> = {
  id: `${CHAPTER}.bulbs-series`,
  chapterId: CHAPTER,
  conceptId: 'power',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 1,
  generate(rng) {
    const [lo, hi] = rng.pick([
      [25, 100],
      [40, 100],
      [60, 100],
      [40, 60],
      [25, 60],
    ] as const);
    const order = rng.bool();
    const first = order ? lo : hi;
    const second = order ? hi : lo;
    return mcq(rng, {
      prompt: `Two bulbs rated ${first} W, 220 V and ${second} W, 220 V are joined in series across a 220 V supply. Which glows brighter?`,
      hints: ['Find each bulb’s resistance from its rating: R = V²/P.', 'In series the current is the same, so the power is I²R.'],
      working: [
        { title: 'Resistances', text: `$R = \\dfrac{V^2}{P}$: the ${lo} W bulb has the larger resistance` },
        { title: 'In series', text: 'Same current, so $P = I^2R$ is larger for the larger R' },
        { title: 'Answer', text: `The ${lo} W bulb` },
      ],
      explanation: 'The lower-rated bulb has the higher resistance. In series the same current flows through both, so it takes more power and glows brighter.',
      correct: `The ${lo} W bulb`,
      errors: [
        { value: `The ${hi} W bulb`, mistake: 'Went by the rating', why: 'The rating applies across 220 V on its own; in series the same current flows, and I²R is larger for the higher resistance.', misconceptionId: 'series-brighter-higher-rating', key: true },
        { value: 'Both glow equally', mistake: 'Assumed equal shares', why: 'Equal current does not mean equal power: P = I²R depends on R.', misconceptionId: 'power-formula-mixed' },
        { value: 'Neither glows', mistake: 'Thought series bulbs cannot light', why: 'Current flows through both; each glows, one more than the other.', misconceptionId: 'power-formula-mixed' },
      ],
    });
  },
  verify: (q) => {
    const [a, , b] = readNumbers(q.prompt);
    return q.options.find((o) => o.id === q.answer)?.text === `The ${Math.min(a!, b!)} W bulb`;
  },
};

export const powerTemplates = [powerV2R, energyCost, heaterVoltage, lineLoss, bulbsSeries] as Template[];
