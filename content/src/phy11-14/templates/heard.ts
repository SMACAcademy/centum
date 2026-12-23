import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { ADVANCED, agrees, chosen, mcq, meta, near, nt, numeric, ok, readNumbers, sig3, t3 } from './kit';

/** Beats (reprint 14.7) and, for JEE Advanced only, the Doppler effect in sound, which the reprint does not have. */

// ---------------------------------------------------------------- beats

const PAIRED: { f: number; gap: number; t: number; ask: 'count' | 'gap' }[] = [];
for (const f of [262, 294, 330, 349, 392, 415, 440, 494])
  for (const gap of [2, 3, 4, 5, 7])
    for (const t of [3, 4, 5, 8]) {
      if (ok(gap * t, [(gap * t) / 2, t / gap, gap])) PAIRED.push({ f, gap, t, ask: 'count' });
      if (t === 4 && ok(1 / gap, [gap, 2 / gap])) PAIRED.push({ f, gap, t, ask: 'gap' });
    }

export const beatCount: Template<NumericQuestion> = {
  ...meta('beat-count', 'beats', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const ask = rng.pick(['count', 'gap'] as const);
    const { f, gap, t } = rng.pick(PAIRED.filter((p) => p.ask === ask));
    const [low, high] = rng.bool() ? [f, f + gap] : [f - gap, f];
    const count = ask === 'count';
    const x = count ? gap * t : 1 / gap;
    return numeric({
      prompt: `Two strings sound together with ${low} Hz and ${high} Hz. ${count ? `How many times does the sound swell up in ${t} s?` : 'How much time passes from one loud moment to the next, in s?'}`,
      conventions: ['The two notes are equally loud.', ...(count ? ['The answer is a plain number without a unit.'] : [sig3])],
      hints: ['How many beats are there in one second?', count ? 'Multiply by the time.' : 'The time from beat to beat is 1 divided by the number of beats in a second.'],
      working: [
        { title: 'Beats in a second', text: `$|f_1 - f_2| = ${high} - ${low} = ${gap}$ in each second` },
        count ? { title: 'In the given time', text: `$${gap}\\times${t} = ${x}$` } : { title: 'Time between two', text: `$\\dfrac{1}{${gap}} = ${t3(x)}$ s` },
      ],
      explanation: 'From one loud moment to the next, one string does exactly one oscillation more than the other. Then they are in step again.',
      exact: x,
      sig: count ? (x < 10 ? 1 : 2) : 3,
      unit: count ? '1' : 's',
      errors: count
        ? [
            { value: x / 2, mistake: 'Counted only every second beat', why: 'The slow factor has the frequency (f₁ − f₂)/2, but the sound is loud at its hills and at its valleys: twice in each of its periods.', key: true, misconceptionId: 'half-difference' },
            { value: t / gap, mistake: 'Divided the time by the number of beats in a second', why: 'So many beats come in every second. In a longer time there are more, so multiply.', misconceptionId: 'time-inverted' },
          ]
        : [
            { value: gap, mistake: 'Gave the number of beats in a second', why: 'So many beats share one second. The time from one to the next is 1 divided by it.', key: true, misconceptionId: 'time-inverted' },
            { value: 2 * x, mistake: 'Took the period of the slow factor', why: 'This factor has half the difference as its frequency, and the sound is loud twice in each of its periods.', misconceptionId: 'half-difference' },
          ],
    });
  },
  verify: (q) => {
    const [f1, f2, t] = readNumbers(q.prompt);
    // The strength of the sum, as the length of two arrows: count its maxima in the time.
    const time = q.unit === '1' ? t! : 1;
    const strength = (s: number) => Math.hypot(1 + Math.cos(2 * Math.PI * (f2! - f1!) * s), Math.sin(2 * Math.PI * (f2! - f1!) * s));
    let loud = 0;
    const steps = 640;
    for (let i = 0; i < steps; i++) {
      const [a, b, c] = [i - 0.75, i + 0.25, i + 1.25].map((j) => strength((j * time) / steps));
      if (b! > a! && b! >= c!) loud += 1;
    }
    return q.unit === '1' ? loud === q.answer : near(1 / loud, q.exact!, 1e-9) && agrees(q, q.exact!);
  },
};

