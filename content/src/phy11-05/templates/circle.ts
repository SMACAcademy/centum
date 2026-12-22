import type { CommonError, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, farFrom, G, G_NOTE, gOf, handOk, meta, near, nt, numeric, readNumbers, roundCircle, sig3, t3, tidy, zeroAt } from './kit';

/**
 * Motion in a vertical circle (concept `vertical-circle`; the reprint has it only as one worked example in 5.8, so the
 * concept is written in full here, as content-plan §3.1 row 5 asks). A body on a string, or on the inside of a loop,
 * needs a speed of at least √(gr) at the top, so that gravity alone supplies the centripetal force there; energy
 * conservation then gives at least √(5gr) at the bottom. Radii are chosen so that every root is whole by hand with
 * g = 9.8 m/s² (gr = (0.7n)² when r = n²/20, and 5gr = (7√r)² when r is a perfect square). `verify` carries the bob
 * round the circle step by step (`roundCircle`), never by the closed formulas.
 */

// ---------------------------------------------------------------- vertical-circle

type Loop = { ask: 'top' | 'bottom'; r: number; ctx: 'stone' | 'bucket' | 'track' | 'coaster' };
const LOOPS: Loop[] = [];
for (const r of [0.45, 0.8, 1.25, 1.8]) LOOPS.push({ ask: 'top', r, ctx: 'stone' });
for (const r of [0.8, 1.25]) LOOPS.push({ ask: 'top', r, ctx: 'bucket' });
for (const r of [0.2, 0.45]) LOOPS.push({ ask: 'top', r, ctx: 'track' });
for (const r of [2.45, 3.2, 5]) LOOPS.push({ ask: 'top', r, ctx: 'coaster' });
for (const r of [0.16, 0.25, 0.36, 0.49, 0.64, 0.81, 1, 1.21, 1.44]) LOOPS.push({ ask: 'bottom', r, ctx: 'stone' });
for (const r of [0.16, 0.25, 0.36]) LOOPS.push({ ask: 'bottom', r, ctx: 'track' });

function loopCase({ ask, r }: Loop) {
  const top = Math.sqrt(G * r);
  const bottom = Math.sqrt(5 * G * r);
  if (ask === 'top') {
    const errors: CommonError<number>[] = [
      { value: 0, mistake: 'Thought the body can pass the top at zero speed', why: 'At the top the body is still moving in a circle, so it needs mv²/r ≥ mg there: v ≥ √(gr).', key: true, misconceptionId: 'top-speed-zero' },
      { value: bottom, mistake: 'Gave the least speed at the bottom', why: '√(5gr) is needed at the lowest point; at the top the body has lost 2mgr of kinetic energy, leaving √(gr).', misconceptionId: 'bottom-for-top' },
      { value: G * r, mistake: 'Forgot the square root', why: `gr = ${nt(G * r, 2)} m²/s² is v².`, misconceptionId: 'root-forgotten' },
    ];
    return { answer: top, errors };
  }
  const errors: CommonError<number>[] = [
    { value: top, mistake: 'Gave the least speed at the top', why: 'The body loses kinetic energy as it rises 2r, so at the bottom it needs v² = gr + 4gr = 5gr.', key: true, misconceptionId: 'top-for-bottom' },
    { value: Math.sqrt(4 * G * r), mistake: 'Let the speed at the top fall to zero', why: 'Unless v² ≥ gr at the top, a string goes slack (or a car leaves the track) before it gets there, so the bottom needs 5gr, not 4gr.', misconceptionId: 'top-speed-zero' },
    { value: 5 * G * r, mistake: 'Forgot the square root', why: `5gr = ${nt(5 * G * r, 2)} m²/s² is v².`, misconceptionId: 'root-forgotten' },
  ];
  return { answer: bottom, errors };
}
const LOOPS_OK = LOOPS.filter((l) => {
  const { answer, errors } = loopCase(l);
  return tidy(answer, 1) && handOk(answer) && farFrom(answer, errors.map((e) => e.value));
});

function loopPrompt({ ask, r, ctx }: Loop): string {
  if (ask === 'top') {
    if (ctx === 'bucket') return `A bucket of water is swung in a vertical circle of radius ${r} m (the arm and the handle together). What is the least speed the bucket must have at the highest point if the water is not to fall out, in m/s?`;
    if (ctx === 'coaster') return `A roller-coaster cart runs round the inside of a vertical loop of track of radius ${r} m. Treating the cart as a particle, what is the least speed it must have at the highest point to stay in contact with the track, in m/s?`;
    if (ctx === 'track') return `A small toy car runs round the inside of a vertical loop of track of radius ${r} m. What is the least speed it must have at the highest point to stay in contact with the track, in m/s?`;
    return `A small stone tied to a light string is whirled in a vertical circle of radius ${r} m. What is the least speed the stone must have at the highest point for the string to stay taut, in m/s?`;
  }
  if (ctx === 'track') return `A small toy car is to run round the inside of a smooth vertical loop of track of radius ${r} m. What is the least speed it must have at the lowest point to go all the way round, in m/s?`;
  return `A small bob tied to a light string ${r} m long is to be whirled round a complete vertical circle. What is the least speed it must be given at the lowest point, in m/s?`;
}

