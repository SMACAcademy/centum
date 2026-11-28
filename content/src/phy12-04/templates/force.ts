import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { forceOnCharge, norm, type Vec3 } from '@centum/em-sim';
import type { Rng, Template } from '@centum/generators';
import {
  AXES,
  CBSE,
  CHAPTER,
  DIRECTIONS,
  E_CHARGE,
  G,
  IN_PLANE,
  NAMES,
  OPPOSITE,
  PLAIN,
  agrees,
  crossDir,
  directionOf,
  mcq,
  n,
  near,
  numeric,
  readNumbers,
  sci,
  sciTex,
  show,
  sig3,
  type Direction,
} from './kit';

/**
 * Forces in a magnetic field (concepts `lorentz-force` and `force-on-conductor`, reprint 4.2.2 and 4.2.3): the force
 * on a moving charge, its direction, a charge in crossed E and B, and the force on a straight current. Each answer is
 * re-found with @centum/em-sim's forceOnCharge, q(E + v × B), from the vectors the prompt describes; a straight wire
 * is its current I along the vector l, so its force is forceOnCharge with q = I and v = l.
 */

const rad = (deg: number) => (deg * Math.PI) / 180;
const PARTICLES = {
  proton: { name: 'proton', q: E_CHARGE },
  electron: { name: 'electron', q: -E_CHARGE },
  alpha: { name: 'alpha particle', q: 2 * E_CHARGE },
} as const;
type Particle = keyof typeof PARTICLES;
const chargeText = (q: number) => `${q < 0 ? '−' : '+'}${sci(Math.abs(q), 1)} C`;

/** The unit vector of a direction word, scaled. */
const along = (d: Direction, size: number): Vec3 => [DIRECTIONS[d].v[0] * size, DIRECTIONS[d].v[1] * size, DIRECTIONS[d].v[2] * size];
const WORDS = Object.entries(PLAIN) as [Direction, string][];
const wordAfter = (text: string, lead: string): Direction | null => {
  for (const [d, w] of WORDS) if (text.includes(`${lead} ${w}`)) return d;
  return null;
};

