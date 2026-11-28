import type { CommonError, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fieldOfSolenoid, torqueOnLoop } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, ENTRANCE, MU0, MU0_NOTE, NAMES, agrees, answerText, mcq, n, numeric, paramagnetRatio, readNumbers, show, tex } from './kit';

/**
 * Magnetic materials: magnetisation (`magnetisation`, CBSE), H, B and M in a cored solenoid
 * (`intensity-susceptibility`, NCERT only: JEE Main and NEET), the three classes of substance (`materials`), and the
 * effect of temperature (`temperature`: qualitative for CBSE, Curie's law as an entrance extra). The substances are the
 * reprint's own examples; no question quotes a susceptibility the lab model uses (its values are illustrative).
 */

// ── Magnetisation (CBSE) ─────────────────────────────────────────────────────────────────────────────────────────

/** em-sim's moment of the equivalent solenoid of a uniformly magnetised bar: a surface current M per unit length, as 100 turns over its length L. */
const equivalentMoment = (M: number, Lm: number, Am2: number) => torqueOnLoop({ I: (M * Lm) / 100, N: 100, A: Am2, B: 1, angle: Math.PI / 2 }).momentMagnitude;

export const magnetisation: Template<NumericQuestion> = {
  id: `${CHAPTER}.magnetisation`,
  chapterId: CHAPTER,
  conceptId: 'magnetisation',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const L = rng.pick([4, 5, 6, 8, 10, 12]);
    const A = rng.pick([0.5, 1, 1.5, 2, 2.5]);
    const V = L * A * 1e-6;
    const who = rng.pick(NAMES);
    const Vtex = tex(V, 3);
    if (rng.bool()) {
      const m = rng.pick([0.15, 0.2, 0.3, 0.45, 0.6, 0.8, 0.9, 1.2]);
      const M = m / V;
      return numeric({
        prompt: `${who} finds that a magnetised steel bar ${L} cm long, with a cross-section of ${n(A)} cm², has a magnetic moment of ${n(m)} A m². Find the magnetisation of the bar.`,
        conventions: ['Give the answer in A m⁻¹, to 2 significant figures.'],
        hints: ['Magnetisation is magnetic moment per unit volume.', `Volume = length × cross-section, in m³: ${L} cm × ${n(A)} cm² = ${n(L * A)} cm³.`],
        working: [
          { title: 'Formula', text: '$M = \\dfrac{m_{\\text{net}}}{V}$' },
          { title: 'Substitute', text: `$V = ${n(L * A)}\\,\\text{cm}^3 = ${Vtex}\\,\\text{m}^3$, so $M = \\dfrac{${n(m)}}{${Vtex}}$` },
          { title: 'Answer', text: `$M = ${show(M, 2).tex}$ A m⁻¹` },
        ],
        explanation: 'Magnetisation measures how strongly a material is magnetised, whatever the size of the sample: its unit is A m² per m³, that is A m⁻¹.',
        exact: M,
        sig: 2,
        unit: 'A/m',
        errors: [
          { value: m, mistake: 'Gave the moment as the magnetisation', why: 'M is the moment per unit volume: divide by V.', misconceptionId: 'm-not-per-volume' },
          { value: m / (L * A), mistake: 'Used the volume in cm³', why: `V must be in m³: ${n(L * A)} cm³ = ${Vtex} m³.`, misconceptionId: 'volume-cm3' },
          { value: m / (A * 1e-4), mistake: 'Divided by the cross-section only', why: 'Magnetisation is per unit volume, not per unit area.', misconceptionId: 'per-area' },
          { value: m * V, mistake: 'Multiplied by the volume', why: 'M = m/V: a bigger bar with the same moment is less strongly magnetised.', misconceptionId: 'm-times-v' },
        ],
      });
    }
    const M = rng.pick([2, 4, 5, 6, 8, 12, 15]) * 1e4;
    const m = M * V;
    return numeric({
      prompt: `A magnetised iron rod is ${L} cm long and has a cross-section of ${n(A)} cm². Its magnetisation is $${tex(M)}$ A m⁻¹. Find the magnetic moment of the rod.`,
      conventions: ['Give the answer in A m², to 2 significant figures.'],
      hints: ['M = m/V, so m = MV.', `V = ${n(L * A)} cm³; change it to m³.`],
      working: [
        { title: 'Formula', text: '$m = MV$' },
        { title: 'Substitute', text: `$m = ${tex(M)}\\times${Vtex}$` },
        { title: 'Answer', text: `$m = ${show(m, 2).tex}$ A m²` },
      ],
      explanation: 'The rod’s total moment is its moment per unit volume times its volume.',
      exact: m,
      sig: 2,
      unit: 'A m²',
      errors: [
        { value: M / V, mistake: 'Divided by the volume', why: 'm = MV: the moment grows with the size of the rod.', misconceptionId: 'm-times-v' },
        { value: M * L * A, mistake: 'Used the volume in cm³', why: `V must be in m³: ${n(L * A)} cm³ = ${Vtex} m³.`, misconceptionId: 'volume-cm3' },
        { value: M * A * 1e-4, mistake: 'Multiplied by the cross-section only', why: 'The moment is M times the volume, not the area.', misconceptionId: 'per-area' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const [L, A] = q.prompt.includes('steel bar') ? [nums[0]!, nums[1]!] : [nums[0]!, nums[1]!];
    if (q.prompt.includes('steel bar')) {
      // The answer M, wound as an equivalent solenoid round the bar, must give back the printed moment.
      const m = nums[2]!;
      return agrees(q, q.exact!) && Math.abs(equivalentMoment(q.exact!, L / 100, A * 1e-4) - m) <= 1e-9 * m;
    }
    return agrees(q, equivalentMoment(nums[2]!, L / 100, A * 1e-4), 1e-9);
  },
};

export const magnetisationAtoms: Template<NumericQuestion> = {
  id: `${CHAPTER}.magnetisation-atoms`,
  chapterId: CHAPTER,
  conceptId: 'magnetisation',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const density = rng.pick([8.0, 8.5, 9.0]);
    const mu = rng.pick([1.0, 1.5, 2.0]);
    const f = rng.pick([20, 25, 40, 50, 60, 80]);
    const L = rng.pick([5, 8, 10, 12]);
    const A = rng.pick([0.5, 1, 2]);
    const V = L * A * 1e-6;
    const M = (f / 100) * density * 1e28 * mu * 1e-23;
    const askMoment = rng.bool();
    const intro = `A rod of a ferromagnetic alloy is ${L} cm long with a cross-section of ${n(A)} cm². It contains $${n(density)}\\times10^{28}$ atoms per cubic metre, each with a magnetic moment of $${n(mu)}\\times10^{-23}$ A m². In a strong field, ${f}% of the atomic moments line up with the field.`;
    if (!askMoment) {
      return numeric({
        prompt: `${intro} Find the magnetisation of the rod.`,
        conventions: ['Give the answer in A m⁻¹, to 2 significant figures.'],
        hints: ['Only the lined-up moments add up; the rest point at random and cancel.', 'M = (moments lined up per cubic metre) × (moment of each).'],
        working: [
          { title: 'Formula', text: '$M = f\\,n\\,\\mu$' },
          { title: 'Substitute', text: `$M = ${n(f / 100)}\\times${n(density)}\\times10^{28}\\times${n(mu)}\\times10^{-23}$` },
          { title: 'Answer', text: `$M = ${show(M, 2).tex}$ A m⁻¹` },
        ],
        explanation: 'Magnetisation is the net moment per unit volume, so the rod’s size does not matter here.',
        exact: M,
        sig: 2,
        unit: 'A/m',
        errors: [
          { value: density * 1e28 * mu * 1e-23, mistake: 'Counted every atomic moment', why: `Only ${f}% are lined up; the others cancel out.`, misconceptionId: 'aligned-fraction-ignored' },
          { value: f * density * 1e28 * mu * 1e-23, mistake: 'Used the percentage as a whole number', why: `${f}% is ${n(f / 100)}.`, misconceptionId: 'percent-whole' },
          { value: M * V, mistake: 'Multiplied by the rod’s volume', why: 'That gives the rod’s moment; magnetisation is per unit volume.', misconceptionId: 'm-times-v' },
        ],
      });
    }
    const m = M * V;
    return numeric({
      prompt: `${intro} Find the net magnetic moment of the rod.`,
      conventions: ['Give the answer in A m², to 2 significant figures.'],
      hints: ['First find the magnetisation M from the lined-up moments per cubic metre.', 'Then the rod’s moment is M times its volume, in m³.'],
      working: [
        { title: 'Magnetisation', text: `$M = f\\,n\\,\\mu = ${n(f / 100)}\\times${n(density)}\\times10^{28}\\times${n(mu)}\\times10^{-23} = ${show(M, 3).tex}$ A m⁻¹` },
        { title: 'Volume', text: `$V = ${n(L * A)}\\,\\text{cm}^3 = ${tex(V)}\\,\\text{m}^3$` },
        { title: 'Answer', text: `$m = MV = ${show(m, 2).tex}$ A m²` },
      ],
      explanation: 'The net moment is the sum of the lined-up atomic moments in the whole rod: (f n V) atoms each of moment μ.',
      exact: m,
      sig: 2,
      unit: 'A m²',
      errors: [
        { value: M, mistake: 'Gave the magnetisation as the moment', why: 'M is per cubic metre; multiply by the rod’s volume.', misconceptionId: 'm-unit' },
        { value: density * 1e28 * mu * 1e-23 * V, mistake: 'Counted every atomic moment', why: `Only ${f}% are lined up.`, misconceptionId: 'aligned-fraction-ignored' },
        { value: M * L * A, mistake: 'Used the volume in cm³', why: `V must be in m³: ${n(L * A)} cm³ = ${tex(V)} m³.`, misconceptionId: 'volume-cm3' },
        { value: f * m, mistake: 'Used the percentage as a whole number', why: `${f}% is ${n(f / 100)}.`, misconceptionId: 'percent-whole' },
      ],
    });
  },
  verify: (q) => {
    const [L, A, density, mu, f] = readNumbers(q.prompt);
    // Count the atoms in the rod, take the lined-up ones, add their moments; then wind the result as an equivalent
    // solenoid (em-sim) to get the moment of a bar magnetised that strongly.
    const V = L! * A! * 1e-6;
    const lined = density! * V * (f! / 100);
    const total = lined * mu!;
    if (q.prompt.includes('magnetisation of the rod')) return agrees(q, total / V, 1e-9);
    return agrees(q, equivalentMoment(total / V, L! / 100, A! * 1e-4), 1e-9);
  },
};

// ── H, B and M in a cored solenoid (NCERT only: JEE Main, NEET) ──────────────────────────────────────────────────

const ASK = {
  H: { what: 'the magnetic intensity H in the core', unit: 'A/m', unitText: 'A m⁻¹' },
  B: { what: 'the magnetic field B in the core', unit: 'T', unitText: 'T' },
  M: { what: 'the magnetisation M of the core', unit: 'A/m', unitText: 'A m⁻¹' },
} as const;

export const bhm: Template<NumericQuestion> = {
  id: `${CHAPTER}.bhm`,
  chapterId: CHAPTER,
  conceptId: 'intensity-susceptibility',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    const turns = rng.pick([200, 300, 400, 500, 600, 800]);
    const I = rng.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1.5]);
    const mur = rng.pick([150, 200, 300, 500, 800]);
    const ask = rng.pick(['H', 'B', 'M'] as const);
    const H = turns * I;
    const values = { H, B: MU0 * mur * H, M: (mur - 1) * H };
    const exact = values[ask];
    const errors: CommonError<number>[] =
      ask === 'H'
        ? [
            { value: mur * H, mistake: 'Let the core change H', why: 'H = nI is set by the current in the windings alone, whatever the core.', misconceptionId: 'h-depends-core' },
            { value: H / mur, mistake: 'Divided by μᵣ', why: 'H = nI does not depend on the core.', misconceptionId: 'h-divided' },
          ]
        : ask === 'B'
          ? [
              { value: MU0 * H, mistake: 'Left out the core', why: 'Inside the material B = μ₀(H + M) = μ₀μᵣH.', misconceptionId: 'b-mu0-h-only' },
            ]
          : [{ value: mur * H, mistake: 'Took χ = μᵣ', why: 'χ = μᵣ − 1, so M = (μᵣ − 1)H.', misconceptionId: 'mur-is-chi' }];
    const shown = show(exact, 3);
    return numeric({
      prompt: `A long solenoid has ${turns} turns per metre and carries a current of ${n(I)} A. Its core has a relative permeability of ${mur}. Find ${ASK[ask].what}.`,
      conventions: [MU0_NOTE, `Give the answer in ${ASK[ask].unitText}, to 3 significant figures.`],
      hints: ['H = nI, set by the windings alone.', ask === 'M' ? 'M = χH with χ = μᵣ − 1.' : 'B = μ₀(H + M) = μ₀μᵣH.'],
      working: [
        { title: 'Intensity', text: `$H = nI = ${turns}\\times${n(I)} = ${n(H)}$ A m⁻¹` },
        ask === 'H'
          ? { title: 'Answer', text: `$H = ${shown.tex}$ A m⁻¹ (the core does not change it)` }
          : ask === 'B'
            ? { title: 'Field', text: `$B = \\mu_0\\mu_r H = 4\\pi\\times10^{-7}\\times${mur}\\times${n(H)} = ${shown.tex}$ T` }
            : { title: 'Magnetisation', text: `$M = (\\mu_r - 1)H = ${mur - 1}\\times${n(H)} = ${shown.tex}$ A m⁻¹` },
      ],
      explanation: 'H depends only on the free current; the core adds its magnetisation M, so B = μ₀(H + M) = μ₀μᵣH. (H, χ and μᵣ are in the reprint but not in the CBSE 2026-27 theory syllabus.)',
      exact,
      sig: 3,
      unit: ASK[ask].unit,
      errors,
    });
  },
  verify: (q) => {
    const [turns, I, mur] = readNumbers(q.prompt);
    // The vacuum field B₀ by em-sim's stacked loops. Only the current per metre, nI, matters, so the check winds the
    // same nI as 20 turns per metre on a solenoid 5 m long and 10 cm in radius: long enough that its ends, and wide
    // enough that the gaps between its turns, change B₀ at the centre by under 0.1%. Then H = B₀/μ₀, B = μᵣB₀ and
    // M = (B − B₀)/μ₀ follow from the definitions.
    const B0 = fieldOfSolenoid({ n: 20, I: (turns! * I!) / 20, length: 5, radius: 0.1, x: 0 })[0];
    const x = q.prompt.includes('intensity') ? B0 / MU0 : q.prompt.includes('magnetic field B') ? mur! * B0 : (mur! * B0 - B0) / MU0;
    return agrees(q, x, 1e-3);
  },
};

