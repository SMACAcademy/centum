import type {
  ArQuestion,
  CommonError,
  IntegerQuestion,
  LongQuestion,
  MarkResult,
  MatchQuestion,
  McqQuestion,
  MultiQuestion,
  NumericQuestion,
  OrderQuestion,
  Question,
  Response,
  StatementsQuestion,
} from '@centum/content-schema';
import { parseNumber } from '@centum/units';
import { PLAY_CONFIG } from './config';

/** Marks a response (ported in structure from CA_Foundation src/play/marking.ts; science kinds and units added). */
export function mark(q: Question, r: Response): MarkResult {
  if (r.kind === 'timeout' || r.kind === 'skip' || r.kind !== q.kind) return zero(q);
  switch (q.kind) {
    case 'mcq':
      return markMcq(q, r as Extract<Response, { kind: 'mcq' }>);
    case 'ar':
      return markAr(q, r as Extract<Response, { kind: 'ar' }>);
    case 'numeric':
      return markNumeric(q, r as Extract<Response, { kind: 'numeric' }>);
    case 'order':
      return markOrder(q, r as Extract<Response, { kind: 'order' }>);
    case 'long':
      return markLong(q, r as Extract<Response, { kind: 'long' }>);
    case 'integer':
      return markInteger(q, r as Extract<Response, { kind: 'integer' }>);
    case 'statements':
      return markStatements(q, r as Extract<Response, { kind: 'statements' }>);
    case 'match':
      return markMatch(q, r as Extract<Response, { kind: 'match' }>);
    case 'multi':
      return markMulti(q, r as Extract<Response, { kind: 'multi' }>);
  }
}

/**
 * The most a question can score in practice: its marks, except a long answer (its model points' marks, which the
 * rules make equal) and a multi-correct question (one for each correct option, as markMulti scores it).
 */
export function maxScoreOf(q: Question): number {
  if (q.kind === 'multi') return q.answer.length;
  if (q.kind === 'long') return q.model.reduce((s, m) => s + m.marks, 0);
  return q.marks;
}

function zero(q: Question): MarkResult {
  return { correct: false, score: 0, maxScore: maxScoreOf(q) };
}

function feedbackOf<V>(errors: CommonError<V>[], match: (v: V) => boolean): MarkResult['feedback'] {
  const e = errors.find((x) => match(x.value));
  return e ? { mistake: e.mistake, why: e.why, misconceptionId: e.misconceptionId } : undefined;
}

function choice<V>(q: { marks: number; answer: V; errors: CommonError<V>[] }, picked: V): MarkResult {
  if (picked === q.answer) return { correct: true, score: q.marks, maxScore: q.marks };
  const feedback = feedbackOf(q.errors, (v) => v === picked);
  return feedback ? { correct: false, score: 0, maxScore: q.marks, feedback } : { correct: false, score: 0, maxScore: q.marks };
}

export function markMcq(q: McqQuestion, r: Extract<Response, { kind: 'mcq' }>): MarkResult {
  return choice(q, r.option);
}

export function markAr(q: ArQuestion, r: Extract<Response, { kind: 'ar' }>): MarkResult {
  return choice(q, r.option);
}

/** max(rel × |answer|, abs, one in the last digit of the display); rel defaults to 1% (house rules §5). */
export function toleranceFor(q: NumericQuestion): number {
  const rel = q.tolerance?.rel ?? PLAY_CONFIG.defaultRelTolerance;
  return Math.max(rel * Math.abs(q.answer), q.tolerance?.abs ?? 0, parseNumber(q.display)?.lastPlace ?? 0);
}

const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** A unit with its powers written plainly, so m/s², m/s^2, m/s^{2} and m/s2 compare equal. */
function plainUnit(unit: string): string {
  return unit
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => String(RAISED.indexOf(c)))
    .replace(/[⁻−–]/g, '-')
    .replace(/[\s^{}()⁺]/g, '');
}

