import { subjectById, type ClassLevel, type Difficulty, type StoredEvent, type SubjectId } from '@centum/progress-store';
import { applyAttempt, decay, fading } from './mastery';
import { deriveMistakes, type Mistake } from './mistakes';
import type { CardState } from './srs';
import { deriveStreak, type DayActivity, type StreakState } from './streak';

/**
 * Everything the screens show, derived from the event log (master prompt §8.3). Pure: the same events and clock give
 * the same progress. Ported in structure from CA_Foundation src/learning/progress.ts.
 */
export interface LevelProgress {
  bestScore: number;
  max: number;
  stars: 0 | 1 | 2 | 3;
  passed: boolean;
  attempts: number;
  lastAt: number;
}

export interface ConceptProgress {
  value: number;
  raw: number;
  attempts: number;
  lastAt: number;
  fading: boolean;
}

export interface OpenSession {
  sessionId: string;
  levelId: string;
  questionIds: string[];
  answered: number;
}

export interface Progress {
  xpTotal: number;
  xpToday: number;
  xpByDay: [day: string, xp: number][];
  streak: StreakState;
  levels: Record<string, LevelProgress>;
  concepts: Record<string, ConceptProgress>;
  cards: Record<string, CardState>;
  /** The most recent unfinished try of any level (for Home's resume card). */
  openSession: OpenSession | null;
  /** The latest unfinished try of each level, so returning to a level resumes its own try (review I6). */
  openSessions: Record<string, OpenSession>;
  mistakes: Mistake[];
  mistakesCorrected: number;
}

const DAY_MS = 86_400_000;

/** `phy12-` for a Class 12 Physics learner. */
export function chapterPrefixFor(learner: { subject: SubjectId; classLevel: ClassLevel }): string {
  return `${subjectById(learner.subject).code}${learner.classLevel === 'XII' ? '12' : '11'}-`;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

/**
 * 'YYYY-MM-DD' of a moment in a time zone (the device's by default). One formatter per zone is kept: building one
 * per event made progress derivation take seconds on a year of history (review I5).
 */
export function dayKey(ts: number, tz?: string): string {
  const key = tz ?? '';
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
    formatters.set(key, f);
  }
  return f.format(ts);
}

const chapterOf = (e: StoredEvent) => String((e.payload as { chapterId?: unknown }).chapterId ?? (e.payload as { cardId?: unknown }).cardId ?? '');

