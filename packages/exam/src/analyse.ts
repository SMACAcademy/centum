import type { CommonError, MarkResult, Question, Response } from '@centum/content-schema/lite';
import { mark } from '@centum/play';
import { isAnswered, type Attempt } from './attempt';
import { MULTI_MARKS, TYPED_KINDS, budgetMs, type ExamPattern, type SectionSpec } from './patterns';

/**
 * Scoring and analysing a finished attempt (ported from QuantMaster's analyseAttempt and advise in
 * src/mock/mockEngine.js), with Phase B's marking (Ruling 5) and time budget (Ruling 6).
 */

export type RowStatus = 'correct' | 'wrong' | 'unanswered';

export interface AnalysisRow {
  index: number;
  question: Question;
  section: string;
  status: RowStatus;
  response: Response | null;
  /** Exam marks: positive, zero or negative. */
  marks: number;
  timeMs: number;
  /** The practice marker's result (for the attempt event and mastery); null when unanswered. */
  result: MarkResult | null;
}

export interface GroupScore {
  key: string;
  count: number;
  attempted: number;
  correct: number;
  score: number;
  maxScore: number;
  timeMs: number;
}

export interface Analysis {
  total: number;
  attempted: number;
  correct: number;
  wrong: number;
  unanswered: number;
  score: number;
  maxScore: number;
  /** Marks taken away by wrong answers, as a positive number. */
  lost: number;
  /** Right answers as a whole-number percentage of those attempted. */
  accuracy: number;
  usedMs: number;
  budgetMs: number;
  averageMs: number;
  rows: AnalysisRow[];
  sections: GroupScore[];
  chapters: GroupScore[];
  /** Wrong after more than one budget of time, longest first. */
  skipNextTime: AnalysisRow[];
  /** Easy questions left unanswered. */
  missedEasy: AnalysisRow[];
  advice: string[];
}

const round2 = (value: number) => Math.round(value * 100) / 100;

/**
 * A multi-correct answer (W2's kind; written against its interface until it merges): correct only for the exact set;
 * the practice score is the right options ticked when no wrong one is, else 0.
 */
function markMultiAnswer(q: Question, r: Response): { result: MarkResult; rightTicked: number; wrongTicked: boolean } {
  const answer = (q as unknown as { answer: string[] }).answer;
  const errors = ((q as unknown as { errors?: CommonError<string>[] }).errors ?? []) as CommonError<string>[];
  const ticked = [...new Set((r as unknown as { options: string[] }).options)];
  const wrong = ticked.filter((o) => !answer.includes(o));
  const rightTicked = ticked.length - wrong.length;
  const correct = wrong.length === 0 && rightTicked === answer.length;
  const result: MarkResult = { correct, score: wrong.length === 0 ? rightTicked : 0, maxScore: answer.length };
  const e = errors.find((x) => wrong.includes(x.value));
  if (e) result.feedback = { mistake: e.mistake, why: e.why, misconceptionId: e.misconceptionId };
  return { result, rightTicked, wrongTicked: wrong.length > 0 };
}

/** Status and exam marks of one answered question under its section's scheme. */
function score(section: SectionSpec, q: Question, r: Response): { status: RowStatus; marks: number; result: MarkResult | null } {
  if ((q.kind as string) === 'multi') {
    const m = markMultiAnswer(q, r);
    const marks = m.result.correct ? section.marks.correct : m.wrongTicked ? MULTI_MARKS.wrong : m.rightTicked * MULTI_MARKS.perOption;
    return { status: m.result.correct ? 'correct' : 'wrong', marks, result: m.result };
  }
  const result = mark(q, r) as MarkResult | undefined;
  // An unreadable typed answer is not an attempt, as in practice; nor is a kind this marker cannot read.
  if (!result || result.unreadable) return { status: 'unanswered', marks: 0, result: null };
  if (result.correct) return { status: 'correct', marks: section.marks.correct, result };
  return { status: 'wrong', marks: TYPED_KINDS.includes(q.kind) ? section.marks.typedWrong : section.marks.wrong, result };
}

function group(rows: AnalysisRow[], sectionOf: (row: AnalysisRow) => SectionSpec, keyOf: (row: AnalysisRow) => string): GroupScore[] {
  const map = new Map<string, GroupScore>();
  for (const row of rows) {
    const key = keyOf(row);
    let entry = map.get(key);
    if (!entry) {
      entry = { key, count: 0, attempted: 0, correct: 0, score: 0, maxScore: 0, timeMs: 0 };
      map.set(key, entry);
    }
    entry.count += 1;
    entry.timeMs += row.timeMs;
    entry.score = round2(entry.score + row.marks);
    entry.maxScore += sectionOf(row).marks.correct;
    if (row.status !== 'unanswered') entry.attempted += 1;
    if (row.status === 'correct') entry.correct += 1;
  }
  return [...map.values()];
}

