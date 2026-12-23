import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, chosen, ENTRANCE, handOk, mcq, meta, mmWave, n, near, NO_ADVANCED, nt, numeric, ok, phasorSum, readNumbers, sig3, t3, tidy } from './kit';

/**
 * Superposition, reflection, standing waves, and the harmonics of strings and pipes (reprint 14.5 and 14.6). The reflected wave
 * is asked with sin(ωt − kx), where a fixed end at x = 0 is a plain minus sign; the lesson says that the sign depends on the form.
 * JEE Advanced does not name reflection, nor the speed on a string by tension: those items leave it out.
 */

// ---------------------------------------------------------------- superposition

/** Amplitudes and angles whose resultant is a whole number. */
const MEETS: { a: number; b: number; deg: 60 | 90 | 120; r: number }[] = [];
const COS = { 60: 0.5, 90: 0, 120: -0.5 } as const;
const meetErrors = (a: number, b: number, deg: 60 | 90 | 120) => [a + b, Math.abs(a - b), ...(deg === 90 ? [] : [Math.sqrt(a * a + b * b), Math.sqrt(a * a + b * b - 2 * a * b * COS[deg])])];
for (const [a, b, deg] of [[7, 8, 60], [5, 16, 60], [9, 15, 60], [14, 16, 60], [11, 24, 60], [6, 10, 60], [8, 5, 120], [3, 8, 120], [15, 7, 120], [15, 8, 120], [21, 5, 120], [16, 10, 120], [21, 16, 120], [5, 12, 90], [8, 15, 90], [7, 24, 90], [9, 12, 90], [20, 21, 90]] as const) {
  const r = Math.sqrt(a * a + b * b + 2 * a * b * COS[deg]);
  if (tidy(r, 0) && ok(r, meetErrors(a, b, deg))) MEETS.push({ a, b, deg, r: Math.round(r) });
}

export const resultantAmplitude: Template<NumericQuestion> = {
  ...meta('resultant-amplitude', 'superposition', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { a, b, deg, r } = rng.pick(MEETS);
    const [sum, difference, noTerm, wrongSign] = meetErrors(a, b, deg);
    return numeric({
      prompt: `Two waves of the same frequency run along a string in the same direction. Their amplitudes are ${a} mm and ${b} mm, and their phases differ by ${deg}°. What is the amplitude of the wave that they form together, in mm?`,
      conventions: ['Both waves make the string swing up and down.', 'cos 60° = 0.5, cos 90° = 0, cos 120° = −0.5.', sig3],
      hints: ['The two waves do not reach their crests at the same moment. Draw the amplitudes as two arrows with the angle between them.', 'A² = a₁² + a₂² + 2a₁a₂ cos φ.'],
      working: [
        { title: 'Rule', text: '$A^2 = a_1^2 + a_2^2 + 2a_1a_2\\cos\\varphi$' },
        { title: 'Numbers', text: `$A^2 = ${a * a} + ${b * b} + 2\\times${a}\\times${b}\\times(${COS[deg]}) = ${r * r}$` },
        { title: 'Amplitude', text: `$A = \\sqrt{${r * r}} = ${r}$ mm` },
      ],
      explanation: `The amplitude always lies between the difference, ${Math.abs(a - b)} mm, and the sum, ${a + b} mm.`,
      exact: r,
      unit: 'mm',
      errors: [
        { value: sum!, mistake: 'Added the amplitudes', why: 'This is right only for waves in step, with a phase difference of 0°.', key: true, misconceptionId: 'amplitudes-added' },
        { value: difference!, mistake: 'Subtracted the amplitudes', why: 'This is right only for waves in opposite phase, with a phase difference of 180°.', misconceptionId: 'cosine-misused' },
        ...(noTerm === undefined ? [] : [{ value: noTerm, mistake: 'Left out the term with cos φ', why: `This is right only at 90°. Here cos ${deg}° is not zero.`, misconceptionId: 'cosine-misused' }]),
        ...(wrongSign === undefined ? [] : [{ value: wrongSign, mistake: 'Gave the term with cos φ the wrong sign', why: deg === 60 ? 'Below 90° the waves help each other, so the term is added.' : 'Above 90° cos φ is negative, so the term makes the amplitude smaller.', misconceptionId: 'cosine-misused' }]),
      ],
    });
  },
  verify: (q) => {
    const [a, b, deg] = readNumbers(q.prompt);
    const y = (turn: number) => a! * Math.sin(turn) + b! * Math.sin(turn + (deg! * Math.PI) / 180);
    // Displacements a quarter of a period apart are A sin and A cos of one angle.
    return agrees(q, Math.hypot(y(0.3), y(0.3 + Math.PI / 2)), 1e-9) && agrees(q, phasorSum([[a!, 0], [b!, (deg! * Math.PI) / 180]]), 1e-9);
  },
};

const HUSHED: { v: number; near: number; gap: number; second: boolean }[] = [];
const hushErrors = (v: number, gap: number, second: boolean) => (second ? [v / gap, v / (2 * gap)] : [v / gap, v / (4 * gap)]);
for (const v of [336, 340, 344, 350])
  for (const [close, gap] of [[2.1, 0.35], [2.8, 0.7], [3.2, 0.6], [4.5, 1.25], [1.9, 0.5], [5.2, 1.4], [3.6, 0.32], [2.4, 1.6]] as const)
    for (const second of [false, true]) if (ok(((second ? 3 : 1) * v) / (2 * gap), hushErrors(v, gap, second))) HUSHED.push({ v, near: close, gap, second });