export const chargeForce: Template<NumericQuestion> = {
  id: `${CHAPTER}.charge-force`,
  chapterId: CHAPTER,
  conceptId: 'lorentz-force',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const p = PARTICLES[rng.pick(['proton', 'electron', 'alpha'] as Particle[])];
    const v = rng.pick([2, 3, 4, 5, 6, 8]) * 10 ** rng.pick([5, 6]);
    const inMilli = rng.bool(0.4);
    const B = inMilli ? rng.pick([20, 40, 50, 80, 200, 250]) / 1000 : rng.pick([0.2, 0.25, 0.4, 0.5, 0.8]);
    const theta = rng.pick([90, 30, 150]);
    const s = Math.sin(rad(theta));
    const F = Math.abs(p.q) * v * B * s;
    const Btext = inMilli ? `${n(B * 1000)} mT` : `${n(B)} T`;
    return numeric({
      prompt: `${p.name === 'proton' ? 'A' : 'An'} ${p.name} (charge ${chargeText(p.q)}) moves at ${sci(v, 1)} m/s at ${theta}° to a uniform magnetic field of ${Btext}. Find the size of the magnetic force on it.`,
      conventions: sig3('N'),
      hints: ['F = |q| v B sin θ, with θ the angle between v and B.', inMilli ? 'Change mT to T first: 1 mT = 10⁻³ T.' : 'The sign of the charge decides the direction, not the size.'],
      working: [
        { title: 'Formula', text: '$F = |q|\\,vB\\sin\\theta$' },
        { title: 'Substitute', text: `$F = ${sciTex(Math.abs(p.q))}\\times${sciTex(v)}\\times${n(B)}\\times\\sin ${theta}^\\circ$` },
        { title: 'Answer', text: `$F = ${show(F, 3).tex}\\,\\text{N}$` },
      ],
      explanation: 'The force is greatest when the charge moves at right angles to B and zero when it moves along B; sin 30° and sin 150° are both ½.',
      exact: F,
      sig: 3,
      unit: 'N',
      errors: [
        ...(theta !== 90 ? [{ value: Math.abs(p.q) * v * B * Math.abs(Math.cos(rad(theta))), mistake: 'Used cos θ', why: 'The magnetic force goes as sin θ: it vanishes along B, where θ = 0.', misconceptionId: 'force-uses-cos' }] : []),
        ...(inMilli ? [{ value: F * 1000, mistake: 'Used the field in mT as if it were in T', why: '1 mT is 10⁻³ T; put B in tesla.', misconceptionId: 'mt-as-t' }] : []),
        ...(p.name === 'alpha particle' ? [{ value: F / 2, mistake: 'Gave the alpha particle the charge of a proton', why: 'An alpha particle carries +2e.', misconceptionId: 'alpha-charge-one' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [charge, v, theta, B] = readNumbers(q.prompt);
    const field = q.prompt.includes(' mT') ? B! / 1000 : B!;
    const F = forceOnCharge({ q: charge!, v: [v!, 0, 0], B: [field * Math.cos(rad(theta!)), field * Math.sin(rad(theta!)), 0] });
    return agrees(q, norm(F));
  },
};

/** The particle, velocity and field words of a direction prompt. */
function directionSetup(rng: Rng) {
  const particle = rng.pick(['proton', 'electron'] as const);
  const v = rng.pick(IN_PLANE);
  const outOfPlane = rng.bool();
  const B: Direction = outOfPlane ? rng.pick(['out', 'into'] as Direction[]) : rng.pick(IN_PLANE.filter((d) => d !== v && d !== OPPOSITE[v]));
  return { particle, v, B };
}

export const chargeForceDirection: Template<McqQuestion> = {
  id: `${CHAPTER}.charge-force-direction`,
  chapterId: CHAPTER,
  conceptId: 'lorentz-force',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const { particle, v, B } = directionSetup(rng);
    const positive = crossDir(v, B)!;
    const F = particle === 'proton' ? positive : OPPOSITE[positive];
    return mcq(rng, {
      prompt: `${particle === 'proton' ? 'A proton' : 'An electron'} moves ${PLAIN[v]} through a uniform magnetic field pointing ${PLAIN[B]}. Which way is the magnetic force on it at that instant?`,
      conventions: [AXES],
      hints: ['F = q v × B: fingers of the right hand along v, curl them towards B, and the thumb gives v × B.', particle === 'electron' ? 'An electron has a negative charge: reverse v × B.' : 'A proton is positive, so F is along v × B.'],
      working: [
        { title: 'v × B', text: `$\\vec v$ is ${PLAIN[v]} and $\\vec B$ ${PLAIN[B]}, so $\\vec v\\times\\vec B$ is ${PLAIN[positive]}.` },
        { title: 'Sign of q', text: particle === 'proton' ? 'q > 0, so F is along v × B.' : 'q < 0, so F is opposite to v × B.' },
        { title: 'Answer', text: `F is ${PLAIN[F]}.` },
      ],
      explanation: 'The magnetic force is at right angles to both v and B, so it is never along either of them.',
      correct: DIRECTIONS[F].text,
      errors: [
        particle === 'proton'
          ? { value: DIRECTIONS[OPPOSITE[F]].text, mistake: 'Took B × v (or used the left hand)', why: 'The force is q v × B, in that order; B × v points the other way.', misconceptionId: 'force-rule-reversed', key: true }
          : { value: DIRECTIONS[OPPOSITE[F]].text, mistake: 'Gave the electron the force on a positive charge', why: 'q is negative, so the force is opposite to v × B.', misconceptionId: 'negative-sign-ignored', key: true },
        { value: DIRECTIONS[v].text, mistake: 'Put the force along the velocity', why: 'A magnetic force is always at right angles to v.', misconceptionId: 'force-along-v' },
        { value: DIRECTIONS[B].text, mistake: 'Put the force along the field', why: 'Unlike qE, the magnetic force is at right angles to B.', misconceptionId: 'force-along-b' },
      ],
    });
  },
  verify: (q) => {
    const v = wordAfter(q.prompt, 'moves');
    const B = wordAfter(q.prompt, 'field pointing');
    if (!v || !B) return false;
    const charge = q.prompt.startsWith('A proton') ? E_CHARGE : -E_CHARGE;
    const F = directionOf(forceOnCharge({ q: charge, v: along(v, 2e5), B: along(B, 0.3) }));
    return F !== null && q.options.find((o) => o.id === q.answer)!.text === DIRECTIONS[F].text;
  },
};

export const crossedFields: Template<NumericQuestion> = {
  id: `${CHAPTER}.crossed-fields`,
  chapterId: CHAPTER,
  conceptId: 'lorentz-force',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const p = PARTICLES[rng.pick(['proton', 'electron', 'alpha'] as Particle[])];
    const E = rng.pick([2, 3, 4, 5, 6, 8, 9, 12, 15, 20, 24, 30]);
    const B = rng.pick([10, 20, 25, 40, 50, 60, 80, 100, 120, 150, 200]);
    const v = (E * 1000) / (B / 1000);
    if (v < 1e4 || v > 3e6) return null;
    const plural = p.name === 'alpha particle' ? 'alpha particles' : `${p.name}s`;
    return numeric({
      prompt: `A narrow beam of ${plural} moves to the right (+x) into a region where a uniform electric field of ${E} kV/m points down the page (−y) and a uniform magnetic field of ${B} mT points into the page (⊗). At what speed do the ${plural} pass straight through without being deflected?`,
      conventions: [AXES, ...sig3('m/s')],
      hints: ['Undeflected means no net force: q(E + v × B) = 0.', 'The electric and magnetic forces are opposite, so qE = qvB.'],
      working: [
        { title: 'Balance', text: '$qE = qvB \\Rightarrow v = \\dfrac{E}{B}$' },
        { title: 'Substitute', text: `$v = \\dfrac{${E}\\times10^{3}\\,\\text{V/m}}{${B}\\times10^{-3}\\,\\text{T}}$` },
        { title: 'Answer', text: `$v = ${show(v, 3).tex}\\,\\text{m/s}$` },
      ],
      explanation: `The charge cancels: protons, electrons and alpha particles at this speed all go straight through. For ${plural} the two forces ${p.q > 0 ? 'are down (qE) and up (qvB)' : 'are up (qE) and down (qvB)'}.`,
      exact: v,
      sig: 3,
      unit: 'm/s',
      errors: [
        { value: B / 1000 / (E * 1000), mistake: 'Divided B by E', why: 'qE = qvB gives v = E/B.', misconceptionId: 'selector-ratio-inverted' },
        { value: v / 1000, mistake: 'Used the field in mT as if it were in T', why: '1 mT is 10⁻³ T; with kV/m in V/m and mT in T, v = E/B.', misconceptionId: 'mt-as-t' },
      ],
    });
  },
  verify: (q) => {
    const [E, B] = readNumbers(q.prompt);
    const charge = q.prompt.includes('electrons') ? -E_CHARGE : q.prompt.includes('alpha') ? 2 * E_CHARGE : E_CHARGE;
    const field = { E: [0, -E! * 1000, 0] as Vec3, B: [0, 0, -B! / 1000] as Vec3 };
    const at = (v: number) => norm(forceOnCharge({ q: charge, v: [v, 0, 0], ...field }));
    const electric = Math.abs(charge) * E! * 1000;
    // No net force at the answer, and a clear one 1% either side of it.
    return at(q.exact!) <= 1e-9 * electric && at(1.01 * q.exact!) > 1e-3 * electric && at(0.99 * q.exact!) > 1e-3 * electric && agrees(q, q.exact!);
  },
};

export const wireForce: Template<NumericQuestion> = {
  id: `${CHAPTER}.wire-force`,
  chapterId: CHAPTER,
  conceptId: 'force-on-conductor',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const L = rng.pick([10, 20, 25, 40, 50, 60, 80]);
    const I = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const B = rng.pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.6, 0.8]);
    const theta = rng.pick([90, 30, 150]);
    const F = B * I * (L / 100) * Math.sin(rad(theta));
    const thing = rng.pick(['A straight copper wire', 'A straight length of wire', 'A straight aluminium rod', 'A straight conductor']);
    return numeric({
      prompt: `${thing} ${L} cm long carries a current of ${I} A in a uniform magnetic field of ${n(B)} T. The wire makes an angle of ${theta}° with the field. Find the size of the force on it.`,
      conventions: sig3('N'),
      hints: ['F = BIL sin θ, with θ the angle between the wire (the current) and B.', 'Put L in metres.'],
      working: [
        { title: 'Formula', text: '$F = BIL\\sin\\theta$' },
        { title: 'Substitute', text: `$F = ${n(B)}\\times${I}\\times${n(L / 100)}\\times\\sin ${theta}^\\circ$` },
        { title: 'Answer', text: `$F = ${show(F, 3).tex}\\,\\text{N}$` },
      ],
      explanation: 'F = I l × B adds up the pushes on all the drifting charges in the wire; only the part of the wire across B counts.',
      exact: F,
      sig: 3,
      unit: 'N',
      errors: [
        ...(theta !== 90 ? [{ value: B * I * (L / 100) * Math.abs(Math.cos(rad(theta))), mistake: 'Used cos θ', why: 'A wire along B feels no force, so the factor is sin θ.', misconceptionId: 'wire-force-cos' }] : []),
        { value: B * I * L * Math.sin(rad(theta)), mistake: 'Used the length in centimetres', why: 'In F = BIL, L must be in metres.', misconceptionId: 'wire-length-cm' },
      ],
    });
  },
  verify: (q) => {
    const [L, I, B, theta] = readNumbers(q.prompt);
    const l: Vec3 = [(L! / 100) * Math.cos(rad(theta!)), (L! / 100) * Math.sin(rad(theta!)), 0];
    return agrees(q, norm(forceOnCharge({ q: I!, v: l, B: [B!, 0, 0] })));
  },
};