const TUNINGS: { A: number; before: number; after: number }[] = [];
for (const A of [256, 320, 341, 384, 426, 480, 512]) for (const [before, after] of [[5, 3], [5, 7], [6, 2], [3, 5], [7, 4], [4, 7], [3, 1], [2, 5]] as const) TUNINGS.push({ A, before, after });
const said = (f: number, A: number) => `B has ${f} Hz, ${f > A ? 'higher' : 'lower'} than A`;

export const beatTune: Template<McqQuestion> = {
  ...meta('beat-tune', 'beats', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { A, before, after } = rng.pick(TUNINGS);
    const wax = rng.bool();
    const fewer = after < before;
    // Wax lowers B: fewer beats mean that B was the higher one. Filing raises it: the other way round.
    const above = wax === fewer;
    const s = above ? 1 : -1;
    const act = wax ? 'A little wax is put on the prongs of B' : 'The prongs of B are filed a little shorter';
    return mcq(rng, {
      prompt: `Tuning fork A has ${A} Hz. Together with fork B it gives ${before} beats in a second. ${act}, and now there are ${after} beats in a second. What was the frequency of B at first?`,
      conventions: ['The change of B is small: its frequency does not pass that of A.'],
      hints: ['There are two possible values for B. Which are they?', wax ? 'Wax makes the prongs heavier, so the note of B falls. Does B come closer to A or move away?' : 'Shorter prongs swing faster, so the note of B rises. Does B come closer to A or move away?'],
      working: [
        { title: 'Two candidates', text: `$f_B = ${A} \\pm ${before}$: $${A - before}$ Hz or $${A + before}$ Hz` },
        { title: 'The change', text: `B becomes ${wax ? 'lower' : 'higher'}, and the beats become ${fewer ? 'fewer, so B comes closer to A' : 'more, so B moves away from A'}. Therefore B was ${above ? 'above' : 'below'} A.` },
        { title: 'Result', text: `$f_B = ${A} ${above ? '+' : '-'} ${before} = ${A + s * before}$ Hz` },
      ],
      explanation: 'Beats give only the size of the difference. The small change tells its sign.',
      correct: said(A + s * before, A),
      errors: [
        { value: said(A - s * before, A), mistake: 'Put B on the wrong side of A', why: `From there ${wax ? 'a lower' : 'a higher'} note of B would give ${fewer ? 'more' : 'fewer'} beats, not ${fewer ? 'fewer' : 'more'}.`, key: true, misconceptionId: 'other-side' },
        { value: said(A + s * after, A), mistake: 'Used the beats after the change', why: `The question asks for B at first. Then there were ${before} beats in a second.`, misconceptionId: 'later-beats-used' },
        { value: said(A - s * after, A), mistake: 'Used the beats after the change, and the wrong side of A', why: `At first there were ${before} beats in a second, so the difference was ${before} Hz.`, misconceptionId: 'later-beats-used' },
      ],
    });
  },
  verify: (q) => {
    const [A, before, after] = readNumbers(q.prompt);
    const [B] = readNumbers(chosen(q).replace('B has', ''));
    // Shift B in small steps to the stated side: the wanted number of beats must come before the crossing.
    const step = q.prompt.includes('wax') ? -1 : 1;
    let f = B!;
    const right = Math.sign(B! - A!);
    while (Math.sign(f - A!) === right && Math.abs(f - A!) !== after && Math.abs(f - B!) < 12) f += step;
    return Math.abs(B! - A!) === before && Math.sign(f - A!) === right && Math.abs(f - A!) === after;
  },
};

const DUETS: { open: boolean; v: number; a: number; b: number }[] = [];
const duetErrors = (open: boolean, v: number, a: number, b: number) => {
  const x = Math.abs((v * 100) / a - (v * 100) / b) / (open ? 2 : 4);
  return [open ? x / 2 : 2 * x, open ? 2 * x : x / 2];
};
for (const open of [true, false])
  for (const v of [336, 340, 343, 350])
    for (const [a, b] of [[80, 82], [70, 71], [64, 65], [96, 98], [56, 57], [84, 85], [48, 49]] as const) {
      const x = ((v * 100) / a - (v * 100) / b) / (open ? 2 : 4);
      if (x > 0.8 && x < 9 && ok(x, duetErrors(open, v, a, b)) && ok((v * 100) / ((open ? 2 : 4) * a)) && ok((v * 100) / ((open ? 2 : 4) * b))) DUETS.push({ open, v, a, b });
    }

