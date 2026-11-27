import type { NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, NAMES, n, agrees, numeric, readNumbers, show } from './kit';

/** Current and charge (concept `current`). Each verify re-reads the printed numbers and recomputes. */

const e = fact('e').value;

export const chargeTime: Template<NumericQuestion> = {
  id: `${CHAPTER}.charge-time`,
  chapterId: CHAPTER,
  conceptId: 'current',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const I = rng.pick([0.25, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 2, 2.5, 3]);
    const t = rng.pick([4, 5, 8, 10, 12, 20, 25]);
    const q = I * t;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} finds that ${n(q)} C of charge passes through a section of a heater lead in ${t} s, at a steady rate. What is the current?`,
      hints: ['Current is charge per unit time.', `Divide ${n(q)} C by ${t} s.`],
      working: [
        { title: 'Formula', text: '$I = \\dfrac{q}{t}$' },
        { title: 'Substitute', text: `$I = \\dfrac{${n(q)}\\,\\text{C}}{${t}\\,\\text{s}}$` },
        { title: 'Answer', text: `$I = ${show(I, 2).tex}\\,\\text{A}$` },
      ],
      explanation: 'One ampere is one coulomb per second, so dividing the charge by the time gives the current.',
      exact: I,
      sig: 2,
      unit: 'A',
      unitChoices: ['A', 'C', 'C s'],
      errors: [
        { value: q * t, mistake: 'Multiplied charge by time', why: 'Current is charge divided by time, not multiplied by it.', misconceptionId: 'current-is-charge' },
        { value: t / q, mistake: 'Divided time by charge', why: 'The charge goes on top: coulombs per second.', misconceptionId: 'current-is-charge' },
      ],
    });
  },
  verify: (question) => {
    const [q, t] = readNumbers(question.prompt);
    return agrees(question, q! / t!);
  },
};

export const electronCount: Template<NumericQuestion> = {
  id: `${CHAPTER}.electron-count`,
  chapterId: CHAPTER,
  conceptId: 'current',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const I = rng.pick([0.32, 0.48, 0.64, 0.8, 1.6, 2.4]);
    const t = rng.pick([5, 10, 20, 25, 50]);
    const count = (I * t) / e;
    return numeric({
      prompt: `A wire carries a steady current of ${I} A for ${t} s. How many electrons pass a cross-section of the wire in that time? Take $e = 1.6\\times10^{-19}$ C.`,
      hints: ['First find the charge, q = It.', 'Each electron carries charge e, so divide q by e.'],
      working: [
        { title: 'Charge', text: `$q = It = ${I}\\times${t} = ${n(I * t, 3)}\\,\\text{C}$` },
        { title: 'Number', text: `$N = \\dfrac{q}{e} = \\dfrac{${n(I * t, 3)}}{1.6\\times10^{-19}}$` },
        { title: 'Answer', text: `$N = ${show(count, 2).tex}$` },
      ],
      explanation: 'The charge that passes is shared out in packets of e, so the number of electrons is the charge divided by e.',
      conventions: ['Give the answer to 2 significant figures, as a pure number.'],
      exact: count,
      sig: 2,
      unit: '1',
      errors: [
        { value: I * t * e, mistake: 'Multiplied the charge by e', why: 'Each electron carries e, so the count is q divided by e.', misconceptionId: 'electron-count-inverted' },
        { value: I / e, mistake: 'Left out the time', why: 'The current is charge per second; the charge in the whole time is It.', misconceptionId: 'current-is-charge' },
      ],
    });
  },
  verify: (question) => {
    const [I, t, charge] = readNumbers(question.prompt);
    return agrees(question, (I! * t!) / charge!);
  },
};

export const currentTemplates = [chargeTime, electronCount] as Template[];