export const wireForceDirection: Template<McqQuestion> = {
  id: `${CHAPTER}.wire-force-direction`,
  chapterId: CHAPTER,
  conceptId: 'force-on-conductor',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const { v: I, B } = directionSetup(rng);
    const F = crossDir(I, B)!;
    const who = rng.pick(NAMES);
    return mcq(rng, {
      prompt: `In ${who}’s experiment a straight wire carries a current ${PLAIN[I]} through a uniform magnetic field pointing ${PLAIN[B]}. Which way is the force on the wire?`,
      conventions: [AXES],
      hints: ['F = I l × B, with l along the current.', 'Right hand: fingers along I, curl them towards B; the thumb gives F.'],
      working: [
        { title: 'l × B', text: `$\\vec l$ is ${PLAIN[I]} and $\\vec B$ ${PLAIN[B]}, so $\\vec l\\times\\vec B$ is ${PLAIN[F]}.` },
        { title: 'Answer', text: `F is ${PLAIN[F]}, at right angles to both the wire and the field.` },
      ],
      explanation: 'The same rule as for a moving positive charge, since a conventional current is positive charge moving along the wire.',
      correct: DIRECTIONS[F].text,
      errors: [
        { value: DIRECTIONS[OPPOSITE[F]].text, mistake: 'Took B × l (or used the left hand)', why: 'The force is I l × B, in that order.', misconceptionId: 'wire-rule-reversed', key: true },
        { value: DIRECTIONS[I].text, mistake: 'Put the force along the current', why: 'The force is at right angles to the wire.', misconceptionId: 'wire-force-along-current' },
        { value: DIRECTIONS[B].text, mistake: 'Put the force along the field', why: 'The force is at right angles to B as well.', misconceptionId: 'wire-force-along-field' },
      ],
    });
  },
  verify: (q) => {
    const I = wordAfter(q.prompt, 'a current');
    const B = wordAfter(q.prompt, 'field pointing');
    if (!I || !B) return false;
    const F = directionOf(forceOnCharge({ q: 3, v: along(I, 0.5), B: along(B, 0.2) }));
    return F !== null && q.options.find((o) => o.id === q.answer)!.text === DIRECTIONS[F].text;
  },
};