export const beatPipes: Template<NumericQuestion> = {
  ...meta('beat-pipes', 'beats', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { open, v, a, b } = rng.pick(DUETS);
    const c = open ? 2 : 4;
    const [fa, fb] = [(v * 100) / (c * a), (v * 100) / (c * b)];
    const x = fa - fb;
    const [first, second] = duetErrors(open, v, a, b);
    return numeric({
      prompt: `Two pipes, both ${open ? 'open at both ends' : 'closed at one end'}, are ${a} cm and ${b} cm long. They sound their fundamentals together. How many beats are heard in a second, in Hz?`,
      conventions: [`Speed of sound in both pipes: ${v} m/s. No end correction.`, 'The number need not be whole: it is a mean over a longer time.', sig3],
      hints: ['Find the two fundamentals and keep enough decimals.', open ? 'f = v/2L for an open pipe.' : 'f = v/4L for a pipe closed at one end.', `By hand it is shorter to subtract first: f₁ − f₂ = v(L₂ − L₁)/(${c}L₁L₂).`],
      working: [
        { title: 'First pipe', text: `$f_1 = \\dfrac{v}{${c}L_1} = \\dfrac{${v}}{${c}\\times${nt(a / 100)}} = ${fa.toFixed(3)}$ Hz` },
        { title: 'Second pipe', text: `$f_2 = \\dfrac{${v}}{${c}\\times${nt(b / 100)}} = ${fb.toFixed(3)}$ Hz` },
        { title: 'Beats', text: `$f_1 - f_2 = ${t3(x)}$ in a second` },
      ],
      explanation: 'Subtract the frequencies, never the lengths: the frequency goes with 1/L.',
      exact: x,
      hand: Number(fa.toFixed(3)) - Number(fb.toFixed(3)),
      unit: 'Hz',
      errors: [
        { value: first!, mistake: open ? 'Used the formula of a pipe closed at one end' : 'Used the formula of an open pipe', why: open ? 'Both ends are open, so L = λ/2 in the fundamental, and not λ/4.' : 'One end is closed, so L = λ/4 in the fundamental, and not λ/2.', key: true, misconceptionId: 'open-closed-swapped' },
        { value: second!, mistake: open ? 'Took the length of the pipe for a whole wavelength' : 'Took half the difference of the two frequencies', why: open ? 'In the fundamental of an open pipe the length is only half a wavelength.' : 'The slow factor has half the difference as its frequency, but it gives two loud moments in each period.', misconceptionId: open ? 'open-closed-swapped' : 'half-difference' },
        { value: (v * 100) / (c * (b - a)), mistake: 'Put the difference of the lengths into the formula', why: 'Each pipe has its own frequency. Work out both and subtract them.', misconceptionId: 'lengths-subtracted' },
      ],
    });
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    const [v] = readNumbers(q.conventions[0]!);
    // From one loud moment to the next the first pipe makes exactly one round trip of its wave more than the second.
    const period = (cm: number) => ((q.prompt.includes('both ends') ? 2 : 4) * cm) / 100 / v!;
    const time = 1 / q.exact!;
    return near(time / period(a!) - time / period(b!), 1, 1e-6) && agrees(q, q.exact!);
  },
};

// ---------------------------------------------------------------- doppler (JEE Advanced only)

/** Frequencies at which crests reach a listener: crest 0 leaves at t = 0, the next one after 1/f. Speeds positive towards +x. */
function heardRate(f: number, v: number, source: number, listener: number, gap: number): number {
  const arrival = (t: number) => t + (gap + listener * t - source * t) / (v - listener);
  return 1 / (arrival(1 / f) - arrival(0));
}

