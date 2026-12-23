import type { GraphFigure, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, chosen, given, handOk, farFrom, K_NOTE, lead, mcq, meta, mmWave, n, near, NO_ADVANCED, nt, numeric, ok, PI, PI_NOTE, R, readNumbers, root, sci, sciTex, show, sig3, SI_WAVE, t3, tidy, ZERO } from './kit';

/**
 * Kinds of waves, the progressive wave, wavelength and frequency, and the speed of a wave on a string and in a gas (reprint 14.2
 * to 14.4). Wave equations are written with the time first, sin(ωt − kx), and every item says so; the labs write sin(kx − ωt).
 * JEE Advanced does not name the speed on a string by tension, so those three items leave it out.
 */

// ---------------------------------------------------------------- wave-types

const WAYS = [
  { to: 'towards the east', axis: 0 },
  { to: 'towards the west', axis: 0 },
  { to: 'towards the north', axis: 1 },
  { to: 'towards the south', axis: 1 },
  { to: 'straight upwards', axis: 2 },
  { to: 'straight downwards', axis: 2 },
] as const;
const SWINGS = ['to and fro between east and west', 'to and fro between north and south', 'up and down'] as const;
const SOLIDS = ['a block of granite', 'a wall of concrete', 'a large block of steel', 'a thick sheet of rubber'] as const;
const KIND = {
  transverse: 'Transverse; solids and stretched strings can carry it, the inside of a gas cannot',
  transverseAll: 'Transverse; solids, liquids and gases can all carry it through their inside',
  longitudinal: 'Longitudinal; solids, liquids and gases can all carry it',
  longitudinalGas: 'Longitudinal; only gases can carry it',
} as const;

export const waveKind: Template<McqQuestion> = {
  ...meta('wave-kind', 'wave-types', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const way = rng.pick(WAYS);
    const along = rng.bool();
    const swing = along ? SWINGS[way.axis]! : rng.pick(SWINGS.filter((_, i) => i !== way.axis));
    const solid = rng.pick(SOLIDS);
    const cross = { why: 'Compare the two directions: the way of the wave and the line on which the particles swing.', misconceptionId: 'kinds-swapped' };
    return mcq(rng, {
      prompt: `A wave runs ${way.to} through ${solid}. The particles swing ${swing}. What kind of wave is it, and which bodies can carry a mechanical wave of this kind?`,
      conventions: ['A mechanical wave is one that needs a medium.'],
      hints: ['Compare the way of the wave with the line on which the particles swing.', along ? 'What must a medium do so that such a wave can run: resist squeezing, or resist a change of shape?' : 'A gas does not resist a change of its shape.'],
      working: [
        { title: 'Kind', text: along ? 'The particles swing along the way of the wave, so it is longitudinal.' : 'The particles swing at right angles to the way of the wave, so it is transverse.' },
        { title: 'Medium', text: along ? 'It squeezes and stretches the medium. Solids, liquids and gases all resist a change of volume.' : 'It changes the shape of each piece of the medium. A solid resists this, and so does a stretched string. A gas does not.' },
      ],
      explanation: along ? 'Sound is a wave of this kind, in air as well as in water and in steel.' : 'So sound in air can never be a wave of this kind.',
      correct: along ? KIND.longitudinal : KIND.transverse,
      errors: along
        ? [
            { value: KIND.longitudinalGas, mistake: 'Thought of sound in air only', why: 'Every body that resists squeezing can carry it. Sound runs through water and steel too.', key: true, misconceptionId: 'longitudinal-gas-only' },
            { value: KIND.transverse, mistake: 'Took swinging along the way of the wave for transverse', ...cross },
            { value: KIND.transverseAll, mistake: 'Took swinging along the way of the wave for transverse', ...cross },
          ]
        : [
            { value: KIND.transverseAll, mistake: 'Let this kind of wave run through a gas', why: 'A gas does not resist a change of its shape, so nothing pulls the particles back.', key: true, misconceptionId: 'transverse-in-gas' },
            { value: KIND.longitudinal, mistake: 'Took swinging at right angles to the way of the wave for longitudinal', ...cross },
            { value: KIND.longitudinalGas, mistake: 'Took swinging at right angles to the way of the wave for longitudinal', ...cross },
          ],
    });
  },
  verify: (q) => {
    // Unit vectors of the two directions: their product is 1 for a longitudinal wave and 0 for a transverse one.
    const axis = (text: string) => (/east|west/.test(text) ? [1, 0, 0] : /north|south/.test(text) ? [0, 1, 0] : [0, 0, 1]);
    const [first, second] = q.prompt.split('. ');
    const [a, b] = [axis(first!), axis(second!)];
    const dot = a.reduce((s, x, i) => s + x * b[i]!, 0);
    return chosen(q) === (dot === 1 ? KIND.longitudinal : KIND.transverse);
  },
};

const QUAKES: { p: number; s: number; dt: number }[] = [];
const quakeErrors = (p: number, s: number, dt: number) => [p * dt, s * dt, (p - s) * dt];
for (const [p, s] of [[7.5, 4.5], [6, 3.6], [6.4, 3.6], [7, 4], [5.6, 3.2], [7.2, 4], [8.1, 4.5]] as const)
  for (const dt of [15, 20, 25, 36, 48, 54, 72]) if (ok((dt * p * s) / (p - s), quakeErrors(p, s, dt))) QUAKES.push({ p, s, dt });

export const quakeDistance: Template<NumericQuestion> = {
  ...meta('quake-distance', 'wave-types', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { p, s, dt } = rng.pick(QUAKES);
    const d = (dt * p * s) / (p - s);
    const [fast, slow, gap] = quakeErrors(p, s, dt);
    return numeric({
      prompt: `A rock breaks deep in the ground and sends out longitudinal waves at ${p} km/s and transverse waves at ${s} km/s. An instrument far away feels the transverse waves ${dt} s after the longitudinal ones. How far is the instrument from the break, in km?`,
      conventions: ['Both waves start at the same moment and run along the same straight way.', sig3],
      hints: ['Write the travel time of each wave with the unknown distance d.', 'The difference of the two times is given.'],
      working: [
        { title: 'Two travel times', text: `$t_1 = \\dfrac{d}{${p}}, \\quad t_2 = \\dfrac{d}{${s}}$` },
        { title: 'Delay', text: `$t_2 - t_1 = d\\left(\\dfrac{1}{${s}} - \\dfrac{1}{${p}}\\right) = d\\,\\dfrac{${nt(p - s)}}{${p}\\times${s}} = ${dt}$ s` },
        { title: 'Distance', text: `$d = ${dt}\\times\\dfrac{${p}\\times${s}}{${nt(p - s)}} = ${t3(d)}$ km` },
      ],
      explanation: 'One instrument gives the distance only. Three instruments at different places show where the break was.',
      exact: d,
      unit: 'km',
      errors: [
        { value: fast!, mistake: 'Took the delay for the travel time of the fast wave', why: 'The delay is only the difference of the two travel times.', key: true, misconceptionId: 'delay-misread' },
        { value: slow!, mistake: 'Took the delay for the travel time of the slow wave', why: 'The slow wave started at the same moment as the fast one, long before the delay began.', misconceptionId: 'delay-misread' },
        { value: gap!, mistake: 'Multiplied the delay by the difference of the speeds', why: 'The waves do not run for the time of the delay. Subtract the times d/v, not the speeds.', misconceptionId: 'delay-misread' },
      ],
    });
  },
  verify: (q) => {
    const [p, s, dt] = readNumbers(q.prompt);
    // When the fast wave arrives the slow one still has a piece to go, and needs just the delay for it.
    const left = q.exact! - s! * (q.exact! / p!);
    return near(left / s!, dt!, 1e-9) && agrees(q, q.exact!);
  },
};

