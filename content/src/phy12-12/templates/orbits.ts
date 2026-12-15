import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { BOHR_PRECISE, bohrOrbit } from '@centum/modern-sim';
import { A0_STATED, CBSE_ADV, CHAPTER, E, EPS0, H, ME, TEX, V1_STATED, agrees, change, given, mcq, numeric, readNumbers, show } from './kit';

/**
 * Bohr's orbits (concept `bohr-orbits`, reprint 12.4) and de Broglie's standing waves on them (`debroglie-orbits`,
 * 12.6): rₙ ∝ n², vₙ ∝ 1/n, L = nh/2π, and the orbits from the constants. Every answer is re-solved with
 * @centum/modern-sim's `bohrOrbit`, which finds the radius by root finding on the force balance with mvr = nh/2π:
 * with the rounded facts when the prompt states the constants, or as a ratio to the ground state when the prompt
 * states r₁ or v₁.
 */

const orbit = (n: number) => bohrOrbit({ n });
const precise = (n: number) => bohrOrbit({ n, constants: BOHR_PRECISE });

export const orbitRadius: Template<NumericQuestion> = {
  id: `${CHAPTER}.orbit-radius`,
  chapterId: CHAPTER,
  conceptId: 'bohr-orbits',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const level = rng.pick([2, 3, 4, 6] as const);
    const r = level * level * A0_STATED;
    return numeric({
      prompt: `In Bohr’s model, the electron of a hydrogen atom is in the orbit n = ${level}. What is the radius of this orbit, in m? ${given('r1')}`,
      hints: ['In Bohr’s model the orbit radius grows as n².'],
      working: [
        { title: 'Formula', text: '$r_n = n^2 r_1$' },
        { title: 'Substitute', text: `$r_{${level}} = ${level}^2\\times${TEX.r1}\\,\\text{m}$` },
        { title: 'Answer', text: `$r_{${level}} = ${show(r, 3).tex}\\,\\text{m}$` },
      ],
      explanation: `The orbit n = ${level} is ${level * level} times as wide as the ground-state orbit.`,
      exact: r,
      sig: 3,
      unit: 'm',
      errors: [
        { value: level * A0_STATED, mistake: 'Took the radius as proportional to n', why: 'rₙ = n²h²ε₀/(πme²): the radius goes as n², not n.', misconceptionId: 'radius-proportional-n' },
        { value: A0_STATED / (level * level), mistake: 'Divided by n²', why: 'Higher orbits are larger, not smaller.', misconceptionId: 'radius-inverse-n' },
      ],
    });
  },
  verify: (q) => {
    const [level] = readNumbers(q.prompt);
    return agrees(q, (orbit(level!).radius / orbit(1).radius) * A0_STATED);
  },
};

export const orbitNumber: Template<NumericQuestion> = {
  id: `${CHAPTER}.orbit-number`,
  chapterId: CHAPTER,
  conceptId: 'bohr-orbits',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const level = rng.pick([2, 3, 4, 5, 6] as const);
    const r = show(level * level * A0_STATED, 3);
    return numeric({
      prompt: `The electron of a hydrogen atom moves in a Bohr orbit of radius ${r.display} m. What is the principal quantum number of this orbit? ${given('r1')}`,
      conventions: ['Give the answer as a whole number.'],
      hints: ['Divide the radius by r₁.', 'That ratio is n², not n.'],
      working: [
        { title: 'Ratio', text: `$\\dfrac{r_n}{r_1} = \\dfrac{${r.tex}}{${TEX.r1}} = ${level * level} = n^2$` },
        { title: 'Answer', text: `$n = \\sqrt{${level * level}} = ${level}$` },
      ],
      explanation: 'Orbit radii in hydrogen go 1, 4, 9, 16, … times r₁.',
      exact: level,
      sig: 1,
      unit: '1',
      errors: [{ value: level * level, mistake: 'Took the ratio of radii as n', why: 'rₙ = n²r₁, so the ratio is n²: take its square root.', misconceptionId: 'radius-proportional-n' }],
    });
  },
  verify: (q) => {
    const [r] = readNumbers(q.prompt);
    const ratio = r! / A0_STATED;
    // The level whose simulated radius ratio rₙ/r₁ is closest to the printed one.
    let best = 1;
    for (let level = 1; level <= 10; level++) if (Math.abs(orbit(level).radius / orbit(1).radius - ratio) < Math.abs(orbit(best).radius / orbit(1).radius - ratio)) best = level;
    return agrees(q, best);
  },
};