const PASSES: { f: number; v: number; u: number; who: 'source' | 'listener'; closer: boolean }[] = [];
const passValue = (f: number, v: number, u: number, who: 'source' | 'listener', closer: boolean) => (who === 'source' ? (f * v) / (v + (closer ? -u : u)) : (f * (v + (closer ? u : -u))) / v);
const passErrors = (f: number, v: number, u: number, who: 'source' | 'listener', closer: boolean) => [passValue(f, v, u, who === 'source' ? 'listener' : 'source', closer), passValue(f, v, u, who, !closer), f];
for (const [v, speeds] of [[340, [51, 60, 68, 85]], [330, [55, 60, 66]], [350, [50, 70]]] as const)
  for (const u of speeds)
    for (const f of [440, 540, 640, 760, 1200])
      for (const who of ['source', 'listener'] as const) for (const closer of [true, false]) if (ok(passValue(f, v, u, who, closer), passErrors(f, v, u, who, closer))) PASSES.push({ f, v, u, who, closer });

export const dopplerSource: Template<NumericQuestion> = {
  ...meta('doppler-source', 'doppler', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const who = rng.pick(['source', 'listener'] as const);
    const closer = rng.bool();
    const { f, v, u } = rng.pick(PASSES.filter((p) => p.who === who && p.closer === closer));
    const x = passValue(f, v, u, who, closer);
    const [other, wrong, same] = passErrors(f, v, u, who, closer);
    const way = closer ? 'straight towards' : 'straight away from';
    const src = who === 'source';
    const sign = src ? (closer ? '-' : '+') : closer ? '+' : '-';
    return numeric({
      prompt: src ? `A fast train sounds its horn at ${f} Hz while it runs ${way} a person who stands beside the line, at ${u} m/s. What frequency does this person hear, in Hz?` : `A siren on a tower sounds at ${f} Hz. A small aeroplane flies ${way} it at ${u} m/s. What frequency reaches the pilot, in Hz?`,
      conventions: [`Speed of sound: ${v} m/s. The air is at rest.`, sig3],
      hints: [src ? 'Which one moves through the air, the source or the listener?' : 'The source is at rest. Does the wavelength in the air change?', src ? 'A moving source changes the wavelength: f′ = fv/(v ∓ v_s).' : 'A moving listener meets more or fewer crests in a second: f′ = f(v ± v_o)/v.'],
      working: [
        { title: src ? 'Wavelength in the air' : 'What reaches the pilot', text: src ? `In one period the source moves on by $v_s/f$, so $\\lambda = \\dfrac{v ${sign} v_s}{f} = \\dfrac{${v} ${sign} ${u}}{${f}}$` : `The wavelength stays $v/f$. The crests meet the pilot at the speed $v ${sign} v_o = ${v} ${sign} ${u} = ${closer ? v + u : v - u}$ m/s.` },
        { title: 'Frequency heard', text: src ? `$f' = \\dfrac{v}{\\lambda} = ${f}\\times\\dfrac{${v}}{${closer ? v - u : v + u}} = ${t3(x)}$ Hz` : `$f' = ${f}\\times\\dfrac{${closer ? v + u : v - u}}{${v}} = ${t3(x)}$ Hz` },
      ],
      explanation: closer ? 'Closer together: higher. The note stays constant during a straight approach. It does not go on rising.' : 'Farther apart: lower. The note stays constant while the distance grows evenly.',
      exact: x,
      unit: 'Hz',
      errors: [
        { value: other!, mistake: src ? 'Used the formula of a moving listener' : 'Used the formula of a moving source', why: src ? 'The source moves here. It changes the wavelength in the air, so its speed belongs below the line.' : 'The listener moves here. The wavelength in the air stays as it is, so the speed of the listener belongs above the line.', key: true, misconceptionId: 'source-listener-swapped' },
        { value: wrong!, mistake: 'Shifted the note to the wrong side', why: closer ? 'They come closer, so the crests arrive faster one after the other: the note is higher.' : 'They move apart, so each crest has a longer way than the one before: the note is lower.', misconceptionId: 'wrong-direction' },
        { value: same!, mistake: 'Left the frequency as it was', why: 'The crests do not arrive at the rate at which they leave, because the distance changes.', misconceptionId: 'motion-left-out' },
      ],
    });
  },
  verify: (q) => {
    const [f, u] = readNumbers(q.prompt);
    const [v] = readNumbers(q.conventions[0]!);
    const s = q.prompt.includes('towards') ? 1 : -1;
    const x = q.prompt.includes('train') ? heardRate(f!, v!, s * u!, 0, 1e4) : heardRate(f!, v!, 0, -s * u!, 1e4);
    return agrees(q, x);
  },
};

