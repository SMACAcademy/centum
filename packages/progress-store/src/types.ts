/** Shared types of the progress store. Ported from CA_Foundation src/storage/types.ts, made subject-neutral. */

export type ClassLevel = 'XI' | 'XII';
export type SubjectId = 'physics' | 'chemistry' | 'maths' | 'biology';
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

/** Later plans widen this union (attempts, level results, card reviews, mocks). */
export type EventType = 'learner_created' | 'learner_updated' | 'session_started' | 'preference_set';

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
  subscribe(listener: () => void): () => void;
}

export class UnknownLearnerError extends Error {
  constructor(readonly learnerId: string) {
    super(`No learner with id ${learnerId}`);
    this.name = 'UnknownLearnerError';
  }
}
