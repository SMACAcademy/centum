import type { CommonError, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, farFrom, handOk, meta, near, nt, numeric, readNumbers, sig3, t3, tidy } from './kit';

/**
 * Collisions (concepts `collisions-elastic`, `collisions-inelastic`, `collisions-2d`; reprint 5.11). Every velocity is
 * worked by hand: masses and speeds are chosen so the results have at most three decimals, and two-dimensional
 * momenta form Pythagorean triples. No question uses the collisions lab's opening set-up (2 kg striking 1 kg at rest
 * at 3 m/s): no table here has a 2 kg striker. `verify` checks the answer against the conservation laws themselves:
 * the other velocity from momentum, then the kinetic energy before and after.
 */

// ---------------------------------------------------------------- collisions-elastic

const GLIDERS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8] as const;
const STARTS = [0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 1.8, 2.4] as const;
const clean = (x: number) => Number(x.toFixed(10));

type Hit = { m1: number; m2: number; u: number; ask: 'target' | 'striker' };
/** The answer and the named mistakes for one collision, on its own branch (XI-4 Fixed 1: recomputed per branch). */
function elasticCase({ m1, m2, u, ask }: Hit) {
  const v1 = clean(((m1 - m2) * u) / (m1 + m2));
  const v2 = clean((2 * m1 * u) / (m1 + m2));
  const stuck = clean((m1 * u) / (m1 + m2));
  if (ask === 'target') {
    const errors: CommonError<number>[] = [
      { value: u, mistake: 'Thought the velocities simply swap', why: 'They swap only when the masses are equal; here they differ, so use v₂ = 2m₁u/(m₁ + m₂).', key: true, misconceptionId: 'velocities-exchange' },
      { value: stuck, mistake: 'Treated the collision as one where the gliders stick', why: 'In an elastic collision the gliders separate and kinetic energy is conserved too.', misconceptionId: 'stuck-together' },
      { value: v1, mistake: 'Gave the striking glider’s velocity', why: '(m₁ − m₂)u/(m₁ + m₂) is v₁; the second glider gets 2m₁u/(m₁ + m₂).', misconceptionId: 'v1-for-v2' },
    ];
    return { answer: v2, errors };
  }
  const errors: CommonError<number>[] = [
    { value: 0, mistake: 'Thought the striking glider stops dead', why: 'It stops only when the masses are equal; otherwise v₁ = (m₁ − m₂)u/(m₁ + m₂).', misconceptionId: 'velocities-exchange', ...(v1 > 0 ? { key: true as const } : {}) },
    { value: stuck, mistake: 'Treated the collision as one where the gliders stick', why: 'In an elastic collision the gliders separate and kinetic energy is conserved too.', misconceptionId: 'stuck-together' },
    { value: v2, mistake: 'Gave the struck glider’s velocity', why: '2m₁u/(m₁ + m₂) is v₂; the striking glider keeps (m₁ − m₂)u/(m₁ + m₂).', misconceptionId: 'v2-for-v1' },
  ];
  if (v1 < 0) errors.unshift({ value: -v1, mistake: 'Dropped the sign', why: 'The lighter glider bounces back, so its velocity is negative.', key: true, misconceptionId: 'sign-dropped' });
  return { answer: v1, errors };
}
const HITS: Hit[] = [];
for (const m1 of GLIDERS)
  for (const m2 of GLIDERS)
    for (const u of STARTS)
      for (const ask of ['target', 'striker'] as const) {
        if (m1 === m2) continue;
        const h = { m1, m2, u, ask };
        const { answer, errors } = elasticCase(h);
        const v1 = ((m1 - m2) * u) / (m1 + m2);
        const v2 = (2 * m1 * u) / (m1 + m2);
        if (tidy(v1, 3) && tidy(v2, 3) && handOk(answer) && farFrom(answer, errors.map((e) => e.value))) HITS.push(h);
      }

