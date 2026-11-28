import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { measureOrbit, norm, traceCharge, type Orbit, type Vec3 } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { AXES, CHAPTER, ENTRANCE, E_CHARGE, M_ELECTRON, M_PROTON, NAMES, PLAIN, agrees, mcq, n, numeric, readNumbers, sci, sciTex, show, sig3, type Direction } from './kit';

/**
 * Charge motion in a uniform magnetic field (concept `charge-motion`, reprint 4.3). NCERT-only for CBSE but core for
 * JEE and NEET, so every item here is Entrance (content-plan §3.2 row 4) and prints the charge and mass it uses
 * (em-authoring: a deuteron is 2mₚ, an alpha particle 4mₚ with charge 2e). Each answer is re-found by tracing the
 * motion with RK4 (@centum/em-sim traceCharge) and measuring the orbit from the positions alone (measureOrbit).
 */

const rad = (deg: number) => (deg * Math.PI) / 180;
const PARTICLES = {
  proton: { name: 'proton', q: E_CHARGE, m: M_PROTON },
  deuteron: { name: 'deuteron', q: E_CHARGE, m: 2 * M_PROTON },
  alpha: { name: 'alpha particle', q: 2 * E_CHARGE, m: 4 * M_PROTON },
  electron: { name: 'electron', q: -E_CHARGE, m: M_ELECTRON },
} as const;
type Particle = keyof typeof PARTICLES;
type P = (typeof PARTICLES)[Particle];

const article = (p: P) => (p.name === 'alpha particle' || p.name === 'electron' ? 'An' : 'A');
/** “A proton (mass 1.7 × 10⁻²⁷ kg, charge +1.6 × 10⁻¹⁹ C)”: the data the question depends on. */
const described = (p: P) => `${article(p)} ${p.name} (mass ${sci(p.m, 1)} kg, charge ${p.q < 0 ? '−' : '+'}${sci(Math.abs(p.q), 1)} C)`;
/** The particle named in a prompt, and its mass and charge as printed (verify reads them back). */
function particleIn(prompt: string): { m: number; q: number } {
  const [m, q] = readNumbers(prompt);
  return { m: m!, q: prompt.includes('charge −') ? -q! : q! };
}

/** A field in T or mT for the particle: electrons need a few mT, ions a few tenths of a tesla. */
function pickField(rng: { pick<T>(xs: readonly T[]): T }, p: P): { B: number; text: string; milli: boolean } {
  if (p.name === 'electron') {
    const mT = rng.pick([1, 2, 4, 5]);
    return { B: mT / 1000, text: `${mT} mT`, milli: true };
  }
  const T = rng.pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.8]);
  return { B: T, text: `${n(T)} T`, milli: false };
}
const fieldIn = (prompt: string, value: number) => (/\d mT/.test(prompt) ? value / 1000 : value);

/**
 * Trace a charge with RK4 for 1.1 turns (550 steps, 500 a turn: the RK4 error is below 10⁻⁸) in B along +z, and
 * measure its orbit. The expected period only sets how long to trace; the period reported is measured.
 */
function orbitOf(q: number, m: number, v0: Vec3, B: number): Orbit {
  const T = (2 * Math.PI * m) / (Math.abs(q) * B);
  return measureOrbit(traceCharge({ q, m, v0, B: [0, 0, B], t: 1.1 * T, steps: 550 }), [0, 0, B]);
}

