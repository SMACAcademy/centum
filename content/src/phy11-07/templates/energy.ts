import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, chosen, circleSpeed, farFrom, g, g_NOTE, gOf, handOk, INF_NOTE, mcq, meta, near, nt, numeric, R_NOTE, RE, RE_KM, readNumbers, rOf, sci, sciTex, sig3, t3, workAgainst } from './kit';

/**
 * The energy of a satellite (concept `satellite-energy`; reprint 7.10). Every item prints its zero of potential energy.
 * No table holds a case that a lesson, a check, a card, a lab or a hand-written question works: heights of 1792 km, of
 * one radius and of three, a move from 4R to 5R, 400 kg, or a move from 2R to 4R.
 */

const SIZES = [1.2, 1.4, 1.6, 1.8, 2.4, 2.6, 3.2, 3.6, 4.2, 4.4, 4.8, 5.2, 5.6] as const;
const joules = (x: number) => (x === 0 ? '0 J' : `${sci(x)} J`);

export const energyShares: Template<McqQuestion> = {
  ...meta('energy-shares', 'satellite-energy', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const K = rng.pick(SIZES) * 1e9;
    const fromKinetic = rng.bool();
    const given = fromKinetic ? K : -2 * K;
    return mcq(
      rng,
      {
        prompt: `A satellite in a circular orbit round the Earth has ${fromKinetic ? 'a kinetic' : 'a gravitational potential'} energy of ${joules(given)}. What is its total mechanical energy?`,
        conventions: [INF_NOTE],
        hints: ['In a circular orbit ½mv² = GMm/(2r) and U = −GMm/r. How do their sizes compare?'],
        working: [
          { title: 'Compare', text: '$K = \\dfrac{GMm}{2r}$ and $U = -\\dfrac{GMm}{r} = -2K$' },
          fromKinetic ? { title: 'Total', text: `$E = K + U = K - 2K = -K = ${sciTex(-K)}$ J` } : { title: 'Total', text: `$E = K + U = -\\dfrac{U}{2} + U = \\dfrac{U}{2} = ${sciTex(-K)}$ J` },
        ],
        explanation: 'The total is negative: the satellite is bound to the Earth, and needs this much energy to escape.',
        correct: joules(-K),
        errors: [
          { value: joules(K), mistake: 'Gave a positive total energy', why: 'The potential energy is negative and twice as large as the kinetic energy, so the sum is negative.', key: true, misconceptionId: 'total-positive' },
          { value: joules(-2 * K), mistake: fromKinetic ? 'Gave the potential energy' : 'Gave the potential energy again', why: 'The total also contains the kinetic energy, which is positive and half as large.', misconceptionId: 'potential-for-total' },
          { value: joules(0), mistake: 'Took the two energies as equal in size', why: 'K is only half the size of U in a circular orbit; a total of zero would mean that the satellite escapes.', misconceptionId: 'kinetic-equals-potential' },
        ],
      },
      { correct: -K, of: (text) => readNumbers(text)[0] ?? NaN },
    );
  },
  verify: (q) => {
    const [given] = readNumbers(q.prompt);
    // Unit orbit (GM = r = m = 1): the two energies found from the circular speed and the work to infinity.
    const K = circleSpeed(1, 1) ** 2 / 2;
    const U = -workAgainst(1, 1, 1e7);
    return near((given! / (given! > 0 ? K : U)) * (K + U), readNumbers(chosen(q))[0]!, 1e-5);
  },
};

const FLIGHTS: { m: number; h: number }[] = [];
/** In units of the total energy −mgR²/(2r): sign, potential energy, height as radius, surface orbit. */
const flightErrors = (h: number) => [-1, 2, (RE_KM + h) / h, (RE_KM + h) / RE_KM];
for (const m of [200, 250, 300, 500, 600, 800, 1000])
  for (const h of [1280, 3200, 3840, 4800, 8000, 9600, 12800, 16000, 22400]) if (handOk((m * g * RE * RE_KM) / (2 * (RE_KM + h))) && farFrom(1, flightErrors(h))) FLIGHTS.push({ m, h });