// ── The three classes (CBSE) ─────────────────────────────────────────────────────────────────────────────────────

type Kind = 'dia' | 'para' | 'ferro';
const CLASS_NAME: Record<Kind, string> = { dia: 'Diamagnetic', para: 'Paramagnetic', ferro: 'Ferromagnetic' };
const NONE = 'Not magnetic in any way';

/** The reprint's examples of each class (metals marked, for the "every metal is ferromagnetic" mistake). */
const SUBSTANCES: { name: string; kind: Kind; metal: boolean }[] = [
  { name: 'bismuth', kind: 'dia', metal: true },
  { name: 'copper', kind: 'dia', metal: true },
  { name: 'lead', kind: 'dia', metal: true },
  { name: 'silicon', kind: 'dia', metal: false },
  { name: 'water', kind: 'dia', metal: false },
  { name: 'sodium chloride', kind: 'dia', metal: false },
  { name: 'nitrogen gas at STP', kind: 'dia', metal: false },
  { name: 'aluminium', kind: 'para', metal: true },
  { name: 'sodium', kind: 'para', metal: true },
  { name: 'calcium', kind: 'para', metal: true },
  { name: 'oxygen gas at STP', kind: 'para', metal: false },
  { name: 'copper chloride', kind: 'para', metal: false },
  { name: 'iron', kind: 'ferro', metal: true },
  { name: 'cobalt', kind: 'ferro', metal: true },
  { name: 'nickel', kind: 'ferro', metal: true },
  { name: 'alnico', kind: 'ferro', metal: true },
];

