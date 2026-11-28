import type { CommonError, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { emfFromFlux, motionalEmf } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, NAMES, agrees, chosen, giveIn, mcq, n, numeric, readNumbers, show } from './kit';
import { VOLT_FACTOR, voltUnit } from './faraday';

/**
 * Motional emf (concept `motional-emf`, NCERT 6.6). The CBSE 2026-27 list does not name it separately, but it is an
 * induced emf in the reprint and board papers ask it, so every item here is CBSE as well as JEE and NEET
 * (rulings-2-phy12-06 R2-01). The numbers work by hand: no calculator.
 * Verify uses @centum/em-sim motionalEmf (the flux change of the rails-and-rod circuit, never Blv), and emfFromFlux on
 * the swept or enclosed area for a rotating rod and a loop leaving a field.
 */

/** A small quantity in its base unit from 1 up, otherwise with the milli prefix. */
const milli = (x: number, base: string): { value: number; unit: string } => (Math.abs(x) >= 1 ? { value: x, unit: base } : { value: x * 1e3, unit: `m${base}` });
const factor = (unit: string) => (unit.startsWith('m') && unit.length > 1 ? 1e3 : 1);

export const motionalEmfT: Template<NumericQuestion> = {
  id: `${CHAPTER}.motional-emf`,
  chapterId: CHAPTER,
  conceptId: 'motional-emf',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const B = rng.pick([0.2, 0.25, 0.4, 0.5, 0.8]);
      const lcm = rng.pick([20, 25, 40, 50, 80]);
      const v = rng.pick([2, 3, 4, 5, 8, 10]);
      const emf = B * (lcm / 100) * v;
      const { value, unit } = voltUnit(emf);
      return numeric({
        prompt: `A metal rod ${lcm} cm long slides at ${v} m/s along a pair of parallel rails, in a uniform magnetic field of ${n(B)} T perpendicular to the plane of the rails. The rod, its velocity and the field are at right angles to one another. Find the emf between the ends of the rod.`,
        conventions: [giveIn(unit)],
        hints: ['The area of the circuit grows by l·v each second, so the flux grows by Blv each second.', 'Put l in metres.'],
        working: [
          { title: 'Formula', text: '$\\varepsilon = Blv$' },
          { title: 'Substitute', text: `$\\varepsilon = ${n(B)}\\,\\text{T}\\times${n(lcm / 100)}\\,\\text{m}\\times${v}\\,\\text{m/s}$` },
          { title: 'Answer', text: `$\\varepsilon = ${show(value, 3).tex}\\,\\text{${unit}}$` },
        ],
        explanation: 'The same answer comes from the force qvB on each free charge in the rod: the work done per unit charge along the rod is Bvl.',
        exact: value,
        sig: 3,
        unit,
        errors: [
          { value: value * 100, mistake: 'Left the length in cm', why: 'With B in tesla and v in m/s, l must be in metres.', misconceptionId: 'si-unconverted' },
          { value: 0, mistake: 'Took the emf as zero because the field is steady', why: 'The field is steady, but the area of the circuit, and so its flux, keeps growing.', misconceptionId: 'rod-no-flux' },
        ],
      });
    }
    const span = rng.pick([20, 25, 30, 35, 40, 50]);
    const v = rng.pick([150, 180, 200, 240, 250]);
    const BuT = rng.pick([20, 30, 40, 50]);
    const emf = BuT * 1e-6 * span * v;
    const { value, unit } = voltUnit(emf);
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} is flying an aircraft of wingspan ${span} m horizontally at ${v} m/s over a place where the vertical component of the earth’s magnetic field is ${BuT} µT. Find the emf induced between the tips of its wings.`,
      conventions: [giveIn(unit)],
      hints: ['The wings cut the vertical component of the field as the aircraft moves horizontally.', 'ε = B_V l v, with B in tesla.'],
      working: [
        { title: 'Formula', text: '$\\varepsilon = B_V l v$' },
        { title: 'Substitute', text: `$\\varepsilon = ${BuT}\\times10^{-6}\\times${span}\\times${v}$` },
        { title: 'Answer', text: `$\\varepsilon = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'Only the component of B perpendicular to both the wing and the velocity counts: here the vertical one.',
      exact: value,
      sig: 3,
      unit,
      errors: [{ value: value * 1e6, mistake: 'Left the field in µT', why: '1 µT = 10⁻⁶ T.', misconceptionId: 'si-unconverted' }],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const [B, l, v] = q.prompt.includes('wingspan') ? [nums[2]! * 1e-6, nums[0]!, nums[1]!] : [nums[2]!, nums[0]! / 100, nums[1]!];
    return agrees(q, motionalEmf({ B, l, v }).magnitude * VOLT_FACTOR[q.unit]!);
  },
};