// ---------------------------------------------------------------- progressive-wave

const RUNS: { a: number; w: number; k: number }[] = [];
for (const a of [0.02, 0.03, 0.05])
  for (const [w, k] of [[60, 4], [90, 5], [84, 7], [40, 2.5], [75, 3], [48, 4], [70, 2], [36, 3], [64, 2], [50, 4], [54, 1.5], [80, 5]] as const) {
    const values = [w / k, k / w, a * w];
    if (values.every((x, i) => values.every((y, j) => i === j || Math.abs(x - y) > 0.05 * Math.max(x, y)))) RUNS.push({ a, w, k });
  }
const towards = (sign: string, v: number) => `Towards ${sign}x, at ${n(show(v, 3).value, 6)} m/s`;

export const waveDirection: Template<McqQuestion> = {
  ...meta('wave-direction', 'progressive-wave', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { a, w, k } = rng.pick(RUNS);
    const plus = rng.bool();
    const [right, wrong] = plus ? ['−', '+'] : ['+', '−'];
    return mcq(rng, {
      prompt: `The displacement of the points of a long string is y = ${a} sin(${w}t ${plus ? '+' : '−'} ${k}x). Which way does the wave run, and how fast?`,
      conventions: [SI_WAVE, 'Numbers are rounded to 3 significant figures.'],
      hints: ['Follow one crest: the bracket keeps its value there. How must x change when t grows?', 'v = ω/k.'],
      working: [
        { title: 'Direction', text: `On a crest $${w}t ${plus ? '+' : '-'} ${k}x$ stays constant. When t grows, x must ${plus ? 'fall' : 'grow'} too, so the crest runs towards ${plus ? '$-x$' : '$+x$'}.` },
        { title: 'Speed', text: `$v = \\dfrac{\\omega}{k} = \\dfrac{${w}}{${k}} = ${nt(w / k)}$ m/s` },
      ],
      explanation: 'Unlike signs before t and x: the wave runs towards +x. Like signs: towards −x. It does not matter which of the two comes first.',
      correct: towards(right!, w / k),
      errors: [
        { value: towards(wrong!, w / k), mistake: 'Read the direction from the sign alone', why: 'What counts is whether t and x have the same sign. The crest is where the bracket keeps its value.', key: true, misconceptionId: 'direction-sign' },
        { value: towards(right!, k / w), mistake: 'Divided k by ω', why: 'The unit shows it: (1/s) divided by (1/m) is m/s, so v = ω/k.', misconceptionId: 'k-omega-swapped' },
        { value: towards(right!, a * w), mistake: 'Gave the greatest speed of a particle', why: 'ωa is how fast a point of the string swings. The wave itself runs at ω/k.', misconceptionId: 'particle-for-wave' },
      ],
    });
  },
  verify: (q) => {
    const [, w, k] = readNumbers(q.prompt);
    const s = q.prompt.includes('t + ') ? 1 : -1;
    // A crest at t = 0, and the same crest a moment later: Newton steps on the bracket.
    const bracket = (x: number, t: number) => w! * t + s * k! * x;
    const crest = (t: number) => {
      let x = 0;
      for (let i = 0; i < 5; i++) x -= (bracket(x, t) - Math.PI / 2) / (s * k!);
      return x;
    };
    const v = (crest(0.01) - crest(0)) / 0.01;
    return chosen(q).includes(v > 0 ? '+x' : '−x') && near(readNumbers(chosen(q).split('at ')[1]!)[0]!, Math.abs(v), 0.005);
  },
};

/** y = a sin 2π(t/T − x/λ): the place and the time are chosen so that the phase is a whole number of twelfths of a turn. */
const PLACES: { a: number; T: number; L: number; t: number; x: number; turn: number }[] = [];
const placeErrors = (a: number, T: number, L: number, t: number, x: number) => [a * Math.sin(2 * Math.PI * (t / T + x / L)), a, a * Math.sin(Math.PI * (t / T - x / L))];
for (const a of [3, 5, 8, 12])
  for (const [T, L] of [[6, 24], [4, 12], [8, 24], [6, 18], [3, 12]] as const)
    for (const t of [1, 2, 3, 5, 7])
      for (const x of [2, 4, 5, 10, 14]) {
        const twelfths = 12 * (t / T - x / L);
        const y = a * Math.sin((2 * Math.PI * twelfths) / 12);
        if (tidy(twelfths, 0) && ok(y, placeErrors(a, T, L, t, x)) && Math.abs(Math.round(twelfths)) % 6 !== 0) PLACES.push({ a, T, L, t, x, turn: Math.round(twelfths) });
      }