const BEHAVES: Record<Kind, string> = {
  dia: 'is pushed weakly towards the region where the field is weaker',
  para: 'is pulled weakly towards the region where the field is stronger',
  ferro: 'is pulled strongly towards the region where the field is stronger',
};
const ATOMS: Record<Kind, string> = {
  dia: 'the atoms have no net magnetic moment of their own; an applied field gives them a small moment opposite to it.',
  para: 'each atom carries a magnetic moment, but thermal motion keeps the moments pointing at random until a field lines some of them up.',
  ferro: 'the atomic moments line up with one another on their own, over small regions called domains.',
};

export const materialClass: Template<McqQuestion> = {
  id: `${CHAPTER}.material-class`,
  chapterId: CHAPTER,
  conceptId: 'materials',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const variant = rng.pick(['substance', 'substance', 'behaviour', 'atoms'] as const);
    const sub = rng.pick(SUBSTANCES);
    const kind: Kind = variant === 'substance' ? sub.kind : rng.pick(['dia', 'para', 'ferro'] as const);
    const prompt =
      variant === 'substance'
        ? `How is ${sub.name} classed by its magnetic properties?`
        : variant === 'behaviour'
          ? `${rng.pick(NAMES)} hangs a small sample near one pole of a strong electromagnet, where the field is far from uniform. The sample ${BEHAVES[kind]}. How is its material classed?`
          : `In a certain material, ${ATOMS[kind]} How is the material classed?`;
    const metal = variant === 'substance' && sub.metal;
    const byKind: Record<Kind, CommonError<string>[]> = {
      dia: [
        { value: CLASS_NAME.para, mistake: variant === 'behaviour' ? 'Read a push away as a pull' : 'Took it as paramagnetic', why: variant === 'atoms' ? 'Atoms with no moment of their own, magnetised against the field: diamagnetic.' : 'Diamagnetic substances are pushed towards the weaker field.', misconceptionId: variant === 'behaviour' ? 'dia-attracted' : variant === 'atoms' ? 'dia-permanent-moment' : 'example-mixup', ...(variant !== 'substance' ? { key: true as const } : {}) },
        { value: CLASS_NAME.ferro, mistake: metal ? 'Took every metal as ferromagnetic' : 'Took it as ferromagnetic', why: 'Only iron, cobalt, nickel and a few alloys are ferromagnetic.', misconceptionId: metal ? 'metal-is-ferro' : 'example-mixup' },
        { value: NONE, mistake: 'Thought it has no magnetic response', why: 'Every substance is at least diamagnetic: the effect is weak, not absent.', misconceptionId: 'dia-rare', ...(variant === 'substance' ? { key: true as const } : {}) },
      ],
      para: [
        { value: CLASS_NAME.dia, mistake: 'Took it as diamagnetic', why: 'A paramagnet is pulled weakly towards the stronger field; its atoms carry their own moments.', misconceptionId: 'example-mixup', ...(variant === 'substance' ? { key: true as const } : {}) },
        { value: CLASS_NAME.ferro, mistake: metal ? 'Took every metal as ferromagnetic' : 'Took a weak pull as a strong one', why: 'A ferromagnet is pulled strongly; a paramagnet only weakly.', misconceptionId: metal ? 'metal-is-ferro' : 'para-strong', ...(variant !== 'substance' ? { key: true as const } : {}) },
        { value: NONE, mistake: 'Thought it has no magnetic response', why: 'It is weakly attracted: paramagnetic.', misconceptionId: 'dia-rare' },
      ],
      ferro: [
        { value: CLASS_NAME.para, mistake: 'Took a strong pull as a weak one', why: 'Strong attraction and domains mark a ferromagnet.', misconceptionId: variant === 'substance' ? 'example-mixup' : 'para-strong', key: true as const },
        { value: CLASS_NAME.dia, mistake: 'Took it as diamagnetic', why: 'A diamagnet is pushed away, not pulled.', misconceptionId: 'example-mixup' },
        { value: NONE, mistake: 'Thought it has no magnetic response', why: 'It is strongly attracted: ferromagnetic.', misconceptionId: 'dia-rare' },
      ],
    };
    const errors = byKind[kind];
    return mcq(rng, {
      prompt,
      hints: ['Diamagnetic: weakly pushed away; paramagnetic: weakly pulled in; ferromagnetic: strongly pulled in.'],
      working: [{ title: 'Class', text: `${CLASS_NAME[kind]}: ${BEHAVES[kind].replace('is ', '')}; ${ATOMS[kind]}` }],
      explanation: 'Bismuth, copper, lead, silicon, water, sodium chloride and nitrogen are diamagnetic; aluminium, sodium, calcium, oxygen and copper chloride are paramagnetic; iron, cobalt, nickel and alnico are ferromagnetic.',
      correct: CLASS_NAME[kind],
      errors,
    });
  },
  verify: (q) => {
    const sub = SUBSTANCES.find((s) => q.prompt.startsWith(`How is ${s.name} classed`));
    const kind = sub ? sub.kind : (['dia', 'para', 'ferro'] as const).find((k) => q.prompt.includes(BEHAVES[k]) || q.prompt.includes(ATOMS[k]))!;
    return answerText(q) === CLASS_NAME[kind];
  },
};