export const rodForce: Template<NumericQuestion> = {
  id: `${CHAPTER}.rod-force`,
  chapterId: CHAPTER,
  conceptId: 'motional-emf',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const B = rng.pick([0.2, 0.4, 0.5, 0.8, 1]);
    const l = rng.pick([0.2, 0.25, 0.4, 0.5]);
    const v = rng.pick([2, 4, 5, 10]);
    const R = rng.pick([0.5, 1, 2, 4, 5]);
    const ask = rng.pick(['current', 'force', 'power'] as const);
    const emf = B * l * v;
    const I = emf / R;
    const F = B * I * l;
    const P = F * v;
    const raw = ask === 'current' ? I : ask === 'force' ? F : P;
    const base = ask === 'current' ? 'A' : ask === 'force' ? 'N' : 'W';
    const { value, unit } = milli(raw, base);
    const k = factor(unit);
    const errors: CommonError<number>[] =
      ask === 'current'
        ? [{ value: emf * k, mistake: 'Gave the emf as the current', why: 'I = ε/R = Blv/R.', misconceptionId: 'rod-current-is-emf' }]
        : ask === 'force'
          ? [
              { value: I * k, mistake: 'Wrote the force as Blv/R', why: 'F = BIl = B²l²v/R: the current Blv/R is multiplied by Bl again.', misconceptionId: 'force-no-square' },
              { value: B * emf * k, mistake: 'Used the emf in place of the current', why: 'F = BIl with I = ε/R.', misconceptionId: 'rod-current-is-emf' },
            ]
          : [{ value: F * k, mistake: 'Wrote the power as B²l²v/R', why: 'P = Fv = B²l²v²/R: the force is multiplied by the speed.', misconceptionId: 'power-one-v' }];
    const what = ask === 'current' ? 'the current in the circuit' : ask === 'force' ? 'the magnetic force on the rod' : 'the power needed to keep the rod moving at that speed';
    return numeric({
      prompt: `A rod ${n(l)} m long slides without friction at a steady ${v} m/s along two parallel rails joined at one end by a ${R} Ω resistor. A uniform field of ${n(B)} T acts perpendicular to the plane of the rails. The rod and rails have no resistance. Find ${what}.`,
      conventions: [giveIn(unit)],
      hints: ['The emf is Blv and the current Blv/R.', ask === 'current' ? 'Divide the emf by the resistance.' : ask === 'force' ? 'The field pushes on the current in the rod with F = BIl, against the motion.' : 'At a steady speed the push equals the magnetic force, and P = Fv; it all becomes heat, I²R.'],
      working: [
        { title: 'Emf and current', text: `$\\varepsilon = Blv = ${show(emf, 3).tex}\\,\\text{V}$, $I = \\dfrac{\\varepsilon}{R} = ${show(I, 3).tex}\\,\\text{A}$` },
        ...(ask === 'current' ? [] : [{ title: 'Force', text: `$F = BIl = ${n(B)}\\times${show(I, 3).tex}\\times${n(l)} = ${show(F, 3).tex}\\,\\text{N}$` }]),
        ...(ask === 'power' ? [{ title: 'Power', text: `$P = Fv = ${show(F, 3).tex}\\times${v} = ${show(P, 3).tex}\\,\\text{W}$ (and $I^2R$ gives the same)` }] : []),
        { title: 'Answer', text: `${show(value, 3).tex} ${unit}` },
      ],
      explanation: 'The force on the induced current always opposes the motion (Lenz): the work done against it each second, Fv, appears as heat I²R in the resistor.',
      exact: value,
      sig: 3,
      unit,
      errors,
    });
  },
  // The emf from em-sim's flux route; the force from BIl; the power checked two ways, Fv and I²R (energy conservation).
  verify: (q) => {
    const [l, v, R, B] = readNumbers(q.prompt);
    const emf = motionalEmf({ B: B!, l: l!, v: v! }).magnitude;
    const I = emf / R!;
    const F = B! * I * l!;
    const k = factor(q.unit);
    if (q.prompt.includes('the current')) return agrees(q, I * k);
    if (q.prompt.includes('the magnetic force')) return agrees(q, F * k);
    return agrees(q, F * v! * k) && agrees(q, I * I * R! * k);
  },
};

