import type { Question } from '@centum/content-schema/lite';
import { CHAPTER_TEST_PREFIX, JEE_MAIN_PHYSICS, MULTI_MARKS, NEET_PHYSICS, TYPED_KINDS, chapterTestPattern, saveAttempt, type Attempt, type ExamEvent, type ExamPattern, type SectionSpec } from '@centum/exam';
import type { NewEvent, Store, TargetProfile } from '@centum/progress-store';

/**
 * Small pieces the exam room's screens share (plan Phase B W4): which pattern an id names, the marking in words, times
 * as text, the one test in progress saved on this device (Ruling 1), and writing a finished test exactly once.
 */

/** A pattern from its id: the two sectionals, or `chapter:<chapterId>` for a chapter the learner has. Drills have none. */
export function patternFor(patternId: string, chapters: { id: string; title: string }[]): ExamPattern | null {
  if (patternId === JEE_MAIN_PHYSICS.id) return JEE_MAIN_PHYSICS;
  if (patternId === NEET_PHYSICS.id) return NEET_PHYSICS;
  if (!patternId.startsWith(CHAPTER_TEST_PREFIX)) return null;
  const chapter = chapters.find((c) => c.id === patternId.slice(CHAPTER_TEST_PREFIX.length));
  return chapter ? chapterTestPattern(chapter.id, chapter.title) : null;
}

/** The sectionals a learner's target asks for (plan W4 Task 1); a board-only learner sees both as entrance practice. */
export function sectionalsFor(target: TargetProfile): { heading: string; patterns: ExamPattern[] } {
  if (target === 'board-jee') return { heading: 'Sectional tests', patterns: [JEE_MAIN_PHYSICS] };
  if (target === 'board-neet') return { heading: 'Sectional tests', patterns: [NEET_PHYSICS] };
  return { heading: target === 'board' ? 'Entrance practice' : 'Sectional tests', patterns: [JEE_MAIN_PHYSICS, NEET_PHYSICS] };
}

/** A signed mark with a true minus sign: "+4", "−1", "0". */
export function signed(n: number): string {
  if (n > 0) return `+${n}`;
  return n < 0 ? `−${-n}` : '0';
}

/** Marks out of the maximum, with a true minus sign: "−3 / 80". */
export function marksText(score: number, max: number): string {
  return `${score < 0 ? `−${-score}` : score} / ${max}`;
}

/** "+4 right, −1 wrong": the first section's scheme, for a list entry. */
export function markingShort(pattern: ExamPattern): string {
  const m = pattern.sections[0]?.marks;
  return m ? `${signed(m.correct)} right, ${signed(m.wrong)} wrong` : '';
}

function sectionLine(s: SectionSpec): string {
  const { correct, wrong, typedWrong } = s.marks;
  const typed = s.kinds.includes('numeric') || s.kinds.includes('integer');
  const choice = s.kinds.some((k) => k !== 'numeric' && k !== 'integer');
  if (typed && choice && typedWrong !== wrong) {
    const lost = typedWrong === 0 ? 'nothing lost' : `${signed(typedWrong)}`;
    return `${signed(correct)} for a right answer, ${signed(wrong)} for a wrong choice, and ${lost} for a wrong typed answer.`;
  }
  return `${signed(correct)} for a right answer, ${wrong === 0 ? 'nothing lost' : signed(wrong)} for a wrong one.`;
}

/** The marking of each section in plain words; multi-correct questions add their own line (Ruling 5). */
export function markingLines(pattern: ExamPattern): string[] {
  const lines = pattern.sections.map((s) => (pattern.sections.length > 1 ? `${s.label}: ${sectionLine(s)}` : sectionLine(s)));
  const multi = pattern.sections.find((s) => s.kinds.includes('multi'));
  if (multi) {
    lines.push(
      `Where one or more options are correct: ${signed(multi.marks.correct)} when exactly right, ${signed(MULTI_MARKS.perOption)} for each right option if no wrong one is ticked, ${signed(MULTI_MARKS.wrong)} if any wrong one is ticked.`,
    );
  }
  return lines;
}

