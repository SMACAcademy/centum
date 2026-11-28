import type { McqQuestion } from '@centum/content-schema';
import { parseNumber } from '@centum/units';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, answerText, mcq, readNumbers, show } from './kit';

/** Sources of electromagnetic waves (concept `em-sources`). */

/** Each source with believable powers of ten for its frequency. */
const OSCILLATORS: { text: string; powers: number[] }[] = [
  { text: 'An electronic oscillator drives a charge to and fro along a short wire', powers: [6, 7, 8, 10, 11] },
  { text: 'The electrons in a transmitting aerial surge to and fro', powers: [6, 7, 8] },
  { text: 'An ion in a crystal vibrates about its site', powers: [12, 13] },
];
const MANTISSAS = [1.5, 2, 2.5, 3, 4, 5, 6, 8];

const hz = (x: number) => `${show(x, 2).display} Hz`;

export const sourceFrequency: Template<McqQuestion> = {
  id: `${CHAPTER}.source-frequency`,
  chapterId: CHAPTER,
  conceptId: 'em-sources',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const source = rng.pick(OSCILLATORS);
    const f = rng.pick(MANTISSAS) * 10 ** rng.pick(source.powers);
    const who = source.text;
    return mcq(
      rng,
      {
        prompt: `${who} with a frequency of $${show(f, 2).tex}$ Hz. What is the frequency of the electromagnetic waves it radiates?`,
        hints: ['An oscillating charge makes fields that oscillate at its own rate.'],
        working: [{ title: 'Same frequency', text: `The wave’s fields go through one cycle for each cycle of the charge, so the wave has frequency $${show(f, 2).tex}\\,\\text{Hz}$.` }],
        explanation: 'The frequency of the wave equals the frequency of the oscillating source; the energy it carries comes from the source.',
        correct: hz(f),
        errors: [
          { value: hz(2 * f), mistake: 'Doubled the frequency', why: 'The charge passes its mean position twice a cycle, but the fields still repeat once per cycle.', misconceptionId: 'frequency-doubled', key: true },
          { value: hz(f / 2), mistake: 'Halved the frequency', why: 'One cycle of the charge gives one cycle of the wave, not half.', misconceptionId: 'frequency-halved' },
          { value: hz(f / (2 * Math.PI)), mistake: 'Divided by 2π', why: 'The number given is the frequency ν itself, not the angular frequency ω.', misconceptionId: 'angular-as-frequency' },
        ],
      },
      { correct: f, of: (text) => parseNumber(text)?.value ?? NaN },
    );
  },
  verify: (q) => {
    const given = readNumbers(q.prompt)[0];
    const picked = parseNumber(answerText(q) ?? '')?.value;
    return given !== undefined && picked !== undefined && Math.abs(picked - given) <= 0.01 * given;
  },
};

export const sourceTemplates = [sourceFrequency] as Template[];