const rodOption = (end: 'top' | 'bottom', flow: 'up' | 'down') => `The ${end} end; the current flows ${flow} the rod`;
const ROD_NONE = 'Both ends are at the same potential, and no current flows';

export const rodPolarity: Template<McqQuestion> = {
  id: `${CHAPTER}.rod-polarity`,
  chapterId: CHAPTER,
  conceptId: 'motional-emf',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const field = rng.pick(['into', 'out of'] as const);
    const way = rng.pick(['right', 'left'] as const);
    // F = q v × B on positive charges: right (+x) with B into the page (−z) gives +y, up the rod; each reversal flips it.
    const up = (way === 'right') === (field === 'into');
    const end = up ? 'top' : 'bottom';
    const flow = up ? 'up' : 'down';
    const otherEnd = up ? 'bottom' : 'top';
    const otherFlow = up ? 'down' : 'up';
    return mcq(rng, {
      prompt: `Two parallel rails run left to right across the page and are joined at one end by a resistor. A metal rod lies across them, running up and down the page. A uniform magnetic field points ${field} the page (${field === 'into' ? '⊗' : '⊙'}). The rod is moved to the ${way} at a steady speed. Which end of the rod is at the higher potential, and which way does the current flow in the rod?`,
      conventions: ['Current means conventional current; “up” is towards the top of the page.'],
      hints: ['The force on a positive charge in the rod is q v × B.', 'The rod is the source: inside a source, current flows towards its positive end.'],
      working: [
        { title: 'Force on the charges', text: `$\\vec v$ to the ${way} and $\\vec B$ ${field} the page give $q\\vec v\\times\\vec B$ ${up ? 'up' : 'down'} the rod for a positive charge.` },
        { title: 'Polarity', text: `Positive charge collects at the ${end}, so the ${end} end is at the higher potential.` },
        { title: 'Current', text: `In the closed circuit the current flows ${flow} through the rod (from its low end to its high end, as in a cell) and back through the resistor.` },
      ],
      explanation: 'The moving rod is a source of emf Blv. Lenz’s law agrees: the current makes the field push back on the rod, against its motion.',
      correct: rodOption(end, flow),
      errors: [
        { value: rodOption(otherEnd, otherFlow), mistake: 'Reversed the force on the charges', why: 'Use q v × B with the right hand: fingers along v, curl them towards B, thumb gives the force on a positive charge.', misconceptionId: 'rod-wrong-hand', key: true },
        { value: rodOption(end, otherFlow), mistake: 'Treated the rod like a resistor', why: 'Outside the source current flows from high to low potential; inside the rod, the source, it flows from low to high.', misconceptionId: 'rod-as-load' },
        { value: ROD_NONE, mistake: 'Thought a steady field gives no emf', why: 'The field is steady, but the rod sweeps through it and the circuit’s flux changes.', misconceptionId: 'rod-no-flux' },
      ],
    });
  },
  // em-sim's geometry: rails along x, rod along y, B > 0 out of the page, v > 0 to the right; rodCurrent is the
  // direction of the current in the rod, and the end it flows towards is at the higher potential.
  verify: (q) => {
    const B = q.prompt.includes('points into the page') ? -0.5 : 0.5;
    const v = q.prompt.includes('to the right') ? 2 : -2;
    const r = motionalEmf({ B, l: 0.3, v });
    if (r.rodCurrent === 'none') return chosen(q) === ROD_NONE;
    return chosen(q) === (r.rodCurrent === '+y' ? rodOption('top', 'up') : rodOption('bottom', 'down'));
  },
};

