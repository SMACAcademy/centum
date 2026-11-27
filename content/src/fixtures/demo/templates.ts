import type { ExamTag, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { mcqFromErrors, type Template } from '@centum/generators';

/** Test-only demo templates (centum-fixture). Physics is correct: steady speed v = d / t. */

const base = { chapterId: 'phy12-99', conceptId: 'speed', learningStage: 'foundation' as LearningStage, exams: ['cbse11'] as ExamTag[], marks: 1 };

function numbers(prompt: string): { d: number; t: number } {
  return { d: Number(/(\d+) m\b/.exec(prompt)?.[1]), t: Number(/(\d+) s\b/.exec(prompt)?.[1]) };
}

export const speedNumeric: Template<NumericQuestion> = {
  ...base,
  id: 'phy12-99.speed-numeric',
  kind: 'numeric',
  difficulty: 'easy',
  version: 1,
  generate(rng) {
    const v = rng.int(10, 40);
    const t = rng.pick([4, 5, 6, 8, 10, 12]);
    const d = v * t;
    return {
      prompt: `A cyclist rides ${d} m in ${t} s at a steady speed. What is the speed?`,
      conventions: ['Give the answer in m/s to 2 significant figures.'],
      hints: ['Speed is distance travelled per unit time.', `Divide ${d} by ${t}.`],
      working: [
        { title: 'Formula', text: '$v = \\dfrac{d}{t}$' },
        { title: 'Substitute', text: `$v = \\dfrac{${d}\\,\\text{m}}{${t}\\,\\text{s}}$` },
        { title: 'Answer', text: `$v = ${v}\\,\\text{m/s}$` },
      ],
      explanation: 'At a steady speed the same distance is covered in every second, so dividing the total distance by the total time gives the speed.',
      answer: v,
      exact: v,
      display: String(v),
      unit: 'm/s',
      sigFigs: 2,
      errors: [
        { value: t / d, mistake: 'Divided time by distance', why: 'Speed is distance per unit time, so the distance goes on top.', misconceptionId: 'speed-inverted' },
        { value: d * t, mistake: 'Multiplied distance by time', why: 'Metres times seconds is not a speed.', misconceptionId: 'speed-product' },
      ],
    };
  },
  verify: (q) => {
    const { d, t } = numbers(q.prompt);
    return Math.abs(q.answer - d / t) < 1e-9;
  },
};

export const speedMcq: Template<McqQuestion> = {
  ...base,
  id: 'phy12-99.speed-mcq',
  kind: 'mcq',
  difficulty: 'easy',
  version: 1,
  generate(rng) {
    const v = rng.int(10, 40);
    const t = rng.pick([4, 5, 8, 10]);
    const d = v * t;
    const built = mcqFromErrors(rng, `${v} m/s`, [
      { value: `${d * t} m/s`, mistake: 'Multiplied distance by time', why: 'Metres times seconds is not a speed.', misconceptionId: 'speed-product', key: true },
      { value: `${d + t} m/s`, mistake: 'Added distance and time', why: 'Metres and seconds cannot be added.', misconceptionId: 'speed-sum' },
      { value: `${2 * v} m/s`, mistake: 'Doubled the speed', why: 'Nothing in the question doubles the speed.', misconceptionId: 'speed-double' },
      { value: `${d - t} m/s`, mistake: 'Subtracted time from distance', why: 'Metres and seconds cannot be subtracted.', misconceptionId: 'speed-difference' },
    ]);
    return {
      prompt: `A runner covers ${d} m in ${t} s at a steady speed. What is the speed?`,
      conventions: [],
      hints: ['Speed is distance travelled per unit time.'],
      working: [{ title: 'Use v = d/t', text: `$v = \\dfrac{${d}}{${t}} = ${v}\\,\\text{m/s}$` }],
      explanation: 'Distance divided by time gives the speed.',
      ...built,
    };
  },
  verify: (q) => {
    const { d, t } = numbers(q.prompt);
    return q.options.find((o) => o.id === q.answer)?.text === `${d / t} m/s`;
  },
};

export const templates: Template[] = [speedNumeric as Template, speedMcq as Template];