export const vcLeastSpeed: Template<NumericQuestion> = {
  ...meta('vc-least-speed', 'vertical-circle', 'medium'),
  // v2 (examiner, XI-5): the hints and the top-speed-zero reason name the push of a track as well as the pull of a string.
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const loop = rng.pick(LOOPS_OK);
    const { answer, errors } = loopCase(loop);
    const { ask, r } = loop;
    const top = ask === 'top';
    return numeric({
      prompt: loopPrompt(loop),
      conventions: top ? [G_NOTE, sig3] : [G_NOTE, zeroAt('the lowest point'), sig3],
      hints: top
        ? ['At the top the weight and the pull of the string (or the push of the track) both point down, towards the centre: T + mg = mv²/r.', 'The least speed is when that pull or push just falls to zero.']
        : ['First find the least speed at the top, where the pull of the string (or the push of the track) can just fall to zero: v_top² = gr.', 'Then use energy conservation between the top and the bottom, a rise of 2r.'],
      working: top
        ? [
            { title: 'At the top', text: '$T + mg = \\dfrac{mv^2}{r}$; least speed when $T = 0$: $v = \\sqrt{gr}$' },
            { title: 'Substitute', text: `$v = \\sqrt{${G}\\times${r}} = \\sqrt{${nt(G * r, 2)}}$` },
            { title: 'Answer', text: `$v = ${t3(answer)}\\ \\text{m/s}$` },
          ]
        : [
            { title: 'At the top', text: '$v_{\\text{top}}^2 \\ge gr$' },
            { title: 'Energy', text: `$\\tfrac{1}{2}mv^2 = \\tfrac{1}{2}mv_{\\text{top}}^2 + mg(2r)$, so $v^2 = 5gr = 5\\times${G}\\times${r} = ${nt(5 * G * r, 2)}$` },
            { title: 'Answer', text: `$v = ${t3(answer)}\\ \\text{m/s}$` },
          ],
      explanation: top ? 'At this speed gravity alone supplies the centripetal force at the top; any slower and the body leaves the circle.' : 'The mass cancels: the least speed depends only on g and the radius.',
      exact: answer,
      unit: 'm/s',
      errors,
    });
  },
  verify: (q) => {
    const [r] = readNumbers(q.prompt);
    const g = gOf(q);
    // Find, by bisection, the slowest start at the bottom for which the pull per kilogram at the top is not negative,
    // carrying the bob round the circle step by step each time.
    const topPull = (u: number) => roundCircle(r!, u, g, () => false, 4000).tPerKg;
    let lo = 0;
    let hi = 20 * Math.sqrt(g * r!);
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      if (topPull(mid) >= 0) hi = mid;
      else lo = mid;
    }
    const x = q.prompt.includes('lowest point') ? hi : Math.sqrt(roundCircle(r!, hi, g, () => false, 4000).v2);
    return near(x, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const WHIRLS: { m: number; r: number; u: number }[] = [];
for (const m of [0.2, 0.25, 0.4, 0.5, 0.8, 1])
  for (const r of [0.4, 0.5, 0.8, 1, 1.2, 1.5])
    for (const u of [5, 7, 8, 9, 10, 12]) {
      if (u * u < 6 * G * r) continue;
      const T = m * (u * u / r - 5 * G);
      const vt2 = u * u - 4 * G * r;
      const wrong = [m * (u * u / r - G), m * (vt2 / r + G), (m * vt2) / r, m * (u * u / r + G)];
      if (tidy(T, 2) && handOk(T) && farFrom(T, wrong)) WHIRLS.push({ m, r, u });
    }

export const vcTopTension: Template<NumericQuestion> = {
  ...meta('vc-top-tension', 'vertical-circle', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, r, u } = rng.pick(WHIRLS);
    const vt2 = u * u - 4 * G * r;
    const T = m * (vt2 / r - G);
    return numeric({
      prompt: `A ${m} kg ball tied to a light string ${r} m long is whirled in a vertical circle. At the lowest point its speed is ${u} m/s. What is the tension in the string when the ball is at the highest point, in N?`,
      conventions: [G_NOTE, zeroAt('the lowest point'), sig3],
      hints: ['Energy conservation from the bottom to the top, a rise of 2r, gives the speed at the top.', 'At the top both T and mg point down, towards the centre: T + mg = mv²/r.'],
      working: [
        { title: 'Speed at the top', text: `$v^2 = u^2 - 4gr = ${u}^2 - 4\\times${G}\\times${r} = ${nt(vt2, 2)}\\ \\text{m}^2/\\text{s}^2$` },
        { title: 'At the top', text: `$T = \\dfrac{mv^2}{r} - mg = ${m}\\times\\left(\\dfrac{${nt(vt2, 2)}}{${r}} - ${G}\\right)$` },
        { title: 'Answer', text: `$T = ${t3(T)}\\ \\text{N}$` },
      ],
      explanation: 'The tension is least at the top, where gravity helps to pull the ball towards the centre, and greatest at the bottom.',
      exact: T,
      unit: 'N',
      errors: [
        { value: m * (u * u / r - G), mistake: 'Used the speed at the bottom for the top', why: 'The ball slows as it rises: v² at the top is u² − 4gr.', key: true, misconceptionId: 'speed-unchanged' },
        { value: m * (vt2 / r + G), mistake: 'Took the weight as pointing away from the centre at the top', why: 'At the top the centre is below the ball, so the weight points towards it: T + mg = mv²/r.', misconceptionId: 'weight-direction-top' },
        { value: (m * vt2) / r, mistake: 'Left out the weight', why: 'At the top the weight supplies part of the centripetal force, so T = mv²/r − mg.', misconceptionId: 'weight-dropped' },
        { value: m * (u * u / r + G), mistake: 'Gave the tension at the lowest point', why: 'mu²/r + mg is the tension at the bottom; the question asks for the top.', misconceptionId: 'bottom-for-top' },
      ],
    });
  },
  verify: (q) => {
    const [m, r, u] = readNumbers(q.prompt);
    // Carry the ball round to the top step by step; the pull per kilogram there is v²/r − g.
    const top = roundCircle(r!, u!, gOf(q), () => false, 20000);
    return near(m! * top.tPerKg, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- vertical-circle: entrance

const SWINGS: { r: number; u: number }[] = [];
for (const r of [0.5, 0.6, 0.8, 1, 1.2, 1.5, 1.6, 2, 2.5])
  for (const u of [2.8, 3, 3.5, 4, 4.2, 4.5, 4.9, 5, 5.5, 5.6, 6.3, 7, 7.7]) {
    if (u * u <= 2.2 * G * r || u * u >= 4.8 * G * r) continue;
    const h = (u * u + G * r) / (3 * G);
    if (handOk(h) && farFrom(h, [(u * u) / (2 * G), 2 * r, (u * u - G * r) / (2 * G)])) SWINGS.push({ r, u });
  }

export const stringSlack: Template<NumericQuestion> = {
  ...meta('string-slack', 'vertical-circle', 'complex', true),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { r, u } = rng.pick(SWINGS);
    const h = (u * u + G * r) / (3 * G);
    return numeric({
      prompt: `A small ball hangs from a light string ${r} m long. It is given a horizontal speed of ${u} m/s at its lowest point, which is not enough for it to go round the full circle. At what height above the lowest point does the string go slack, in m?`,
      conventions: [G_NOTE, zeroAt('the lowest point'), sig3],
      hints: ['Above the centre, at height h = r + r sin β (β above the horizontal), the string goes slack when T = 0: v² = gr sin β.', 'Energy: v² = u² − 2gh. Put the two together and solve for h.'],
      working: [
        { title: 'Slack', text: '$T = 0$: $\\;v^2 = gr\\sin\\beta = g(h - r)$' },
        { title: 'Energy', text: '$v^2 = u^2 - 2gh$, so $g(h - r) = u^2 - 2gh$ and $h = \\dfrac{u^2 + gr}{3g}$' },
        { title: 'Answer', text: `$h = \\dfrac{${u}^2 + ${G}\\times${r}}{3\\times${G}} = ${t3(h)}\\ \\text{m}$` },
      ],
      explanation: 'After the string goes slack the ball moves as a projectile, inside the circle, until the string tightens again.',
      exact: h,
      unit: 'm',
      errors: [
        { value: (u * u) / (2 * G), mistake: 'Found where the speed would fall to zero', why: 'The string goes slack before the ball stops: above the centre it needs v² ≥ gr sin β to stay taut.', key: true, misconceptionId: 'energy-only' },
        { value: 2 * r, mistake: 'Thought the string goes slack only at the top', why: 'With too little speed it slackens on the way up, somewhere above the level of the centre.', misconceptionId: 'assumed-top' },
        { value: (u * u - G * r) / (2 * G), mistake: 'Used the top condition v² = gr at every height', why: 'At an angle β above the centre only g sin β of gravity points to the centre, so the condition is v² = gr sin β.', misconceptionId: 'top-condition-anywhere' },
      ],
    });
  },
  verify: (q) => {
    const [r, u] = readNumbers(q.prompt);
    // Carry the ball round until the pull of the string falls to zero; report its height there.
    const at = roundCircle(r!, u!, gOf(q), (_phi, _v2, pull) => pull <= 0);
    return near(r! * (1 - Math.cos(at.phi)), q.exact ?? NaN, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

export const circleTemplates: Template[] = [vcLeastSpeed, vcTopTension, stringSlack] as Template[];