export const elastic1d: Template<NumericQuestion> = {
  ...meta('elastic-1d', 'collisions-elastic', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const h = rng.pick(HITS);
    const { m1, m2, u, ask } = h;
    const { answer, errors } = elasticCase(h);
    const target = ask === 'target';
    return numeric({
      prompt: `On a level air track, a glider of mass ${m1} kg moving at ${u} m/s collides head-on and elastically with a glider of mass ${m2} kg at rest. What is the velocity of the ${target ? 'second (struck)' : 'first (striking)'} glider just after the collision, in m/s?`,
      conventions: ['Take the first glider’s direction of motion as positive, and give the velocity with its sign.', sig3],
      hints: ['In an elastic collision both momentum and kinetic energy are conserved.', target ? 'With the second body at rest, v₂ = 2m₁u/(m₁ + m₂).' : 'With the second body at rest, v₁ = (m₁ − m₂)u/(m₁ + m₂).'],
      working: [
        { title: 'Formula', text: target ? '$v_2 = \\dfrac{2m_1u}{m_1 + m_2}$' : '$v_1 = \\dfrac{(m_1 - m_2)u}{m_1 + m_2}$' },
        { title: 'Substitute', text: target ? `$v_2 = \\dfrac{2\\times${m1}\\times${u}}{${m1} + ${m2}}$` : `$v_1 = \\dfrac{(${m1} - ${m2})\\times${u}}{${m1} + ${m2}}$` },
        { title: 'Answer', text: `$${target ? 'v_2' : 'v_1'} = ${t3(answer)}\\ \\text{m/s}$` },
      ],
      explanation: target
        ? 'A heavier striker sends the target off faster than itself; a lighter one sends it off more slowly.'
        : answer < 0
          ? 'A lighter glider striking a heavier one bounces back.'
          : 'A heavier glider striking a lighter one carries on in the same direction, more slowly.',
      exact: answer,
      unit: 'm/s',
      errors,
    });
  },
  verify: (q) => {
    const [m1, u, m2] = readNumbers(q.prompt);
    const target = q.prompt.includes('second (struck)');
    const v = q.exact ?? NaN;
    // The other velocity from momentum, then the kinetic energy must come out the same as before.
    const other = target ? (m1! * u! - m2! * v) / m1! : (m1! * u! - m1! * v) / m2!;
    const [v1, v2] = target ? [other, v] : [v, other];
    const before = 0.5 * m1! * u! * u!;
    const after = 0.5 * m1! * v1 * v1 + 0.5 * m2! * v2 * v2;
    return near(before, after, 1e-9) && Math.abs(v1 - v2) > 1e-9 && agrees(q, v);
  },
};

// ---------------------------------------------------------------- collisions-inelastic

const COUPLES: { m1: number; m2: number; u: number }[] = [];
for (const m1 of [0.5, 1, 1.5, 3, 4, 5])
  for (const m2 of [0.5, 1, 1.5, 2, 3, 4, 5])
    for (const u of [2, 4, 5, 8, 10]) {
      const v = (m1 * u) / (m1 + m2);
      const loss = (0.5 * m1 * u * u * m2) / (m1 + m2);
      const avg = 0.5 * m1 * u * u - 0.5 * (m1 + m2) * (u / 2) ** 2;
      const wrong = [0.5 * (m1 + m2) * v * v, 0.5 * m1 * u * u, m1 !== m2 && avg > 0 ? avg : NaN];
      if (tidy(v, 2) && handOk(loss) && farFrom(loss, wrong)) COUPLES.push({ m1, m2, u });
    }