const MEETINGS: { f: number; v: number; s: number; o: number; closer: boolean }[] = [];
const bothValue = (f: number, v: number, s: number, o: number, closer: boolean) => (closer ? (f * (v + o)) / (v - s) : (f * (v - o)) / (v + s));
const bothErrors = (f: number, v: number, s: number, o: number, closer: boolean) => [bothValue(f, v, o, s, closer), bothValue(f, v, s, 0, closer), bothValue(f, v, 0, o, closer), bothValue(f, v, s, o, !closer)];
for (const [v, s, o] of [[340, 50, 20], [340, 60, 20], [340, 20, 60], [330, 55, 22], [330, 30, 66], [350, 70, 28], [350, 25, 70], [340, 15, 68]] as const)
  for (const f of [450, 580, 620, 720, 840]) for (const closer of [true, false]) if (ok(bothValue(f, v, s, o, closer), bothErrors(f, v, s, o, closer))) MEETINGS.push({ f, v, s, o, closer });

export const dopplerBoth: Template<NumericQuestion> = {
  ...meta('doppler-both', 'doppler', 'complex', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { f, v, s, o, closer } = rng.pick(MEETINGS);
    const x = bothValue(f, v, s, o, closer);
    const [swapped, onlySource, onlyListener, wrong] = bothErrors(f, v, s, o, closer);
    const [up, down] = closer ? [`${v} + ${o}`, `${v} - ${s}`] : [`${v} - ${o}`, `${v} + ${s}`];
    return numeric({
      prompt: `Two trains run on parallel tracks and ${closer ? 'come straight towards each other' : 'have passed each other and now move straight apart'}. The first one runs at ${s} m/s and sounds a horn of ${f} Hz, the second one runs at ${o} m/s. What frequency does the driver of the second train hear, in Hz?`,
      conventions: [`Speed of sound: ${v} m/s. The air is at rest.`, sig3],
      hints: ['The source changes the wavelength, the listener changes how fast the crests are met.', 'The speed of the listener belongs above the line, the speed of the source below it.'],
      working: [
        { title: 'Signs', text: closer ? 'Each of the two motions makes the note higher: add above the line, subtract below it.' : 'Each of the two motions makes the note lower: subtract above the line, add below it.' },
        { title: 'Frequency heard', text: `$f' = ${f}\\times\\dfrac{${up}}{${down}} = ${f}\\times\\dfrac{${closer ? v + o : v - o}}{${closer ? v - s : v + s}} = ${t3(x)}$ Hz` },
      ],
      explanation: 'The relative speed of the trains alone is not enough. It matters which of them moves through the air how fast.',
      exact: x,
      unit: 'Hz',
      errors: [
        { value: swapped!, mistake: 'Changed over the speeds of source and listener', why: 'The first train has the horn, so its speed stands below the line.', key: true, misconceptionId: 'source-listener-swapped' },
        { value: onlySource!, mistake: 'Left out the motion of the listener', why: 'The second train moves too, so it meets the crests at another rate.', misconceptionId: 'one-shift-only' },
        { value: onlyListener!, mistake: 'Left out the motion of the source', why: 'The first train moves too, so the wavelength in the air is another one.', misconceptionId: 'one-shift-only' },
        { value: wrong!, mistake: 'Took all signs the wrong way round', why: closer ? 'The trains come closer, so the note must be higher than the one sent.' : 'The trains move apart, so the note must be lower than the one sent.', misconceptionId: 'wrong-direction' },
      ],
    });
  },
  verify: (q) => {
    const [s, f, o] = readNumbers(q.prompt);
    const [v] = readNumbers(q.conventions[0]!);
    const way = q.prompt.includes('towards each other') ? 1 : -1;
    return agrees(q, heardRate(f!, v!, way * s!, -way * o!, 1e4));
  },
};

