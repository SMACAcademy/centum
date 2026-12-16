/** Shared types of the progress store. Ported from CA_Foundation src/storage/types.ts, made subject-neutral. */

import type { SubjectId } from './subjects';

export type { SubjectId };
export type ClassLevel = 'XI' | 'XII';
export type TargetProfile = 'board' | 'board-jee' | 'board-neet' | 'board-all';

export interface Learner {
  id: string;
  nickname: string;
  classLevel: ClassLevel;
  subject: SubjectId;
  target: TargetProfile;
  dailyGoalXp: 20 | 50 | 100 | 200;
  avatar: number;
  createdAt: number;
  examDates?: Partial<Record<'board' | 'jee-main' | 'neet', string>>;
}

/** Every event the log can hold. The backup schema reads this list, so the two can never drift apart. */
export const EVENT_TYPES = [
  'learner_created',
  'learner_updated',
  'session_started',
  'session_abandoned',
  'attempt',
  'level_result',
  'card_review',
  'xp',
  'mistake_tagged',
  'mistake_dismissed',
  'preference_set',
  'exam_result',
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export type Difficulty = 'easy' | 'medium' | 'complex';
export type MissTag = 'concept' | 'forgot-formula' | 'wrong-formula' | 'sign' | 'calculation' | 'units' | 'misread' | 'careless' | 'time';
export type CardGrade = 'again' | 'hard' | 'good' | 'easy';
export type XpReason = 'answer' | 'first_try' | 'hint' | 'level_pass' | 'challenge_pass' | 'card' | 'mistake_fixed' | 'daily_goal';

/** Payload of each event type (master prompt §8.3 event log). */
export interface EventPayloads {
  learner_created: Record<string, unknown>;
  learner_updated: Record<string, unknown>;
  session_started: { sessionId: string; levelId: string; chapterId: string; seed: string; questionIds: string[] };
  session_abandoned: { sessionId: string };
  attempt: {
    sessionId: string;
    levelId: string;
    chapterId: string;
    questionId: string;
    templateId: string | null;
    conceptId: string;
    kind: string;
    difficulty: Difficulty;
    response: unknown;
    result: { correct: boolean; score: number; maxScore: number; mistakeId?: string };
    hintsUsed: number;
    ms: number;
  };
  level_result: { sessionId: string; levelId: string; chapterId: string; score: number; max: number; passed: boolean; stars: 0 | 1 | 2 | 3; questionIds: string[] };
  card_review: { cardId: string; chapterId: string; grade: CardGrade; step: number; ease: number; interval: number; due: number; lapses: number };
  xp: { amount: number; reason: XpReason };
  mistake_tagged: { sessionId: string; questionId: string; tag: MissTag };
  /** Closes a mistake whose question no longer exists; `key` is its template id, or its question id if hand-written. */
  mistake_dismissed: { key: string };
  preference_set: Record<string, unknown>;
  /**
   * A finished exam-room test or formula drill (Phase B). Each answered test question also writes an `attempt` with
   * sessionId = examId and levelId `exam:<patternId>`; a drill (patternId `drill:<chapterId>`) writes no attempts.
   */
  exam_result: {
    examId: string;
    patternId: string;
    title: string;
    startedAt: number;
    finishedAt: number;
    score: number;
    maxScore: number;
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
  };
}

/** An event whose payload is typed by its type. Stored events keep a plain record payload. */
export interface TypedEvent<T extends EventType> {
  type: T;
  learnerId: string;
  at: number;
  payload: EventPayloads[T];
}

export interface NewEvent {
  type: EventType;
  learnerId: string;
  at: number;
  payload: Record<string, unknown>;
}

/**
 * An event as stored. `uid` is global (made with crypto.randomUUID when first appended) so a backup from another
 * device can be merged without duplicates; `id` is this device's insertion order and is never carried across.
 */
export interface StoredEvent extends NewEvent {
  id?: number;
  uid: string;
}

export interface DeviceSettings {
  theme: 'system' | 'dark' | 'light' | 'contrast';
  motion: 'system' | 'reduce' | 'full';
  sound: boolean;
  celebrations: boolean;
  unlockAll: boolean;
  challengeTimer: boolean;
  activeLearnerId: string | null;
}

export interface StoreDump {
  learners: Learner[];
  events: StoredEvent[];
  settings: DeviceSettings;
}

export interface Store {
  /** False when IndexedDB was unavailable and progress lives only in memory until the tab closes. */
  persistent: boolean;
  appendEvents(events: NewEvent[]): Promise<StoredEvent[]>;
  eventsFor(learnerId: string): Promise<StoredEvent[]>;
  listLearners(): Promise<Learner[]>;
  createLearner(input: Omit<Learner, 'id' | 'createdAt'>): Promise<Learner>;
  updateLearner(id: string, patch: Partial<Learner>): Promise<Learner>;
  deleteLearner(id: string): Promise<void>;
  getSettings(): Promise<DeviceSettings>;
  setSettings(patch: Partial<DeviceSettings>): Promise<DeviceSettings>;
  dump(): Promise<StoreDump>;
  replaceAll(dump: StoreDump): Promise<void>;
  mergeIn(dump: StoreDump): Promise<{ learnersAdded: number; eventsAdded: number }>;
  /** Called after any committed write, here or in another tab on the same database. */
  subscribe(listener: () => void): () => void;
  /** Called when another tab upgraded the database schema; this store has closed and the page must reload. */
  onReloadNeeded(listener: () => void): () => void;
}

export class UnknownLearnerError extends Error {
  constructor(readonly learnerId: string) {
    super(`No learner with id ${learnerId}`);
    this.name = 'UnknownLearnerError';
  }
}