const EXAMPLES: Record<Kind, string[]> = { dia: ['bismuth', 'copper', 'water'], para: ['aluminium', 'sodium', 'copper chloride'], ferro: ['iron', 'nickel', 'cobalt'] };
const LABEL: Record<Kind, string> = { dia: 'diamagnetic', para: 'paramagnetic', ferro: 'ferromagnetic' };

const BEHAVIOUR = {
  move: {
    stem: (s: string, k: Kind) => `A small sample of ${s} (a ${LABEL[k]} substance) is placed near one pole of a strong magnet, where the field is far from uniform. What does it do?`,
    text: { dia: 'It is pushed weakly towards the weaker field', para: 'It is pulled weakly towards the stronger field', ferro: 'It is pulled strongly towards the stronger field' } as Record<Kind, string>,
    none: 'It does not move at all',
  },
  lines: {
    stem: (s: string, k: Kind) => `A sample of ${s} (a ${LABEL[k]} substance) is placed in a uniform magnetic field. What happens to the field lines?`,
    text: { dia: 'They are pushed out of it a little, so the field inside is slightly weaker', para: 'They crowd into it a little, so the field inside is slightly stronger', ferro: 'They crowd strongly into it, so the field inside is much stronger' } as Record<Kind, string>,
    none: 'They pass through it unchanged',
  },
  magnetised: {
    stem: (s: string, k: Kind) => `A sample of ${s} (a ${LABEL[k]} substance) is placed in a magnetic field. How is it magnetised?`,
    text: { dia: 'Weakly, opposite to the field', para: 'Weakly, along the field', ferro: 'Strongly, along the field' } as Record<Kind, string>,
    none: 'Not at all',
  },
} as const;
type Aspect = keyof typeof BEHAVIOUR;
const SUPER_RIGHT = 'They are pushed out of it completely';