const WALLS: { f: number; v: number; u: number; closer: boolean }[] = [];
const wallValue = (f: number, v: number, u: number, closer: boolean) => (closer ? (f * (v + u)) / (v - u) : (f * (v - u)) / (v + u));
const wallErrors = (f: number, v: number, u: number, closer: boolean) => [closer ? (f * v) / (v - u) : (f * v) / (v + u), f, wallValue(f, v, u, !closer)];
for (const [v, u] of [[340, 17], [340, 25], [330, 15], [330, 22], [350, 14], [350, 25], [340, 34]] as const) for (const f of [420, 510, 660, 780, 960]) for (const closer of [true, false]) if (ok(wallValue(f, v, u, closer), wallErrors(f, v, u, closer))) WALLS.push({ f, v, u, closer });

export const dopplerWall: Template<NumericQuestion> = {
  ...meta('doppler-wall', 'doppler', 'complex', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { f, v, u, closer } = rng.pick(WALLS);
    const x = wallValue(f, v, u, closer);
    const [once, same, wrong] = wallErrors(f, v, u, closer);
    const [minus, plus] = closer ? ['-', '+'] : ['+', '-'];
    const wall = closer ? (f * v) / (v - u) : (f * v) / (v + u);
    return numeric({
      prompt: `A car drives at ${u} m/s straight ${closer ? 'towards' : 'away from'} a high wall and sounds its horn at ${f} Hz. What is the frequency of the echo that the driver hears, in Hz?`,
      conventions: [`Speed of sound: ${v} m/s. The air is at rest.`, sig3],
      hints: ['First step: the wall is a listener at rest. What does it receive?', 'Second step: the wall sends this note back, and the driver is a moving listener.'],
      working: [
        { title: 'At the wall', text: `$f_w = f\\,\\dfrac{v}{v ${minus} u} = ${f}\\times\\dfrac{${v}}{${closer ? v - u : v + u}} = ${t3(wall)}$ Hz` },
        { title: 'Back at the driver', text: `$f' = f_w\\,\\dfrac{v ${plus} u}{v}$` },
        { title: 'Together', text: `$f' = f\\,\\dfrac{v ${plus} u}{v ${minus} u} = ${f}\\times\\dfrac{${closer ? v + u : v - u}}{${closer ? v - u : v + u}} = ${t3(x)}$ Hz` },
      ],
      explanation: 'The wall does not change the frequency. Both shifts come from the motion of the car, once as the source and once as the listener.',
      exact: x,
      unit: 'Hz',
      errors: [
        { value: once!, mistake: 'Counted only the shift on the way to the wall', why: 'This is what the wall receives. The driver moves as well, so the note is shifted a second time.', key: true, misconceptionId: 'one-shift-only' },
        { value: same!, mistake: 'Left the frequency as it was', why: 'The driver moves together with the horn, but the echo comes from the wall, and the car moves relative to it.', misconceptionId: 'motion-left-out' },
        { value: wrong!, mistake: 'Shifted the note to the wrong side', why: closer ? 'The way to the wall and back becomes shorter, so the echo is higher.' : 'The way to the wall and back becomes longer, so the echo is lower.', misconceptionId: 'wrong-direction' },
      ],
    });
  },
  verify: (q) => {
    const [u, f] = readNumbers(q.prompt);
    const [v] = readNumbers(q.conventions[0]!);
    const s = q.prompt.includes('towards') ? 1 : -1;
    // Follow two signals from the car to the wall and back to the car, which has moved on.
    const far = 800;
    const back = (t: number) => {
      const hit = t + (far - s * u! * t) / v!;
      return (far + v! * hit) / (v! + s * u!);
    };
    return agrees(q, 1 / (back(1 / f!) - back(0)), 1e-6);
  },
};

export const beatTemplates = [beatCount, beatTune, beatPipes];
export const dopplerTemplates = [dopplerSource, dopplerBoth, dopplerWall];
