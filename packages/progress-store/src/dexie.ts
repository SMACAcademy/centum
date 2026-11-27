import { createBroadcast } from './broadcast';
import { DEVICE_KEY } from './config';
import type { CentumDb } from './db';
import { createNotifier } from './notifier';
import { byCreated, byEventOrder, learnerEvent, mergeSettings, newerLearners, newLearner, stamp, withoutId } from './shared';
import { UnknownLearnerError, type Learner, type NewEvent, type Store, type StoredEvent } from './types';

/**
 * The IndexedDB store. Ported from CA_Foundation src/storage/{index,events,learners,settings}.ts: writes that
 * belong together run in one transaction, and listeners hear about a write only after it has committed, here and
 * (through a BroadcastChannel) in every other tab on the same database.
 */
export function createDexieStore(db: CentumDb, channelName: string): Store {
  const notifier = createNotifier();
  const reloadNeeded = createNotifier();
  const broadcast = createBroadcast(channelName);
  broadcast.listen(() => notifier.notify());
  db.on('versionchange', () => {
    db.close();
    broadcast.close();
    reloadNeeded.notify();
  });

  async function write<T>(run: () => Promise<T>): Promise<T> {
    const result = await run();
    notifier.notify();
    broadcast.post();
    return result;
  }

  /** Must run inside a transaction that includes `learners` and `events`. */
  async function appendInTx(events: NewEvent[]): Promise<StoredEvent[]> {
    const ids = [...new Set(events.map((e) => e.learnerId))];
    const found = await db.learners.bulkGet(ids);
    const missing = ids.find((_, i) => found[i] === undefined);
    if (missing !== undefined) throw new UnknownLearnerError(missing);
    const stamped = stamp(events);
    const keys = await db.events.bulkAdd(stamped, { allKeys: true });
    return stamped.map((e, i) => ({ ...e, id: keys[i] as number }));
  }

  return {
    persistent: true,
    appendEvents: (events) =>
      events.length === 0 ? Promise.resolve([]) : write(() => db.transaction('rw', db.learners, db.events, () => appendInTx(events))),
    eventsFor: async (learnerId) => (await db.events.where('learnerId').equals(learnerId).toArray()).sort(byEventOrder),
    listLearners: async () => (await db.learners.toArray()).sort(byCreated),
    createLearner: (input) =>
      write(async () => {
        const learner = newLearner(input);
        await db.transaction('rw', db.learners, db.events, async () => {
          await db.learners.add(learner);
          await appendInTx([learnerEvent(learner, 'learner_created', learner)]);
        });
        return learner;
      }),
    updateLearner: (id, patch) =>
      write(() =>
        db.transaction('rw', db.learners, db.events, async () => {
          const current = await db.learners.get(id);
          if (!current) throw new UnknownLearnerError(id);
          const change: Partial<Learner> = { ...patch };
          delete change.id;
          const next: Learner = { ...current, ...change };
          await db.learners.put(next);
          await appendInTx([learnerEvent(next, 'learner_updated', change)]);
          return next;
        }),
      ),
    deleteLearner: (id) =>
      write(() =>
        db.transaction('rw', db.learners, db.events, db.settings, async () => {
          await db.events.where('learnerId').equals(id).delete();
          await db.learners.delete(id);
          const settings = mergeSettings((await db.settings.get(DEVICE_KEY))?.value);
          if (settings.activeLearnerId === id) await db.settings.put({ key: DEVICE_KEY, value: { ...settings, activeLearnerId: null } });
        }),
      ),
    getSettings: async () => mergeSettings((await db.settings.get(DEVICE_KEY))?.value),
    setSettings: (patch) =>
      write(() =>
        db.transaction('rw', db.settings, async () => {
          const next = mergeSettings({ ...(await db.settings.get(DEVICE_KEY))?.value, ...patch });
          await db.settings.put({ key: DEVICE_KEY, value: next });
          return next;
        }),
      ),
    dump: () =>
      db.transaction('r', db.learners, db.events, db.settings, async () => ({
        learners: (await db.learners.toArray()).sort(byCreated),
        events: (await db.events.toArray()).sort(byEventOrder).map(withoutId),
        settings: mergeSettings((await db.settings.get(DEVICE_KEY))?.value),
      })),
    replaceAll: (dump) =>
      write(() =>
        db.transaction('rw', db.learners, db.events, db.settings, async () => {
          await Promise.all([db.learners.clear(), db.events.clear(), db.settings.clear()]);
          await db.learners.bulkAdd(structuredClone(dump.learners));
          await db.events.bulkAdd(dump.events.map(withoutId));
          await db.settings.put({ key: DEVICE_KEY, value: mergeSettings(dump.settings) });
        }),
      ),
    mergeIn: (dump) =>
      write(() =>
        db.transaction('rw', db.learners, db.events, async () => {
          const known = new Set((await db.learners.toArray()).map((l) => l.id));
          const localEvents = await db.events.where('learnerId').anyOf([...known]).toArray();
          const replaced = newerLearners(dump.learners, dump.events, localEvents, known);
          const newLearners = dump.learners.filter((l) => !known.has(l.id));
          await db.learners.bulkAdd(structuredClone(newLearners));
          await db.learners.bulkPut(structuredClone(replaced));
          newLearners.forEach((l) => known.add(l.id));
          const orphan = dump.events.find((e) => !known.has(e.learnerId));
          if (orphan) throw new UnknownLearnerError(orphan.learnerId);
          const have = new Set((await db.events.where('uid').anyOf(dump.events.map((e) => e.uid)).toArray()).map((e) => e.uid));
          const fresh = dump.events.filter((e, i, all) => !have.has(e.uid) && all.findIndex((o) => o.uid === e.uid) === i);
          await db.events.bulkAdd(fresh.map(withoutId));
          return { learnersAdded: newLearners.length, eventsAdded: fresh.length };
        }),
      ),
    subscribe: notifier.subscribe,
    onReloadNeeded: reloadNeeded.subscribe,
  };
}