export const stickKeLoss: Template<NumericQuestion> = {
  ...meta('stick-ke-loss', 'collisions-inelastic', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m1, m2, u } = rng.pick(COUPLES);
    const v = (m1 * u) / (m1 + m2);
    const before = 0.5 * m1 * u * u;
    const after = 0.5 * (m1 + m2) * v * v;
    const loss = before - after;
    const avg = 0.5 * m1 * u * u - 0.5 * (m1 + m2) * (u / 2) ** 2;
    const errors: CommonError<number>[] = [
      { value: after, mistake: 'Gave the kinetic energy after the collision', why: 'That is what the coupled trolleys still have; the loss is the energy before minus the energy after.', key: true, misconceptionId: 'final-for-loss' },
      { value: before, mistake: 'Thought all the kinetic energy is lost', why: 'Momentum is conserved, so the coupled trolleys still move and keep some kinetic energy.', misconceptionId: 'all-ke-lost' },
    ];
    if (m1 !== m2 && avg > 0) errors.push({ value: avg, mistake: 'Took the common velocity as half the first velocity', why: 'That holds only for equal masses; momentum gives v = m₁u/(m₁ + m₂).', misconceptionId: 'average-velocities' });
    return numeric({
      prompt: `A ${m1} kg trolley moving at ${u} m/s runs into a ${m2} kg trolley at rest on the same level track, and the two couple together. How much kinetic energy is lost in the collision, in J?`,
      hints: ['Momentum is conserved: m₁u = (m₁ + m₂)v.', 'Loss = ½m₁u² − ½(m₁ + m₂)v².'],
      working: [
        { title: 'Momentum', text: `$v = \\dfrac{m_1u}{m_1 + m_2} = \\dfrac{${m1}\\times${u}}{${m1} + ${m2}} = ${nt(v, 3)}\\ \\text{m/s}$` },
        { title: 'Energies', text: `$K_{\\text{before}} = \\tfrac{1}{2}\\times${m1}\\times${u}^2 = ${nt(before, 3)}$ J; $\\;K_{\\text{after}} = \\tfrac{1}{2}\\times${nt(m1 + m2, 2)}\\times${nt(v, 3)}^2 = ${nt(after, 3)}$ J` },
        { title: 'Answer', text: `$\\Delta K = ${t3(loss)}\\ \\text{J}$` },
      ],
      explanation: 'In a perfectly inelastic collision momentum is conserved but kinetic energy is not; the loss becomes heat, sound and the work of deforming the couplings.',
      exact: loss,
      unit: 'J',
      errors,
    });
  },
  verify: (q) => {
    const [m1, u, m2] = readNumbers(q.prompt);
    // In the centre-of-mass frame the coupled pair is at rest, so all the kinetic energy there is lost.
    const vcm = (m1! * u!) / (m1! + m2!);
    const lostInCm = 0.5 * m1! * (u! - vcm) ** 2 + 0.5 * m2! * vcm ** 2;
    return agrees(q, lostInCm);
  },
};

// ---------------------------------------------------------------- collisions-2d

const TRIPLES = [[3, 4], [4, 3], [5, 12], [12, 5], [8, 15], [15, 8]] as const;
const LUMPS = [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5] as const;
type Lump = { m1: number; v1: number; m2: number; v2: number; ask: 'speed' | 'direction' };
function lumpCase({ m1, v1, m2, v2, ask }: Lump) {
  const p1 = m1 * v1;
  const p2 = m2 * v2;
  const p = Math.hypot(p1, p2);
  const M = m1 + m2;
  if (ask === 'speed') {
    const errors: CommonError<number>[] = [
      { value: (p1 + p2) / M, mistake: 'Added the momenta as numbers', why: 'The momenta are at right angles: add them as vectors, p = √(p₁² + p₂²).', key: true, misconceptionId: 'momenta-added' },
      { value: Math.hypot(v1, v2), mistake: 'Added the velocities as vectors, ignoring the masses', why: 'It is momentum, not velocity, that is conserved.', misconceptionId: 'masses-ignored' },
      { value: p / m1, mistake: 'Divided by one mass', why: 'The lumps move off together, so divide the total momentum by m₁ + m₂.', misconceptionId: 'mass-not-total' },
    ];
    return { answer: p / M, errors };
  }
  const errors: CommonError<number>[] = [
    { value: v2 / v1, mistake: 'Used the velocities instead of the momenta', why: 'The direction of the combined lump is that of the total momentum: tan α = p₂/p₁ = m₂v₂/(m₁v₁).', key: true, misconceptionId: 'velocity-ratio' },
    { value: p1 / p2, mistake: 'Inverted the ratio', why: 'α is measured from east, so tan α = (north momentum)/(east momentum).', misconceptionId: 'ratio-inverted' },
  ];
  return { answer: p2 / p1, errors };
}
const LUMP_CASES: Lump[] = [];
for (const m1 of LUMPS)
  for (const m2 of LUMPS)
    for (let v1 = 1; v1 <= 12; v1++)
      for (let v2 = 1; v2 <= 12; v2++) {
        const p1 = m1 * v1;
        const p2 = m2 * v2;
        if (!TRIPLES.some(([a, b]) => Math.abs(p1 * b - p2 * a) < 1e-9)) continue;
        for (const ask of ['speed', 'direction'] as const) {
          const c = { m1, v1, m2, v2, ask };
          const { answer, errors } = lumpCase(c);
          if (tidy(Math.hypot(p1, p2), 3) && handOk(answer) && farFrom(answer, errors.map((e) => e.value))) LUMP_CASES.push(c);
        }
      }