export const speakerSilence: Template<NumericQuestion> = {
  ...meta('speaker-silence', 'superposition', 'complex', ENTRANCE),
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { v, near: close, gap, second } = rng.pick(HUSHED);
    const f = ((second ? 3 : 1) * v) / (2 * gap);
    const [loud, other] = hushErrors(v, gap, second);
    return numeric({
      prompt: `Two small loudspeakers are fed with the same tone, so that they swing in step. A microphone stands ${n(close)} m from one and ${n(close + gap)} m from the other. The pitch is raised slowly from a very low note. At which frequency does the microphone record almost nothing for the ${second ? 'second' : 'first'} time, in Hz?`,
      conventions: [`Speed of sound: ${v} m/s. No reflections. The two sounds are almost equally loud at the microphone.`, sig3],
      hints: ['Which path difference makes the two sounds arrive in opposite phase?', second ? 'Silence comes at λ/2, 3λ/2, 5λ/2 … Take the second one.' : 'The first silence comes when the path difference is λ/2.'],
      working: [
        { title: 'Path difference', text: `$\\Delta = ${nt(close + gap)} - ${nt(close)} = ${nt(gap)}$ m` },
        { title: 'Silence', text: second ? `$\\Delta = \\dfrac{3\\lambda}{2}$, so $\\lambda = \\dfrac{2\\times${nt(gap)}}{3} = ${t3((2 * gap) / 3)}$ m` : `$\\Delta = \\dfrac{\\lambda}{2}$, so $\\lambda = 2\\times${nt(gap)} = ${nt(2 * gap)}$ m` },
        { title: 'Frequency', text: `$f = \\dfrac{v}{\\lambda} = ${second ? `\\dfrac{3\\times${v}}{2\\times${nt(gap)}}` : `\\dfrac{${v}}{${nt(2 * gap)}}`} = ${t3(f)}$ Hz` },
      ],
      explanation: 'A path difference of a whole wavelength makes the sound loud, an odd number of half wavelengths makes it weak.',
      exact: f,
      unit: 'Hz',
      errors: [
        { value: loud!, mistake: 'Took a path difference of a whole wavelength for silence', why: 'After a whole wavelength the two sounds are in step again: this is the first loud point.', key: true, misconceptionId: 'path-and-phase' },
        second
          ? { value: other!, mistake: 'Gave the first silence', why: 'The first silence comes at Δ = λ/2. The question asks for the next one, at 3λ/2.', misconceptionId: 'path-and-phase' }
          : { value: other!, mistake: 'Took a quarter wavelength for silence', why: 'λ/4 is a phase difference of 90°. The sounds cancel only at 180°, that is at λ/2.', misconceptionId: 'path-and-phase' },
      ],
    });
  },
  verify: (q) => {
    const [d1, d2] = readNumbers(q.prompt);
    const [v] = readNumbers(q.conventions[0]!);
    const total = (f: number) => phasorSum([[1, (-2 * Math.PI * f * d1!) / v!], [1, (-2 * Math.PI * f * d2!) / v!]]);
    // Silent at the answer, and between zero and the answer there is one more silence, or none.
    let before = 0;
    for (let i = 1; i < 60; i++) {
      const [x, y, z] = [i - 1, i, i + 1].map((j) => total((q.exact! * 0.97 * j) / 60));
      if (y! < x! && y! < z! && y! < 0.2) before += 1;
    }
    return total(q.exact!) < 1e-6 && before === (q.prompt.includes('second time') ? 1 : 0) && agrees(q, q.exact!);
  },
};

// ---------------------------------------------------------------- reflection

const CALLS: { place: 'cliff' | 'sea'; v: number; t: number }[] = [];
for (const v of [332, 336, 340, 344, 350]) for (const t of [0.6, 0.9, 1.3, 1.7, 2.4, 3.2]) if (ok((v * t) / 2, [v * t, 2 * v * t])) CALLS.push({ place: 'cliff', v, t });
for (const v of [1480, 1500, 1520]) for (const t of [0.12, 0.28, 0.45, 1.6, 2.2]) if (ok((v * t) / 2, [v * t, 2 * v * t])) CALLS.push({ place: 'sea', v, t });

export const echoDistance: Template<NumericQuestion> = {
  ...meta('echo-distance', 'reflection', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const place = rng.pick(['cliff', 'sea'] as const);
    const { v, t } = rng.pick(CALLS.filter((c) => c.place === place));
    const d = (v * t) / 2;
    return numeric({
      prompt: place === 'cliff' ? `A hiker calls towards a steep rock face and hears the echo ${t} s later. How far away is the rock face, in m?` : `A ship sends a short sound pulse straight down. The echo from the sea bed comes back after ${t} s. How deep is the sea there, in m?`,
      conventions: [`Speed of sound in ${place === 'cliff' ? 'the air' : 'sea water'}: ${v} m/s.`, sig3],
      hints: ['Which way does the sound cover in this time?', 'It goes there and back.'],
      working: [{ title: 'There and back', text: `$2d = vt$, so $d = \\dfrac{vt}{2} = \\dfrac{${v}\\times${t}}{2} = ${t3(d)}$ m` }],
      explanation: 'The sound comes back with the same speed and the same frequency.',
      exact: d,
      unit: 'm',
      errors: [
        { value: v * t, mistake: 'Forgot the way back', why: 'In the given time the sound covers the distance twice.', key: true, misconceptionId: 'one-way-only' },
        { value: 2 * v * t, mistake: 'Doubled the way where it must be halved', why: 'vt is already the way there and back together.', misconceptionId: 'one-way-only' },
      ],
    });
  },
  verify: (q) => {
    const [t] = readNumbers(q.prompt);
    const [v] = readNumbers(q.conventions[0]!);
    return near(q.exact! / v! + q.exact! / v!, t!, 1e-9) && agrees(q, q.exact!);
  },
};

const FLICKS: { L: number; v: number }[] = [];
for (const L of [2.5, 4, 4.5, 6, 7.5, 9]) for (const v of [12, 15, 18, 20, 25]) if (tidy(L / v, 2)) FLICKS.push({ L, v });
const homeText = (t: number, up: boolean) => `After ${n(t)} s, ${up ? 'upright' : 'upside down'}`;