export const materialBehaviour: Template<McqQuestion> = {
  id: `${CHAPTER}.material-behaviour`,
  chapterId: CHAPTER,
  conceptId: 'materials',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const hints = ['A diamagnet opposes the field a little; a paramagnet follows it a little; a ferromagnet follows it strongly.'];
    if (rng.bool(0.15)) {
      return mcq(rng, {
        prompt: 'A metal cooled until it becomes a superconductor (a perfect diamagnet) is placed in a magnetic field. What happens to the field lines?',
        hints,
        working: [{ title: 'Perfect diamagnet', text: 'A superconductor expels the field completely (the Meissner effect): no field lines enter it.' }],
        explanation: 'That is why a superconductor repels a magnet strongly enough to float it, the idea behind magnetically levitated trains.',
        correct: SUPER_RIGHT,
        errors: [
          { value: BEHAVIOUR.lines.text.para, mistake: 'Let the lines crowd in', why: 'A diamagnet pushes field lines out; a perfect one pushes all of them out.', misconceptionId: 'superconductor-lets-in', key: true },
          { value: BEHAVIOUR.lines.none, mistake: 'Let the lines pass straight through', why: 'The superconductor expels them completely.', misconceptionId: 'superconductor-lets-in' },
          { value: BEHAVIOUR.lines.text.dia, mistake: 'Treated it as an ordinary diamagnet', why: 'Ordinary diamagnets weaken the field by about one part in 10⁵; a superconductor expels it completely.', misconceptionId: 'superconductor-lets-in' },
        ],
      });
    }
    const kind = rng.pick(['dia', 'para', 'ferro'] as const);
    const aspect = rng.pick(['move', 'lines', 'magnetised'] as const);
    const substance = rng.pick(EXAMPLES[kind]);
    const b = BEHAVIOUR[aspect];
    const others = (['dia', 'para', 'ferro'] as const).filter((k) => k !== kind);
    const misconception = (wrong: Kind): string => {
      if (kind === 'dia') return aspect === 'lines' ? 'lines-in-dia' : 'dia-attracted';
      if (kind === 'para') return wrong === 'ferro' ? 'para-strong' : 'example-mixup';
      return wrong === 'para' ? 'para-strong' : 'example-mixup';
    };
    return mcq(rng, {
      prompt: b.stem(substance, kind),
      hints,
      working: [{ title: LABEL[kind], text: `${b.text[kind]}.` }],
      explanation: 'Diamagnets weaken the field inside them and move towards weaker fields; para- and ferromagnets strengthen it and move towards stronger fields, ferromagnets very strongly.',
      correct: b.text[kind],
      errors: [
        ...others.map((k) => ({ value: b.text[k], mistake: `Gave the behaviour of a ${LABEL[k]} substance`, why: `This is ${LABEL[kind]}: ${b.text[kind].toLowerCase()}.`, misconceptionId: misconception(k), ...(k === (kind === 'dia' ? 'para' : kind === 'para' ? 'ferro' : 'para') ? { key: true as const } : {}) })),
        { value: b.none, mistake: 'Expected no response', why: 'Every substance responds to a field, if only weakly.', misconceptionId: 'dia-rare' },
      ],
    });
  },
  verify: (q) => {
    if (q.prompt.includes('superconductor')) return answerText(q) === SUPER_RIGHT;
    const kind = (['dia', 'para', 'ferro'] as const).find((k) => q.prompt.includes(`(a ${LABEL[k]} substance)`))!;
    const aspect = (Object.keys(BEHAVIOUR) as Aspect[]).find((a) => q.prompt === BEHAVIOUR[a].stem(EXAMPLES[kind].find((s) => q.prompt.includes(`of ${s} (`))!, kind))!;
    return EXAMPLES[kind].some((s) => q.prompt.includes(`of ${s} (`)) && answerText(q) === BEHAVIOUR[aspect].text[kind];
  },
};