export function deriveProgress(all: StoredEvent[], now: number, opts: { chapterPrefix?: string; tz?: string } = {}): Progress {
  const events = [...all].sort((a, b) => a.at - b.at || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0));
  const inScope = (e: StoredEvent) => !opts.chapterPrefix || chapterOf(e).startsWith(opts.chapterPrefix);
  const today = dayKey(now, opts.tz);

  let xpTotal = 0;
  const xpDay = new Map<string, number>();
  const activity = new Map<string, DayActivity>();
  const touch = (day: string) => activity.get(day) ?? activity.set(day, { day, xp: 0, finishedLevel: false, answers: 0 }).get(day)!;
  const levels: Record<string, LevelProgress> = {};
  const concepts: Record<string, ConceptProgress> = {};
  const cards: Record<string, CardState> = {};
  const sessions = new Map<string, { levelId: string; questionIds: string[]; at: number }>();
  const closed = new Set<string>();
  const answeredBySession = new Map<string, number>();

  for (const e of events) {
    const day = dayKey(e.at, opts.tz);
    const p = e.payload as Record<string, unknown>;
    if (e.type === 'xp') {
      const amount = Number(p.amount) || 0;
      xpTotal += amount;
      xpDay.set(day, (xpDay.get(day) ?? 0) + amount);
      touch(day).xp += amount;
    }
    if (e.type === 'attempt') touch(day).answers += 1;
    if (e.type === 'level_result' && p.passed) touch(day).finishedLevel = true;
    // A finished test or drill keeps the streak as a passed level does (it gives no XP): on the day it finished, which
    // is earlier than its event when a test whose time ran out is submitted on the next opening.
    if (e.type === 'exam_result') {
      const finishedAt = Number(p.finishedAt);
      touch(Number.isFinite(finishedAt) ? dayKey(finishedAt, opts.tz) : day).finishedLevel = true;
    }
    if (!inScope(e)) continue;

    if (e.type === 'level_result') {
      const id = String(p.levelId);
      const prev = levels[id];
      const score = Number(p.score);
      levels[id] = {
        bestScore: Math.max(prev?.bestScore ?? 0, score),
        max: Number(p.max),
        stars: Math.max(prev?.stars ?? 0, Number(p.stars)) as LevelProgress['stars'],
        passed: Boolean(prev?.passed) || Boolean(p.passed),
        attempts: (prev?.attempts ?? 0) + 1,
        lastAt: e.at,
      };
      closed.add(String(p.sessionId));
    } else if (e.type === 'session_abandoned') {
      closed.add(String(p.sessionId));
    } else if (e.type === 'session_started') {
      sessions.set(String(p.sessionId), { levelId: String(p.levelId), questionIds: (p.questionIds as string[]) ?? [], at: e.at });
    } else if (e.type === 'attempt') {
      const result = p.result as { score: number; maxScore: number };
      const key = `${String(p.chapterId)}:${String(p.conceptId)}`;
      const prev = concepts[key];
      const raw = applyAttempt(prev?.raw ?? 0, {
        credit: result.maxScore > 0 ? result.score / result.maxScore : 0,
        difficulty: (p.difficulty as Difficulty) ?? 'medium',
        hintsUsed: Number(p.hintsUsed) || 0,
      });
      concepts[key] = { value: raw, raw, attempts: (prev?.attempts ?? 0) + 1, lastAt: e.at, fading: false };
      answeredBySession.set(String(p.sessionId), (answeredBySession.get(String(p.sessionId)) ?? 0) + 1);
    } else if (e.type === 'card_review') {
      cards[String(p.cardId)] = { step: Number(p.step), ease: Number(p.ease), interval: Number(p.interval), due: Number(p.due), lapses: Number(p.lapses) || 0 };
    }
  }

  for (const c of Object.values(concepts)) {
    c.value = decay(c.raw, (now - c.lastAt) / DAY_MS);
    c.fading = fading(c.lastAt, now);
  }

  let openSession: OpenSession | null = null;
  const openSessions: Record<string, OpenSession> = {};
  const startedAt = (id: string) => sessions.get(id)?.at ?? 0;
  for (const [sessionId, s] of sessions) {
    if (closed.has(sessionId)) continue;
    const open: OpenSession = { sessionId, levelId: s.levelId, questionIds: s.questionIds, answered: answeredBySession.get(sessionId) ?? 0 };
    const sameLevel = openSessions[s.levelId];
    if (!sameLevel || s.at >= startedAt(sameLevel.sessionId)) openSessions[s.levelId] = open;
    // Home offers to resume only a try with answers: older logs started a try just by opening a level (1D review).
    if (open.answered > 0 && (!openSession || s.at >= startedAt(openSession.sessionId))) openSession = open;
  }

  const { mistakes, corrected } = deriveMistakes(events.filter((e) => e.type === 'mistake_tagged' || e.type === 'mistake_dismissed' || (e.type === 'attempt' && inScope(e))));
  const xpByDay: [string, number][] = [];
  for (let i = 6; i >= 0; i--) {
    const d = dayKey(now - i * DAY_MS, opts.tz);
    xpByDay.push([d, xpDay.get(d) ?? 0]);
  }

  return {
    xpTotal,
    xpToday: xpDay.get(today) ?? 0,
    xpByDay,
    streak: deriveStreak([...activity.values()], today),
    levels,
    concepts,
    cards,
    openSession,
    openSessions,
    mistakes,
    mistakesCorrected: corrected,
  };
}

/**
 * A subject's progress for Home's subject ring (backlog 1B): the share of levels passed, 0 to 100, over every level of
 * the chapters given (the learner's registered chapters for that subject and class). 0 when there are none.
 */
export function levelsPassedPercent(chapters: { ladder: { id: string }[] }[], levels: Record<string, LevelProgress>): number {
  const all = chapters.flatMap((c) => c.ladder);
  if (all.length === 0) return 0;
  return Math.round((100 * all.filter((l) => levels[l.id]?.passed).length) / all.length);
}