export const satelliteEnergy: Template<NumericQuestion> = {
  ...meta('satellite-energy', 'satellite-energy', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, h } = rng.pick(FLIGHTS);
    const s = (RE_KM + h) / RE_KM;
    const E = (-m * g * RE) / (2 * s);
    const [sign, potential, asRadius, surface] = flightErrors(h);
    return numeric({
      prompt: `A satellite of mass ${m} kg goes round the Earth in a circular orbit ${h} km above the surface. What is its total mechanical energy, in J?`,
      conventions: [g_NOTE, R_NOTE, INF_NOTE, 'Give the answer with its sign.', sig3],
      hints: ['K = GMm/(2r) and U = −GMm/r, with r measured from the centre of the Earth.', 'Add them, and replace GM by gR².'],
      working: [
        { title: 'Formula', text: '$E = \\dfrac{GMm}{2r} - \\dfrac{GMm}{r} = -\\dfrac{GMm}{2r} = -\\dfrac{mgR}{2(1 + h/R)}$' },
        { title: 'Substitute', text: `$1 + \\dfrac{h}{R} = 1 + \\dfrac{${h}}{${RE_KM}} = ${nt(s, 4)}$, so $E = -\\dfrac{${m}\\times${g}\\times${sciTex(RE)}}{2\\times${nt(s, 4)}}$` },
        { title: 'Answer', text: `$E = ${t3(E)}$ J` },
      ],
      explanation: 'The energy is negative: the satellite would need this much more energy to leave the Earth.',
      exact: E,
      unit: 'J',
      errors: [
        { value: E * sign!, mistake: 'Left out the minus sign', why: 'The potential energy is negative and twice the kinetic energy in size, so the total is negative.', key: true, misconceptionId: 'total-positive' },
        { value: E * potential!, mistake: 'Gave the potential energy', why: 'The satellite also has the kinetic energy GMm/(2r), which is positive.', misconceptionId: 'potential-for-total' },
        { value: E * asRadius!, mistake: 'Used the height as the radius of the orbit', why: 'r is measured from the centre of the Earth: r = R + h.', misconceptionId: 'height-for-distance' },
        { value: E * surface!, mistake: 'Used an orbit close to the surface', why: '−mgR/2 is for r = R; the radius of this orbit is R + h.', misconceptionId: 'surface-orbit-energy' },
      ],
    });
  },
  verify: (q) => {
    const [m, h] = readNumbers(q.prompt);
    const R = rOf(q);
    const GM = gOf(q) * R * R;
    const r = R + h! * 1000;
    const v = circleSpeed(GM, r);
    return near(0.5 * m! * v * v - workAgainst(GM * m!, r, 1e7 * r), q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

const MOVES: { m: number; a: number; b: number }[] = [];
const moveErrors = (a: number, b: number) => {
  const x = 1 / a - 1 / b;
  return [2, -1, 1 / b / x];
};
for (const m of [200, 300, 500, 800, 1000])
  for (const [a, b] of [[1.25, 2], [1.5, 2], [1.5, 2.5], [1.5, 4], [2, 3], [2, 5], [2, 6], [2, 8], [2.5, 4], [3, 4], [3, 5]] as const) if (handOk(((m * g * RE) / 2) * (1 / a - 1 / b)) && farFrom(1, moveErrors(a, b))) MOVES.push({ m, a, b });

export const raiseOrbit: Template<NumericQuestion> = {
  ...meta('raise-orbit', 'satellite-energy', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, a, b } = rng.pick(MOVES);
    const x = 1 / a - 1 / b;
    const dE = ((m * g * RE) / 2) * x;
    const [potential, reversed, final] = moveErrors(a, b);
    return numeric({
      prompt: `A satellite of mass ${m} kg is moved from a circular orbit of radius ${a}R round the Earth to one of radius ${b}R, where R is the radius of the Earth. By how much does its total mechanical energy increase, in J?`,
      conventions: [g_NOTE, R_NOTE, 'The radii of the orbits are measured from the centre of the Earth.', INF_NOTE, sig3],
      hints: ['In a circular orbit the total energy is E = −GMm/(2r).', 'Find E₂ − E₁, with GM = gR².'],
      working: [
        { title: 'Formula', text: '$\\Delta E = -\\dfrac{GMm}{2r_2} + \\dfrac{GMm}{2r_1} = \\dfrac{GMm}{2}\\left(\\dfrac{1}{r_1} - \\dfrac{1}{r_2}\\right)$' },
        { title: 'Use GM = gR²', text: `$\\Delta E = \\dfrac{mgR}{2}\\left(\\dfrac{1}{${a}} - \\dfrac{1}{${b}}\\right) = \\dfrac{${m}\\times${g}\\times${sciTex(RE)}}{2}\\times${nt(x, 4)}$` },
        { title: 'Answer', text: `$\\Delta E = ${t3(dE)}$ J` },
      ],
      explanation: 'The potential energy rises by twice this amount and the kinetic energy falls by this amount: the satellite is slower in the higher orbit.',
      exact: dE,
      unit: 'J',
      errors: [
        { value: dE * potential!, mistake: 'Counted only the change in potential energy', why: 'The satellite moves more slowly in the higher orbit, so its kinetic energy falls, by half of the rise in potential energy.', key: true, misconceptionId: 'kinetic-change-forgotten' },
        { value: dE * reversed!, mistake: 'Took the difference the wrong way round', why: 'The energy in the higher orbit is less negative, so it is larger: the increase is positive.', misconceptionId: 'energy-change-sign' },
        { value: dE * final!, mistake: 'Gave the size of the energy in the new orbit', why: 'GMm/(2r₂) is what the satellite still needs to escape; the increase is the difference between the two orbits.', misconceptionId: 'final-energy-only' },
      ],
    });
  },
  verify: (q) => {
    const [m] = readNumbers(q.prompt);
    const [a, b] = [...q.prompt.matchAll(/radius ([\d.]+)R/g)].map((x) => Number(x[1]));
    const R = rOf(q);
    const GM = gOf(q) * R * R;
    const kinetic = (r: number) => 0.5 * m! * circleSpeed(GM, r) ** 2;
    return near(workAgainst(GM * m!, a! * R, b! * R) + kinetic(b! * R) - kinetic(a! * R), q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

export const satelliteEnergyTemplates: Template[] = [energyShares, satelliteEnergy, raiseOrbit];