export const rotatingRod: Template<NumericQuestion> = {
  id: `${CHAPTER}.rotating-rod`,
  chapterId: CHAPTER,
  conceptId: 'motional-emf',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const Lcm = rng.pick([20, 30, 40, 50, 60]);
    const B = rng.pick([0.1, 0.2, 0.4, 0.5, 0.8]);
    const revs = rng.bool();
    const nu = rng.pick([5, 10, 20, 25]);
    const w = revs ? 2 * Math.PI * nu : rng.pick([50, 100, 150, 200, 300]);
    const L = Lcm / 100;
    const emf = 0.5 * B * w * L * L;
    const { value, unit } = voltUnit(emf);
    const f = VOLT_FACTOR[unit]!;
    const spin = revs ? `${nu} revolutions per second` : `an angular speed of ${w} rad/s`;
    return numeric({
      prompt: `A copper rod ${Lcm} cm long is pivoted at one end and turned at ${spin} about that end, in a plane perpendicular to a uniform magnetic field of ${n(B)} T. Find the emf between the ends of the rod.`,
      conventions: [giveIn(unit)],
      hints: ['Each piece dr of the rod moves at v = ωr, so it adds B ωr dr; the speeds range from 0 to ωL.', revs ? 'ω = 2πν.' : 'Or: the rod sweeps area ½L²ω each second.'],
      working: [
        ...(revs ? [{ title: 'Angular speed', text: `$\\omega = 2\\pi\\nu = 2\\pi\\times${nu} = ${show(w, 3).tex}\\,\\text{rad/s}$` }] : []),
        { title: 'Formula', text: '$\\varepsilon = \\int_0^L B\\omega r\\,dr = \\tfrac12 B\\omega L^2$' },
        { title: 'Substitute', text: `$\\varepsilon = \\tfrac12\\times${n(B)}\\times${show(w, 4).tex}\\times(${n(L)})^2$` },
        { title: 'Answer', text: `$\\varepsilon = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'The middle of the rod moves at the average speed ωL/2, so the emf is B(ωL/2)L.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: 2 * value, mistake: 'Used the speed of the outer end for the whole rod', why: 'The speed grows from 0 at the pivot to ωL at the end; on average it is ωL/2.', misconceptionId: 'rotating-full-v' },
        ...(revs ? [{ value: 0.5 * B * nu * L * L * f, mistake: 'Used revolutions per second as ω', why: 'ω = 2πν in rad/s.', misconceptionId: 'rev-not-rad' }] : []),
        { value: value * 1e4, mistake: 'Left the length in cm', why: 'L must be in metres; L² in cm² is 10⁴ times too big.', misconceptionId: 'si-unconverted' },
      ],
    });
  },
  // The flux through the sector the rod sweeps (it closes a circuit through a ring), differentiated numerically.
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const L = nums[0]! / 100;
    const w = q.prompt.includes('revolutions') ? 2 * Math.PI * nums[1]! : nums[1]!;
    const B = nums[2]!;
    return agrees(q, Math.abs(emfFromFlux((t) => B * 0.5 * L * L * w * t, 0.01)) * VOLT_FACTOR[q.unit]!);
  },
};

const LOOPS = [
  [4, 3],
  [5, 3],
  [6, 5],
  [10, 5],
  [12, 8],
  [10, 15],
  [5, 8],
] as const;

export const loopExit: Template<NumericQuestion> = {
  id: `${CHAPTER}.loop-exit`,
  chapterId: CHAPTER,
  conceptId: 'motional-emf',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const [a, b] = rng.pick(LOOPS);
    const B = rng.pick([0.2, 0.4, 0.5, 0.6]);
    const v = rng.pick([2, 4, 5, 10]);
    const ask = rng.pick(['emf', 'time'] as const);
    const setup = `A rectangular wire loop ${a} cm by ${b} cm lies in the plane of the page, in a region of uniform magnetic field of ${n(B)} T directed into the page. The straight edge of the field region runs parallel to the ${a} cm sides. The loop is pulled out across that edge at a steady ${v} cm/s, moving along its ${b} cm sides.`;
    if (ask === 'emf') {
      const emf = B * (a / 100) * (v / 100);
      const { value, unit } = voltUnit(emf);
      return numeric({
        prompt: `${setup} Find the emf induced in the loop while it crosses the edge.`,
        conventions: [giveIn(unit)],
        hints: ['Only the area still inside the field counts: it shrinks by (length of the edge-side) × v each second.', 'The side cutting the edge is the one parallel to it.'],
        working: [
          { title: 'Rate of change of area', text: `$\\dfrac{dA}{dt} = ${a}\\,\\text{cm}\\times${v}\\,\\text{cm/s} = ${n(a / 100)}\\times${n(v / 100)}\\,\\text{m}^2\\text{/s}$` },
          { title: 'Emf', text: `$\\varepsilon = B\\dfrac{dA}{dt} = ${n(B)}\\times${n(a / 100)}\\times${n(v / 100)}$` },
          { title: 'Answer', text: `$\\varepsilon = ${show(value, 3).tex}\\,\\text{${unit}}$` },
        ],
        explanation: 'While part of the loop is in the field and part out, its flux falls at a steady rate, so the emf is steady.',
        exact: value,
        sig: 3,
        unit,
        errors: [
          { value: (value * b) / a, mistake: 'Used the side along the motion', why: `The ${a} cm side lies along the edge and sweeps across it; the ${b} cm sides move along their own length.`, misconceptionId: 'exit-wrong-side' },
          { value: value * 1e4, mistake: 'Left the length and speed in cm', why: 'Convert to metres and m/s.', misconceptionId: 'si-unconverted' },
        ],
      });
    }
    const t = b / v;
    return numeric({
      prompt: `${setup} It starts wholly inside the field, with one ${a} cm side on the edge. For how long is an emf induced in the loop?`,
      conventions: [giveIn('s')],
      hints: ['An emf is induced only while the flux is changing: from the moment the loop starts to cross until it is wholly out.', `The loop must move its own length along the motion, ${b} cm.`],
      working: [
        { title: 'Distance', text: `The loop moves ${b} cm before it is wholly outside.` },
        { title: 'Time', text: `$t = \\dfrac{${b}\\,\\text{cm}}{${v}\\,\\text{cm/s}} = ${show(t, 3).tex}\\,\\text{s}$` },
      ],
      explanation: 'Before it starts to cross and once it is out, the flux is steady and there is no emf.',
      exact: t,
      sig: 3,
      unit: 's',
      errors: [{ value: a / v, mistake: 'Used the side parallel to the edge', why: `The loop moves along its ${b} cm sides, so it must travel ${b} cm to leave.`, misconceptionId: 'exit-wrong-side' }],
    });
  },
  // The flux of the part of the loop still inside the field: emfFromFlux for the emf; for the time, where that flux
  // reaches zero (found by bisection) when the loop starts wholly inside.
  verify: (q) => {
    const [a, b, B, , v] = readNumbers(q.prompt);
    const inside = (x: number) => Math.max(0, Math.min(x, b! / 100));
    if (q.unit === 's') {
      const flux = (t: number) => B! * (a! / 100) * inside(b! / 100 - (v! / 100) * t);
      let lo = 0;
      let hi = 1000;
      for (let k = 0; k < 200; k++) {
        const mid = (lo + hi) / 2;
        if (flux(mid) > 0) lo = mid;
        else hi = mid;
      }
      return agrees(q, (lo + hi) / 2, 1e-9);
    }
    const flux = (t: number) => B! * (a! / 100) * inside(b! / 200 - (v! / 100) * t);
    return agrees(q, Math.abs(emfFromFlux(flux, 0, 1e-3)) * VOLT_FACTOR[q.unit]!);
  },
};

export const motionalTemplates = [motionalEmfT, rodForce, rodPolarity, rotatingRod, loopExit] as Template[];