const DOES: Record<Kind, string> = {
  dia: 'is pushed weakly away from the pole',
  para: 'is pulled weakly towards the pole',
  ferro: 'is pulled strongly towards the pole and clings to it',
};

export const materialsIdentify: Template<McqQuestion> = {
  id: `${CHAPTER}.materials-identify`,
  chapterId: CHAPTER,
  conceptId: 'materials',
  kind: 'mcq',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const order = rng.shuffle(['dia', 'para', 'ferro'] as const);
    const ex: Record<Kind, string> = { dia: rng.pick(EXAMPLES.dia), para: rng.pick(EXAMPLES.para), ferro: rng.pick(EXAMPLES.ferro) };
    const option = (kinds: readonly Kind[]) => `P ${ex[kinds[0]!]}, Q ${ex[kinds[1]!]}, R ${ex[kinds[2]!]}`;
    const swap = (a: Kind, b: Kind) => order.map((k) => (k === a ? b : k === b ? a : k));
    return mcq(rng, {
      prompt: `${rng.pick(NAMES)} brings three small samples, P, Q and R, one at a time near one pole of a strong magnet. P ${DOES[order[0]!]}; Q ${DOES[order[1]!]}; R ${DOES[order[2]!]}. Which of these could P, Q and R be made of, in that order?`,
      hints: ['Pushed away: diamagnetic. Pulled weakly: paramagnetic. Pulled strongly: ferromagnetic.', `${ex.dia} is diamagnetic, ${ex.para} paramagnetic and ${ex.ferro} ferromagnetic.`],
      working: [
        { title: 'Classes', text: `P is ${LABEL[order[0]!]}, Q is ${LABEL[order[1]!]} and R is ${LABEL[order[2]!]}.` },
        { title: 'Materials', text: `So P could be ${ex[order[0]!]}, Q ${ex[order[1]!]} and R ${ex[order[2]!]}.` },
      ],
      explanation: 'The direction of the push or pull separates diamagnets from the rest; its strength separates para- from ferromagnets.',
      correct: option(order),
      errors: [
        { value: option(swap('dia', 'para')), mistake: 'Swapped the diamagnet and the paramagnet', why: 'A diamagnet is pushed away from the pole; a paramagnet is pulled towards it.', misconceptionId: 'dia-attracted', key: true },
        { value: option(swap('para', 'ferro')), mistake: 'Swapped the paramagnet and the ferromagnet', why: 'A paramagnet is only weakly attracted; strong attraction marks a ferromagnet.', misconceptionId: 'para-strong' },
        { value: option(swap('dia', 'ferro')), mistake: 'Swapped the diamagnet and the ferromagnet', why: `${ex.ferro} is strongly attracted; ${ex.dia} is pushed away.`, misconceptionId: 'example-mixup' },
      ],
    });
  },
  verify: (q) => {
    const kinds = ['P', 'Q', 'R'].map((rod) => (['dia', 'para', 'ferro'] as const).find((k) => q.prompt.includes(`${rod} ${DOES[k]}`))!);
    const named = answerText(q)
      .split(', ')
      .map((part) => part.slice(2));
    return named.every((name, i) => EXAMPLES[kinds[i]!].includes(name));
  },
};

