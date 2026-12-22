import type { CommonError, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { add, agrees, Art, cosD, dot, farFrom, G, G_NOTE, gOf, meta, n, NAMES, nt, numeric, printed, readNumbers, scale, sig3, sinD, solve2, t3, tidy, trigNote, trigOf, unit, untilStop, vec } from './kit';

/**
 * Equilibrium, the common forces and friction (concepts `equilibrium`, `common-forces`, `friction`; reprint 4.8 and
 * 4.9). Every prompt with a weight states g = 9.8 m/s² (house rules §2), and every angle's sine and cosine are printed
 * (XI-3 Ruling 3), with seeds rejected when the printed values round to a different answer. `verify` adds the forces
 * as vectors and projects them, or solves the two balance equations by Cramer's rule, from the printed numbers; the
 * sliding distance is stepped through time.
 */

const ANGLES = [20, 25, 30, 35, 40, 45, 50, 60] as const;

// ---------------------------------------------------------------- equilibrium

const HUNG = [
  { what: 'hanging lamp', weights: [20, 30, 40, 50, 60] },
  { what: 'shop sign', weights: [50, 60, 80, 100, 120] },
  { what: 'bird feeder', weights: [10, 12, 15, 18, 24] },
] as const;

export const twoStrings: Template<NumericQuestion> = {
  ...meta('two-strings', 'equilibrium', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const thing = rng.pick(HUNG);
    const W = rng.pick(thing.weights);
    const th = rng.pick([30, 40, 45, 50, 60] as const);
    const T = W / (2 * cosD(th));
    const errors: CommonError<number>[] = [
      { value: W / 2, mistake: 'Shared the weight equally as if the strings were vertical', why: 'Only the vertical part of each tension, T cos θ, holds the weight up, so T is more than W/2.', key: true, misconceptionId: 'angle-ignored' },
      { value: W / cosD(th), mistake: 'Let one string hold the whole weight', why: 'There are two strings: 2T cos θ = W.', misconceptionId: 'one-string' },
      { value: (W * cosD(th)) / 2, mistake: 'Multiplied by cos θ instead of dividing', why: 'The vertical part of T is T cos θ, so T = W/(2 cos θ).', misconceptionId: 'cos-multiplied' },
    ];
    // At 45° the sine and the cosine are equal, so the swap is not a different answer.
    if (th !== 45) errors.push({ value: W / (2 * sinD(th)), mistake: 'Used the sine of the angle with the vertical', why: 'The vertical part of a tension at θ to the vertical is T cos θ.', misconceptionId: 'sin-cos-swap' });
    return numeric({
      prompt: `${Art(W)} ${W} N ${thing.what} hangs at rest from two strings tied to a ceiling beam. The strings are the same length, and each makes ${th}° with the vertical. What is the tension in each string, in N?`,
      conventions: [trigNote([['sin', th], ['cos', th]]), sig3],
      hand: W / (2 * printed('cos', th)),
      hints: ['The horizontal parts of the two tensions cancel.', 'The vertical parts hold up the weight: 2T cos θ = W.'],
      working: [
        { title: 'Balance', text: '$2T\\cos\\theta = W$, so $T = \\dfrac{W}{2\\cos\\theta}$' },
        { title: 'Substitute', text: `$T = \\dfrac{${W}}{2\\times${nt(printed('cos', th), 3)}}$` },
        { title: 'Answer', text: `$T = ${t3(T)}\\ \\text{N}$` },
      ],
      explanation: 'The more the strings slant, the larger the tension needed: a string can never be pulled perfectly horizontal.',
      exact: T,
      unit: 'N',
      errors,
    });
  },
  verify: (q) => {
    const [W, th] = readNumbers(q.prompt);
    // Strings at θ to the vertical: horizontal T₁ sin θ − T₂ sin θ = 0, vertical (T₁ + T₂) cos θ = W.
    const { x: T1 } = solve2(sinD(th!), -sinD(th!), 0, cosD(th!), cosD(th!), W!);
    return agrees(q, T1);
  },
};

// ---------------------------------------------------------------- common-forces

const BOXES = [
  { what: 'box of tiles', masses: [5, 8, 10, 12, 15, 20] },
  { what: 'trunk', masses: [20, 25, 30, 40] },
  { what: 'sack of rice', masses: [10, 25, 50] },
] as const;

export const inclineNormal: Template<NumericQuestion> = {
  ...meta('incline-normal', 'common-forces', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const thing = rng.pick(BOXES);
    const m = rng.pick(thing.masses);
    const th = rng.pick(ANGLES);
    const W = m * G;
    const askNormal = rng.bool();
    const value = askNormal ? W * cosD(th) : W * sinD(th);
    const hand = askNormal ? W * printed('cos', th) : W * printed('sin', th);
    const errors: CommonError<number>[] = askNormal
      ? [
          { value: W, mistake: 'Took the normal force as the weight', why: 'On a slope the surface pushes only against the part of the weight into it, mg cos θ.', key: true, misconceptionId: 'normal-is-weight' },
          { value: m * cosD(th), mistake: 'Used the mass instead of the weight', why: `The weight is mg = ${n(W, 2)} N, not ${m}.`, misconceptionId: 'mass-for-weight' },
        ]
      : [
          { value: W, mistake: 'Gave the whole weight', why: 'Only the part of the weight along the slope, mg sin θ, pulls the body down it.', key: true, misconceptionId: 'whole-weight-along' },
          { value: m * sinD(th), mistake: 'Used the mass instead of the weight', why: `The weight is mg = ${n(W, 2)} N, not ${m}.`, misconceptionId: 'mass-for-weight' },
        ];
    if (th !== 45) {
      errors.push(
        askNormal
          ? { value: W * sinD(th), mistake: 'Used sin θ for the part into the slope', why: 'The angle between the weight and the normal to the slope is θ, so that part is mg cos θ.', misconceptionId: 'sin-cos-swap' }
          : { value: W * cosD(th), mistake: 'Used cos θ for the part along the slope', why: 'The part of the weight along the slope is mg sin θ; it is zero when the slope is level.', misconceptionId: 'sin-cos-swap' },
      );
    }
    return numeric({
      prompt: askNormal
        ? `${Art(m)} ${m} kg ${thing.what} rests on a ramp inclined at ${th}° to the horizontal. What is the normal force of the ramp on it, in N?`
        : `${Art(m)} ${m} kg ${thing.what} rests on a ramp inclined at ${th}° to the horizontal. What is the part of its weight acting down the slope, in N?`,
      conventions: [G_NOTE, trigNote([['sin', th], ['cos', th]]), sig3],
      hand,
      hints: ['Split the weight mg into a part along the slope and a part into it.', askNormal ? 'The normal force balances the part into the slope, mg cos θ.' : 'The part along the slope is mg sin θ.'],
      working: [
        { title: 'Formula', text: askNormal ? '$N = mg\\cos\\theta$' : '$F_\\parallel = mg\\sin\\theta$' },
        { title: 'Substitute', text: `$${askNormal ? 'N' : 'F_\\parallel'} = ${m}\\times${G}\\times${nt(askNormal ? printed('cos', th) : printed('sin', th), 3)}$` },
        { title: 'Answer', text: `$${askNormal ? 'N' : 'F_\\parallel'} = ${t3(value)}\\ \\text{N}$` },
      ],
      explanation: 'The steeper the slope, the larger the part along it and the smaller the normal force.',
      exact: value,
      unit: 'N',
      errors,
    });
  },
  verify: (q) => {
    const [m, th] = readNumbers(q.prompt);
    const weight = vec(0, -m! * gOf(q));
    // A slope rising at θ: its outward normal points at 90° + θ, and "down the slope" at 180° + θ.
    const value = q.prompt.includes('normal force') ? -dot(weight, unit(90 + th!)) : dot(weight, unit(180 + th!));
    return agrees(q, value);
  },
};

// ---------------------------------------------------------------- friction

type Push = { m: number; ms: number; mk: number; P: number };
const PUSHES: Push[] = [];
for (const m of [10, 15, 20, 25, 30, 40, 50])
  for (const ms of [0.4, 0.5, 0.6])
    for (const mk of [0.2, 0.25, 0.3])
      for (const P of [30, 40, 50, 60, 80, 100, 120, 150, 200, 250]) {
        const limit = ms * m * G;
        // Keep the push clearly below or above the limit (at least 10% away), so the case is not a near thing.
        if (Math.abs(P - limit) < 0.1 * limit || P > 2 * limit) continue;
        const f = P < limit ? P : mk * m * G;
        const wrong = P < limit ? [limit, mk * m * G] : [limit, P];
        if (farFrom(f, wrong)) PUSHES.push({ m, ms, mk, P });
      }

export const frictionForce: Template<NumericQuestion> = {
  ...meta('friction-force', 'friction', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const stays = rng.bool();
    const pool = PUSHES.filter((p) => p.P < p.ms * p.m * G === stays);
    const { m, ms, mk, P } = rng.pick(pool);
    const N = m * G;
    const limit = ms * N;
    const f = stays ? P : mk * N;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${Art(m)} ${m} kg crate rests on a level floor. The coefficient of static friction between them is ${ms} and the coefficient of kinetic friction is ${mk}. ${who} pushes the crate horizontally with a steady force of ${P} N. What frictional force does the floor exert on the crate, in N?`,
      conventions: [G_NOTE, sig3],
      hints: ['First find the limiting static friction, μs N with N = mg.', 'If the push is below the limit, static friction just matches it; if above, the crate slides and kinetic friction μk N acts.'],
      working: [
        { title: 'Limit', text: `$f_{\\max} = \\mu_s mg = ${ms}\\times${m}\\times${G} = ${nt(limit, 2)}\\ \\text{N}$` },
        stays
          ? { title: 'Compare', text: `${P} N is less than ${n(limit, 2)} N, so the crate stays at rest and static friction matches the push: $f = ${P}$ N.` }
          : { title: 'Compare', text: `${P} N is more than ${n(limit, 2)} N, so the crate slides: $f = \\mu_k mg = ${mk}\\times${m}\\times${G} = ${t3(f)}$ N.` },
        { title: 'Answer', text: `$f = ${t3(f)}\\ \\text{N}$` },
      ],
      explanation: stays ? 'Static friction is self-adjusting: it is only as large as it needs to be, up to its limit.' : 'Once the crate slides, friction drops to the kinetic value, whatever the push.',
      exact: f,
      unit: 'N',
      errors: stays
        ? [
            { value: limit, mistake: 'Gave the limiting friction', why: 'Static friction reaches μs N only when the crate is about to slide; here it just matches the push.', key: true, misconceptionId: 'static-always-max' },
            { value: mk * N, mistake: 'Used kinetic friction for a crate at rest', why: 'The crate does not slide, so kinetic friction does not apply.', misconceptionId: 'kinetic-for-static' },
          ]
        : [
            { value: limit, mistake: 'Used static friction for a sliding crate', why: 'Once sliding starts, friction is μk N, which is less than the limit.', key: true, misconceptionId: 'static-for-kinetic' },
            { value: P, mistake: 'Took the friction as equal to the push', why: 'The push is larger than any friction the floor can give, so the crate speeds up.', misconceptionId: 'friction-equals-push' },
          ],
    });
  },
  verify: (q) => {
    const [m, ms, mk, P] = readNumbers(q.prompt);
    const N = m! * gOf(q);
    // At rest the forces balance (f = P) if that needs no more than the limit; otherwise the crate slides.
    const f = P! <= ms! * N ? P! : mk! * N;
    return agrees(q, f);
  },
};

const SLIDES: { k: number; mu: number }[] = [];
// Speeds that are multiples of 0.7 m/s give d = k²/(40μ) with g = 9.8, which works by hand.
for (const k of [2, 3, 4, 5, 6, 7, 8, 10, 12])
  for (const mu of [0.1, 0.2, 0.25, 0.4, 0.5]) {
    const u = 0.7 * k;
    const d = (u * u) / (2 * mu * G);
    if (tidy(d, 2) && d >= 0.2 && d <= 40 && farFrom(d, [(u * u) / (mu * G), u / (mu * G), (u * u) / (2 * G)])) SLIDES.push({ k, mu });
  }

const SLIDERS = ['A carrom striker', 'A wooden block', 'A tiffin box', 'A hockey puck'] as const;

export const slideDistance: Template<NumericQuestion> = {
  ...meta('slide-distance', 'friction', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { k, mu } = rng.pick(SLIDES);
    const u = Number((0.7 * k).toFixed(1));
    const a = mu * G;
    const d = (u * u) / (2 * a);
    return numeric({
      prompt: `${rng.pick(SLIDERS)} is set sliding across a level surface at ${u} m/s and slows to rest under friction alone. The coefficient of kinetic friction is ${mu}. How far does it slide, in m?`,
      conventions: [G_NOTE, sig3],
      hints: ['Friction μk mg is the only horizontal force, so the deceleration is μk g.', 'Then v² = u² − 2ad with v = 0.'],
      working: [
        { title: 'Deceleration', text: `$a = \\mu_k g = ${mu}\\times${G} = ${nt(a, 3)}\\ \\text{m/s}^2$` },
        { title: 'Distance', text: `$d = \\dfrac{u^2}{2a} = \\dfrac{${u}^2}{2\\times${nt(a, 3)}} = \\dfrac{${nt(u * u, 2)}}{${nt(2 * a, 3)}}$` },
        { title: 'Answer', text: `$d = ${t3(d)}\\ \\text{m}$` },
      ],
      explanation: 'The mass cancels: μk mg/m = μk g, so a light and a heavy body slide the same distance.',
      exact: d,
      unit: 'm',
      errors: [
        { value: (u * u) / a, mistake: 'Left out the 2', why: 'From v² = u² − 2ad, d = u²/(2a).', key: true, misconceptionId: 'two-dropped' },
        { value: u / a, mistake: 'Gave the time to stop', why: 'u/(μk g) is the time in seconds, not the distance.', misconceptionId: 'time-for-distance' },
        { value: (u * u) / (2 * G), mistake: 'Left out the coefficient of friction', why: 'The deceleration is μk g, not g.', misconceptionId: 'mu-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [u, mu] = readNumbers(q.prompt);
    return agrees(q, untilStop(u!, mu! * gOf(q)).x, 1e-6);
  },
};

/** Plank lengths L and raised heights h with whole-number bases b = √(L² − h²), in metres. */
const PLANKS: { L: number; h: number; b: number }[] = [
  { L: 1, h: 0.6, b: 0.8 },
  { L: 1, h: 0.28, b: 0.96 },
  { L: 1.3, h: 0.5, b: 1.2 },
  { L: 1.7, h: 0.8, b: 1.5 },
  { L: 2, h: 1.2, b: 1.6 },
  { L: 2.5, h: 0.7, b: 2.4 },
  { L: 2.5, h: 1.5, b: 2 },
  { L: 2.6, h: 1, b: 2.4 },
  { L: 3, h: 1.8, b: 2.4 },
  { L: 1.5, h: 0.9, b: 1.2 },
].filter(({ h, b, L }) => farFrom(h / b, [h / L, b / L, b / h]));

const ON_PLANK = ['coin', 'matchbox', 'rubber eraser', 'steel washer'] as const;

export const reposePlank: Template<NumericQuestion> = {
  ...meta('repose-plank', 'friction', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { L, h, b } = rng.pick(PLANKS);
    const who = rng.pick(NAMES);
    const thing = rng.pick(ON_PLANK);
    const mu = h / b;
    return numeric({
      prompt: `${who} puts a ${thing} on a straight plank ${L} m long and slowly raises one end, keeping the other end on the floor. The ${thing} just begins to slide when the raised end is ${h} m above the floor. What is the coefficient of static friction between the ${thing} and the plank?`,
      hints: ['When it just begins to slide, μs = tan θ (the angle of repose).', `tan θ = height ÷ horizontal base; the base is √(L² − h²).`],
      working: [
        { title: 'Base', text: `$b = \\sqrt{L^2 - h^2} = \\sqrt{${nt(L * L, 4)} - ${nt(h * h, 4)}} = ${nt(b, 2)}\\ \\text{m}$` },
        { title: 'Angle of repose', text: `$\\mu_s = \\tan\\theta = \\dfrac{h}{b} = \\dfrac{${h}}{${nt(b, 2)}}$` },
        { title: 'Answer', text: `$\\mu_s = ${t3(mu)}$` },
      ],
      explanation: 'At the angle of repose the part of the weight down the slope, mg sin θ, just equals the limiting friction μs mg cos θ.',
      exact: mu,
      unit: '1',
      errors: [
        { value: h / L, mistake: 'Used sin θ', why: 'h/L is sin θ; the coefficient is tan θ = h/b.', key: true, misconceptionId: 'sin-for-tan' },
        { value: b / L, mistake: 'Used cos θ', why: 'b/L is cos θ; the coefficient is tan θ = h/b.', misconceptionId: 'cos-for-tan' },
        { value: b / h, mistake: 'Inverted tan θ', why: 'tan θ is the height over the base, h/b.', misconceptionId: 'tan-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [L, h] = readNumbers(q.prompt);
    // The slope angle from its sine, then the balance mg sin θ = μs mg cos θ.
    const th = Math.asin(h! / L!);
    return agrees(q, Math.sin(th) / Math.cos(th));
  },
};

type Slide = { th: number; mu: number };
const RAMP_SLIDES: Slide[] = [];
for (const th of [30, 35, 40, 45, 50, 60])
  for (const mu of [0.1, 0.2, 0.25, 0.3, 0.4, 0.5]) {
    const a = G * (sinD(th) - mu * cosD(th));
    if (a > 0.5 && farFrom(a, [G * sinD(th), G * (sinD(th) + mu * cosD(th)), G * (sinD(th) - mu)])) RAMP_SLIDES.push({ th, mu });
  }

export const inclineSlide: Template<NumericQuestion> = {
  ...meta('incline-slide', 'friction', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { th, mu } = rng.pick(RAMP_SLIDES);
    const m = rng.pick([2, 4, 5, 8, 10] as const);
    const a = G * (sinD(th) - mu * cosD(th));
    const hand = G * (printed('sin', th) - mu * printed('cos', th));
    return numeric({
      prompt: `${Art(m)} ${m} kg parcel slides down a straight chute inclined at ${th}° to the horizontal. The coefficient of kinetic friction between the parcel and the chute is ${mu}. What is the parcel’s acceleration down the chute, in m/s²?`,
      conventions: [G_NOTE, trigNote([['sin', th], ['cos', th]]), sig3],
      hand,
      hints: ['Along the slope: mg sin θ down, friction μk N up the slope.', 'Normal to the slope: N = mg cos θ.'],
      working: [
        { title: 'Forces along the slope', text: '$ma = mg\\sin\\theta - \\mu_k mg\\cos\\theta$, so $a = g(\\sin\\theta - \\mu_k\\cos\\theta)$' },
        { title: 'Substitute', text: `$a = ${G}\\times(${nt(printed('sin', th), 3)} - ${mu}\\times${nt(printed('cos', th), 3)})$` },
        { title: 'Answer', text: `$a = ${t3(a)}\\ \\text{m/s}^2$` },
      ],
      explanation: 'The mass cancels: friction and the pull down the slope both scale with mg.',
      exact: a,
      unit: 'm/s²',
      errors: [
        { value: G * sinD(th), mistake: 'Left out friction', why: 'Kinetic friction μk mg cos θ acts up the slope and reduces the acceleration.', key: true, misconceptionId: 'friction-ignored' },
        { value: G * (sinD(th) + mu * cosD(th)), mistake: 'Let friction act down the slope', why: 'Friction opposes the sliding, so on a body moving down it acts up the slope.', misconceptionId: 'friction-direction' },
        { value: G * (sinD(th) - mu), mistake: 'Took the friction as μk mg', why: 'On a slope the normal force is mg cos θ, so friction is μk mg cos θ.', misconceptionId: 'normal-is-weight' },
      ],
    });
  },
  verify: (q) => {
    const [m, th, mu] = readNumbers(q.prompt);
    const g = gOf(q);
    const down = unit(180 + th!);
    const weight = vec(0, -m! * g);
    const N = -dot(weight, unit(90 + th!));
    // Weight + normal force + friction (up the slope), projected on "down the slope", divided by the mass.
    const net = add(weight, scale(N, unit(90 + th!)), scale(mu! * N, unit(th!)));
    return agrees(q, dot(net, down) / m!) && Number.isFinite(trigOf(q, 'sin', th!));
  },
};

export const forceTemplates: Template[] = [twoStrings, inclineNormal, frictionForce, slideDistance, reposePlank, inclineSlide] as Template[];
