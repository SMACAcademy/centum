import type { NumericQuestion } from '@centum/content-schema';
import { forceBetweenWires } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, MU0, NAMES, agrees, numeric, readNumbers, show, sig3 } from './kit';

/**
 * Forces between parallel currents (concept `parallel-currents`, reprint 4.8). Each answer is re-found with
 * @centum/em-sim's forceBetweenWires: wire 2 sits in the numerically integrated field of wire 1 and F = I₂ L × B₁.
 */

const K2 = MU0 / (2 * Math.PI);

export const parallelForce: Template<NumericQuestion> = {
  id: `${CHAPTER}.parallel-force`,
  chapterId: CHAPTER,
  conceptId: 'parallel-currents',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const d = rng.pick([2, 4, 5, 10, 15, 20, 25]);
    const I1 = rng.pick([2, 3, 4, 5, 6, 10, 12, 15, 20]);
    const I2 = rng.pick([2, 3, 4, 5, 6, 10, 12, 15, 20]);
    const same = rng.bool();
    const f = (K2 * I1 * I2) / (d / 100);
    const thing = rng.pick(['Two long straight parallel wires', 'Two long parallel cables', 'Two long straight parallel conductors']);
    return numeric({
      prompt: `${thing} ${d} cm apart carry currents of ${I1} A and ${I2} A ${same ? 'in the same direction' : 'in opposite directions'}. Find the size of the force on each metre of either wire.`,
      conventions: ['Take μ₀ = 4π × 10⁻⁷ T m/A.', ...sig3('N/m')],
      hints: ['Each wire sits in the field μ₀I/2πd of the other.', 'Force per metre: f = μ₀I₁I₂/2πd, with d in metres.'],
      working: [
        { title: 'Formula', text: '$f = \\dfrac{\\mu_0 I_1 I_2}{2\\pi d}$' },
        { title: 'Substitute', text: `$f = \\dfrac{2\\times10^{-7}\\times${I1}\\times${I2}}{${d / 100}}$` },
        { title: 'Answer', text: `$f = ${show(f, 3).tex}\\,\\text{N/m}$, ${same ? 'pulling the wires together (attraction)' : 'pushing them apart (repulsion)'}` },
      ],
      explanation: 'The two wires feel equal and opposite forces, as Newton’s third law needs, even when the currents differ. Like currents attract and unlike ones repel.',
      exact: f,
      sig: 3,
      unit: 'N/m',
      errors: [
        { value: (K2 * I1 * I2) / (d / 100) ** 2, mistake: 'Divided by d²', why: 'The field of a long wire falls as 1/d, so the force per metre does too.', misconceptionId: 'parallel-d-squared' },
        { value: f / 2, mistake: 'Used μ₀/4π in place of μ₀/2π', why: 'The field of each long wire is μ₀I/2πd.', misconceptionId: 'parallel-missing-2' },
      ],
    });
  },
  verify: (q) => {
    const [d, I1, I2] = readNumbers(q.prompt);
    const sign = q.prompt.includes('same direction') ? 1 : -1;
    const r = forceBetweenWires({ I1: I1!, I2: sign * I2!, d: d! / 100, length: 1 });
    return r.attractive === (sign > 0) && agrees(q, r.perLength);
  },
};

export const threeWires: Template<NumericQuestion> = {
  id: `${CHAPTER}.three-wires`,
  chapterId: CHAPTER,
  conceptId: 'parallel-currents',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const d = rng.pick([2, 4, 5, 10]);
    const IA = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const IB = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const IC = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    // Directions relative to B: +1 the same way as B's current, −1 the opposite way.
    const sA = rng.pick([1, -1]);
    const sC = rng.pick([1, -1]);
    const fA = (K2 * IA * IB) / (d / 100);
    const fC = (K2 * IC * IB) / (d / 100);
    // +x points from A towards C. Same direction attracts: A pulls B towards A (−x), C pulls B towards C (+x).
    const net = -sA * fA + sC * fC;
    if (Math.abs(net) < 0.15 * Math.max(fA, fC)) return null;
    const how = (s: number) => (s > 0 ? 'the same direction as B' : 'the opposite direction to B');
    const who = rng.pick(NAMES);
    const towards = net < 0 ? 'A' : 'C';
    return numeric({
      prompt: `In ${who}’s model of a busbar, three long straight parallel wires A, B and C lie in one plane, with B between A and C and ${d} cm from each. B carries ${IB} A; A carries ${IA} A in ${how(sA)}, and C carries ${IC} A in ${how(sC)}. Find the size of the net force on each metre of wire B.`,
      conventions: ['Take μ₀ = 4π × 10⁻⁷ T m/A.', ...sig3('N/m')],
      hints: ['Find the force per metre on B from A and from C separately: μ₀I₁I₂/2πd.', 'Like currents attract and unlike repel: decide each force’s direction along the line before adding.'],
      working: [
        { title: 'From A', text: `$f_A = \\dfrac{2\\times10^{-7}\\times${IA}\\times${IB}}{${d / 100}} = ${show(fA, 3).tex}\\,\\text{N/m}$, towards ${sA > 0 ? 'A' : 'C'}` },
        { title: 'From C', text: `$f_C = \\dfrac{2\\times10^{-7}\\times${IC}\\times${IB}}{${d / 100}} = ${show(fC, 3).tex}\\,\\text{N/m}$, towards ${sC > 0 ? 'C' : 'A'}` },
        { title: 'Net', text: `${(sA > 0) === (sC > 0) ? 'Opposite directions: subtract' : 'The same direction: add'}. $f = ${show(Math.abs(net), 3).tex}\\,\\text{N/m}$, towards ${towards}` },
      ],
      explanation: 'Forces from the two neighbours act along the same line, so they add or cancel with their directions taken into account.',
      exact: Math.abs(net),
      sig: 3,
      unit: 'N/m',
      errors: [
        { value: (sA > 0) === (sC > 0) ? fA + fC : Math.abs(fA - fC), mistake: (sA > 0) === (sC > 0) ? 'Added the two forces' : 'Subtracted the two forces', why: 'Work out each force’s direction from attract-or-repel first.', misconceptionId: 'net-force-added' },
        { value: Math.abs(net) / 2, mistake: 'Used μ₀/4π in place of μ₀/2π', why: 'Each long wire’s field is μ₀I/2πd.', misconceptionId: 'parallel-missing-2' },
      ],
    });
  },
  verify: (q) => {
    const [d, IB, IA, IC] = readNumbers(q.prompt);
    const sA = /A carries [\d.]+ A in the same direction/.test(q.prompt) ? 1 : -1;
    const sC = /C carries [\d.]+ A in the same direction/.test(q.prompt) ? 1 : -1;
    // A at x = 0 and B at x = d: forceBetweenWires gives the force on B directly. C at x = 2d is B's other side:
    // the force on B from a wire at +d is the mirror image of the force from a wire at −d.
    const fromA = forceBetweenWires({ I1: sA * IA!, I2: IB!, d: d! / 100, length: 1 }).F[0];
    const fromC = -forceBetweenWires({ I1: sC * IC!, I2: IB!, d: d! / 100, length: 1 }).F[0];
    return agrees(q, Math.abs(fromA + fromC));
  },
};

export const wireTemplates = [parallelForce, threeWires] as Template[];