// ── Temperature ──────────────────────────────────────────────────────────────────────────────────────────────────

const INC = 'It increases';
const DEC = 'It decreases';
const SAME = 'It stays the same';
const REV = 'It reverses, pointing against the field';
const FERRO_HOT = 'Paramagnetically: its domains have broken up';
const WHY_HOT = 'Stronger thermal motion turns more of its atomic moments out of line with the field';

export const temperatureEffect: Template<McqQuestion> = {
  id: `${CHAPTER}.temperature-effect`,
  chapterId: CHAPTER,
  conceptId: 'temperature',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const scenario = rng.pick(['cool', 'heat', 'cool', 'heat', 'ferro', 'why'] as const);
    const hints = ['Thermal motion jostles the atomic moments out of line; a field lines them up.'];
    if (scenario === 'cool' || scenario === 'heat') {
      const salt = rng.pick(['a paramagnetic salt', 'a sample of a paramagnetic metal', 'a jar of a paramagnetic gas']);
      // A gas stays a gas: oxygen boils at 90 K, so a cooled gas stops at 150 K; a salt or a metal may go to 77 K.
      const colder = salt.endsWith('gas') ? [200, 150] : [150, 120, 77];
      const [T1, T2] = scenario === 'cool' ? [rng.pick([300, 320, 280]), rng.pick(colder)] : [rng.pick([200, 250, 300]), rng.pick([350, 400, 500])];
      const up = scenario === 'cool';
      return mcq(rng, {
        prompt: `${rng.pick(NAMES)} keeps ${salt} in a steady magnetic field and ${up ? 'cools' : 'warms'} it from ${T1} K to ${T2} K. What happens to its magnetisation?`,
        hints,
        working: [{ title: 'Alignment', text: up ? 'Colder means less thermal jostling, so more atomic moments stay lined up with the field: the magnetisation rises.' : 'Warmer means more thermal jostling, so fewer atomic moments stay lined up: the magnetisation falls.' }],
        explanation: 'A paramagnet’s magnetisation grows as the field is raised or the temperature lowered, until all its atomic moments are lined up (saturation).',
        correct: up ? INC : DEC,
        errors: [
          { value: up ? DEC : INC, mistake: 'Got the effect of temperature backwards', why: 'Heat scrambles the moments; cooling lets the field line them up.', misconceptionId: 'heat-increases-m', key: true },
          { value: SAME, mistake: 'Ignored the temperature', why: 'A paramagnet’s magnetisation depends on its temperature.', misconceptionId: 'temperature-no-effect' },
          { value: REV, mistake: 'Thought it turns diamagnetic', why: 'The moments that line up still point along the field.', misconceptionId: 'para-turns-dia' },
        ],
      });
    }
    if (scenario === 'ferro') {
      const metal = rng.pick(['iron', 'nickel', 'cobalt']);
      return mcq(rng, {
        prompt: `A piece of ${metal} is heated far above the temperature at which its domains break up (its Curie temperature). How does it then behave in a magnetic field?`,
        hints,
        working: [{ title: 'Domains', text: 'Heat breaks up the domain structure gradually; above the Curie temperature the atomic moments act independently, as in a paramagnet.' }],
        explanation: 'A ferromagnet heated far enough becomes a paramagnet; it is ferromagnetic again once it cools.',
        correct: FERRO_HOT,
        errors: [
          { value: 'Diamagnetically: it is pushed out of strong fields', mistake: 'Thought it turns diamagnetic', why: 'Its atoms still carry moments, which a field lines up a little: paramagnetic.', misconceptionId: 'curie-para-to-dia', key: true },
          { value: 'More strongly ferromagnetically than before', mistake: 'Thought heat strengthens the magnetism', why: 'Heat scrambles the moments and breaks up the domains.', misconceptionId: 'heat-increases-m' },
          { value: 'Exactly as it did when cold', mistake: 'Ignored the temperature', why: 'Ferromagnetism depends strongly on temperature.', misconceptionId: 'temperature-no-effect' },
        ],
      });
    }
    return mcq(rng, {
      prompt: 'Why does warming a paramagnetic substance in a steady magnetic field reduce its magnetisation?',
      hints,
      working: [{ title: 'Reason', text: 'The atoms keep their moments; thermal motion keeps turning them out of line with the field, more strongly the hotter it is.' }],
      explanation: 'The field lines the moments up and thermal motion scrambles them: the balance shifts towards disorder as the temperature rises.',
      correct: WHY_HOT,
      errors: [
        { value: 'Heat destroys the magnetic moments of its atoms', mistake: 'Thought heat removes the atomic moments', why: 'The moments are still there; they are just turned out of line.', misconceptionId: 'heat-destroys-moments', key: true },
        { value: 'Heat makes its atoms magnetised against the field', mistake: 'Thought it turns diamagnetic', why: 'Thermal motion scrambles the moments; it does not reverse them.', misconceptionId: 'para-turns-dia' },
        { value: 'It does not: temperature has no effect on magnetisation', mistake: 'Ignored the temperature', why: 'Warming does reduce a paramagnet’s magnetisation.', misconceptionId: 'temperature-no-effect' },
      ],
    });
  },
  verify: (q) => {
    if (q.prompt.includes('Curie temperature')) return answerText(q) === FERRO_HOT;
    if (q.prompt.startsWith('Why')) return answerText(q) === WHY_HOT;
    const [T1, T2] = readNumbers(q.prompt);
    // A two-state paramagnet in a weak field: does its magnetisation rise or fall from T1 to T2?
    return answerText(q) === (paramagnetRatio(T1!, T2!) > 1 ? INC : DEC);
  },
};

