import type { CommonError, McqQuestion, NumericQuestion, OptionId } from '@centum/content-schema/lite';
import { HARNESS_DEFAULTS, makeRng } from '@centum/generators';
import { numberText } from '@centum/play';

/**
 * A numeric question shown as a multiple-choice one (Phase B Ruling 3: only in exam papers). The wrong options are the
 * question's own named mistakes, so a wrong pick still says which mistake it was.
 */

/** The id suffix of a numeric question's MCQ twin. */
export const MCQ_SUFFIX = '~mcq';

const OPTION_IDS: readonly OptionId[] = ['a', 'b', 'c', 'd'];

/** The id of the question a twin was made from (the id itself for any other question). */
export function baseQuestionId(id: string): string {
  return id.endsWith(MCQ_SUFFIX) ? id.slice(0, -MCQ_SUFFIX.length) : id;
}

/** A value with its unit, as Feedback writes a numeric answer: no unit for a dimensionless '1'. */
function withUnit(text: string, unit: string): string {
  return unit && unit !== '1' ? `${text} ${unit}` : text;
}

/** The misconception id of the power-of-ten slip added when a question names only two mistakes. */
export const POWER_OF_TEN = 'power-of-ten';

function powerOfTenSlip(factor: number, value: number): CommonError<number> {
  return {
    value,
    mistake: 'A power of ten slipped',
    why:
      factor > 1
        ? 'This is ten times the right value. Check the decimal point, each unit prefix (such as milli- or kilo-) and each power of ten.'
        : 'This is a tenth of the right value. Check the decimal point, each unit prefix (such as milli- or kilo-) and each power of ten.',
    misconceptionId: POWER_OF_TEN,
  };
}

/** True when two shown values are closer than the harness's option gap (house rules §6: 3%). */
function tooClose(a: number, b: number): boolean {
  const scale = Math.max(Math.abs(a), Math.abs(b));
  return scale === 0 || Math.abs(a - b) / scale < HARNESS_DEFAULTS.minOptionGap;
}

/**
 * The MCQ twin of a numeric question, or null when fewer than three of its mistakes can be told apart from the answer
 * and from each other. A wrong value is dropped when, at the question's significant figures (3 when it gives none),
 * it shows the same text as the answer or as an option already taken, or sits within 3% of either. Key mistakes are
 * taken first. The same question id always gives the same options in the same order.
 */
export function numericAsMcq(q: NumericQuestion): McqQuestion | null {
  const sig = q.sigFigs ?? 3;
  const rng = makeRng(`${q.id}${MCQ_SUFFIX}`);
  const right = { text: withUnit(q.display, q.unit), value: q.answer };

  const candidates = q.errors
    .filter((e) => Number.isFinite(e.value))
    .map((e) => {
      const shown = numberText(e.value, sig);
      return { error: e, text: withUnit(shown.display, q.unit), value: shown.value };
    });
  const ordered = [...rng.shuffle(candidates.filter((c) => c.error.key === true)), ...rng.shuffle(candidates.filter((c) => c.error.key !== true))];

  const chosen: typeof candidates = [];
  const fits = (c: { text: string; value: number }) => ![right, ...chosen].some((t) => t.text === c.text || tooClose(t.value, c.value));
  for (const c of ordered) {
    if (chosen.length === 3) break;
    if (fits(c)) chosen.push(c);
  }
  if (chosen.length < 2) return null;
  // Most numeric questions name two mistakes; the third option is then a power-of-ten slip of the answer.
  if (chosen.length === 2) {
    for (const factor of rng.shuffle([10, 0.1])) {
      const shown = numberText(q.answer * factor, sig);
      const slip = { error: powerOfTenSlip(factor, shown.value), text: withUnit(shown.display, q.unit), value: shown.value };
      if (fits(slip)) {
        chosen.push(slip);
        break;
      }
    }
    if (chosen.length < 3) return null;
  }
  // An MCQ names a key mistake (harness rule key-mistake-shown): the first named one, when the question marks none.
  if (!chosen.some((c) => c.error.key === true)) chosen[0] = { ...chosen[0]!, error: { ...chosen[0]!.error, key: true } };

  const shown = rng.shuffle<{ text: string; error: CommonError<number> | null }>([{ text: right.text, error: null }, ...chosen.map((c) => ({ text: c.text, error: c.error }))]);
  const options: McqQuestion['options'] = [];
  const errors: CommonError<OptionId>[] = [];
  let answer: OptionId = 'a';
  shown.forEach((s, i) => {
    const id = OPTION_IDS[i] as OptionId;
    options.push({ id, text: s.text });
    if (s.error === null) answer = id;
    else {
      const { mistake, why, misconceptionId, key } = s.error;
      errors.push(key === true ? { value: id, mistake, why, misconceptionId, key } : { value: id, mistake, why, misconceptionId });
    }
  });

  return {
    id: `${q.id}${MCQ_SUFFIX}`,
    templateId: q.templateId,
    chapterId: q.chapterId,
    conceptId: q.conceptId,
    kind: 'mcq',
    difficulty: q.difficulty,
    learningStage: q.learningStage,
    exams: q.exams,
    marks: q.marks,
    prompt: q.prompt,
    ...(q.figure ? { figure: q.figure } : {}),
    ...caseOf(q),
    conventions: q.conventions,
    hints: q.hints,
    working: q.working,
    explanation: q.explanation,
    options,
    answer,
    errors,
  };
}

/** A case study the question belongs to (W2 adds `case` to every question), carried over to its twin. */
function caseOf(q: NumericQuestion): Record<string, unknown> {
  const c = (q as unknown as { case?: unknown }).case;
  return c === undefined ? {} : { case: c };
}