/** Scores and analyses an attempt (finished, or at its deadline). */
export function analyseAttempt(pattern: ExamPattern, a: Attempt): Analysis {
  const fallback = pattern.sections[0] ?? { label: '', count: 0, kinds: [], asMcq: false, marks: { correct: 0, wrong: 0, typedWrong: 0 } };
  const sectionFor = (label: string) => pattern.sections.find((s) => s.label === label) ?? fallback;
  const budget = budgetMs(pattern);

  const rows: AnalysisRow[] = a.items.map(({ question, section }, index) => {
    const response = a.responses[question.id] ?? null;
    const timeMs = a.timeMs[question.id] ?? 0;
    const scored = response !== null && isAnswered(a, question) ? score(sectionFor(section), question, response) : { status: 'unanswered' as const, marks: 0, result: null };
    return { index, question, section, response, timeMs, ...scored };
  });

  const correct = rows.filter((r) => r.status === 'correct');
  const wrong = rows.filter((r) => r.status === 'wrong');
  const attempted = correct.length + wrong.length;
  const lost = round2(-rows.reduce((sum, r) => sum + Math.min(0, r.marks), 0));
  const skipNextTime = wrong.filter((r) => r.timeMs > budget).sort((x, y) => y.timeMs - x.timeMs);
  const missedEasy = rows.filter((r) => r.status === 'unanswered' && r.question.difficulty === 'easy');
  const accuracy = attempted ? Math.round((correct.length / attempted) * 100) : 0;
  const negative = pattern.sections.some((s) => s.marks.wrong < 0 || s.marks.typedWrong < 0);
  const sectionOfRow = (row: AnalysisRow) => sectionFor(row.section);

  return {
    total: rows.length,
    attempted,
    correct: correct.length,
    wrong: wrong.length,
    unanswered: rows.length - attempted,
    score: round2(rows.reduce((sum, r) => sum + r.marks, 0)),
    maxScore: rows.reduce((sum, r) => sum + sectionOfRow(r).marks.correct, 0),
    lost,
    accuracy,
    usedMs: Math.max(0, (a.finishedAt ?? a.endsAt) - a.startedAt),
    budgetMs: budget,
    averageMs: attempted ? Math.round([...correct, ...wrong].reduce((s, r) => s + r.timeMs, 0) / attempted) : 0,
    rows,
    sections: group(rows, sectionOfRow, (r) => r.section),
    chapters: group(rows, sectionOfRow, (r) => r.question.chapterId),
    skipNextTime,
    missedEasy,
    advice: advise({ negative, accuracy, attempted, total: rows.length, lost, skipNextTime: skipNextTime.length, missedEasy: missedEasy.length }),
  };
}

/** Two or three plain sentences on what to change next time. */
export function advise(o: { negative: boolean; accuracy: number; attempted: number; total: number; lost: number; skipNextTime: number; missedEasy: number }): string[] {
  if (!o.attempted) return ['Nothing was answered. Next time, start with the questions you can do fastest, then come back to the rest.'];
  const out: string[] = [];
  if (o.negative && o.accuracy < 60) {
    out.push(`At ${o.accuracy}% accuracy, wrong answers cost you ${o.lost} mark${o.lost === 1 ? '' : 's'}. Attempt fewer questions, and only ones you can solve with confidence.`);
  } else if (o.accuracy >= 85 && o.attempted < o.total * 0.7) {
    out.push(`Your accuracy is ${o.accuracy}%, so you can afford to attempt more: speed is what is holding the score back.`);
  } else if (!o.negative && o.attempted < o.total) {
    out.push('There is no negative marking here, so never leave a question blank, even if you have to guess.');
  } else {
    out.push(`${o.accuracy}% accuracy on ${o.attempted} of ${o.total} questions.`);
  }
  if (o.skipNextTime) {
    out.push(
      `${o.skipNextTime} question${o.skipNextTime === 1 ? '' : 's'} took longer than the time each question deserves and still went wrong. In a real paper, skip those early and come back if time allows.`,
    );
  }
  if (o.missedEasy) {
    out.push(`${o.missedEasy} easy question${o.missedEasy === 1 ? ' was' : 's were'} left unanswered. Do a quick first pass through the whole paper, so easy marks are never left behind.`);
  }
  return out;
}