export const collision2d: Template<NumericQuestion> = {
  ...meta('collision-2d', 'collisions-2d', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const c = rng.pick(LUMP_CASES);
    const { m1, v1, m2, v2, ask } = c;
    const { answer, errors } = lumpCase(c);
    const p1 = m1 * v1;
    const p2 = m2 * v2;
    const p = Math.hypot(p1, p2);
    const speed = ask === 'speed';
    return numeric({
      prompt: `On smooth, level ice, a ${m1} kg lump of putty sliding east at ${v1} m/s collides with a ${m2} kg lump sliding north at ${v2} m/s, and the two stick together. ${speed ? 'With what speed does the combined lump move off, in m/s?' : 'The combined lump moves off at an angle α north of east. What is tan α?'}`,
      conventions: [speed ? sig3 : 'Give tan α to 3 significant figures.'],
      hints: ['Momentum is conserved separately in the east and the north directions.', speed ? 'Total momentum p = √(p₁² + p₂²); then v = p/(m₁ + m₂).' : 'tan α = (north momentum)/(east momentum).'],
      working: [
        { title: 'Components', text: `east: $p_1 = ${m1}\\times${v1} = ${nt(p1, 3)}$ kg m/s; north: $p_2 = ${m2}\\times${v2} = ${nt(p2, 3)}$ kg m/s` },
        speed
          ? { title: 'Total', text: `$p = \\sqrt{${nt(p1, 3)}^2 + ${nt(p2, 3)}^2} = ${nt(p, 3)}$ kg m/s, so $v = \\dfrac{${nt(p, 3)}}{${nt(m1 + m2, 2)}}$` }
          : { title: 'Direction', text: `$\\tan\\alpha = \\dfrac{p_2}{p_1} = \\dfrac{${nt(p2, 3)}}{${nt(p1, 3)}}$` },
        { title: 'Answer', text: speed ? `$v = ${t3(answer)}\\ \\text{m/s}$` : `$\\tan\\alpha = ${t3(answer)}$` },
      ],
      explanation: 'Momentum is a vector: in two dimensions each component is conserved on its own.',
      exact: answer,
      unit: speed ? 'm/s' : '1',
      errors,
    });
  },
  verify: (q) => {
    const [m1, v1, m2, v2] = readNumbers(q.prompt);
    // Each component of momentum separately: east and north velocities of the combined lump.
    const M = m1! + m2!;
    const east = (m1! * v1!) / M;
    const north = (m2! * v2!) / M;
    const x = q.unit === 'm/s' ? Math.sqrt(east * east + north * north) : north / east;
    return agrees(q, x);
  },
};

export const collisionTemplates: Template[] = [elastic1d, stickKeLoss, collision2d] as Template[];