/** Temperature pairs in kelvin, and whether to print them in °C. */
const CURIE_PAIRS = [
  [300, 200],
  [300, 150],
  [200, 400],
  [250, 500],
  [300, 400],
  [400, 300],
  [320, 240],
  [280, 350],
] as const;
const kelvinText = (T: number, celsius: boolean) => (celsius ? `${T - 273 < 0 ? '−' : ''}${Math.abs(T - 273)} °C` : `${T} K`);

export const curieLaw: Template<NumericQuestion> = {
  id: `${CHAPTER}.curie-law`,
  chapterId: CHAPTER,
  conceptId: 'temperature',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    const [T1, T2] = rng.pick(CURIE_PAIRS);
    const celsius = rng.bool(0.4);
    const chi1 = rng.pick([1.2, 1.5, 1.8, 3.0, 3.6, 4.8]) * 1e-5;
    const chi2 = (chi1 * T1) / T2;
    const t1 = T1 - 273;
    const t2 = T2 - 273;
    return numeric({
      prompt: `The magnetic susceptibility of a paramagnetic salt is $${tex(chi1, 2)}$ at ${kelvinText(T1, celsius)}. Assuming Curie’s law, find its susceptibility at ${kelvinText(T2, celsius)}.`,
      conventions: ['Give the answer to 2 significant figures.'],
      hints: ['Curie’s law: χ = C/T, with T the absolute temperature.', celsius ? 'Change both temperatures to kelvin first: T = t + 273.' : 'So χT stays the same.'],
      working: [
        { title: 'Formula', text: '$\\chi_2 = \\chi_1\\,\\dfrac{T_1}{T_2}$' },
        { title: 'Substitute', text: `$\\chi_2 = ${tex(chi1, 2)}\\times\\dfrac{${T1}}{${T2}}$${celsius ? ' (temperatures in K)' : ''}` },
        { title: 'Answer', text: `$\\chi_2 = ${show(chi2, 2).tex}$` },
      ],
      explanation: 'Curie’s law holds for a paramagnet whose atoms carry their own moments: the hotter it is, the harder the field finds it to line them up. (An entrance extra: the reprint describes the effect without the formula.)',
      exact: chi2,
      sig: 2,
      unit: '1',
      errors: [
        { value: (chi1 * T2) / T1, mistake: 'Took χ proportional to T', why: 'Heat scrambles the moments, so χ falls as T rises: χ ∝ 1/T.', misconceptionId: 'curie-direct' },
        ...(celsius && t2 !== 0 ? [{ value: (chi1 * t1) / t2, mistake: 'Used the temperatures in °C', why: 'Curie’s law needs absolute temperatures, in kelvin.', misconceptionId: 'celsius-curie' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [chi1, a, b] = readNumbers(q.prompt);
    const celsius = q.prompt.includes('°C');
    const [T1, T2] = celsius ? [a! + 273, b! + 273] : [a!, b!];
    // Statistics of two-state atomic moments, not the 1/T law, gives the ratio of the susceptibilities.
    return agrees(q, chi1! * paramagnetRatio(T1, T2), 1e-9);
  },
};

export const matterTemplates = [magnetisation, magnetisationAtoms, bhm, materialClass, materialBehaviour, materialsIdentify, temperatureEffect, curieLaw] as Template[];