export const orbitSpeed: Template<NumericQuestion> = {
  id: `${CHAPTER}.orbit-speed`,
  chapterId: CHAPTER,
  conceptId: 'bohr-orbits',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const level = rng.pick([2, 3, 4, 5, 8] as const);
    const v = V1_STATED / level;
    return numeric({
      prompt: `In Bohr’s model, how fast does the electron of a hydrogen atom move in the orbit n = ${level}, in m/s? ${given('v1')}`,
      hints: ['In Bohr’s model the electron’s speed falls as 1/n.'],
      working: [
        { title: 'Formula', text: '$v_n = \\dfrac{v_1}{n}$' },
        { title: 'Substitute', text: `$v_{${level}} = \\dfrac{${TEX.v1}}{${level}}\\,\\text{m/s}$` },
        { title: 'Answer', text: `$v_{${level}} = ${show(v, 3).tex}\\,\\text{m/s}$` },
      ],
      explanation: 'The electron is fastest in the ground state; outer orbits are larger and slower.',
      exact: v,
      sig: 3,
      unit: 'm/s',
      errors: [
        { value: V1_STATED * level, mistake: 'Took the speed to grow with n', why: 'vₙ = e²/(2ε₀nh): it falls as 1/n.', misconceptionId: 'speed-grows-n' },
        { value: V1_STATED / (level * level), mistake: 'Divided by n²', why: 'The radius goes as n², the speed only as 1/n.', misconceptionId: 'speed-inverse-square' },
      ],
    });
  },
  verify: (q) => {
    const [level] = readNumbers(q.prompt);
    return agrees(q, (orbit(level!).speed / orbit(1).speed) * V1_STATED);
  },
};

export const angularMomentum: Template<NumericQuestion> = {
  id: `${CHAPTER}.angular-momentum`,
  chapterId: CHAPTER,
  conceptId: 'bohr-orbits',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const level = rng.pick([1, 2, 3, 4, 5] as const);
    const L = (level * H) / (2 * Math.PI);
    return numeric({
      prompt: `By Bohr’s second postulate, what is the angular momentum of the electron of a hydrogen atom in the orbit n = ${level}, in J s? ${given('h')}`,
      hints: ['Angular momentum comes in whole multiples of h/2π.'],
      working: [
        { title: 'Formula', text: '$L = \\dfrac{nh}{2\\pi}$' },
        { title: 'Substitute', text: `$L = \\dfrac{${level}\\times${TEX.h}}{2\\pi}\\,\\text{J s}$` },
        { title: 'Answer', text: `$L = ${show(L, 3).tex}\\,\\text{J s}$` },
      ],
      explanation: 'The second postulate picks out the orbits whose angular momentum is a whole number times h/2π.',
      exact: L,
      sig: 3,
      unit: 'J s',
      errors: [
        { value: level * H, mistake: 'Left out the 2π', why: 'The quantum of angular momentum is h/2π, not h.', misconceptionId: 'L-no-2pi' },
        // At n = 2, n²h/2π and nh/π are the same number, so only the π slip is offered there (rulings-2-phy12-12 R2-08).
        ...(level > 2 ? [{ value: (level * level * H) / (2 * Math.PI), mistake: 'Used n² instead of n', why: 'L = nh/2π grows in equal steps of h/2π.', misconceptionId: 'L-proportional-n2' }] : []),
        { value: (level * H) / Math.PI, mistake: 'Divided by π instead of 2π', why: 'The quantum is h/2π.', misconceptionId: 'L-no-2pi' },
      ],
    });
  },
  verify: (q) => {
    const [level] = readNumbers(q.prompt);
    return agrees(q, orbit(level!).angularMomentum);
  },
};

