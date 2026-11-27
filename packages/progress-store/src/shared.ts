import { DEFAULT_SETTINGS } from './config';
import type { DeviceSettings, Learner, NewEvent, StoredEvent } from './types';

/** Rules both stores share, so the memory fallback behaves exactly like IndexedDB. */

export function stamp(events: NewEvent[]): StoredEvent[] {
  return events.map((e) => ({ ...structuredClone(e), uid: crypto.randomUUID() }));
}

export function newLearner(input: Omit<Learner, 'id' | 'createdAt'>): Learner {
  return { ...input, id: crypto.randomUUID(), createdAt: Date.now() };
}

export function learnerEvent(learner: Learner, type: 'learner_created' | 'learner_updated', payload: object): NewEvent {
  return { type, learnerId: learner.id, at: Date.now(), payload: { ...payload } };
}

/** Known settings only: a key an older or newer build wrote is dropped, so a backup always matches the schema. */
export function mergeSettings(stored: Partial<DeviceSettings> | undefined): DeviceSettings {
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const value = (stored as Record<string, unknown> | undefined)?.[key];
    if (value !== undefined) merged[key] = value;
  }
  return merged as unknown as DeviceSettings;
}

export function byCreated(a: Learner, b: Learner): number {
  return a.createdAt - b.createdAt || a.id.localeCompare(b.id);
}

/** Copy of an event without this device's insertion id (ids never travel between devices). */
export function withoutId(event: StoredEvent): StoredEvent {
  const copy: StoredEvent = { ...event };
  delete copy.id;
  return copy;
}
