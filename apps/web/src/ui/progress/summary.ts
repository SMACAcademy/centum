import { deriveProgress, masteryLabel, type MasteryLabel } from '@centum/learning';
import type { StoredEvent } from '@centum/progress-store';

/**
 * The `exam_result` payload (plan Phase B, the binding Interfaces block). W1 adds the type to @centum/progress-store;
 * until then the summary reads such events from the log by their type, so this page works the day W1 merges.
 */
export interface ExamResultPayload {
  examId: string;
  patternId: string;
  title: string;
  startedAt: number;
  finishedAt: number;
  score: number;
  maxScore: number;
  /** The time budget per question (Ruling 6: minutes × 60 000 / questions). */
  budgetMs: number;
  rows: {
    questionId: string;
    templateId: string | null;
    chapterId: string;
    conceptId: string;
    section: string;
    status: 'correct' | 'wrong' | 'unanswered';
    marks: number;
    timeMs: number;
    response: unknown;
  }[];
}

/** A chapter the page reports on: its id, title and concept ids (from its pack). */
export interface SummaryChapter {
  id: string;
  title: string;
  conceptIds: string[];
}

export interface ChapterSummary {
  id: string;
  title: string;
  answered: number;
  correct: number;
  /** Whole per cent; null when nothing was answered (the chapter reads "Not started", never 0%). */
  accuracy: number | null;
  accuracyText: string;
  /** How many of the chapter's concepts carry each mastery label, strongest first, labels with none left out. */
  concepts: { label: MasteryLabel; count: number }[];
}

export interface TestSummary {
  examId: string;
  patternId: string;
  title: string;
  finishedAt: number;
  score: number;
  maxScore: number;
}

export interface ProgressSummary {
  answered: number;
  correct: number;
  accuracy: number | null;
  chapters: ChapterSummary[];
  /** Every finished test and drill, newest first. */
  tests: TestSummary[];
  /** Time per answered test question against the budget; null when no test question has been answered. */
  testTiming: { answered: number; averageMs: number; budgetMs: number } | null;
  streakDays: number;
}

export const MASTERY_ORDER: readonly MasteryLabel[] = ['Mastered', 'Proficient', 'Familiar', 'Learning', 'Not started'];

/** Exam answers are attempts in a session named by the exam id, at level `exam:<patternId>` (plan Phase B Interfaces). */
const EXAM_LEVEL = 'exam:';

const percent = (part: number, whole: number) => (whole > 0 ? Math.round((100 * part) / whole) : null);

/**
 * What the Progress page shows (plan Phase B W3 Task 1), built only from the learner's real answers (`attempt`) and
 * finished tests (`exam_result`); the streak is the top bar's. Untimed practice never feeds time: timing reads only
 * attempts at an `exam:` level, each against the per-question budget of its test. Pure.
 */
export function progressSummary(events: readonly StoredEvent[], chapters: readonly SummaryChapter[], now: number = Date.now()): ProgressSummary {
  const progress = deriveProgress([...events], now);
  const byChapter = new Map(chapters.map((c) => [c.id, { answered: 0, correct: 0 }]));
  const results = new Map<string, { at: number; payload: ExamResultPayload }>();
  for (const e of events) {
    if ((e.type as string) !== 'exam_result') continue;
    const p = e.payload as unknown as ExamResultPayload;
    // One result per exam, should it ever be written twice (events are keyed by examId).
    if (typeof p.examId === 'string' && !results.has(p.examId)) results.set(p.examId, { at: e.at, payload: p });
  }

  let timed = 0;
  let timeMs = 0;
  let budgetMs = 0;
  for (const e of events) {
    if (e.type !== 'attempt') continue;
    const p = e.payload as { sessionId?: unknown; levelId?: unknown; chapterId?: unknown; ms?: unknown; result?: { correct?: unknown } };
    const counts = byChapter.get(String(p.chapterId));
    if (counts) {
      counts.answered += 1;
      if (p.result?.correct === true) counts.correct += 1;
    }
    if (!String(p.levelId).startsWith(EXAM_LEVEL)) continue;
    const budget = results.get(String(p.sessionId))?.payload.budgetMs;
    const ms = Number(p.ms);
    if (typeof budget !== 'number' || !(budget > 0) || !Number.isFinite(ms) || ms < 0) continue;
    timed += 1;
    timeMs += ms;
    budgetMs += budget;
  }

  const rows: ChapterSummary[] = chapters.map((c) => {
    const { answered, correct } = byChapter.get(c.id)!;
    const accuracy = percent(correct, answered);
    const tally = new Map<MasteryLabel, number>();
    for (const conceptId of c.conceptIds) {
      const m = progress.concepts[`${c.id}:${conceptId}`];
      const label = masteryLabel(m?.value ?? 0, m?.attempts ?? 0);
      tally.set(label, (tally.get(label) ?? 0) + 1);
    }
    return {
      id: c.id,
      title: c.title,
      answered,
      correct,
      accuracy,
      accuracyText: accuracy === null ? 'Not started' : `${accuracy}%`,
      concepts: MASTERY_ORDER.filter((label) => tally.has(label)).map((label) => ({ label, count: tally.get(label)! })),
    };
  });

  const answered = rows.reduce((n, r) => n + r.answered, 0);
  const correct = rows.reduce((n, r) => n + r.correct, 0);
  const tests = [...results.values()]
    .sort((a, b) => b.payload.finishedAt - a.payload.finishedAt || b.at - a.at)
    .map(({ payload: p }) => ({ examId: p.examId, patternId: p.patternId, title: p.title, finishedAt: p.finishedAt, score: p.score, maxScore: p.maxScore }));

  return {
    answered,
    correct,
    accuracy: percent(correct, answered),
    chapters: rows,
    tests,
    testTiming: timed > 0 ? { answered: timed, averageMs: timeMs / timed, budgetMs: budgetMs / timed } : null,
    streakDays: progress.streak.current,
  };
}
