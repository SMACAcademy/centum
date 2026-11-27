import { DEFAULT_SETTINGS } from './config';
import { createNotifier } from './notifier';
import { byCreated, byEventOrder, learnerEvent, mergeSettings, newerLearners, newLearner, stamp, withoutId } from './shared';
import { UnknownLearnerError, type DeviceSettings, type Learner, type NewEvent, type Store, type StoredEvent } from './types';

/**
 * The in-memory store: the fallback when IndexedDB is missing or blocked (persistent=false), and the store unit
 * tests use. Same rules as the IndexedDB store; data is gone when the tab closes. Every value is cloned on the way
 * in and out, so callers cannot change stored data by mutating what they hold.
 */
export function createMemoryStore(): Store {
  const notifier = createNotifier();
  let learners: Learner[] = [];
  let events: StoredEvent[] = [];
  let settings: DeviceSettings = { ...DEFAULT_SETTINGS };
  let nextId = 1;

  function write<T>(run: () => T): Promise<T> {
    try {
      const result = run();
      notifier.notify();
      return Promise.resolve(structuredClone(result));
    } catch (error) {
      return Promise.reject(error);
    }
  }

  function append(newEvents: NewEvent[]): StoredEvent[] {
    const missing = newEvents.find((e) => !learners.some((l) => l.id === e.learnerId));
    if (missing) throw new UnknownLearnerError(missing.learnerId);
    const stored = stamp(newEvents).map((e) => ({ ...e, id: nextId++ }));
    events.push(...stored);
    return stored;
  }

  return {
    persistent: false,
    appendEvents: (newEvents) => (newEvents.length === 0 ? Promise.resolve([]) : write(() => append(newEvents))),
    eventsFor: async (learnerId) => structuredClone(events.filter((e) => e.learnerId === learnerId).sort(byEventOrder)),
    listLearners: async () => structuredClone([...learners].sort(byCreated)),
    createLearner: (input) =>
      write(() => {
        const learner = newLearner(structuredClone(input));
        learners.push(learner);
        append([learnerEvent(learner, 'learner_created', learner)]);
        return learner;
      }),
    updateLearner: (id, patch) =>
      write(() => {
        const index = learners.findIndex((l) => l.id === id);
        const current = learners[index];
        if (!current) throw new UnknownLearnerError(id);
        const change: Partial<Learner> = structuredClone(patch);
        delete change.id;
        const next: Learner = { ...current, ...change };
        learners[index] = next;
        append([learnerEvent(next, 'learner_updated', change)]);
        return next;
      }),
    deleteLearner: (id) =>
      write(() => {
        learners = learners.filter((l) => l.id !== id);
        events = events.filter((e) => e.learnerId !== id);
        if (settings.activeLearnerId === id) settings = { ...settings, activeLearnerId: null };
      }),
    getSettings: async () => ({ ...settings }),
    setSettings: (patch) =>
      write(() => {
        settings = mergeSettings({ ...settings, ...patch });
        return settings;
      }),
    dump: async () => structuredClone({ learners: [...learners].sort(byCreated), events: [...events].sort(byEventOrder).map(withoutId), settings }),
    replaceAll: (dump) =>
      write(() => {
        const copy = structuredClone(dump);
        learners = copy.learners;
        events = copy.events.map((e) => ({ ...withoutId(e), id: nextId++ }));
        settings = mergeSettings(copy.settings);
      }),
    mergeIn: (dump) =>
      write(() => {
        const copy = structuredClone(dump);
        const known = new Set(learners.map((l) => l.id));
        const replaced = newerLearners(copy.learners, copy.events, events, known);
        learners = learners.map((l) => replaced.find((r) => r.id === l.id) ?? l);
        const newLearners = copy.learners.filter((l) => !known.has(l.id));
        newLearners.forEach((l) => known.add(l.id));
        const orphan = copy.events.find((e) => !known.has(e.learnerId));
        if (orphan) throw new UnknownLearnerError(orphan.learnerId);
        const have = new Set(events.map((e) => e.uid));
        const fresh = copy.events.filter((e) => {
          if (have.has(e.uid)) return false;
          have.add(e.uid);
          return true;
        });
        learners.push(...newLearners);
        events.push(...fresh.map((e) => ({ ...withoutId(e), id: nextId++ })));
        return { learnersAdded: newLearners.length, eventsAdded: fresh.length };
      }),
    subscribe: notifier.subscribe,
    // One tab, no schema: nothing ever asks the memory store to reload.
    onReloadNeeded: () => () => undefined,
  };
}
