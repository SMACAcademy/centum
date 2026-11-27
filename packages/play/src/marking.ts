import type { ArQuestion, CommonError, LongQuestion, MarkResult, McqQuestion, NumericQuestion, OrderQuestion, Question, Response } from '@centum/content-schema';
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
  }
}

function zero(q: Question): MarkResult {
  return { correct: false, score: 0, maxScore: q.marks };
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

/** One unit in the last digit the display shows, including displays like "3.2 × 10^-4". */
function lastDigit(display: string): number {
  const mantissa = /^[+-]?(\d*)(?:\.(\d+))?/.exec(display.trim().replace(/[−–]/g, '-'));
  const decimals = mantissa?.[2]?.length ?? 0;
  const exponent = /(?:[eE]|10\s*\^\s*\(?)\s*([+-−]?\d+)/.exec(display)?.[1]?.replace('−', '-');
  return 10 ** ((exponent ? Number(exponent) : 0) - decimals);
}

/** max(rel × |answer|, abs, one in the last digit of the display); rel defaults to 1% (house rules §5). */
export function toleranceFor(q: NumericQuestion): number {
  const rel = q.tolerance?.rel ?? PLAY_CONFIG.defaultRelTolerance;
  return Math.max(rel * Math.abs(q.answer), q.tolerance?.abs ?? 0, lastDigit(q.display));
}

export function markNumeric(q: NumericQuestion, r: Extract<Response, { kind: 'numeric' }>): MarkResult {
  const parsed = parseNumber(r.text);
  if (!parsed) return { correct: false, score: 0, maxScore: q.marks, unreadable: true };
  const tol = toleranceFor(q);
  const near = (target: number, value: number) => Math.abs(value - target) <= Math.max(tol, PLAY_CONFIG.defaultRelTolerance * Math.abs(target)) + 1e-12;
  const valueRight = Math.abs(parsed.value - q.answer) <= tol + 1e-12;

  if (q.unitChoices) {
    const unit = (r.unit ?? parsed.unitText).trim();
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
  const feedback = feedbackOf(q.errors, (v) => near(v, parsed.value));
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

export function markLong(q: LongQuestion, r: Extract<Response, { kind: 'long' }>): MarkResult {
  const ticked = new Set(r.ticked.filter((i) => Number.isInteger(i) && i >= 0 && i < q.model.length));
  const score = [...ticked].reduce((s, i) => s + (q.model[i]?.marks ?? 0), 0);
  const maxScore = q.model.reduce((s, m) => s + m.marks, 0);
  return { correct: score >= PLAY_CONFIG.longPassFraction * maxScore - 1e-9, score, maxScore };
}