/** One question's marks under its section, shown beside it during a test. */
export function questionMarks(section: SectionSpec, kind: Question['kind']): string {
  const { correct, wrong, typedWrong } = section.marks;
  if (kind === 'multi') return `${signed(correct)} exactly right, ${signed(MULTI_MARKS.perOption)} for each right option, ${signed(MULTI_MARKS.wrong)} if any wrong option is ticked`;
  const lost = TYPED_KINDS.includes(kind) ? typedWrong : wrong;
  return `${signed(correct)} right, ${lost === 0 ? 'nothing lost if wrong' : `${signed(lost)} wrong`}`;
}

/** A countdown clock: "4:05", "1:00:00". Rounds up, so it reads 0:00 only when the time is really up. */
export function clockText(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/** A length of time in words: "60 min", "13 min 12 s", "45 s". */
export function durationText(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  if (total < 60) return `${total} s`;
  const s = total % 60;
  return s === 0 ? `${Math.floor(total / 60)} min` : `${Math.floor(total / 60)} min ${s} s`;
}

/** The localStorage key of a learner's test in progress (Ruling 1). */
export const savedKey = (learnerId: string) => `centum:exam:${learnerId}`;

export function readSaved(learnerId: string): string | null {
  try {
    return localStorage.getItem(savedKey(learnerId));
  } catch {
    return null;
  }
}

export function writeSaved(learnerId: string, a: Attempt): void {
  try {
    localStorage.setItem(savedKey(learnerId), saveAttempt(a));
  } catch {
    // Storage full or blocked: the test still runs; it just cannot survive a reload.
  }
}

export function clearSaved(learnerId: string): void {
  try {
    localStorage.removeItem(savedKey(learnerId));
  } catch {
    // Nothing to clear.
  }
}

/**
 * What Exam home needs to offer "Continue your test", read without rebuilding the questions. `finished`: submitted, its
 * result not yet saved; `timeUp`: it finished because its time ran out (not submitted by hand).
 */
export function savedSummary(text: string): { examId: string; patternId: string; endsAt: number; finished: boolean; timeUp: boolean } | null {
  try {
    const raw = JSON.parse(text) as { id?: unknown; patternId?: unknown; endsAt?: unknown; finishedAt?: unknown };
    if (typeof raw.id !== 'string' || typeof raw.patternId !== 'string' || typeof raw.endsAt !== 'number') return null;
    const finished = typeof raw.finishedAt === 'number';
    return { examId: raw.id, patternId: raw.patternId, endsAt: raw.endsAt, finished, timeUp: finished && (raw.finishedAt as number) >= raw.endsAt };
  } catch {
    return null;
  }
}

/** Writes in flight on this page, by examId. */
const inFlight = new Map<string, Promise<WriteOutcome>>();

export type WriteOutcome = 'written' | 'already' | 'failed';

/**
 * Writes a finished test's events (`exam_result` first) once per examId (plan W4 Task 2, Review focus 2). A second call
 * while the first is writing waits for it; across tabs a Web Lock keeps the check and the write together; and the
 * stored log is read fresh, so a result already there is never written again.
 */
export async function writeExamOnce(store: Store, write: (events: NewEvent[]) => Promise<boolean>, learnerId: string, events: Pick<ExamEvent, 'type' | 'payload'>[]): Promise<WriteOutcome> {
  const examId = String((events[0]?.payload as { examId?: unknown } | undefined)?.examId ?? '');
  const pending = inFlight.get(examId);
  if (pending) {
    const outcome = await pending;
    return outcome === 'written' ? 'already' : outcome;
  }
  const run = async (): Promise<WriteOutcome> => {
    const stored = await store.eventsFor(learnerId);
    if (stored.some((e) => e.type === 'exam_result' && (e.payload as { examId?: unknown }).examId === examId)) return 'already';
    const at = Date.now();
    return (await write(events.map((e) => ({ type: e.type, learnerId, at, payload: e.payload as unknown as Record<string, unknown> })))) ? 'written' : 'failed';
  };
  const locks = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { locks?: LockManager }).locks;
  const attempt = (locks ? locks.request(`centum:exam-write:${examId}`, run) : run()) as Promise<WriteOutcome>;
  inFlight.set(examId, attempt);
  try {
    return await attempt;
  } finally {
    inFlight.delete(examId);
  }
}