export const levitateWire: Template<NumericQuestion> = {
  id: `${CHAPTER}.levitate-wire`,
  chapterId: CHAPTER,
  conceptId: 'force-on-conductor',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const m = rng.pick([20, 25, 30, 40, 50, 60, 80]);
    const L = rng.pick([20, 25, 40, 50, 80]);
    const B = rng.pick([0.2, 0.25, 0.4, 0.5, 0.8]);
    const I = ((m / 1000) * G) / (B * (L / 100));
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} hangs a horizontal metal rod of mass ${m} g and length ${L} cm from two light, flexible threads. A uniform horizontal magnetic field of ${n(B)} T acts at right angles to the rod. What current through the rod makes the threads just go slack? Take g = ${G} m s⁻².`,
      conventions: sig3('A'),
      hints: ['The threads go slack when the magnetic force upward equals the weight.', 'BIL = mg, with m in kg and L in m.'],
      working: [
        { title: 'Balance', text: '$BIL = mg \\Rightarrow I = \\dfrac{mg}{BL}$' },
        { title: 'Substitute', text: `$I = \\dfrac{${n(m / 1000)}\\times${G}}{${n(B)}\\times${n(L / 100)}}$` },
        { title: 'Answer', text: `$I = ${show(I, 3).tex}\\,\\text{A}$, in the direction that makes I l × B point up` },
      ],
      explanation: 'Only the mass per unit length m/L matters: a longer rod of the same wire needs the same current.',
      exact: I,
      sig: 3,
      unit: 'A',
      errors: [
        { value: m / 1000 / (B * (L / 100)), mistake: 'Balanced the force against the mass instead of the weight', why: 'The weight is mg, in newtons.', misconceptionId: 'weight-no-g' },
        { value: I / 100, mistake: 'Used the length in centimetres', why: 'In F = BIL, L must be in metres.', misconceptionId: 'wire-length-cm' },
      ],
    });
  },
  verify: (q) => {
    const [m, L, B, g] = readNumbers(q.prompt);
    const F = norm(forceOnCharge({ q: q.exact!, v: [L! / 100, 0, 0], B: [0, 0, B!] }));
    return near(F, (m! / 1000) * g!, 1e-9) && agrees(q, q.exact!);
  },
};

export const forceTemplates = [chargeForce, chargeForceDirection, crossedFields, wireForce, wireForceDirection, levitateWire] as Template[];