const constantsLine = () => given('h', 'me', 'e', 'eps0');

export const radiusFromConstants: Template<NumericQuestion> = {
  id: `${CHAPTER}.radius-from-constants`,
  chapterId: CHAPTER,
  conceptId: 'bohr-orbits',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const level = rng.pick([1, 2, 3] as const);
    const r = (EPS0 * level * level * H * H) / (Math.PI * ME * E * E);
    return numeric({
      prompt: `Use Bohr’s expression for the radius of the nth orbit to find the radius of the orbit n = ${level} of the hydrogen atom, in m. ${constantsLine()}`,
      hints: ['rₙ = ε₀n²h²/(πmₑe²).', 'Square h and e before dividing.'],
      working: [
        { title: 'Formula', text: '$r_n = \\dfrac{\\varepsilon_0 n^2h^2}{\\pi m_e e^2}$' },
        { title: 'Substitute', text: `$r_{${level}} = \\dfrac{${TEX.eps0}\\times${level}^2\\times(${TEX.h})^2}{\\pi\\times${TEX.me}\\times(${TEX.e})^2}\\,\\text{m}$` },
        { title: 'Answer', text: `$r_{${level}} = ${show(r, 3).tex}\\,\\text{m}$` },
      ],
      explanation: 'With these rounded constants r₁ comes out at 5.32 × 10⁻¹¹ m; the reprint’s 5.3 × 10⁻¹¹ m is the same to 2 figures.',
      exact: r,
      sig: 3,
      unit: 'm',
      errors: [
        { value: r * Math.PI * Math.PI, mistake: 'Multiplied by π instead of dividing', why: 'π is in the denominator: rₙ = ε₀n²h²/(πmₑe²).', misconceptionId: 'radius-pi-slip' },
        { value: (EPS0 * level * level * H * H) / (Math.PI * ME * E), mistake: 'Used e instead of e²', why: 'The force between the electron and the proton is ke²/r²: e appears squared.', misconceptionId: 'radius-e-not-squared' },
        ...(level > 1 ? [{ value: r / level, mistake: 'Used n instead of n²', why: 'The radius goes as n².', misconceptionId: 'radius-proportional-n' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [level] = readNumbers(q.prompt);
    return agrees(q, orbit(level!).radius);
  },
};

export const speedFromConstants: Template<NumericQuestion> = {
  id: `${CHAPTER}.speed-from-constants`,
  chapterId: CHAPTER,
  conceptId: 'bohr-orbits',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    const level = rng.pick([1, 2, 3] as const);
    const v = (E * E) / (2 * EPS0 * level * H);
    return numeric({
      prompt: `Use Bohr’s expression for the speed of the electron in the nth orbit to find its speed in the orbit n = ${level} of the hydrogen atom, in m/s. ${given('h', 'e', 'eps0')}`,
      hints: ['vₙ = e²/(2ε₀nh), from mvr = nh/2π and the force balance.'],
      working: [
        { title: 'Formula', text: '$v_n = \\dfrac{e^2}{2\\varepsilon_0 nh}$' },
        { title: 'Substitute', text: `$v_{${level}} = \\dfrac{(${TEX.e})^2}{2\\times${TEX.eps0}\\times${level}\\times${TEX.h}}\\,\\text{m/s}$` },
        { title: 'Answer', text: `$v_{${level}} = ${show(v, 3).tex}\\,\\text{m/s}$` },
      ],
      explanation: 'The ground-state speed, about 2.2 × 10⁶ m/s, is less than 1% of the speed of light, so the electron can be treated without relativity.',
      exact: v,
      sig: 3,
      unit: 'm/s',
      errors: [
        { value: (E * E) / (EPS0 * level * H), mistake: 'Left out the 2', why: 'vₙ = e²/(2ε₀nh).', misconceptionId: 'speed-no-2' },
        ...(level > 1 ? [{ value: (E * E * level) / (2 * EPS0 * H), mistake: 'Took the speed to grow with n', why: 'The speed falls as 1/n.', misconceptionId: 'speed-grows-n' }] : []),
        { value: (E * E) / (2 * EPS0 * level * H * H), mistake: 'Squared h', why: 'Only e is squared in vₙ = e²/(2ε₀nh).', misconceptionId: 'speed-h-squared' },
      ],
    });
  },
  verify: (q) => {
    const [level] = readNumbers(q.prompt);
    return agrees(q, orbit(level!).speed);
  },
};

type Quantity = 'radius' | 'speed' | 'angularMomentum';
const NAME: Record<Quantity, string> = { radius: 'radius of its orbit', speed: 'speed of the electron', angularMomentum: 'angular momentum of the electron' };
const POWER: Record<Quantity, number> = { radius: 2, speed: -1, angularMomentum: 1 };

/** What a jump from one orbit to another does to the radius, the speed or the angular momentum. */
export const bohrChange: Template<McqQuestion> = {
  id: `${CHAPTER}.bohr-change`,
  chapterId: CHAPTER,
  conceptId: 'bohr-orbits',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const quantity = rng.pick(['radius', 'speed', 'angularMomentum'] as const);
    const [n1, n2] = rng.pick([
      [1, 2],
      [1, 3],
      [2, 4],
      [2, 6],
      [3, 6],
      [2, 1],
      [3, 1],
      [4, 2],
    ] as const);
    const ratio = n2 / n1;
    const factor = ratio ** POWER[quantity];
    const errors =
      quantity === 'radius'
        ? [
            { value: change(ratio), mistake: 'Took the radius as proportional to n', why: 'rₙ ∝ n².', misconceptionId: 'radius-proportional-n', key: true as const },
            { value: change(1 / (ratio * ratio)), mistake: 'Took the radius to shrink as n grows', why: 'Higher orbits are larger: rₙ ∝ n².', misconceptionId: 'radius-inverse-n' },
            { value: change(ratio ** 3), mistake: 'Used n³', why: 'n³ is how the time for one orbit changes, not the radius.', misconceptionId: 'radius-period-confused' },
          ]
        : quantity === 'speed'
          ? [
              { value: change(ratio), mistake: 'Took the speed to grow with n', why: 'vₙ ∝ 1/n: outer orbits are slower.', misconceptionId: 'speed-grows-n', key: true as const },
              { value: change(1 / (ratio * ratio)), mistake: 'Used 1/n²', why: 'It is the energy that goes as 1/n²; the speed goes as 1/n.', misconceptionId: 'speed-inverse-square' },
              { value: change(1), mistake: 'Took the speed to be the same in every orbit', why: 'The Coulomb pull is weaker farther out, so the electron moves more slowly.', misconceptionId: 'speed-same' },
            ]
          : [
              { value: change(ratio * ratio), mistake: 'Used n²', why: 'L = nh/2π: it grows in equal steps.', misconceptionId: 'L-proportional-n2', key: true as const },
              { value: change(1), mistake: 'Took L to be fixed', why: 'Each orbit has its own L = nh/2π.', misconceptionId: 'L-same' },
              { value: change(1 / ratio), mistake: 'Took L to fall as n grows', why: 'L = nh/2π is proportional to n.', misconceptionId: 'L-same' },
            ];
    const law = quantity === 'radius' ? 'rₙ ∝ n²' : quantity === 'speed' ? 'vₙ ∝ 1/n' : 'L = nh/2π ∝ n';
    return mcq(rng, {
      prompt: `In Bohr’s model, the electron of a hydrogen atom moves from the orbit n = ${n1} to the orbit n = ${n2}. What happens to the ${NAME[quantity]}?`,
      hints: [`Use ${law}.`],
      working: [{ title: 'Ratio', text: `With ${law}, the ${NAME[quantity]} changes by the factor (${n2}/${n1})${POWER[quantity] === 1 ? '' : POWER[quantity] === 2 ? '²' : '⁻¹'}.` }],
      explanation: 'Bohr’s model: radius ∝ n², speed ∝ 1/n, angular momentum ∝ n, energy ∝ −1/n².',
      correct: change(factor),
      errors,
    });
  },
  verify: (q) => {
    const [n1, n2] = readNumbers(q.prompt);
    const answer = q.options.find((o) => o.id === q.answer)!.text;
    const key: Quantity = /radius/.test(q.prompt) ? 'radius' : /speed/.test(q.prompt) ? 'speed' : 'angularMomentum';
    return answer === change(orbit(n2!)[key] / orbit(n1!)[key]);
  },
};

export const orbitDeBroglie: Template<NumericQuestion> = {
  id: `${CHAPTER}.orbit-debroglie`,
  chapterId: CHAPTER,
  conceptId: 'debroglie-orbits',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const level = rng.pick([1, 2, 3, 4] as const);
    const rn = level * level * A0_STATED;
    const lambda = (2 * Math.PI * rn) / level;
    return numeric({
      prompt: `In de Broglie’s picture, a whole number of electron wavelengths fits round each Bohr orbit. What is the de Broglie wavelength of the electron in the orbit n = ${level} of a hydrogen atom, in m? Use rₙ = n²r₁ with ${given('r1').replace('Take ', '').replace(/\.$/, '')}.`,
      hints: ['For the nth orbit, n wavelengths fit the circumference: 2πrₙ = nλ.', 'Find rₙ = n²r₁ first.'],
      working: [
        { title: 'Radius', text: `$r_{${level}} = ${level}^2\\times${TEX.r1}\\,\\text{m} = ${show(rn, 3).tex}\\,\\text{m}$` },
        { title: 'Standing wave', text: `$2\\pi r_n = n\\lambda \\Rightarrow \\lambda = \\dfrac{2\\pi\\times${show(rn, 3).tex}}{${level}}$` },
        { title: 'Answer', text: `$\\lambda = ${show(lambda, 3).tex}\\,\\text{m}$` },
      ],
      explanation: 'The wavelength grows in step with n (λ = 2πnr₁), since the circumference grows as n² and holds n waves.',
      exact: lambda,
      sig: 3,
      unit: 'm',
      errors: [
        ...(level > 1 ? [{ value: 2 * Math.PI * rn, mistake: 'Fitted one wavelength into the orbit', why: 'The nth orbit holds n wavelengths: 2πrₙ = nλ.', misconceptionId: 'debroglie-one-wave' }] : []),
        { value: rn / level, mistake: 'Used the radius instead of the circumference', why: 'The waves fit round the circumference 2πrₙ.', misconceptionId: 'debroglie-radius-not-circumference' },
        ...(level > 1 ? [{ value: (2 * Math.PI * A0_STATED) / level, mistake: 'Used r₁ for every orbit', why: 'The nth orbit has radius n²r₁.', misconceptionId: 'debroglie-r1-every-orbit' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [level] = readNumbers(q.prompt);
    return agrees(q, (precise(level!).deBroglieWavelength / precise(1).radius) * A0_STATED);
  },
};

export const orbitTemplates: Template[] = [orbitRadius, orbitNumber, orbitSpeed, angularMomentum, radiusFromConstants, speedFromConstants, bohrChange, orbitDeBroglie] as Template[];