export const waveDisplacement: Template<NumericQuestion> = {
  ...meta('wave-displacement', 'progressive-wave', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { a, T, L, t, x, turn } = rng.pick(PLACES);
    const y = a * Math.sin((2 * Math.PI * turn) / 12);
    const degrees = turn * 30;
    const [added, sine, half] = placeErrors(a, T, L, t, x);
    const s = Math.sin((degrees * Math.PI) / 180);
    return numeric({
      prompt: `A water wave makes the surface rise and fall by y = ${a} sin 2π(t/${T} − x/${L}), with y in cm, x in m and t in s. What is the displacement at x = ${x} m at the time t = ${t} s, in cm?`,
      conventions: ['A minus sign means below the level of still water.', 'sin 30° = 0.5, sin 60° = 0.866, sin 90° = 1.', sig3],
      hints: ['Work out the bracket first. It says how many turns the phase has made.', 'One turn is 360°.'],
      working: [
        { title: 'Bracket', text: `$\\dfrac{${t}}{${T}} - \\dfrac{${x}}{${L}} = ${turn < 0 ? '-' : ''}\\dfrac{${Math.abs(turn)}}{12}$ of a turn` },
        { title: 'Phase', text: `$\\dfrac{${turn}}{12}\\times360^\\circ = ${degrees}^\\circ$` },
        { title: 'Displacement', text: `$y = ${a}\\sin(${degrees}^\\circ) = ${a}\\times(${t3(s)}) = ${t3(y)}$ cm` },
      ],
      explanation: 'The phase alone decides where the point is now. The amplitude only sets the scale.',
      exact: y,
      unit: 'cm',
      errors: [
        { value: added!, mistake: 'Added the two parts of the phase', why: `The minus sign belongs to a wave that runs towards +x: the point at x = ${x} m does later what the point at x = 0 does now.`, key: true, misconceptionId: 'phase-misread' },
        { value: sine!, mistake: 'Gave the amplitude', why: 'The point is at the amplitude only when the sine is 1.', misconceptionId: 'phase-misread' },
        { value: half!, mistake: 'Took π for a whole turn', why: 'A whole turn is 2π, or 360°.', misconceptionId: 'two-pi-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [a, , T, L, x, t] = readNumbers(q.prompt.replace('2π', '2 π'));
    // The point at x does now what the point at x = 0 did the travel time ago.
    const earlier = t! - x! / (L! / T!);
    return agrees(q, a! * Math.sin((2 * Math.PI * earlier) / T!), 1e-9);
  },
};

const SWIFT: { a: number; q: number; p: number }[] = [];
const swiftErrors = (a: number, q: number, p: number) => [q / p, a * q * Math.PI, (a * q) / 2000];
for (const a of [1.5, 2.5, 3, 5, 6])
  for (const [q, p] of [[60, 2], [90, 3], [120, 5], [150, 3], [250, 5], [80, 4], [220, 2]] as const) {
    const v = a * 1e-3 * q * Math.PI;
    if (handOk(v, a * 1e-3 * q * PI) && farFrom(v, swiftErrors(a, q, p))) SWIFT.push({ a, q, p });
  }

export const particleSpeed: Template<NumericQuestion> = {
  ...meta('particle-speed', 'progressive-wave', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { a, q, p } = rng.pick(SWIFT);
    const v = a * 1e-3 * q * Math.PI;
    const [wave, mm, twoPi] = swiftErrors(a, q, p);
    return numeric({
      prompt: `A wave on a string is y = ${a} sin(${q}πt − ${p}πx), with y in mm, x in m and t in s. What is the greatest speed of a point of the string, in m/s?`,
      conventions: [PI_NOTE, sig3],
      hints: ['Each point swings with simple harmonic motion. Which formula gives its greatest speed?', 'It is ωa, with a in metres.'],
      working: [
        { title: 'From the equation', text: `$a = ${a}\\times10^{-3}$ m, $\\ \\omega = ${q}\\pi$ rad/s` },
        { title: 'Greatest speed', text: `$\\omega a = ${q}\\times${PI}\\times${a}\\times10^{-3} = ${t3(v)}$ m/s` },
      ],
      explanation: `The point has this speed each time it passes its rest place. The wave runs at ω/k = ${n(q / p)} m/s, which is something quite different.`,
      exact: v,
      hand: a * 1e-3 * q * PI,
      unit: 'm/s',
      errors: [
        { value: wave!, mistake: 'Gave the speed of the wave', why: 'ω/k is how fast a crest runs along the string. A point of the string only swings across it.', key: true, misconceptionId: 'particle-for-wave' },
        { value: mm!, mistake: 'Left the amplitude in millimetres', why: 'For m/s the amplitude must be in metres: 1 mm = 10⁻³ m.', misconceptionId: 'units-not-matched' },
        { value: twoPi!, mistake: 'Used the frequency in place of ω', why: 'The number before t is ω itself. The frequency is ω divided by 2π.', misconceptionId: 'two-pi-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [a, w] = readNumbers(q.prompt);
    // Slope of the motion of the point at x = 0 while it passes its rest place.
    const y = (t: number) => a! * 1e-3 * Math.sin(w! * Math.PI * t);
    const h = 1e-7;
    return agrees(q, (y(h) - y(-h)) / (2 * h));
  },
};

const BUILDS: { a: number; f: number; v: number }[] = [];
for (const a of [2, 4, 5, 7])
  for (const [f, v] of [[50, 20], [25, 10], [40, 16], [60, 40], [75, 30], [80, 20], [45, 15], [30, 12], [100, 40], [35, 14], [55, 20], [90, 60]] as const) if (tidy((2 * f) / v, 2) && f !== v) BUILDS.push({ a, f, v });
const waveText = (a: number, w: number, sign: string, k: number) => `y = ${a} sin(${n(w)}πt ${sign} ${n(k)}πx)`;

export const waveBuild: Template<McqQuestion> = {
  ...meta('wave-build', 'progressive-wave', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { a, f, v } = rng.pick(BUILDS);
    const left = rng.bool();
    const [w, k] = [2 * f, (2 * f) / v];
    const [sign, other] = left ? ['+', '−'] : ['−', '+'];
    return mcq(rng, {
      prompt: `A sine wave of amplitude ${a} mm and frequency ${f} Hz runs along a string at ${v} m/s towards ${left ? '−x' : '+x'}. Which equation describes it?`,
      conventions: [mmWave, 'At t = 0 the point at x = 0 passes its rest place upwards.'],
      hints: ['ω = 2πf.', 'k = ω/v. The sign says which way the wave runs.'],
      working: [
        { title: 'ω and k', text: `$\\omega = 2\\pi f = ${n(w)}\\pi$ rad/s, $\\ k = \\dfrac{\\omega}{v} = \\dfrac{${n(w)}\\pi}{${v}} = ${nt(k)}\\pi$ rad/m` },
        { title: 'Direction', text: `The wave runs towards ${left ? '$-x$, so $\\omega t$ and $kx$ have the same sign' : '$+x$, so $\\omega t$ and $kx$ have unlike signs'}.` },
      ],
      explanation: `Test: ω/k = ${n(w)}/${n(k)} = ${v} m/s, and ω/2π = ${f} Hz.`,
      correct: waveText(a, w, sign!, k),
      errors: [
        { value: waveText(a, w, other!, k), mistake: 'Chose the wrong sign', why: 'Like signs before t and x: the wave runs towards −x. Unlike signs: towards +x.', key: true, misconceptionId: 'direction-sign' },
        { value: waveText(a, f, sign!, k / 2), mistake: 'Left out the factor 2 of 2π', why: 'One oscillation is a phase of 2π, so ω = 2πf and k = 2π/λ. The speed is right, the frequency is only one half.', misconceptionId: 'two-pi-forgotten' },
        { value: waveText(a, k, sign!, w), mistake: 'Changed over ω and k', why: 'ω belongs to the time, k to the place. With these numbers the wave would be far too slow.', misconceptionId: 'k-omega-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [a, f, v] = readNumbers(q.prompt);
    const text = chosen(q);
    const [A, W, K] = readNumbers(text.split('sin')[0]! + ' ' + text.split('sin')[1]!);
    const s = text.includes('t + ') ? 1 : -1;
    const y = (x: number, t: number) => A! * Math.sin(Math.PI * (W! * t + s * K! * x));
    // It repeats after 1/f, and after the time t the picture has moved by vt to the stated side.
    const side = q.prompt.includes('−x') ? -1 : 1;
    const [x, t] = [0.137, 0.0043];
    return A === a && near(W! / 2, f!, 1e-9) && Math.abs(y(x, t) - y(x, t + 1 / f!)) < 1e-6 && Math.abs(y(x, 0) - y(x + side * v! * t, t)) < 1e-6;
  },
};

// ---------------------------------------------------------------- wavelength-frequency

type Asked = 'λ' | 'f';
const READS: { ask: Asked; q: number; p: number }[] = [];
const readErrors = (ask: Asked, q: number, p: number) => (ask === 'λ' ? [p * Math.PI, 2 / q, 1 / p] : [q * Math.PI, p / 2, q]);
for (const [q, p] of [[60, 5], [90, 2.5], [150, 6], [220, 1.6], [340, 1.25], [36, 12], [84, 3], [500, 15], [130, 7], [260, 0.8]] as const)
  for (const ask of ['λ', 'f'] as const) if (ok(ask === 'λ' ? 2 / p : q / 2, readErrors(ask, q, p))) READS.push({ ask, q, p });

export const equationValues: Template<NumericQuestion> = {
  ...meta('equation-values', 'wavelength-frequency', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { ask, q, p } = rng.pick(READS);
    const a = rng.pick([0.01, 0.02, 0.04]);
    const [angular, swapped, half] = readErrors(ask, q, p);
    const wave = ask === 'λ';
    const x = wave ? 2 / p : q / 2;
    return numeric({
      prompt: `A wave is given by y = ${a} sin(${q}πt − ${p}πx). What is its ${wave ? 'wavelength, in m' : 'frequency, in Hz'}?`,
      conventions: [SI_WAVE, sig3],
      hints: [wave ? 'Which number stands before x? It is k = 2π/λ.' : 'Which number stands before t? It is ω = 2πf.'],
      working: [
        wave
          ? { title: 'Wavelength', text: `$k = ${p}\\pi$ rad/m, so $\\lambda = \\dfrac{2\\pi}{k} = \\dfrac{2}{${p}} = ${t3(x)}$ m` }
          : { title: 'Frequency', text: `$\\omega = ${q}\\pi$ rad/s, so $f = \\dfrac{\\omega}{2\\pi} = \\dfrac{${q}}{2} = ${t3(x)}$ Hz` },
      ],
      explanation: wave ? 'π cancels. When x grows by λ, the bracket changes by 2π, and the sine repeats.' : 'π cancels. When t grows by 1/f, the bracket changes by 2π, and the sine repeats.',
      exact: x,
      unit: wave ? 'm' : 'Hz',
      errors: wave
        ? [
            { value: angular!, mistake: 'Took k for the wavelength', why: 'k is the change of phase for each metre. The wavelength is 2π divided by it.', key: true, misconceptionId: 'angular-for-ordinary' },
            { value: swapped!, mistake: 'Used the number before t', why: 'It gives the period. The wavelength belongs to x.', misconceptionId: 'k-omega-swapped' },
            { value: half!, mistake: 'Took a change of phase of π for a whole wave', why: 'A whole wave is a phase of 2π. After π the displacement has the opposite sign.', misconceptionId: 'half-wave-for-whole' },
          ]
        : [
            { value: angular!, mistake: 'Took ω for the frequency', why: 'ω is the change of phase in each second. One oscillation is 2π, so f = ω/2π.', key: true, misconceptionId: 'angular-for-ordinary' },
            { value: swapped!, mistake: 'Used the number before x', why: 'It belongs to the wavelength. The frequency belongs to t.', misconceptionId: 'k-omega-swapped' },
            { value: half!, mistake: 'Divided ω by π only', why: 'A whole oscillation is a phase of 2π, not π.', misconceptionId: 'half-wave-for-whole' },
          ],
    });
  },
  verify: (q) => {
    const [, w, k] = readNumbers(q.prompt);
    const turns = q.unit === 'm' ? (k! * Math.PI * q.exact!) / (2 * Math.PI) : (w! * Math.PI) / q.exact! / (2 * Math.PI);
    return near(turns, 1, 1e-9) && agrees(q, q.exact!);
  },
};

type Photo = { kind: 'photo' | 'motion'; size: number; v: number };
const PHOTOS: Photo[] = [];
/** A photo with crests `size` metres apart gives f = v/λ; the motion of one point with the period `size` ms gives λ = vT. */
const photoValue = ({ kind, size, v }: Photo) => (kind === 'photo' ? v / size : (v * size) / 1000);
const photoErrors = (c: Photo) => (c.kind === 'photo' ? [2 * photoValue(c), c.size * c.v, c.size / c.v] : [photoValue(c) / 2, (c.v / c.size) * 1000, c.v * c.size]);
for (const size of [0.8, 1.6, 2.4, 3.2, 4]) for (const v of [12, 18, 36, 45, 60, 96]) if (ok(photoValue({ kind: 'photo', size, v }), photoErrors({ kind: 'photo', size, v }))) PHOTOS.push({ kind: 'photo', size, v });
for (const size of [8, 16, 20, 40]) for (const v of [15, 25, 35, 45, 85, 110]) if (ok(photoValue({ kind: 'motion', size, v }), photoErrors({ kind: 'motion', size, v }))) PHOTOS.push({ kind: 'motion', size, v });

function waveGraph(kind: 'photo' | 'motion', size: number): GraphFigure {
  const points = Array.from({ length: 49 }, (_, i): [number, number] => [Number(((i * size) / 24).toFixed(4)), Number((3 * Math.sin((2 * Math.PI * i) / 24)).toFixed(3))]);
  const quarter = size / 4;
  return {
    type: 'graph',
    xLabel: kind === 'photo' ? 'position x' : 'time t',
    yLabel: 'displacement y',
    xUnit: kind === 'photo' ? 'm' : 'ms',
    yUnit: 'mm',
    x: [0, 2 * size],
    y: [-4, 4],
    gridStep: [Number(quarter.toFixed(4)), 1],
    series: [{ label: 'y', points, style: 'solid' }],
    ariaSummary: `A sine curve of displacement against ${kind === 'photo' ? 'position in metres' : 'time in milliseconds'}. It starts at zero and rises. Crests stand at ${n(quarter)} and at ${n(5 * quarter)}, troughs at ${n(3 * quarter)} and at ${n(7 * quarter)}.`,
  };
}

export const snapshotGraph: Template<NumericQuestion> = {
  ...meta('snapshot-graph', 'wavelength-frequency', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const kind = rng.pick(['photo', 'motion'] as const);
    const c = rng.pick(PHOTOS.filter((x) => x.kind === kind));
    const { size, v } = c;
    const x = photoValue(c);
    const [half, mixed, third] = photoErrors(c);
    if (kind === 'photo')
      return numeric({
        prompt: `A wave runs along a string at ${v} m/s. The graph shows the whole string at one moment. What is the frequency of the wave, in Hz?`,
        conventions: [sig3],
        figure: waveGraph(kind, size),
        hints: ['The axis is x. What is the distance from crest to crest called?', 'v = fλ.'],
        working: [
          { title: 'Read the graph', text: `From crest to crest: $\\lambda = ${n(1.25 * size)} - ${n(size / 4)} = ${size}$ m` },
          { title: 'Frequency', text: `$f = \\dfrac{v}{\\lambda} = \\dfrac{${v}}{${size}} = ${t3(x)}$ Hz` },
        ],
        explanation: 'A graph against x is a photo of the wave. It shows the wavelength, never the period.',
        exact: x,
        unit: 'Hz',
        errors: [
          { value: half!, mistake: 'Took one arch for the whole wavelength', why: 'One arch is only half a wave. A whole wave has a crest and a trough.', key: true, misconceptionId: 'half-wave-for-whole' },
          { value: third!, mistake: 'Gave the period', why: 'λ/v is the time of one oscillation, in seconds. The frequency is 1 divided by it.', misconceptionId: 'ratio-inverted' },
          { value: mixed!, mistake: 'Multiplied the speed by the wavelength', why: 'v = fλ, so the frequency is v divided by λ.', misconceptionId: 'ratio-inverted' },
        ],
      });
    return numeric({
      prompt: `A wave runs along a string at ${v} m/s. The graph shows how one point of the string moves as time goes on. What is the wavelength of the wave, in m?`,
      conventions: ['1 ms = 10⁻³ s.', sig3],
      figure: waveGraph(kind, size),
      hints: ['The axis is t. What is the time from crest to crest called?', 'In one period the wave runs one wavelength.'],
      working: [
        { title: 'Read the graph', text: `From crest to crest: $T = ${n(1.25 * size)} - ${n(size / 4)} = ${size}$ ms` },
        { title: 'Wavelength', text: `$\\lambda = vT = ${v}\\times${size}\\times10^{-3} = ${t3(x)}$ m` },
      ],
      explanation: 'A graph against t follows one point. It shows the period, never the wavelength.',
      exact: x,
      unit: 'm',
      errors: [
        { value: third!, mistake: 'Left the period in milliseconds', why: 'The speed is in metres per second, so the time must be in seconds.', misconceptionId: 'units-not-matched' },
        { value: half!, mistake: 'Took one arch for the whole period', why: 'After one arch the point has done only half an oscillation.', key: true, misconceptionId: 'half-wave-for-whole' },
        { value: mixed!, mistake: 'Divided the speed by the period', why: 'In the time T the wave runs the distance vT, and this is λ.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    if (q.figure?.type !== 'graph') return false;
    // The curve passes zero upwards at the start and again after one whole wave.
    const { points } = q.figure.series[0]!;
    const up = points.findIndex(([, y], i) => i > 1 && Math.abs(y) < 1e-9 && points[i - 1]![1] < 0);
    const size = points[up]![0] - points[0]![0];
    const [v] = readNumbers(q.prompt);
    return near(q.unit === 'Hz' ? q.exact! * size : q.exact! / (size / 1000), v!, 1e-9) && agrees(q, q.exact!);
  },
};

const GAPS: { f: number; v: number; d: number }[] = [];
const gapErrors = (f: number, v: number, d: number) => [(180 * f * d) / v, (2 * Math.PI * f * d) / v, (360 * v) / (f * d)];
for (const [f, v] of [[170, 340], [250, 350], [425, 340], [55, 330], [200, 320], [165, 330], [850, 340]] as const)
  for (const d of [0.08, 0.1, 0.12, 0.15, 0.25, 0.35, 0.45, 0.7]) {
    const x = (360 * f * d) / v;
    if (x > 15 && x < 175 && ok(x, gapErrors(f, v, d))) GAPS.push({ f, v, d });
  }

export const phaseDifference: Template<NumericQuestion> = {
  ...meta('phase-difference', 'wavelength-frequency', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { f, v, d } = rng.pick(GAPS);
    const L = v / f;
    const x = (360 * d) / L;
    const [half, radians, inverted] = gapErrors(f, v, d);
    return numeric({
      prompt: `A tone of ${f} Hz runs through air at ${v} m/s. Two small microphones stand ${n(d * 100)} cm apart along its way. By how many degrees do the oscillations at the two microphones differ in phase?`,
      conventions: ['A whole oscillation is 360°.', sig3],
      hints: ['Find the wavelength first.', 'A distance of one wavelength is a phase of 360°.'],
      working: [
        { title: 'Wavelength', text: `$\\lambda = \\dfrac{v}{f} = \\dfrac{${v}}{${f}} = ${nt(L)}$ m` },
        { title: 'Phase', text: `$\\Delta\\varphi = \\dfrac{\\Delta x}{\\lambda}\\times360^\\circ = \\dfrac{${nt(d)}}{${nt(L)}}\\times360^\\circ = ${t3(x)}^\\circ$` },
      ],
      explanation: 'In radians the same rule reads Δφ = 2πΔx/λ = kΔx.',
      exact: x,
      hand: (360 * d) / Number(nt(L)),
      unit: '°',
      errors: [
        { value: half!, mistake: 'Took a whole wavelength for 180°', why: 'After one wavelength the oscillations are in step again: that is a full turn.', key: true, misconceptionId: 'half-wave-for-whole' },
        { value: radians!, mistake: 'Gave the answer in radians', why: 'The question asks for degrees. 2π rad is 360°.', misconceptionId: 'angular-for-ordinary' },
        { value: inverted!, mistake: 'Divided the wavelength by the distance', why: 'The farther apart the microphones are, the larger the phase difference must be.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [f, v, cm] = readNumbers(q.prompt);
    // The second microphone is late by d/v; the hand of the clock turns 360° f times in a second.
    const late = cm! / 100 / v!;
    return agrees(q, late * f! * 360);
  },
};

const ENTERS = [
  { from: 'air', to: 'water', v1: 340, v2: 1500 },
  { from: 'air', to: 'oil', v1: 340, v2: 1440 },
  { from: 'air', to: 'helium', v1: 345, v2: 1000 },
  { from: 'water', to: 'steel', v1: 1500, v2: 5100 },
  { from: 'water', to: 'air', v1: 1480, v2: 345 },
  { from: 'steel', to: 'water', v1: 5000, v2: 1480 },
] as const;
const CROSSINGS: { m: (typeof ENTERS)[number]; cm: number }[] = [];
const crossErrors = (v1: number, v2: number, cm: number) => [cm, (cm * v1) / v2];
for (const m of ENTERS) for (const cm of [12, 17, 25, 36, 45, 68]) if (ok((cm * m.v2) / m.v1, crossErrors(m.v1, m.v2, cm))) CROSSINGS.push({ m, cm });

export const mediumChange: Template<NumericQuestion> = {
  ...meta('medium-change', 'wavelength-frequency', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, cm } = rng.pick(CROSSINGS);
    const x = (cm * m.v2) / m.v1;
    const [same, inverted] = crossErrors(m.v1, m.v2, cm);
    return numeric({
      prompt: `A sound wave in ${m.from} has a wavelength of ${cm} cm. It passes over into ${m.to}. What is its wavelength there, in cm?`,
      conventions: [`Speed of sound: ${m.v1} m/s in ${m.from}, ${m.v2} m/s in ${m.to}.`, sig3],
      hints: ['One quantity of the wave is the same on both sides. Which one?', 'v/λ is the same on both sides.'],
      working: [
        { title: 'Same frequency', text: `As many waves arrive at the boundary in a second as leave it: $\\dfrac{v_1}{\\lambda_1} = \\dfrac{v_2}{\\lambda_2}$` },
        { title: 'Wavelength', text: `$\\lambda_2 = \\lambda_1\\,\\dfrac{v_2}{v_1} = ${cm}\\times\\dfrac{${m.v2}}{${m.v1}} = ${t3(x)}$ cm` },
      ],
      explanation: 'The source sets the frequency, and it does not change on the way. The wave is longer where it is faster.',
      exact: x,
      unit: 'cm',
      errors: [
        { value: same!, mistake: 'Kept the wavelength', why: 'The frequency stays the same. As the speed changes, the wavelength must change with it.', key: true, misconceptionId: 'frequency-changes' },
        { value: inverted!, mistake: 'Turned the ratio of the speeds upside down', why: 'In one period a faster wave runs farther, so its wavelength is longer.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [cm] = readNumbers(q.prompt);
    const [v1, v2] = readNumbers(q.conventions[0]!);
    const period = cm! / 100 / v1!;
    return agrees(q, v2! * period * 100);
  },
};

// ---------------------------------------------------------------- wave-speed-string

const STRINGS: { L: number; m: number; T: number; v: number }[] = [];
const stringErrors = (L: number, m: number, T: number, v: number) => [v * v, Math.sqrt(T / (m / 1000)), v / Math.sqrt(1000)];
for (const mu of [0.8, 1.2, 1.5, 2, 3, 5, 6, 8])
  for (const L of [0.5, 1.5, 2, 2.5, 3])
    for (const v of [40, 50, 60, 70, 80, 90, 100, 110, 130, 140, 200]) {
      const T = (mu / 1000) * v * v;
      const m = mu * L;
      if (T >= 12 && T <= 150 && ![40, 90, 160].includes(T) && tidy(T, 1) && tidy(m, 1) && ok(v, stringErrors(L, m, T, v))) STRINGS.push({ L, m, T, v });
    }

export const stringSpeed: Template<NumericQuestion> = {
  ...meta('string-speed', 'wave-speed-string', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { L, m, T, v } = rng.pick(STRINGS);
    const mu = m / 1000 / L;
    const [square, mass, grams] = stringErrors(L, m, T, v);
    return numeric({
      prompt: `A string ${n(L)} m long has a mass of ${n(m)} g. It is stretched with a tension of ${n(T)} N. How fast does a pulse run along it, in m/s?`,
      conventions: ['The string has the same thickness everywhere.', sig3],
      hints: ['v = √(T/μ).', 'μ is the mass of one metre, in kilograms.'],
      working: [
        { title: 'Mass per length', text: `$\\mu = \\dfrac{m}{L} = \\dfrac{${nt(m / 1000, 5)}}{${n(L)}} = ${sciTex(mu)}$ kg/m` },
        { title: 'Speed', text: `$v = \\sqrt{\\dfrac{T}{\\mu}} = \\sqrt{\\dfrac{${n(T)}}{${sciTex(mu)}}} = \\sqrt{${nt(v * v)}} = ${nt(v)}$ m/s` },
      ],
      explanation: 'The shape and the height of a small pulse do not matter, nor how fast it was made.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: grams!, mistake: 'Left the mass in grams', why: 'A newton is a kg m/s², so the mass per length must be in kg/m.', key: true, misconceptionId: 'grams-not-changed' },
        { value: square!, mistake: 'Forgot the square root', why: 'T/μ has the unit m²/s². The speed is its root.', misconceptionId: 'root-forgotten' },
        { value: mass!, mistake: 'Used the whole mass in place of the mass per length', why: 'The speed depends on how heavy each metre is. A longer piece of the same string has the same speed.', misconceptionId: 'mass-for-mu' },
      ],
    });
  },
  verify: (q) => {
    const [L, m, T] = readNumbers(q.prompt);
    // While the pulse runs over the string the pull T gives the momentum that the whole string would have at the speed v.
    const time = L! / q.exact!;
    return near(T! * time, (m! / 1000) * q.exact!, 1e-9) && agrees(q, q.exact!);
  },
};

/** The tension becomes `t` times as large and the string `d` times as thick (same material). */
const CHANGES: { t: number; d: number }[] = [];
const changeErrors = (t: number, d: number) => (d === 1 ? [t, 1 / Math.sqrt(t)] : t === 1 ? [1 / Math.sqrt(d), d, 1 / (d * d)] : [Math.sqrt(t / d), t / d, Math.sqrt(t), Math.sqrt(t) * d]);
for (const [t, d] of [[9, 1], [16, 1], [2.25, 1], [1.44, 1], [6.25, 1], [0.36, 1], [0.64, 1], [1, 3], [1, 1.5], [1, 0.5], [1, 0.4], [1, 5], [9, 2], [4, 3], [2.25, 3], [16, 5], [9, 0.5], [2.25, 0.5], [1.44, 2], [0.36, 0.5]] as const) if (ok(Math.sqrt(t) / d, [...changeErrors(t, d), 1])) CHANGES.push({ t, d });
const factor = (x: number) => (x === 1 ? 'It stays the same.' : `It becomes ${Number(show(x, 3).display)} times as large.`);

export const stringChange: Template<McqQuestion> = {
  ...meta('string-change', 'wave-speed-string', 'medium', NO_ADVANCED),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { t, d } = rng.pick(CHANGES);
    const x = Math.sqrt(t) / d;
    const tension = `the tension is made ${t} times as large`;
    const thick = `is replaced by one of the same material with ${d} times the diameter`;
    const story = d === 1 ? `On a stretched string ${tension}. The string itself stays the same.` : t === 1 ? `A stretched string ${thick}. The tension is the same.` : `A stretched string ${thick}, and ${tension}.`;
    const square = { why: `The mass of a metre goes with the cross-section, so with the square of the diameter: ${n(d * d)} times.`, misconceptionId: 'diameter-not-squared' };
    const same = { value: factor(1), mistake: 'Let only the source change the speed', why: 'The speed belongs to the string: its tension and its mass per length decide on it.', misconceptionId: 'source-sets-speed' };
    const errors =
      d === 1
        ? [
            { value: factor(t), mistake: 'Forgot the square root', why: 'v = √(T/μ): the speed goes with the root of the tension.', key: true as const, misconceptionId: 'root-forgotten' },
            { value: factor(1 / Math.sqrt(t)), mistake: 'Turned the effect round', why: 'A tighter string pulls its pieces back more strongly, so the wave is faster.', misconceptionId: 'ratio-inverted' },
            same,
          ]
        : t === 1
          ? [
              { value: factor(1 / Math.sqrt(d)), mistake: 'Took the mass per length as proportional to the diameter', ...square, key: true as const },
              { value: factor(d), mistake: 'Made the thicker string faster', why: 'A thicker string has more mass in each metre, and this slows the wave down.', misconceptionId: 'ratio-inverted' },
              { value: factor(1 / (d * d)), mistake: 'Forgot the square root', why: 'μ goes with the square of the diameter, but the speed goes with 1/√μ.', misconceptionId: 'root-forgotten' },
              same,
            ]
          : [
              { value: factor(Math.sqrt(t / d)), mistake: 'Took the mass per length as proportional to the diameter', ...square, key: true as const },
              { value: factor(Math.sqrt(t)), mistake: 'Left out the new string', why: 'The thicker or thinner string has another mass per length, and this counts as well.', misconceptionId: 'one-speed-for-all' },
              { value: factor(t / d), mistake: 'Forgot the root of the tension', why: 'v = √(T/μ): the speed goes with the root of the tension.', misconceptionId: 'root-forgotten' },
              { value: factor(Math.sqrt(t) * d), mistake: 'Made a thicker string faster', why: 'More mass in each metre slows the wave down.', misconceptionId: 'ratio-inverted' },
            ];
    return mcq(rng, {
      prompt: `${story} What happens to the speed of a wave on it?`,
      conventions: ['Numbers are rounded to 3 significant figures.'],
      hints: ['v = √(T/μ).', d === 1 ? 'By what factor does the root change?' : 'How does the mass of one metre change with the diameter?'],
      working: [
        { title: 'What changes', text: `The tension ${t === 1 ? 'stays the same' : `becomes ${t} times as large`}. The mass per length ${d === 1 ? 'stays the same' : `becomes $${d}^2 = ${nt(d * d)}$ times as large`}.` },
        { title: 'Speed', text: `$\\dfrac{v_2}{v_1} = \\sqrt{\\dfrac{${t}}{${nt(d * d)}}} = ${nt(x)}$` },
      ],
      explanation: 'The frequency of the source plays no part in this.',
      correct: factor(x),
      errors,
    }, { correct: x, of: (text) => (text.includes('same') ? 1 : lead(text)) });
  },
  verify: (q) => {
    const numbers = readNumbers(q.prompt);
    const thick = q.prompt.includes('diameter');
    const pull = q.prompt.includes('is made');
    const [d, t] = thick ? [numbers[0]!, pull ? numbers[1]! : 1] : [1, numbers[0]!];
    // Two real wires: 1 mm² of steel (7.8 g for each metre) under 100 N, and the other one.
    const speed = (area: number, T: number) => Math.sqrt(T / (area * 7.8e-3));
    return near(lead(chosen(q)), speed(d * d, 100 * t) / speed(1, 100), 0.006);
  },
};

const PARTS: { T: number; v1: number; v2: number; L1: number; L2: number }[] = [];
const partErrors = (T: number, v1: number, v2: number, L1: number, L2: number) => {
  const mean = (T / v1 ** 2 + T / v2 ** 2) / 2;
  return [(L1 + L2) / v1, (L1 + L2) / Math.sqrt(T / mean), (2 * (L1 + L2)) / (v1 + v2)].map((x) => x * 1000);
};
for (const [T, v1, v2] of [[45, 30, 50], [45, 50, 150], [54, 30, 90], [54, 60, 90], [72, 60, 40], [72, 120, 40], [36, 30, 40], [36, 20, 60], [80, 100, 40], [80, 50, 80]] as const)
  for (const [L1, L2] of [[3, 2], [1.5, 4], [2.4, 1], [1.2, 3.6], [6, 2]] as const) {
    const x = (L1 / v1 + L2 / v2) * 1000;
    if (tidy((T / v1 ** 2) * 1000, 1) && tidy((T / v2 ** 2) * 1000, 1) && ok(x, partErrors(T, v1, v2, L1, L2))) PARTS.push({ T, v1, v2, L1, L2 });
  }

export const twoStringsTime: Template<NumericQuestion> = {
  ...meta('two-strings-time', 'wave-speed-string', 'complex', NO_ADVANCED),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { T, v1, v2, L1, L2 } = rng.pick(PARTS);
    const [m1, m2] = [(T / v1 ** 2) * 1000, (T / v2 ** 2) * 1000];
    const x = (L1 / v1 + L2 / v2) * 1000;
    const [first, mu, speed] = partErrors(T, v1, v2, L1, L2);
    return numeric({
      prompt: `Two ropes are tied together and pulled tight with ${T} N. The first is ${L1} m long and has ${n(m1)} g in each metre, the second is ${L2} m long and has ${n(m2)} g in each metre. A pulse starts at the outer end of the first rope. After what time does it arrive at the outer end of the second, in ms?`,
      conventions: ['The tension is the same in both ropes. The knot has no size and no mass.', sig3],
      hints: ['Find the speed on each rope by itself.', 'Add the two times.'],
      working: [
        { title: 'First rope', text: `$v_1 = \\sqrt{\\dfrac{${T}}{${nt(m1 / 1000, 5)}}} = ${v1}$ m/s, $\\ t_1 = \\dfrac{${L1}}{${v1}} = ${t3(L1 / v1)}$ s` },
        { title: 'Second rope', text: `$v_2 = \\sqrt{\\dfrac{${T}}{${nt(m2 / 1000, 5)}}} = ${v2}$ m/s, $\\ t_2 = \\dfrac{${L2}}{${v2}} = ${t3(L2 / v2)}$ s` },
        { title: 'Together', text: `$t = t_1 + t_2 = ${t3(x)}$ ms` },
      ],
      explanation: 'At the knot a part of the pulse is reflected. The part that goes on keeps its frequency but has another speed.',
      exact: x,
      unit: 'ms',
      errors: [
        { value: first!, mistake: 'Used the speed of the first rope for the whole way', why: 'Each rope has its own mass per length, so its own speed.', key: true, misconceptionId: 'one-speed-for-all' },
        { value: mu!, mistake: 'Used the mean of the two masses per length', why: 'The pulse never runs on a mean rope. Work out a time for each rope.', misconceptionId: 'one-speed-for-all' },
        { value: speed!, mistake: 'Used the mean of the two speeds', why: 'The pulse does not spend equal times on the two ropes, so the plain mean of the speeds is not its mean speed.', misconceptionId: 'one-speed-for-all' },
      ],
    });
  },
  verify: (q) => {
    const [T, L1, m1, L2, m2] = readNumbers(q.prompt);
    // Where is the pulse at the time that the answer gives? It must have used up both ropes.
    const seconds = q.exact! / 1000;
    const onSecond = seconds - L1! * Math.sqrt(m1! / 1000 / T!);
    return near(onSecond * Math.sqrt(T! / (m2! / 1000)), L2!, 1e-6) && agrees(q, q.exact!);
  },
};

// ---------------------------------------------------------------- sound-speed

/** Gases as their bottles are labelled, γ to 3 figures; densities follow from a temperature that the question does not name. */
const SOUND_GASES = [
  { name: 'air', gamma: 1.4, M: 29 },
  { name: 'nitrogen', gamma: 1.4, M: 28 },
  { name: 'argon', gamma: 1.67, M: 40 },
  { name: 'helium', gamma: 1.67, M: 4 },
  { name: 'carbon dioxide', gamma: 1.3, M: 44 },
] as const;
const PRESSED: { g: (typeof SOUND_GASES)[number]; P: number; rho: number }[] = [];
const laplace = (gamma: number, P: number, rho: number) => (gamma * P) / rho;
const laplaceErrors = (gamma: number, P: number, rho: number) => [Math.sqrt(P / rho), laplace(gamma, P, rho), Math.sqrt(P / (gamma * rho))];
for (const g of SOUND_GASES)
  for (const [P, T] of [[0.8e5, 260], [0.9e5, 285], [1.1e5, 300], [1.2e5, 290], [1.5e5, 310], [2e5, 280]] as const) {
    const rho = Number(((P * g.M) / 1000 / (R * T)).toPrecision(3));
    const x = laplace(g.gamma, P, rho);
    if (handOk(Math.sqrt(x), root(x).value) && farFrom(Math.sqrt(x), laplaceErrors(g.gamma, P, rho))) PRESSED.push({ g, P, rho });
  }

export const soundLaplace: Template<NumericQuestion> = {
  ...meta('sound-laplace', 'sound-speed', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { g, P, rho } = rng.pick(PRESSED);
    const x = laplace(g.gamma, P, rho);
    const v = Math.sqrt(x);
    const r = root(x);
    const [newton, square, below] = laplaceErrors(g.gamma, P, rho);
    return numeric({
      prompt: `A large tank is filled with ${g.name}. The gas has a pressure of ${sci(P)} Pa and a density of ${rho} kg/m³. How fast does sound run in it, in m/s?`,
      conventions: [`For ${g.name} γ = Cₚ/Cᵥ = ${g.gamma}. The gas behaves as an ideal gas.`, ...(r.note ? [r.note] : []), sig3],
      hints: ['Is there time for heat to flow while a sound wave squeezes the gas?', 'v = √(γP/ρ).'],
      working: [
        { title: 'Laplace', text: `The changes are adiabatic, so $B = \\gamma P$ and $v = \\sqrt{\\dfrac{\\gamma P}{\\rho}}$` },
        { title: 'Under the root', text: `$\\dfrac{${g.gamma}\\times${sciTex(P)}}{${rho}} = ${t3(x)}\\ \\text{m}^2/\\text{s}^2$` },
        { title: 'Speed', text: `$v = ${r.tex}$ m/s, that is ${show(v, 3).display} m/s` },
      ],
      explanation: 'Pressure and density appear only as P/ρ, and this is fixed by the temperature and the kind of gas.',
      exact: v,
      hand: r.value,
      unit: 'm/s',
      errors: [
        { value: newton!, mistake: 'Used the bulk modulus for a constant temperature', why: 'The squeezed gas has no time to give its heat away. It warms up and pushes back harder: B = γP, not P.', key: true, misconceptionId: 'newton-isothermal' },
        { value: square!, mistake: 'Forgot the square root', why: 'γP/ρ has the unit m²/s². The speed is its root.', misconceptionId: 'root-forgotten' },
        { value: below!, mistake: 'Divided by γ', why: 'The adiabatic bulk modulus is larger than P, so γ stands above the line and makes the sound faster.', misconceptionId: 'gamma-misplaced' },
      ],
    });
  },
  verify: (q) => {
    const [P, rho] = readNumbers(q.prompt);
    const gamma = given(q, 'γ =');
    // Squeeze the gas a little without heat, PV^γ constant, and take the bulk modulus −V dP/dV from the two pressures.
    const h = 1e-4;
    const press = (V: number) => P! * V ** -gamma;
    const B = (press(1 - h) - press(1 + h)) / (2 * h);
    return agrees(q, Math.sqrt(B / rho!));
  },
};

/** Temperatures whose kelvin values are perfect squares: 225, 256, 289, 324, 361, 400 K. */
const SQUARES = [15, 16, 17, 18, 19, 20] as const;
const WARMED: { gas: string; v1: number; a: number; b: number }[] = [];
const warmErrors = (v1: number, a: number, b: number) => {
  const [t1, t2] = [a * a - ZERO, b * b - ZERO];
  return [(v1 * b * b) / (a * a), (v1 * a) / b, ...(t1 > 0 && t2 > 0 ? [v1 * Math.sqrt(t2 / t1)] : [])];
};
for (const [gas, each] of [['air', 20], ['oxygen', 19], ['argon', 18.6], ['carbon dioxide', 15.5], ['helium', 59], ['hydrogen', 76]] as const)
  for (const a of SQUARES)
    for (const b of SQUARES) if (Math.abs(a - b) >= 1 && Math.abs(a - b) <= 3 && ok(each * b, warmErrors(each * a, a, b)) && tidy(each * a, 0)) WARMED.push({ gas, v1: each * a, a, b });

export const soundTemperature: Template<NumericQuestion> = {
  ...meta('sound-temperature', 'sound-speed', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { gas, v1, a, b } = rng.pick(WARMED);
    const [t1, t2] = [a * a - ZERO, b * b - ZERO];
    const x = (v1 * b) / a;
    const [linear, inverted, celsius] = warmErrors(v1, a, b);
    return numeric({
      prompt: `In ${gas} at ${n(t1)} °C sound runs at ${n(v1)} m/s. How fast does it run in the same gas at ${n(t2)} °C, in m/s?`,
      conventions: ['The gas behaves as an ideal gas, and γ does not change.', K_NOTE, sig3],
      hints: ['v goes with the root of the absolute temperature.', 'Both kelvin values are squares of whole numbers.'],
      working: [
        { title: 'Kelvin', text: `$T_1 = ${a * a}$ K, $\\ T_2 = ${b * b}$ K` },
        { title: 'Ratio', text: `$\\dfrac{v_2}{v_1} = \\sqrt{\\dfrac{T_2}{T_1}} = \\sqrt{\\dfrac{${b * b}}{${a * a}}} = \\dfrac{${b}}{${a}}$` },
        { title: 'Speed', text: `$v_2 = ${n(v1)}\\times\\dfrac{${b}}{${a}} = ${t3(x)}$ m/s` },
      ],
      explanation: 'Whether the pressure changed as well does not matter: at a given temperature P/ρ is the same at every pressure.',
      exact: x,
      unit: 'm/s',
      errors: [
        { value: linear!, mistake: 'Forgot the square root', why: 'v = √(γRT/M): the speed goes with √T, not with T.', key: true, misconceptionId: 'root-forgotten' },
        { value: inverted!, mistake: 'Turned the ratio of the temperatures upside down', why: 'Sound is faster in a warmer gas.', misconceptionId: 'ratio-inverted' },
        ...(celsius === undefined ? [] : [{ value: celsius, mistake: 'Used the temperatures in °C', why: 'v² is proportional to the absolute temperature. At 0 °C the sound does not stand still.', misconceptionId: 'celsius-in-speed' }]),
      ],
    });
  },
  verify: (q) => {
    const [t1, v1, t2] = readNumbers(q.prompt);
    const zero = given(q, 'T (in K)');
    // v² grows by the same amount for each kelvin, from zero at 0 K.
    const each = v1! ** 2 / (t1! + zero);
    return near(q.exact! ** 2, each * (t2! + zero), 1e-9) && agrees(q, q.exact!);
  },
};

const NAMED = {
  hydrogen: { M: 2, gamma: 1.4 },
  helium: { M: 4, gamma: 1.67 },
  methane: { M: 16, gamma: 1.31 },
  neon: { M: 20, gamma: 1.67 },
  nitrogen: { M: 28, gamma: 1.4 },
  oxygen: { M: 32, gamma: 1.4 },
  argon: { M: 40, gamma: 1.67 },
  'carbon dioxide': { M: 44, gamma: 1.3 },
} as const;
type Named = keyof typeof NAMED;
const PAIRS: { a: Named; b: Named; va: number }[] = [];
const pairErrors = (a: Named, b: Named, va: number) => {
  const m = NAMED[a].M / NAMED[b].M;
  const g = NAMED[b].gamma / NAMED[a].gamma;
  return [va * Math.sqrt(m), va * m * g, va * Math.sqrt(g / m)];
};
for (const [a, b] of [['oxygen', 'helium'], ['nitrogen', 'neon'], ['nitrogen', 'argon'], ['helium', 'nitrogen'], ['oxygen', 'argon'], ['hydrogen', 'argon'], ['neon', 'oxygen'], ['argon', 'methane'], ['nitrogen', 'helium'], ['oxygen', 'neon'], ['helium', 'carbon dioxide'], ['argon', 'hydrogen']] as const)
  for (const T of [260, 280, 310, 330]) {
    const va = Number(Math.sqrt((NAMED[a].gamma * R * T * 1000) / NAMED[a].M).toPrecision(2));
    const ratio = (NAMED[b].gamma * NAMED[a].M) / (NAMED[a].gamma * NAMED[b].M);
    const x = va * Math.sqrt(ratio);
    if (handOk(x, va * (ratio >= 1 ? root(ratio).value : 1 / root(1 / ratio).value)) && farFrom(x, pairErrors(a, b, va))) PAIRS.push({ a, b, va });
  }

export const soundGases: Template<NumericQuestion> = {
  ...meta('sound-gases', 'sound-speed', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { a, b, va } = rng.pick(PAIRS);
    const [A, B] = [NAMED[a], NAMED[b]];
    const ratio = (B.gamma * A.M) / (A.gamma * B.M);
    const up = ratio >= 1;
    const r = root(up ? ratio : 1 / ratio);
    const x = va * Math.sqrt(ratio);
    const [noGamma, noRoot, inverted] = pairErrors(a, b, va);
    return numeric({
      prompt: `Sound runs through ${a} at ${va} m/s. How fast does it run through ${b} at the same temperature, in m/s?`,
      conventions: [`Both behave as ideal gases. Molar masses: ${a} ${A.M} g/mol, ${b} ${B.M} g/mol.`, `γ = ${A.gamma} for ${a} and ${B.gamma} for ${b}.`, ...(r.note ? [r.note] : []), sig3],
      hints: ['v = √(γRT/M). What is the same for both gases?', 'Divide the two formulas by each other.'],
      working: [
        { title: 'Ratio', text: '$\\dfrac{v_2}{v_1} = \\sqrt{\\dfrac{\\gamma_2M_1}{\\gamma_1M_2}}$, because R and T are the same' },
        { title: 'Numbers', text: up ? `$\\dfrac{${B.gamma}\\times${A.M}}{${A.gamma}\\times${B.M}} = ${t3(ratio)}, \\quad ${r.tex}$` : `$\\dfrac{${A.gamma}\\times${B.M}}{${B.gamma}\\times${A.M}} = ${t3(1 / ratio)}, \\quad ${r.tex}$: sound in ${b} is this many times slower` },
        { title: 'Speed', text: up ? `$v_2 = ${va}\\times${nt(r.value)} = ${t3(x)}$ m/s` : `$v_2 = \\dfrac{${va}}{${nt(r.value)}} = ${t3(x)}$ m/s` },
      ],
      explanation: 'Light molecules are fast at a given temperature, and sound is passed on by the molecules themselves.',
      exact: x,
      hand: up ? va * r.value : va / r.value,
      unit: 'm/s',
      errors: [
        { value: noGamma!, mistake: 'Left out γ', why: 'The two gases have different kinds of molecules, so γ differs and does not cancel.', key: true, misconceptionId: 'gamma-misplaced' },
        { value: noRoot!, mistake: 'Forgot the square root', why: 'The speed goes with the root of γ/M.', misconceptionId: 'root-forgotten' },
        { value: inverted!, mistake: 'Turned the molar masses upside down', why: 'In the lighter gas sound is faster at the same temperature.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [va] = readNumbers(q.prompt);
    const [Ma, Mb] = readNumbers(q.conventions[0]!);
    const [ga, gb] = readNumbers(q.conventions[1]!);
    // Find the temperature from the first gas, then the density of the second one at 100 kPa, then Laplace.
    const T = (va! ** 2 * Ma!) / 1000 / (ga! * R);
    const rho = (1e5 * Mb!) / 1000 / (R * T);
    return agrees(q, Math.sqrt((gb! * 1e5) / rho), 1e-6);
  },
};

export const kindTemplates = [waveKind, quakeDistance];
export const progressiveTemplates = [waveDirection, waveDisplacement, particleSpeed, waveBuild];
export const lengthTemplates = [equationValues, snapshotGraph, phaseDifference, mediumChange];
export const stringTemplates = [stringSpeed, stringChange, twoStringsTime];
export const soundTemplates = [soundLaplace, soundTemperature, soundGases];