export const pulseReturn: Template<McqQuestion> = {
  ...meta('pulse-return', 'reflection', 'easy', NO_ADVANCED),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { L, v } = rng.pick(FLICKS);
    const fixed = rng.bool();
    const t = (2 * L) / v;
    const end = fixed ? 'is tied to a hook in the wall' : 'is tied to a light ring that slides without friction on an upright rod';
    return mcq(rng, {
      prompt: `A rope ${n(L)} m long ${end}. A hand flicks the other end once and sends an upright hump along it at ${v} m/s. When does the hump come back to the hand, and how does it look?`,
      conventions: ['The hump keeps its size on the way.'],
      hints: ['The hump runs there and back.', fixed ? 'The hook cannot move, so the end of the rope stays at rest.' : 'The ring can move freely with the rope.'],
      working: [
        { title: 'Time', text: `$t = \\dfrac{2L}{v} = \\dfrac{2\\times${n(L)}}{${v}} = ${nt(t)}$ s` },
        { title: 'Shape', text: fixed ? 'The end is always at rest. This is possible only if the pulse that comes back has the opposite displacement: a change of phase by π.' : 'Nothing holds the free end back. The pulse comes back with the same sign, without a change of phase.' },
      ],
      explanation: fixed ? 'The hump pulls the hook up, and the hook pulls the rope down by the same force.' : 'While the hump turns round, the ring rises to twice the height of the hump.',
      correct: homeText(t, !fixed),
      errors: [
        { value: homeText(t, fixed), mistake: 'Mixed up a fixed end and a free end', why: fixed ? 'At a fixed end the displacement must stay zero, so the pulse turns over.' : 'Only a fixed end turns the pulse over. A free end sends it back as it came.', key: true, misconceptionId: 'ends-swapped' },
        { value: homeText(t / 2, !fixed), mistake: 'Forgot the way back', why: 'At this time the hump is only at the far end.', misconceptionId: 'one-way-only' },
        { value: homeText(t / 2, fixed), mistake: 'Forgot the way back and mixed up the two ends', why: 'At this time the hump is only at the far end, and the change of shape is wrong too.', misconceptionId: 'ends-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [L, v] = readNumbers(q.prompt);
    const [t] = readNumbers(chosen(q));
    // A mirror hump runs in from beyond the end. For a hook the sum at the end must be zero, for a ring it doubles.
    const mirror = q.prompt.includes('hook') ? -1 : 1;
    return near(v! * t! - L!, L!, 1e-9) && chosen(q).includes('upright') === (mirror === 1);
  },
};

const BOUNCES: { a: number; w: number; k: number }[] = [];
for (const a of [2, 3, 6, 8]) for (const [w, k] of [[40, 2], [90, 3], [150, 5], [75, 1.5], [64, 4]] as const) BOUNCES.push({ a, w, k });
const waveOf = (minus: boolean, a: number, w: number, sign: '+' | '−', k: number) => `y = ${minus ? '−' : ''}${a} sin(${w}t ${sign} ${k}x)`;

export const reflectedWave: Template<McqQuestion> = {
  ...meta('reflected-wave', 'reflection', 'medium', NO_ADVANCED),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { a, w, k } = rng.pick(BOUNCES);
    const fixed = rng.bool();
    return mcq(rng, {
      prompt: `A long string lies along the x-axis on the side of negative x and ends at x = 0, where it is ${fixed ? 'clamped' : 'free to move up and down'}. The wave ${waveOf(false, a, w, '−', k)} runs towards this end. Which equation describes the reflected wave?`,
      conventions: [mmWave, 'Nothing is lost at the end.'],
      hints: ['The reflected wave runs the other way. Which sign changes?', fixed ? 'Put x = 0. The two waves together must give zero at all times.' : 'Put x = 0. At a free end the reflected wave is in step with the incoming one.'],
      working: [
        { title: 'Direction', text: `It runs towards $-x$, so the bracket is $${w}t + ${k}x$.` },
        { title: 'At the end', text: fixed ? `At $x = 0$: $${a}\\sin ${w}t + y_r = 0$ at all times, so $y_r$ has a minus sign.` : `At $x = 0$ the two are in step: $y_r = ${a}\\sin ${w}t$, with a plus sign.` },
      ],
      explanation: fixed ? 'The minus sign is the same as a change of phase by π.' : 'At a free end the phase does not change, and the end swings with twice the amplitude.',
      correct: waveOf(fixed, a, w, '+', k),
      errors: [
        { value: waveOf(!fixed, a, w, '+', k), mistake: 'Took the rule of the other kind of end', why: fixed ? 'With a plus sign the clamped end would swing with twice the amplitude.' : 'With a minus sign the end would stay at rest, but it is free.', key: true, misconceptionId: 'ends-swapped' },
        { value: waveOf(fixed, a, w, '−', k), mistake: 'Kept the old direction', why: 'Unlike signs before t and x mean a wave towards +x. The reflected one runs towards −x.', misconceptionId: 'direction-kept' },
        { value: waveOf(!fixed, a, w, '−', k), mistake: 'Kept the old direction and took the rule of the other kind of end', why: 'This wave still runs towards +x, so it cannot be the reflected one.', misconceptionId: 'direction-kept' },
      ],
    });
  },
  verify: (q) => {
    const [a, w, k] = readNumbers(q.prompt.split('y = ')[1]!);
    const text = chosen(q);
    const minus = text.includes('= −') ? -1 : 1;
    const s = text.includes('t + ') ? 1 : -1;
    const inc = (x: number, t: number) => a! * Math.sin(w! * t - k! * x);
    const back = (x: number, t: number) => minus * a! * Math.sin(w! * t + s * k! * x);
    const t = 0.0137;
    const h = 1e-6;
    // Clamped: no displacement at the end. Free: no slope there. Either way the picture of the reflected wave moves towards −x.
    const end = q.prompt.includes('clamped') ? inc(0, t) + back(0, t) : (inc(h, t) + back(h, t) - inc(-h, t) - back(-h, t)) / (2 * h);
    return Math.abs(end) < 1e-6 && Math.abs(back(-0.2, 0) - back(-0.2 - (w! / k!) * t, t)) < 1e-9;
  },
};

// ---------------------------------------------------------------- standing-waves

const NODES: { gaps: number; D: number }[] = [];
for (const gaps of [2, 3, 4, 5, 6]) for (const D of [36, 45, 54, 63, 72, 84, 90, 105, 126]) if (!(D === 84 && gaps === 6) && tidy(D / gaps, 1) && ok((2 * D) / gaps, [D / gaps, (2 * D) / (gaps + 1), (4 * D) / gaps])) NODES.push({ gaps, D });
const NTH = ['', '', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];

export const nodeGap: Template<NumericQuestion> = {
  ...meta('node-gap', 'standing-waves', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { gaps, D } = rng.pick(NODES);
    const L = (2 * D) / gaps;
    return numeric({
      prompt: `On a string with a standing wave the first and the ${NTH[gaps]} node lie ${D} cm apart. What is the wavelength of the two running waves that form it, in cm?`,
      conventions: ['The nodes are counted one after the other from the first.', sig3],
      hints: [`How many gaps lie between the first and the ${NTH[gaps]} node?`, 'Neighbouring nodes are half a wavelength apart.'],
      working: [
        { title: 'One gap', text: `There are ${gaps} gaps, so neighbouring nodes are $\\dfrac{${D}}{${gaps}} = ${nt(D / gaps)}$ cm apart.` },
        { title: 'Wavelength', text: `$\\lambda = 2\\times${nt(D / gaps)} = ${t3(L)}$ cm` },
      ],
      explanation: 'From a node to the next antinode it is a quarter of a wavelength.',
      exact: L,
      unit: 'cm',
      errors: [
        { value: D / gaps, mistake: 'Took the gap between two nodes for the wavelength', why: 'One gap holds a single loop, and this is only half a wave.', key: true, misconceptionId: 'node-spacing' },
        { value: (2 * D) / (gaps + 1), mistake: 'Counted the nodes and not the gaps', why: `From the first to the ${NTH[gaps]} node there are ${gaps} gaps, one fewer than nodes.`, misconceptionId: 'node-spacing' },
        { value: (4 * D) / gaps, mistake: 'Took the gap between two nodes for a quarter wavelength', why: 'A quarter wavelength lies between a node and the next antinode.', misconceptionId: 'node-spacing' },
      ],
    });
  },
  verify: (q) => {
    const [D] = readNumbers(q.prompt);
    const word = NTH.findIndex((w) => w !== '' && q.prompt.includes(w));
    // Zeros of sin kx, starting with x = 0: the last named node must be zero number `word`.
    const shape = (x: number) => Math.sin((2 * Math.PI * x) / q.exact!);
    let zeros = 0;
    for (let i = 0; i < 400; i++) if (shape(((i + 0.37) * D!) / 400) * shape(((i + 1.37) * D!) / 400) < 0) zeros += 1;
    return zeros === word && Math.abs(shape(D!)) < 1e-9 && agrees(q, q.exact!);
  },
};

type Wanted = 'speed' | 'gap';
const STILL: { ask: Wanted; A: number; p: number; q: number }[] = [];
const stillErrors = (ask: Wanted, A: number, p: number, q: number) => (ask === 'speed' ? [p / q, (A * q * Math.PI) / 1000] : [200 / p, 50 / p]);
for (const A of [4, 6, 9])
  for (const [p, q] of [[4, 90], [2.5, 60], [1.6, 80], [3, 150], [5, 220], [8, 360], [1.25, 50], [6, 270], [3.2, 96], [2.5, 210]] as const)
    for (const ask of ['speed', 'gap'] as const) if (ok(ask === 'speed' ? q / p : 100 / p, stillErrors(ask, A, p, q))) STILL.push({ ask, A, p, q });

export const standingEquation: Template<NumericQuestion> = {
  ...meta('standing-equation', 'standing-waves', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const ask = rng.pick(['speed', 'gap'] as const);
    const { A, p, q } = rng.pick(STILL.filter((s) => s.ask === ask));
    const [first, second] = stillErrors(ask, A, p, q);
    const speed = ask === 'speed';
    const x = speed ? q / p : 100 / p;
    return numeric({
      prompt: `A string swings as y = ${A} sin(${p}πx) cos(${q}πt). ${speed ? 'How fast do the two running waves move that form this standing wave, in m/s?' : 'How far apart are two neighbouring nodes, in cm?'}`,
      conventions: [mmWave, sig3],
      hints: speed ? ['Compare with y = 2a sin kx cos ωt.', 'v = ω/k.'] : ['A node is a place where the factor with x is always zero.', 'sin kx is zero each time kx grows by π.'],
      working: speed
        ? [
            { title: 'Compare', text: `$k = ${p}\\pi$ rad/m, $\\ \\omega = ${q}\\pi$ rad/s` },
            { title: 'Speed', text: `$v = \\dfrac{\\omega}{k} = \\dfrac{${q}}{${p}} = ${t3(x)}$ m/s` },
          ]
        : [
            { title: 'Compare', text: `$k = ${p}\\pi$ rad/m, so $\\lambda = \\dfrac{2\\pi}{k} = \\dfrac{2}{${p}} = ${nt(2 / p)}$ m` },
            { title: 'Nodes', text: `$\\dfrac{\\lambda}{2} = ${nt(1 / p)}$ m $= ${t3(x)}$ cm` },
          ],
      explanation: speed ? 'The standing wave itself runs nowhere. The speed belongs to the two waves that form it.' : 'Between two neighbouring nodes all points swing in step.',
      exact: x,
      unit: speed ? 'm/s' : 'cm',
      errors: speed
        ? [
            { value: first!, mistake: 'Divided k by ω', why: 'The number before x is k, the number before t is ω, and v = ω/k.', key: true, misconceptionId: 'k-omega-swapped' },
            { value: second!, mistake: 'Gave the greatest speed of a point at an antinode', why: 'This is how fast the string itself swings there, not how fast the running waves move.', misconceptionId: 'standing-runs' },
          ]
        : [
            { value: first!, mistake: 'Gave the whole wavelength', why: 'In one wavelength sin kx is zero twice. Neighbouring nodes are λ/2 apart.', key: true, misconceptionId: 'node-spacing' },
            { value: second!, mistake: 'Gave the way from a node to the next antinode', why: 'This is λ/4. The next node is as far away again.', misconceptionId: 'node-spacing' },
          ],
    });
  },
  verify: (q) => {
    const [A, p, w] = readNumbers(q.prompt);
    const y = (x: number, t: number) => A! * Math.sin(p! * Math.PI * x) * Math.cos(w! * Math.PI * t);
    if (q.unit === 'cm') {
      const d = q.exact! / 100;
      // At rest at x = d, but not halfway to it.
      return Math.abs(y(d, 0)) < 1e-9 && near(Math.abs(y(d / 2, 0)), A!, 1e-9) && agrees(q, q.exact!);
    }
    // Two waves of half the amplitude with this speed, one each way, must give the same string.
    const k = p! * Math.PI;
    const run = (x: number, t: number, dir: number) => (A! / 2) * Math.sin(k * (x - dir * q.exact! * t));
    return [[0.13, 0.004], [0.29, 0.011]].every(([x, t]) => Math.abs(run(x!, t!, 1) + run(x!, t!, -1) - y(x!, t!)) < 1e-9) && agrees(q, q.exact!);
  },
};

const LOOPS: { A: number; d: number; x: number; deg: 30 | 45 | 60 }[] = [];
const SINE = { 30: 0.5, 45: 0.707, 60: 0.866 } as const;
const loopErrors = (A: number, d: number, x: number) => [(2 * A * x) / d, 2 * A * Math.sin((Math.PI * x) / d), A];
for (const A of [5, 6, 8, 12])
  for (const d of [24, 30, 36, 48, 60, 72])
    for (const [part, deg] of [[6, 30], [4, 45], [3, 60]] as const) if (tidy(d / part, 1) && handOk(A * Math.sin(Math.PI / part), A * SINE[deg]) && ok(A * Math.sin(Math.PI / part), loopErrors(A, d, d / part))) LOOPS.push({ A, d, x: d / part, deg });

export const standingAmplitude: Template<NumericQuestion> = {
  ...meta('standing-amplitude', 'standing-waves', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { A, d, x, deg } = rng.pick(LOOPS);
    const y = A * Math.sin((Math.PI * x) / d);
    const [line, twice, all] = loopErrors(A, d, x);
    return numeric({
      prompt: `On a string with a standing wave neighbouring nodes are ${d} cm apart. Midway between two nodes the string swings with an amplitude of ${A} mm. With what amplitude does it swing ${n(x)} cm from a node, in mm?`,
      conventions: ['The two running waves that form it are sine waves of equal amplitude.', 'sin 30° = 0.5, sin 45° = 0.707, sin 60° = 0.866.', sig3],
      hints: ['The amplitude along the string is a sine curve that is zero at the nodes.', `${d} cm belong to 180°.`],
      working: [
        { title: 'Angle', text: `$kx = \\dfrac{${n(x)}}{${d}}\\times180^\\circ = ${deg}^\\circ$` },
        { title: 'Amplitude', text: `$A(x) = ${A}\\sin ${deg}^\\circ = ${A}\\times${SINE[deg]} = ${t3(y)}$ mm` },
      ],
      explanation: 'In a running wave every point has the same amplitude. In a standing wave the amplitude depends on the place.',
      exact: y,
      hand: A * SINE[deg],
      unit: 'mm',
      errors: [
        { value: line!, mistake: 'Let the amplitude grow evenly from the node', why: 'The profile is a sine curve, not a straight line. It is steepest at the node.', key: true, misconceptionId: 'straight-profile' },
        { value: twice!, mistake: 'Doubled the given amplitude', why: `${A} mm is already the amplitude at the antinode, 2a. Each running wave has only half of it.`, misconceptionId: 'amplitude-doubled' },
        { value: all!, mistake: 'Gave every point the same amplitude', why: 'This is true for a running wave. Here only the points midway between the nodes swing so far.', misconceptionId: 'standing-runs' },
      ],
    });
  },
  verify: (q) => {
    const [d, A, x] = readNumbers(q.prompt);
    // Add the two running waves of amplitude A/2 at this place, as arrows, each measured from the node.
    const k = Math.PI / d!;
    return agrees(q, phasorSum([[A! / 2, k * x!], [A! / 2, Math.PI - k * x!]]), 1e-9);
  },
};

// ---------------------------------------------------------------- string-harmonics

const WIRES: { f: number; L1: number; L2: number }[] = [];
for (const f of [180, 210, 256, 280, 320, 360, 384])
  for (const [L1, L2] of [[60, 50], [72, 45], [64, 48], [54, 36], [70, 56], [45, 63], [50, 75], [48, 32]] as const) {
    const x = (f * L1) / L2;
    if (tidy(x, 1) && ok(x, [(f * L2) / L1, (f * (2 * L1 - L2)) / L1])) WIRES.push({ f, L1, L2 });
  }

export const sonometerLength: Template<NumericQuestion> = {
  ...meta('sonometer-length', 'string-harmonics', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { f, L1, L2 } = rng.pick(WIRES);
    const x = (f * L1) / L2;
    return numeric({
      prompt: `A stretched wire swings freely between two bridges ${L1} cm apart and sounds a fundamental of ${f} Hz. One bridge is moved until they are ${L2} cm apart. What is the fundamental now, in Hz?`,
      conventions: ['The tension of the wire stays the same.', sig3],
      hints: ['What does the fundamental have to do with the length? L = λ/2.', 'The speed on the wire has not changed, so fL stays the same.'],
      working: [
        { title: 'Same speed', text: `$v = 2L_1f_1 = 2L_2f_2$, so $f_1L_1 = f_2L_2$` },
        { title: 'New note', text: `$f_2 = ${f}\\times\\dfrac{${L1}}{${L2}} = ${t3(x)}$ Hz` },
      ],
      explanation: L2 < L1 ? 'A shorter piece of the same wire sounds higher. Guitar players use this with every finger they put down.' : 'A longer piece of the same wire sounds lower.',
      exact: x,
      unit: 'Hz',
      errors: [
        { value: (f * L2) / L1, mistake: 'Made the longer string sound higher', why: 'The wave needs more time for a longer way, so the note is lower.', key: true, misconceptionId: 'ratio-inverted' },
        { value: (f * (2 * L1 - L2)) / L1, mistake: 'Changed the frequency by the same percentage as the length', why: 'The frequency goes with 1/L. Only the product fL stays the same.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [L1, f, L2] = readNumbers(q.prompt);
    // The time for one round trip, there and back, is one period.
    const v = (2 * L1!) / (1 / f!);
    return agrees(q, 1 / ((2 * L2!) / v));
  },
};

const HUMS: { L: number; v: number; k: number }[] = [];
const humErrors = (L: number, v: number, k: number) => [(k * v) / L, v / (2 * L), ((2 * k - 1) * v) / (4 * L)];
for (const L of [0.45, 0.65, 0.75, 0.9, 1.1, 1.5]) for (const v of [90, 126, 135, 156, 165, 210]) for (const k of [2, 3, 4, 5]) if (ok((k * v) / (2 * L), humErrors(L, v, k))) HUMS.push({ L, v, k });
const COUNT = ['', 'one', 'two', 'three', 'four', 'five'];

export const stringHarmonic: Template<NumericQuestion> = {
  ...meta('string-harmonic', 'string-harmonics', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { L, v, k } = rng.pick(HUMS);
    const f = (k * v) / (2 * L);
    const [whole, low, closed] = humErrors(L, v, k);
    return numeric({
      prompt: `A string ${L} m long is fixed at both ends. Waves run along it at ${v} m/s. At what frequency does it swing in ${COUNT[k]} loops, in Hz?`,
      conventions: [sig3],
      hints: ['Each loop is half a wavelength long.', 'v = fλ.'],
      working: [
        { title: 'Wavelength', text: `$${k}\\,\\dfrac{\\lambda}{2} = L$, so $\\lambda = \\dfrac{2\\times${L}}{${k}} = ${t3((2 * L) / k)}$ m` },
        { title: 'Frequency', text: `$f_{${k}} = \\dfrac{v}{\\lambda} = \\dfrac{${k}v}{2L} = \\dfrac{${k}\\times${v}}{2\\times${L}} = ${t3(f)}$ Hz` },
      ],
      explanation: `This is harmonic number ${k}, that is overtone number ${k - 1}.`,
      exact: f,
      unit: 'Hz',
      errors: [
        { value: whole!, mistake: 'Took a loop for a whole wavelength', why: 'A whole wave has two loops, one up and one down.', key: true, misconceptionId: 'loop-is-wave' },
        { value: low!, mistake: 'Gave the fundamental', why: `The fundamental has one loop. With ${COUNT[k]} loops the wave is ${k} times shorter.`, misconceptionId: 'harmonic-ignored' },
        { value: closed!, mistake: 'Used the rule for a pipe closed at one end', why: 'The string has a node at both ends, so whole half waves fit, not odd quarters.', misconceptionId: 'closed-pipe-rule' },
      ],
    });
  },
  verify: (q) => {
    const [L, v] = readNumbers(q.prompt);
    const loops = COUNT.findIndex((w) => w !== '' && q.prompt.includes(`${w} loops`));
    // Count quarters of the wavelength on the string: two for every loop.
    return near(L! / (v! / q.exact! / 4), 2 * loops, 1e-9) && agrees(q, q.exact!);
  },
};

const RUNGS: { L: number; f1: number; k: number }[] = [];
const rungErrors = (L: number, f1: number, k: number) => [2 * L * k * f1, L * f1, 4 * L * f1];
for (const L of [0.45, 0.55, 0.65, 0.7, 0.9, 1.2]) for (const f1 of [36, 45, 64, 72, 85, 110]) for (const k of [2, 3, 4]) if (2 * L * f1 >= 50 && 2 * L * f1 <= 200 && ok(2 * L * f1, rungErrors(L, f1, k))) RUNGS.push({ L, f1, k });

export const neighbourHarmonics: Template<NumericQuestion> = {
  ...meta('neighbour-harmonics', 'string-harmonics', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { L, f1, k } = rng.pick(RUNGS);
    const v = 2 * L * f1;
    const [lower, loop, quarter] = rungErrors(L, f1, k);
    return numeric({
      prompt: `A string ${L} m long, fixed at both ends, is driven with a slowly rising frequency. It swings strongly at ${k * f1} Hz and next at ${(k + 1) * f1} Hz, with nothing in between. How fast do waves run along it, in m/s?`,
      conventions: ['Lower resonances may exist too.', sig3],
      hints: ['The two are harmonics n and n + 1. What is their difference?', 'fₙ₊₁ − fₙ = v/2L.'],
      working: [
        { title: 'Two neighbours', text: '$f_n = \\dfrac{nv}{2L}, \\quad f_{n+1} = \\dfrac{(n+1)v}{2L}$' },
        { title: 'Difference', text: `$f_{n+1} - f_n = \\dfrac{v}{2L} = ${(k + 1) * f1} - ${k * f1} = ${f1}$ Hz` },
        { title: 'Speed', text: `$v = 2L\\times${f1} = 2\\times${L}\\times${f1} = ${t3(v)}$ m/s` },
      ],
      explanation: `The difference is the fundamental. So the two are harmonics ${k} and ${k + 1}.`,
      exact: v,
      unit: 'm/s',
      errors: [
        { value: lower!, mistake: 'Took the lower of the two for the fundamental', why: `Then the next resonance would be at ${2 * k * f1} Hz. The fundamental is the difference of two neighbours.`, key: true, misconceptionId: 'first-given-is-fundamental' },
        { value: loop!, mistake: 'Took the string of the fundamental for a whole wavelength', why: 'In the fundamental the string is one loop, so half a wavelength.', misconceptionId: 'loop-is-wave' },
        { value: quarter!, mistake: 'Took the string of the fundamental for a quarter wavelength', why: 'A quarter wave needs one free end. This string is fixed at both ends.', misconceptionId: 'closed-pipe-rule' },
      ],
    });
  },
  verify: (q) => {
    const [L, a, b] = readNumbers(q.prompt);
    // With this speed both must be whole numbers of half waves, and the numbers must be neighbours.
    const [p, r] = [a!, b!].map((f) => L! / (q.exact! / f / 2));
    return near(p!, Math.round(p!), 1e-9) && near(r! - p!, 1, 1e-9) && agrees(q, q.exact!);
  },
};

const RETUNED: { f: number; L1: number; L2: number; T1: number; T2: number }[] = [];
const retuneErrors = (f: number, L1: number, L2: number, T1: number, T2: number) => [(f * L1 * T2) / (L2 * T1), f * Math.sqrt(T2 / T1), (f * L1) / L2, ((f * L2) / L1) * Math.sqrt(T2 / T1)];
for (const [T1, T2] of [[16, 25], [25, 36], [36, 49], [49, 64], [64, 100], [81, 49], [100, 64]] as const)
  for (const [L1, L2] of [[60, 50], [80, 64], [45, 60], [90, 75], [72, 54], [50, 80]] as const)
    for (const f of [140, 175, 210, 240]) {
      const x = ((f * L1) / L2) * Math.sqrt(T2 / T1);
      if (tidy(x, 1) && ok(x, retuneErrors(f, L1, L2, T1, T2))) RETUNED.push({ f, L1, L2, T1, T2 });
    }

export const stringTwoChanges: Template<NumericQuestion> = {
  ...meta('string-two-changes', 'string-harmonics', 'complex', NO_ADVANCED),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { f, L1, L2, T1, T2 } = rng.pick(RETUNED);
    const x = ((f * L1) / L2) * Math.sqrt(T2 / T1);
    const [noRoot, onlyT, onlyL, inverted] = retuneErrors(f, L1, L2, T1, T2);
    return numeric({
      prompt: `A wire under a tension of ${T1} N sounds a fundamental of ${f} Hz when ${L1} cm of it swing freely. Now the tension is made ${T2} N, and the length that swings is made ${L2} cm. What is the fundamental now, in Hz?`,
      conventions: ['The mass of each metre of the wire stays the same.', sig3],
      hints: ['Write f = v/2L with v = √(T/μ).', 'Divide the new frequency by the old one.'],
      working: [
        { title: 'Rule', text: '$f = \\dfrac{1}{2L}\\sqrt{\\dfrac{T}{\\mu}}$, so $\\dfrac{f_2}{f_1} = \\dfrac{L_1}{L_2}\\sqrt{\\dfrac{T_2}{T_1}}$' },
        { title: 'Numbers', text: `$f_2 = ${f}\\times\\dfrac{${L1}}{${L2}}\\times\\sqrt{\\dfrac{${T2}}{${T1}}} = ${f}\\times\\dfrac{${L1}}{${L2}}\\times\\dfrac{${Math.sqrt(T2)}}{${Math.sqrt(T1)}} = ${t3(x)}$ Hz` },
      ],
      explanation: 'Shorter means higher, tighter means higher. The tension works only through its root.',
      exact: x,
      unit: 'Hz',
      errors: [
        { value: noRoot!, mistake: 'Forgot the root of the tension', why: 'The speed on a string goes with √T, and so does the note.', key: true, misconceptionId: 'root-forgotten' },
        { value: onlyT!, mistake: 'Left out the change of the length', why: 'The length that swings has changed too, and it sets the wavelength.', misconceptionId: 'change-left-out' },
        { value: onlyL!, mistake: 'Left out the change of the tension', why: 'The tension has changed too, and it sets the speed of the wave.', misconceptionId: 'change-left-out' },
        { value: inverted!, mistake: 'Turned the ratio of the lengths upside down', why: 'The frequency goes with 1/L: a longer string sounds lower.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [T1, f1, L1, T2, L2] = readNumbers(q.prompt);
    // Mass per metre from the first state, then the round trip time in the second.
    const mu = T1! / (2 * (L1! / 100) * f1!) ** 2;
    return agrees(q, 1 / ((2 * L2!) / 100 / Math.sqrt(T2! / mu)));
  },
};

// ---------------------------------------------------------------- pipe-harmonics

const PIPES: { open: boolean; cm: number; v: number }[] = [];
for (const open of [true, false])
  for (const cm of [16, 25, 32, 35, 42, 55, 70, 75, 95])
    for (const v of [332, 336, 344, 350]) {
      const f = v / ((open ? 2 : 4) * (cm / 100));
      if (ok(f, [open ? f / 2 : 2 * f, open ? 2 * f : 4 * f])) PIPES.push({ open, cm, v });
    }

export const pipeFundamental: Template<NumericQuestion> = {
  ...meta('pipe-fundamental', 'pipe-harmonics', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { open, cm, v } = rng.pick(PIPES);
    const L = cm / 100;
    const f = v / ((open ? 2 : 4) * L);
    return numeric({
      prompt: `An organ pipe ${cm} cm long is ${open ? 'open at both ends' : 'closed at one end'}. What is its fundamental frequency, in Hz?`,
      conventions: [`Speed of sound in the pipe: ${v} m/s. No end correction.`, sig3],
      hints: ['Mark the nodes and the antinodes of the displacement at the two ends.', open ? 'Antinode, node, antinode: which part of a wavelength is this?' : 'Node, antinode: which part of a wavelength is this?'],
      working: [
        { title: 'Wavelength', text: open ? `$L = \\dfrac{\\lambda}{2}$, so $\\lambda = 2\\times${L} = ${nt(2 * L)}$ m` : `$L = \\dfrac{\\lambda}{4}$, so $\\lambda = 4\\times${L} = ${nt(4 * L)}$ m` },
        { title: 'Frequency', text: `$f = \\dfrac{v}{\\lambda} = \\dfrac{${v}}{${nt((open ? 2 : 4) * L)}} = ${t3(f)}$ Hz` },
      ],
      explanation: open ? 'If one end were closed, the same pipe would sound an octave lower.' : 'If the closed end were opened, the same pipe would sound an octave higher.',
      exact: f,
      unit: 'Hz',
      errors: [
        { value: open ? f / 2 : 2 * f, mistake: open ? 'Used the formula of a pipe closed at one end' : 'Used the formula of a pipe open at both ends', why: open ? 'With an antinode at both ends half a wavelength fits, not a quarter.' : 'With a node at one end and an antinode at the other only a quarter of a wavelength fits.', key: true, misconceptionId: 'open-closed-swapped' },
        { value: open ? 2 * f : 4 * f, mistake: 'Took the length of the pipe for a whole wavelength', why: 'The fundamental is the longest wave that fits. It is longer than the pipe.', misconceptionId: 'open-closed-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [cm] = readNumbers(q.prompt);
    const [v] = readNumbers(q.conventions[0]!);
    // A pulse of high pressure runs until it comes back as it started: 2L in an open pipe, 4L in a closed one.
    let way = 0;
    let sign = 1;
    do {
      way += cm! / 100;
      sign *= -1; // the open end turns the pressure over
      way += cm! / 100;
      if (q.prompt.includes('both ends')) sign *= -1;
    } while (sign !== 1);
    return agrees(q, v! / way);
  },
};

const OVERS: { open: boolean; m: number; cm: number; v: number }[] = [];
const overErrors = (open: boolean, m: number, u: number) => (open ? [2 * m * u, (2 * m + 1) * u] : [m * u, (m + 1) * u, 2 * (m + 1) * u]);
for (const open of [true, false])
  for (const m of [1, 2, 3])
    for (const cm of [28, 45, 56, 65, 90, 125])
      for (const v of [330, 336, 344, 350]) {
        const u = v / (4 * (cm / 100));
        const f = (open ? 2 * (m + 1) : 2 * m + 1) * u;
        if (f < 1600 && ok(f, overErrors(open, m, u))) OVERS.push({ open, m, cm, v });
      }
const NTH_OVER = ['', 'first', 'second', 'third'];

export const pipeOvertone: Template<NumericQuestion> = {
  ...meta('pipe-overtone', 'pipe-harmonics', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const open = rng.bool();
    const { m, cm, v } = rng.pick(OVERS.filter((c) => c.open === open));
    const L = cm / 100;
    const u = v / (4 * L);
    const [a, b, c] = overErrors(open, m, u);
    const h = open ? m + 1 : 2 * m + 1;
    const f = (open ? 2 * h : h) * u;
    return numeric({
      prompt: `A pipe ${cm} cm long is ${open ? 'open at both ends' : 'closed at one end'}. What is the frequency of its ${NTH_OVER[m]} overtone, in Hz?`,
      conventions: [`Speed of sound in the pipe: ${v} m/s. No end correction.`, sig3],
      hints: ['The overtones are the notes above the fundamental. Which harmonics does this pipe have?', open ? 'An open pipe has all harmonics: 1, 2, 3, 4 …' : 'A pipe closed at one end has only the odd harmonics: 1, 3, 5, 7 …'],
      working: [
        { title: 'Which harmonic', text: open ? `All harmonics are there, so overtone ${m} is harmonic ${h}.` : `Only odd harmonics are there: 1, 3, 5 … Overtone ${m} is harmonic ${h}.` },
        { title: 'Frequency', text: open ? `$f = \\dfrac{${h}v}{2L} = \\dfrac{${h}\\times${v}}{2\\times${L}} = ${t3(f)}$ Hz` : `$f = \\dfrac{${h}v}{4L} = \\dfrac{${h}\\times${v}}{4\\times${L}} = ${t3(f)}$ Hz` },
      ],
      explanation: 'The fundamental is the first harmonic, but it is not an overtone.',
      exact: f,
      unit: 'Hz',
      errors: open
        ? [
            { value: a!, mistake: 'Took the number of the overtone for the number of the harmonic', why: 'The fundamental is harmonic 1, so the first overtone is harmonic 2.', key: true, misconceptionId: 'overtone-is-harmonic' },
            { value: b!, mistake: 'Used the formula of a pipe closed at one end', why: 'This pipe is open at both ends: half waves fit, and all harmonics are there.', misconceptionId: 'open-closed-swapped' },
          ]
        : [
            { value: b!, mistake: 'Let the pipe have all harmonics', why: 'With a node at one end and an antinode at the other only odd numbers of quarter waves fit.', key: true, misconceptionId: 'even-in-closed' },
            { value: a!, mistake: 'Took the number of the overtone for the number of the harmonic', why: `The fundamental is harmonic 1, and the even harmonics are missing. So overtone ${m} is harmonic ${h}.`, misconceptionId: 'overtone-is-harmonic' },
            { value: c!, mistake: 'Used the formula of an open pipe', why: 'One end of this pipe is closed, so quarter waves count, not half waves.', misconceptionId: 'open-closed-swapped' },
          ],
    });
  },
  verify: (q) => {
    const [cm] = readNumbers(q.prompt);
    const [v] = readNumbers(q.conventions[0]!);
    const both = q.prompt.includes('both ends');
    const over = NTH_OVER.findIndex((w) => w !== '' && q.prompt.includes(`${w} overtone`));
    // Try numbers of quarter waves from below: an open pipe needs an even number, a closed one an odd number.
    const fits: number[] = [];
    for (let quarters = 1; fits.length <= over; quarters++) if ((quarters % 2 === 0) === both) fits.push(quarters);
    return agrees(q, v! / ((4 * cm!) / 100 / fits[over]!));
  },
};

const TUBES: { f: number; l1: number; l2: number; v: number }[] = [];
const tubeErrors = (f: number, l1: number, l2: number) => [(4 * f * l1) / 100, (f * (l2 - l1)) / 100, (4 * f * (l2 - l1)) / 100];
for (const f of [256, 288, 320, 341, 384, 426, 512])
  for (const v of [335, 338, 341, 345, 348])
    for (const e of [0.7, 1, 1.3]) {
      const l1 = Number(((v / f / 4) * 100 - e).toFixed(1));
      const l2 = Number((((3 * v) / f / 4) * 100 - e).toFixed(1));
      const x = (2 * f * (l2 - l1)) / 100;
      if (ok(x, tubeErrors(f, l1, l2))) TUBES.push({ f, l1, l2, v: x });
    }

export const tubeSpeed: Template<NumericQuestion> = {
  ...meta('tube-speed', 'pipe-harmonics', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { f, l1, l2, v } = rng.pick(TUBES);
    const [one, whole, quarter] = tubeErrors(f, l1, l2);
    return numeric({
      prompt: `A tuning fork of ${f} Hz sounds above a tube, and the water in the tube is slowly lowered. The air column resounds for the first time when it is ${l1.toFixed(1)} cm long, and for the second time at ${l2.toFixed(1)} cm. What speed of sound follows from the two lengths together, in m/s?`,
      conventions: ['The antinode lies a little above the open end, each time by the same amount.', sig3],
      hints: ['The water surface is a node. How far apart are the two positions of the node, in wavelengths?', 'l₂ − l₁ = λ/2.'],
      working: [
        { title: 'Wavelength', text: `$\\dfrac{\\lambda}{2} = l_2 - l_1 = ${l2.toFixed(1)} - ${l1.toFixed(1)} = ${nt(l2 - l1, 1)}$ cm, so $\\lambda = ${nt((2 * (l2 - l1)) / 100, 3)}$ m` },
        { title: 'Speed', text: `$v = f\\lambda = ${f}\\times${nt((2 * (l2 - l1)) / 100, 3)} = ${t3(v)}$ m/s` },
      ],
      explanation: 'The small piece above the open end is the same in both lengths, so it drops out of the difference.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: one!, mistake: 'Took the first length for exactly λ/4', why: 'The antinode lies above the open end, so the first length is a little shorter than λ/4. The difference of the two lengths is free of this error.', key: true, misconceptionId: 'one-length-enough' },
        { value: whole!, mistake: 'Took the difference of the lengths for a whole wavelength', why: 'The first length is about λ/4, the second about 3λ/4. The difference is λ/2.', misconceptionId: 'resonance-spacing' },
        { value: quarter!, mistake: 'Took the difference of the lengths for a quarter wavelength', why: 'λ/4 lies between a node and the next antinode. Here one node takes the place of another.', misconceptionId: 'resonance-spacing' },
      ],
    });
  },
  verify: (q) => {
    const [f, l1, l2] = readNumbers(q.prompt);
    const quarter = q.exact! / f! / 4;
    // The same small correction must complete the first length to one quarter and the second to three.
    const [e1, e2] = [quarter - l1! / 100, 3 * quarter - l2! / 100];
    return Math.abs(e1 - e2) < 1e-9 && e1 > 0.004 && e1 < 0.017 && agrees(q, q.exact!);
  },
};

const TWINS: { cm: number; m: number; h: number }[] = [];
const twinErrors = (cm: number, m: number, h: number) => [(2 * h * cm) / (m + 1), (h * cm) / (2 * m + 1), ((2 * m + 1) * cm) / (2 * h), (2 * h * cm) / m];
for (const cm of [15, 21, 27, 33, 42, 45, 49, 63]) for (const m of [1, 2, 3]) for (const h of [1, 2, 3, 4]) if (ok((2 * h * cm) / (2 * m + 1), twinErrors(cm, m, h)) && tidy((2 * h * cm) / (2 * m + 1), 1)) TWINS.push({ cm, m, h });
const HARMONIC = ['', 'fundamental', 'second harmonic', 'third harmonic', 'fourth harmonic'];

export const pipeMatch: Template<NumericQuestion> = {
  ...meta('pipe-match', 'pipe-harmonics', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { cm, m, h } = rng.pick(TWINS);
    const odd = 2 * m + 1;
    const L = (2 * h * cm) / odd;
    const [even, factorTwo, inverted, over] = twinErrors(cm, m, h);
    return numeric({
      prompt: `Pipe P is closed at one end and ${cm} cm long. Pipe Q is open at both ends. The ${NTH_OVER[m]} overtone of P is exactly as high as the ${HARMONIC[h]} of Q. How long is pipe Q, in cm?`,
      conventions: ['Both pipes hold the same air. No end correction.', sig3],
      hints: ['Which harmonics does the closed pipe have? Give the overtone its number.', 'Set the two frequencies equal. The speed of sound cancels.'],
      working: [
        { title: 'Pipe P', text: `Only odd harmonics are there, so the ${NTH_OVER[m]} overtone is harmonic ${odd}: $f = \\dfrac{${odd}v}{4L_P}$` },
        { title: 'Pipe Q', text: `$f = \\dfrac{${h === 1 ? '' : h}v}{2L_Q}$` },
        { title: 'Equal', text: `$L_Q = \\dfrac{${h === 1 ? '' : `${h}\\times`}4L_P}{2\\times${odd}} = \\dfrac{${2 * h}\\times${cm}}{${odd}} = ${t3(L)}$ cm` },
      ],
      explanation: 'The speed of sound is not needed: the two pipes hold the same air.',
      exact: L,
      unit: 'cm',
      errors: [
        { value: even!, mistake: `Took harmonic ${m + 1} for the ${NTH_OVER[m]} overtone of P`, why: 'A pipe closed at one end has no even harmonics. Its overtones are harmonics 3, 5, 7 …', key: true, misconceptionId: 'even-in-closed' },
        { value: factorTwo!, mistake: 'Used the same formula for both pipes', why: 'In P quarter waves fit, in Q half waves.', misconceptionId: 'open-closed-swapped' },
        { value: inverted!, mistake: 'Turned the ratio upside down', why: `Solve ${odd}/(4L_P) = ${h}/(2L_Q) for L_Q step by step.`, misconceptionId: 'fraction-inverted' },
        { value: over!, mistake: 'Took the number of the overtone for the number of the harmonic', why: `The fundamental is harmonic 1. The ${NTH_OVER[m]} overtone of this pipe is harmonic ${odd}.`, misconceptionId: 'overtone-is-harmonic' },
      ],
    });
  },
  verify: (q) => {
    const [cm] = readNumbers(q.prompt);
    const m = NTH_OVER.findIndex((w) => w !== '' && q.prompt.includes(`${w} overtone`));
    const h = HARMONIC.findIndex((w) => w !== '' && q.prompt.includes(`${w} of Q`));
    const fits: number[] = [];
    for (let quarters = 1; fits.length <= m; quarters += 2) fits.push(quarters);
    const wave = (4 * cm!) / fits[m]!;
    // Q must hold h half waves of the same length.
    return near(q.exact! / (wave / 2), h, 1e-9) && agrees(q, q.exact!);
  },
};

export const superpositionTemplates = [resultantAmplitude, speakerSilence];
export const reflectionTemplates = [echoDistance, pulseReturn, reflectedWave];
export const standingTemplates = [nodeGap, standingEquation, standingAmplitude];
export const stringHarmonicTemplates = [sonometerLength, stringHarmonic, neighbourHarmonics, stringTwoChanges];
export const pipeTemplates = [pipeFundamental, pipeOvertone, tubeSpeed, pipeMatch];
