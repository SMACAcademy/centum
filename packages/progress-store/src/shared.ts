import { DEFAULT_SETTINGS } from './config';
import type { DeviceSettings, Learner, NewEvent, StoredEvent } from './types';

/** Rules both stores share, so the memory fallback behaves exactly like IndexedDB. */

let uidCounter = 0;

/**
 * A uid that sorts in creation order on this device (time, then a counter) and is still unique across devices
 * (random tail). Events are ordered by (at, uid), so two events written in the same millisecond keep the order
 * they were written in: a learner is created before it is updated, an attempt is logged before its level result.
 */
export function nextUid(now = Date.now()): string {
  uidCounter = (uidCounter + 1) % 36 ** 6;
  return `${now.toString(36).padStart(9, '0')}${uidCounter.toString(36).padStart(6, '0')}-${crypto.randomUUID().slice(0, 13)}`;
}

export function stamp(events: NewEvent[]): StoredEvent[] {
  return events.map((e) => ({ ...structuredClone(e), uid: nextUid() }));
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

/** Event order every device agrees on: time, then uid (1A review M5). Insertion ids differ between devices. */
export function byEventOrder(a: StoredEvent, b: StoredEvent): number {
  return a.at - b.at || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0);
}

/** For each learner, the time of their latest learner_created or learner_updated event. */
export function latestLearnerChange(events: StoredEvent[]): Map<string, number> {
  const latest = new Map<string, number>();
  for (const e of events) {
    if (e.type !== 'learner_created' && e.type !== 'learner_updated') continue;
    latest.set(e.learnerId, Math.max(latest.get(e.learnerId) ?? -Infinity, e.at));
  }
  return latest;
}

/**
 * Learners in a merged file that should replace this device's record: the id exists here, and the file's latest
 * change to that learner is newer than this device's latest (1A review M6).
 */
export function newerLearners(incoming: Learner[], fileEvents: StoredEvent[], localEvents: StoredEvent[], localIds: Set<string>): Learner[] {
  const fileLatest = latestLearnerChange(fileEvents);
  const localLatest = latestLearnerChange(localEvents);
  return incoming.filter((l) => localIds.has(l.id) && (fileLatest.get(l.id) ?? -Infinity) > (localLatest.get(l.id) ?? -Infinity));
}

/** Copy of an event without this device's insertion id (ids never travel between devices). */
export function withoutId(event: StoredEvent): StoredEvent {
  const copy: StoredEvent = { ...event };
  delete copy.id;
  return copy;
}