export const chargeSense: Template<McqQuestion> = {
  id: `${CHAPTER}.charge-sense`,
  chapterId: CHAPTER,
  conceptId: 'charge-motion',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 1,
  generate(rng) {
    const key = rng.pick(['proton', 'electron', 'alpha'] as Particle[]);
    const p = PARTICLES[key];
    const field = rng.pick(['out', 'into'] as Direction[]);
    const v = rng.pick(['right', 'left', 'up', 'down'] as Direction[]);
    // With B out of the page a positive charge goes clockwise (v × B turns it to its right); into the page, anticlockwise.
    const positiveClockwise = field === 'out';
    const clockwise = p.q > 0 ? positiveClockwise : !positiveClockwise;
    const sense = clockwise ? 'clockwise' : 'anticlockwise';
    const other = clockwise ? 'anticlockwise' : 'clockwise';
    return mcq(rng, {
      prompt: `(Entrance) ${article(p)} ${p.name} moving ${PLAIN[v]} enters a uniform magnetic field pointing ${PLAIN[field]}, at right angles to its velocity. Which describes its motion in the field, as seen on the page?`,
      conventions: [AXES],
      hints: ['F = q v × B is at right angles to v: it bends the path but never changes the speed.', `Find the force at the entry point; the circle’s centre lies on that side.${p.q < 0 ? ' The electron is negative.' : ''}`],
      working: [
        { title: 'Force at entry', text: `For a ${p.q > 0 ? 'positive' : 'negative'} charge with B ${PLAIN[field]}, q v × B turns the velocity to its ${clockwise ? 'right' : 'left'}.` },
        { title: 'Motion', text: `It goes round ${sense}, at a steady speed, since a force at right angles to v does no work.` },
      ],
      explanation: 'Positive and negative charges circle opposite ways in the same field, and reversing B reverses the sense.',
      correct: `A circle, ${sense}, at a steady speed`,
      errors: [
        { value: `A circle, ${other}, at a steady speed`, mistake: p.q < 0 ? 'Gave the electron the sense of a positive charge' : 'Took B × v instead of v × B', why: p.q < 0 ? 'A negative charge feels the force opposite to v × B.' : 'The force on a positive charge is along v × B.', misconceptionId: 'circle-sense-reversed', key: true },
        { value: `A circle, ${sense}, speeding up as it goes`, mistake: 'Thought the magnetic force speeds the charge up', why: 'The force is always at right angles to v, so it does no work.', misconceptionId: 'orbit-speed-changes' },
        { value: 'It turns to move along the field lines', mistake: 'Thought a charge follows the field lines', why: 'The force is at right angles to B as well: a charge moving across B circles in the plane at right angles to B.', misconceptionId: 'follows-field-lines' },
      ],
    });
  },
  verify: (q) => {
    const words = Object.entries(PLAIN) as [Direction, string][];
    const v = words.find(([, w]) => q.prompt.includes(`moving ${w}`))?.[0];
    const out = q.prompt.includes('pointing out of the page');
    if (!v) return false;
    const p = q.prompt.includes('electron') ? PARTICLES.electron : q.prompt.includes('alpha') ? PARTICLES.alpha : PARTICLES.proton;
    const dir: Record<string, Vec3> = { right: [1, 0, 0], left: [-1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };
    const speed = 2e5;
    const B = 0.1 * (out ? 1 : -1);
    const T = (2 * Math.PI * p.m) / (Math.abs(p.q) * Math.abs(B));
    const trace = traceCharge({ q: p.q, m: p.m, v0: dir[v]!.map((c) => c * speed) as unknown as Vec3, B: [0, 0, B], t: 1.1 * T, steps: 550 });
    // measureOrbit reports the sense as seen with B towards the viewer; the page is seen from +z.
    const seen = measureOrbit(trace, [0, 0, B]).sense;
    const onPage = out ? seen : seen === 'clockwise' ? 'anticlockwise' : 'clockwise';
    const steady = Math.abs(norm(trace.v[trace.v.length - 1]!) - speed) < 1e-6 * speed;
    return steady && q.options.find((o) => o.id === q.answer)!.text === `A circle, ${onPage}, at a steady speed`;
  },
};

export const chargeRadius: Template<NumericQuestion> = {
  id: `${CHAPTER}.charge-radius`,
  chapterId: CHAPTER,
  conceptId: 'charge-motion',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    const p = PARTICLES[rng.pick(['proton', 'deuteron', 'alpha', 'electron'] as Particle[])];
    const v = rng.pick([2, 3, 4, 5, 6, 8]) * 10 ** rng.pick(p.name === 'electron' ? [6] : [5, 6]);
    const { B, text, milli } = pickField(rng, p);
    const r = (p.m * v) / (Math.abs(p.q) * B);
    const cm = r * 100;
    if (cm < 0.2 || cm > 300) return null;
    return numeric({
      prompt: `(Entrance) ${described(p)} moves at ${sci(v, 1)} m/s at right angles to a uniform magnetic field of ${text}. Find the radius of its circular path.`,
      conventions: sig3('cm'),
      hints: ['The magnetic force is the centripetal force: |q|vB = mv²/r.', 'So r = mv/|q|B.'],
      working: [
        { title: 'Formula', text: '$|q|vB = \\dfrac{mv^2}{r} \\Rightarrow r = \\dfrac{mv}{|q|B}$' },
        { title: 'Substitute', text: `$r = \\dfrac{${sciTex(p.m)}\\times${sciTex(v)}}{${sciTex(Math.abs(p.q))}\\times${n(B, 4)}}$` },
        { title: 'Answer', text: `$r = ${show(cm, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: 'A larger momentum means a larger circle; a stronger field, a smaller one.',
      exact: cm,
      sig: 3,
      unit: 'cm',
      errors: [
        ...(milli ? [{ value: cm / 1000, mistake: 'Used the field in mT as if it were in T', why: '1 mT is 10⁻³ T.', misconceptionId: 'motion-field-unit' }] : []),
        ...(p.name === 'alpha particle' ? [{ value: 2 * cm, mistake: 'Gave the alpha particle the charge e', why: 'An alpha particle carries 2e.', misconceptionId: 'alpha-charge-e' }] : []),
        { value: 2 * Math.PI * cm, mistake: 'Put 2π into the radius', why: '2πm/|q|B is the time for one turn (times v gives the circumference), not the radius.', misconceptionId: 'radius-period-mixed' },
      ],
    });
  },
  verify: (q) => {
    const { m, q: charge } = particleIn(q.prompt);
    const [, , v, B] = readNumbers(q.prompt);
    return agrees(q, orbitOf(charge, m, [v!, 0, 0], fieldIn(q.prompt, B!)).radius * 100);
  },
};

export const chargePeriod: Template<NumericQuestion> = {
  id: `${CHAPTER}.charge-period`,
  chapterId: CHAPTER,
  conceptId: 'charge-motion',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    const p = PARTICLES[rng.pick(['proton', 'deuteron', 'alpha', 'electron'] as Particle[])];
    const v = rng.pick([2, 3, 4, 5, 6]) * 10 ** (p.name === 'electron' ? 6 : 5);
    const { B, text } = pickField(rng, p);
    const T = (2 * Math.PI * p.m) / (Math.abs(p.q) * B);
    const askFrequency = rng.bool();
    const value = askFrequency ? 1 / T / 1e6 : T * 1e6;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `(Entrance) In ${who}’s simulation, ${described(p).replace(/^A /, 'a ').replace(/^An /, 'an ')} moves at ${sci(v, 1)} m/s at right angles to a uniform magnetic field of ${text}. Find ${askFrequency ? 'the number of turns it makes per second (its frequency of revolution)' : 'the time it takes to go round once'}.`,
      conventions: sig3(askFrequency ? 'MHz' : 'µs'),
      hints: ['T = 2πr/v = 2πm/|q|B: the speed cancels.', askFrequency ? 'ν = 1/T = |q|B/2πm; 1 MHz = 10⁶ Hz.' : '1 µs = 10⁻⁶ s.'],
      working: [
        { title: 'Formula', text: askFrequency ? '$\\nu = \\dfrac{|q|B}{2\\pi m}$' : '$T = \\dfrac{2\\pi m}{|q|B}$' },
        { title: 'Substitute', text: askFrequency ? `$\\nu = \\dfrac{${sciTex(Math.abs(p.q))}\\times${n(B, 4)}}{2\\pi\\times${sciTex(p.m)}}$` : `$T = \\dfrac{2\\pi\\times${sciTex(p.m)}}{${sciTex(Math.abs(p.q))}\\times${n(B, 4)}}$` },
        { title: 'Answer', text: askFrequency ? `$\\nu = ${show(value, 3).tex}\\,\\text{MHz}$` : `$T = ${show(value, 3).tex}\\,\\mu\\text{s}$` },
      ],
      explanation: 'The speed given is not needed: a faster charge goes round a larger circle in exactly the same time. That is what lets a cyclotron run at one frequency.',
      exact: value,
      sig: 3,
      unit: askFrequency ? 'MHz' : 'µs',
      errors: askFrequency
        ? [{ value: value * 2 * Math.PI, mistake: 'Gave the angular frequency |q|B/m', why: 'Turns per second is ω/2π.', misconceptionId: 'omega-for-frequency' }]
        : [{ value: value / (2 * Math.PI), mistake: 'Left out the 2π', why: 'One turn is an angle of 2π: T = 2πm/|q|B.', misconceptionId: 'period-no-2pi' }],
    });
  },
  verify: (q) => {
    const { m, q: charge } = particleIn(q.prompt);
    const [, , v, B] = readNumbers(q.prompt);
    const period = orbitOf(charge, m, [v!, 0, 0], fieldIn(q.prompt, B!)).period;
    return agrees(q, q.unit === 'MHz' ? 1 / period / 1e6 : period * 1e6);
  },
};

export const helix: Template<NumericQuestion> = {
  id: `${CHAPTER}.helix`,
  chapterId: CHAPTER,
  conceptId: 'charge-motion',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 3,
  generate(rng) {
    const p = PARTICLES[rng.pick(['proton', 'deuteron', 'alpha'] as Particle[])];
    const v = rng.pick([1, 2, 3, 4, 5]) * 1e5;
    const B = rng.pick([0.1, 0.2, 0.25, 0.4, 0.5]);
    const theta = rng.pick([30, 45, 60]);
    const askPitch = rng.bool();
    const T = (2 * Math.PI * p.m) / (Math.abs(p.q) * B);
    const pitch = v * Math.cos(rad(theta)) * T * 100;
    const radius = ((p.m * v * Math.sin(rad(theta))) / (Math.abs(p.q) * B)) * 100;
    const want = askPitch ? pitch : radius;
    return numeric({
      prompt: `(Entrance) ${described(p)} enters a uniform magnetic field of ${n(B)} T with a speed of ${sci(v, 1)} m/s, its velocity making an angle of ${theta}° with the field. Its path is a helix. Find ${askPitch ? 'the pitch of the helix' : 'the radius of the helix'}.`,
      conventions: [...sig3('cm'), 'A calculator may be used.'],
      hints: ['Split v: v cos θ along B (unchanged) and v sin θ across B (which circles).', askPitch ? 'Pitch = (v cos θ) × T, with T = 2πm/|q|B.' : 'Radius = m(v sin θ)/|q|B.'],
      working: askPitch
        ? [
            { title: 'Period', text: `$T = \\dfrac{2\\pi m}{|q|B} = ${show(T * 1e6, 4).tex}\\,\\mu\\text{s}$` },
            { title: 'Along B', text: `$v_\\parallel = v\\cos ${theta}^\\circ = ${show(v * Math.cos(rad(theta)), 4).tex}\\,\\text{m/s}$` },
            { title: 'Answer', text: `$p = v_\\parallel T = ${show(pitch, 3).tex}\\,\\text{cm}$` },
          ]
        : [
            { title: 'Across B', text: `$v_\\perp = v\\sin ${theta}^\\circ = ${show(v * Math.sin(rad(theta)), 4).tex}\\,\\text{m/s}$` },
            { title: 'Radius', text: `$r = \\dfrac{m v_\\perp}{|q|B}$` },
            { title: 'Answer', text: `$r = ${show(radius, 3).tex}\\,\\text{cm}$` },
          ],
      explanation: 'The field turns only the part of the velocity across it; the part along it carries the charge steadily along the field, stretching the circle into a helix.',
      exact: want,
      sig: 3,
      unit: 'cm',
      errors: askPitch
        ? [
            { value: v * Math.sin(rad(theta)) * T * 100, mistake: 'Used v sin θ for the pitch', why: 'The pitch is the distance moved along B in one turn: (v cos θ)T.', misconceptionId: 'pitch-uses-sin' },
            { value: pitch / (2 * Math.PI), mistake: 'Left out the 2π in the period', why: 'T = 2πm/|q|B.', misconceptionId: 'period-no-2pi' },
          ]
        : [
            { value: (p.m * v) / (Math.abs(p.q) * B) * 100, mistake: 'Used the whole speed for the radius', why: 'Only v sin θ, across B, goes round the circle.', misconceptionId: 'radius-uses-full-v' },
            { value: ((p.m * v * Math.cos(rad(theta))) / (Math.abs(p.q) * B)) * 100, mistake: 'Used v cos θ for the radius', why: 'v cos θ is along B and is not turned at all.', misconceptionId: 'pitch-uses-sin' },
          ],
    });
  },
  verify: (q) => {
    const { m, q: charge } = particleIn(q.prompt);
    const [, , B, v, theta] = readNumbers(q.prompt);
    const o = orbitOf(charge, m, [v! * Math.sin(rad(theta!)), 0, v! * Math.cos(rad(theta!))], B!);
    return agrees(q, (q.prompt.includes('pitch') ? Math.abs(o.pitch) : o.radius) * 100);
  },
};

export const radiusFromVoltage: Template<NumericQuestion> = {
  id: `${CHAPTER}.radius-from-voltage`,
  chapterId: CHAPTER,
  conceptId: 'charge-motion',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 3,
  generate(rng) {
    const key = rng.pick(['proton', 'deuteron', 'alpha', 'electron'] as Particle[]);
    const p = PARTICLES[key];
    const V = rng.pick(key === 'electron' ? [100, 200, 500, 1000] : [500, 1000, 2000, 5000, 10000]);
    const { B, text, milli } = pickField(rng, p);
    const v = Math.sqrt((2 * Math.abs(p.q) * V) / p.m);
    const cm = ((p.m * v) / (Math.abs(p.q) * B)) * 100;
    if (cm < 0.2 || cm > 300) return null;
    return numeric({
      prompt: `(Entrance) ${described(p)} starts from rest, is accelerated through a potential difference of ${V} V, and then enters a uniform magnetic field of ${text} at right angles to the field. Find the radius of its path in the field.`,
      conventions: [...sig3('cm'), 'Ignore relativity. A calculator may be used.'],
      hints: ['First the speed from the energy: ½mv² = |q|V.', 'Then r = mv/|q|B, which gives r = √(2mV/|q|)/B.'],
      working: [
        { title: 'Speed', text: `$v = \\sqrt{\\dfrac{2|q|V}{m}} = ${show(v, 3).tex}\\,\\text{m/s}$` },
        { title: 'Radius', text: `$r = \\dfrac{mv}{|q|B} = \\dfrac{${sciTex(p.m)}\\times${show(v, 3).tex}}{${sciTex(Math.abs(p.q))}\\times${n(B, 4)}}$` },
        { title: 'Answer', text: `$r = ${show(cm, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: 'For a given accelerating voltage the radius grows as √(m/q): this is how a magnetic field sorts ions by mass.',
      exact: cm,
      sig: 3,
      unit: 'cm',
      errors: [
        { value: cm / Math.SQRT2, mistake: 'Left out the ½ in the kinetic energy', why: 'qV = ½mv², so v = √(2qV/m).', misconceptionId: 'ke-no-half' },
        ...(milli ? [{ value: cm / 1000, mistake: 'Used the field in mT as if it were in T', why: '1 mT is 10⁻³ T.', misconceptionId: 'motion-field-unit' }] : []),
        ...(key === 'alpha' ? [{ value: cm * Math.SQRT2, mistake: 'Gave the alpha particle the charge e', why: 'An alpha particle carries 2e, in both qV and qvB.', misconceptionId: 'alpha-charge-e' }] : []),
      ],
    });
  },
  verify: (q) => {
    const { m, q: charge } = particleIn(q.prompt);
    const [, , V, B] = readNumbers(q.prompt);
    // The speed from energy conservation; the circle itself is traced and measured.
    const v = Math.sqrt((2 * Math.abs(charge) * V!) / m);
    return agrees(q, orbitOf(charge, m, [v, 0, 0], fieldIn(q.prompt, B!)).radius * 100);
  },
};

export const motionTemplates = [chargeSense, chargeRadius, chargePeriod, helix, radiusFromVoltage] as Template[];