export function markNumeric(q: NumericQuestion, r: Extract<Response, { kind: 'numeric' }>): MarkResult {
  const parsed = parseNumber(r.text);
  if (!parsed) return { correct: false, score: 0, maxScore: q.marks, unreadable: true };
  const tol = toleranceFor(q);
  const valueRight = Math.abs(parsed.value - q.answer) <= tol + 1e-12;

  if (q.unitChoices) {
    const unit = r.unit !== undefined ? r.unit.trim() : q.unitChoices.find((u) => plainUnit(u) === plainUnit(parsed.unitText));
    if (!unit) return { correct: false, score: 0, maxScore: q.marks, unreadable: true, ask: 'Choose a unit for your answer.' };
    if (valueRight && unit !== q.unit) {
      return { correct: false, score: 0, maxScore: q.marks, feedback: { mistake: 'Wrong unit', why: `The quantity asked for is measured in ${q.unit}.`, misconceptionId: 'unit' } };
    }
  }
  if (valueRight) {
    if (q.sigFigs !== undefined && parsed.digits > q.sigFigs) {
      return {
        correct: true,
        score: q.marks,
        maxScore: q.marks,
        feedback: { mistake: `Round to ${q.sigFigs} significant figures`, why: 'The answer cannot be more precise than the data it comes from.', misconceptionId: 'sig-figs' },
      };
    }
    return { correct: true, score: q.marks, maxScore: q.marks };
  }
  // A mistake is named only when the answer sits near that mistake's own value (1% of it, or half the last digit typed).
  const near = (v: number) => Math.abs(parsed.value - v) <= Math.max(PLAY_CONFIG.defaultRelTolerance * Math.abs(v), parsed.lastPlace / 2) + 1e-12;
  const feedback = feedbackOf(q.errors, near);
  return feedback ? { correct: false, score: 0, maxScore: q.marks, feedback } : { correct: false, score: 0, maxScore: q.marks };
}

export function markOrder(q: OrderQuestion, r: Extract<Response, { kind: 'order' }>): MarkResult {
  const first = q.answer.findIndex((id, i) => r.ids[i] !== id);
  if (first === -1 && r.ids.length === q.answer.length) return { correct: true, score: q.marks, maxScore: q.marks };
  const at = first === -1 ? q.answer.length : first;
  const misplaced = r.ids[at];
  const listed = feedbackOf(q.errors, (v) => v === misplaced);
  const expected = q.items.find((i) => i.id === q.answer[at])?.text ?? '';
  return {
    correct: false,
    score: 0,
    maxScore: q.marks,
    feedback: listed ?? { mistake: `Step ${at + 1} is out of order`, why: `Step ${at + 1} should be: ${expected}`, misconceptionId: 'order' },
  };
}

/** A whole number, with an optional sign (a typed minus or the minus sign −), and nothing else. */
const WHOLE_NUMBER = /^[+\-−]?\d+$/;
export const INTEGER_ASK = 'Type a whole number, such as 12.';

/** Exact after trimming. Text that is not a whole number is not counted: the learner is asked again. */
export function markInteger(q: IntegerQuestion, r: Extract<Response, { kind: 'integer' }>): MarkResult {
  const text = r.text.trim();
  if (!WHOLE_NUMBER.test(text)) return { correct: false, score: 0, maxScore: q.marks, unreadable: true, ask: INTEGER_ASK };
  const value = Number(text.replace('−', '-'));
  return choice(q, value);
}

export function markStatements(q: StatementsQuestion, r: Extract<Response, { kind: 'statements' }>): MarkResult {
  return choice(q, r.option);
}

export function markMatch(q: MatchQuestion, r: Extract<Response, { kind: 'match' }>): MarkResult {
  return choice(q, r.option);
}

export const MULTI_ASK = 'Choose at least one option.';

/**
 * Correct is the exact set. The score is the number of correct options chosen when no wrong one is chosen, else 0,
 * out of the number of correct options. The named mistake is a chosen wrong option's, or else a missed right one's.
 */
export function markMulti(q: MultiQuestion, r: Extract<Response, { kind: 'multi' }>): MarkResult {
  const chosen = new Set(r.options);
  const maxScore = q.answer.length;
  if (chosen.size === 0) return { correct: false, score: 0, maxScore, unreadable: true, ask: MULTI_ASK };
  const right = new Set(q.answer);
  const wrong = [...chosen].filter((id) => !right.has(id));
  const missed = q.answer.filter((id) => !chosen.has(id));
  if (wrong.length === 0 && missed.length === 0) return { correct: true, score: maxScore, maxScore };
  const score = wrong.length > 0 ? 0 : maxScore - missed.length;
  const feedback = feedbackOf(q.errors, (v) => wrong.includes(v)) ?? feedbackOf(q.errors, (v) => missed.includes(v));
  return feedback ? { correct: false, score, maxScore, feedback } : { correct: false, score, maxScore };
}

export function markLong(q: LongQuestion, r: Extract<Response, { kind: 'long' }>): MarkResult {
  const ticked = new Set(r.ticked.filter((i) => Number.isInteger(i) && i >= 0 && i < q.model.length));
  const score = [...ticked].reduce((s, i) => s + (q.model[i]?.marks ?? 0), 0);
  const maxScore = q.model.reduce((s, m) => s + m.marks, 0);
  return { correct: score >= PLAY_CONFIG.longPassFraction * maxScore - 1e-9, score, maxScore };
}
