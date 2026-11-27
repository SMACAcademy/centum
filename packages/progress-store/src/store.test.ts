import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, openStore, type Learner, type Store } from './index';

let dbCount = 0;
const makers: [string, () => Promise<Store>][] = [
  ['dexie', () => openStore({ dbName: `centum-test-${++dbCount}` })],
  ['memory', () => openStore({ forceMemory: true })],
];

const input: Omit<Learner, 'id' | 'createdAt'> = {
  nickname: 'Asha',
  classLevel: 'XII',
  subject: 'physics',
  target: 'board-jee',
  dailyGoalXp: 50,
  avatar: 1,
};

describe.each(makers)('%s store', (_name, make) => {
  it('createLearner then listLearners returns it with an id and createdAt', async () => {
    const store = await make();
    const made = await store.createLearner(input);
    expect(made.id).toMatch(/.+/);
    expect(made.createdAt).toBeGreaterThan(0);
    expect(await store.listLearners()).toEqual([made]);
  });

  it('createLearner also appends a learner_created event', async () => {
    const store = await make();
    const made = await store.createLearner(input);
    const events = await store.eventsFor(made.id);
    expect(events).toHaveLength(1);
    expect(events[0]?.type).toBe('learner_created');
  });

  it('appendEvents assigns a unique uid to each event', async () => {
    const store = await make();
    const { id } = await store.createLearner(input);
    const stored = await store.appendEvents([
      { type: 'session_started', learnerId: id, at: 1, payload: {} },
      { type: 'session_started', learnerId: id, at: 2, payload: {} },
    ]);
    const uids = stored.map((e) => e.uid);
    expect(new Set(uids).size).toBe(2);
    expect(uids.every((u) => u.length > 0)).toBe(true);
  });

  it('appendEvents for an unknown learner throws and stores nothing', async () => {
    const store = await make();
    await expect(store.appendEvents([{ type: 'session_started', learnerId: 'nobody', at: 1, payload: {} }])).rejects.toThrow(
      /nobody/,
    );
    expect(await store.eventsFor('nobody')).toEqual([]);
  });

  it('updateLearner returns the updated learner and logs the change', async () => {
    const store = await make();
    const { id } = await store.createLearner(input);
    const next = await store.updateLearner(id, { nickname: 'Asha K' });
    expect(next.nickname).toBe('Asha K');
    expect((await store.eventsFor(id)).map((e) => e.type)).toEqual(['learner_created', 'learner_updated']);
  });

  it('deleteLearner removes the learner, their events, and clears activeLearnerId', async () => {
    const store = await make();
    const { id } = await store.createLearner(input);
    await store.setSettings({ activeLearnerId: id });
    await store.deleteLearner(id);
    expect(await store.listLearners()).toEqual([]);
    expect(await store.eventsFor(id)).toEqual([]);
    expect((await store.getSettings()).activeLearnerId).toBeNull();
  });

  it('getSettings returns DEFAULT_SETTINGS on a new store, and unlockAll is false', async () => {
    const store = await make();
    expect(await store.getSettings()).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS.unlockAll).toBe(false);
  });

  it('mergeIn adds unseen events by uid and skips known uids', async () => {
    const source = await make();
    const { id } = await source.createLearner(input);
    await source.appendEvents([{ type: 'session_started', learnerId: id, at: 5, payload: {} }]);
    const dump = await source.dump();

    const target = await make();
    expect(await target.mergeIn(dump)).toEqual({ learnersAdded: 1, eventsAdded: 2 });
    expect(await target.mergeIn(dump)).toEqual({ learnersAdded: 0, eventsAdded: 0 });
    expect(await target.eventsFor(id)).toHaveLength(2);
  });

  it('mergeIn adds learners whose id is new and keeps existing learners unchanged', async () => {
    const target = await make();
    const mine = await target.createLearner(input);
    const renamed = { ...mine, nickname: 'Changed elsewhere' };
    const other: Learner = { ...mine, id: 'other-learner', nickname: 'Ravi' };
    const result = await target.mergeIn({ learners: [renamed, other], events: [], settings: DEFAULT_SETTINGS });
    expect(result.learnersAdded).toBe(1);
    const names = (await target.listLearners()).map((l) => l.nickname).sort();
    expect(names).toEqual(['Asha', 'Ravi']);
  });

  it('mergeIn keeps this device settings', async () => {
    const target = await make();
    await target.setSettings({ theme: 'light' });
    await target.mergeIn({ learners: [], events: [], settings: { ...DEFAULT_SETTINGS, theme: 'dark' } });
    expect((await target.getSettings()).theme).toBe('light');
  });

  it("replaceAll leaves exactly the dump's contents", async () => {
    const source = await make();
    const kept = await source.createLearner(input);
    await source.setSettings({ theme: 'contrast' });
    const dump = await source.dump();

    const target = await make();
    await target.createLearner({ ...input, nickname: 'Only here' });
    await target.replaceAll(dump);
    expect(await target.listLearners()).toEqual([kept]);
    expect((await target.eventsFor(kept.id)).map((e) => e.uid)).toEqual(dump.events.map((e) => e.uid));
    expect((await target.getSettings()).theme).toBe('contrast');
  });

  it('subscribe is called after a committed write', async () => {
    const store = await make();
    const listener = vi.fn();
    const stop = store.subscribe(listener);
    await store.createLearner(input);
    expect(listener).toHaveBeenCalled();
    stop();
    listener.mockClear();
    await store.setSettings({ sound: true });
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('openStore without IndexedDB', () => {
  const saved = globalThis.indexedDB;
  afterEach(() => {
    globalThis.indexedDB = saved;
  });

  it('falls back to memory with persistent=false', async () => {
    // @ts-expect-error the test removes IndexedDB to imitate a browser that blocks it
    delete globalThis.indexedDB;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const store = await openStore({ dbName: 'centum-no-idb' });
    expect(store.persistent).toBe(false);
    await store.createLearner(input);
    expect(await store.listLearners()).toHaveLength(1);
    warn.mockRestore();
  });

  it('a real IndexedDB store says it is persistent', async () => {
    const store = await openStore({ dbName: 'centum-persistent' });
    expect(store.persistent).toBe(true);
  });
});

describe.each(makers)('%s store, Phase 1B rules', (_name, make) => {
  it('eventsFor orders by at then uid, whatever the insertion order', async () => {
    const store = await make();
    const { id } = await store.createLearner(input);
    await store.appendEvents([{ type: 'session_started', learnerId: id, at: 5, payload: {} }]);
    await store.appendEvents([{ type: 'session_started', learnerId: id, at: 1, payload: {} }]);
    await store.appendEvents([{ type: 'session_started', learnerId: id, at: 5, payload: {} }]);
    const events = (await store.eventsFor(id)).filter((e) => e.type === 'session_started');
    expect(events.map((e) => e.at)).toEqual([1, 5, 5]);
    const fives = events.filter((e) => e.at === 5).map((e) => e.uid);
    expect(fives).toEqual([...fives].sort());
  });

  it('a merged device and the source list the same events in the same order', async () => {
    const a = await make();
    const { id } = await a.createLearner(input);
    for (const at of [30, 10, 20]) await a.appendEvents([{ type: 'session_started', learnerId: id, at, payload: {} }]);
    const b = await make();
    await b.mergeIn(await a.dump());
    expect((await b.eventsFor(id)).map((e) => e.uid)).toEqual((await a.eventsFor(id)).map((e) => e.uid));
  });

  it('mergeIn takes the incoming learner record when its latest update is newer', async () => {
    const b = await make();
    const mine = await b.createLearner({ ...input, classLevel: 'XI' });
    const local = await b.eventsFor(mine.id);
    const latestLocal = Math.max(...local.map((e) => e.at));
    const file = await b.dump();
    file.learners = [{ ...mine, classLevel: 'XII' }];
    file.events.push({ type: 'learner_updated', learnerId: mine.id, at: latestLocal + 1000, payload: { classLevel: 'XII' }, uid: 'u-newer' });
    await b.mergeIn(file);
    expect((await b.listLearners())[0]?.classLevel).toBe('XII');
  });

  it("mergeIn keeps this device's learner record when this device's update is newer", async () => {
    const b = await make();
    const mine = await b.createLearner({ ...input, classLevel: 'XI' });
    const file = await b.dump();
    file.learners = [{ ...mine, classLevel: 'XII' }];
    file.events.push({ type: 'learner_updated', learnerId: mine.id, at: 1, payload: { classLevel: 'XII' }, uid: 'u-older' });
    await b.mergeIn(file);
    expect((await b.listLearners())[0]?.classLevel).toBe('XI');
  });
});

describe('dexie store across tabs', () => {
  it('a write in one store notifies another store on the same database', async () => {
    const name = `centum-tabs-${++dbCount}`;
    const a = await openStore({ dbName: name });
    const b = await openStore({ dbName: name });
    const heard = vi.fn();
    b.subscribe(heard);
    await a.createLearner(input);
    await vi.waitFor(() => expect(heard).toHaveBeenCalled());
  });

  it('a schema upgrade elsewhere asks for a reload', async () => {
    const name = `centum-upgrade-${++dbCount}`;
    const store = await openStore({ dbName: name });
    const reload = vi.fn();
    store.onReloadNeeded(reload);
    const { default: Dexie } = await import('dexie');
    const newer = new Dexie(name);
    newer.version(2).stores({ learners: 'id', events: '++id, &uid, learnerId, at', settings: 'key', extra: 'id' });
    await newer.open();
    await vi.waitFor(() => expect(reload).toHaveBeenCalled());
    newer.close();
  });
});

describe.each(makers)('%s store, equal times', (_name, make) => {
  it('events written in one call with the same time keep the order they were written in', async () => {
    const store = await make();
    const { id } = await store.createLearner(input);
    const stored = await store.appendEvents([1, 2, 3, 4, 5].map((n) => ({ type: 'xp' as const, learnerId: id, at: 42, payload: { n } })));
    expect(stored.map((e) => e.payload.n)).toEqual([1, 2, 3, 4, 5]);
    const read = (await store.eventsFor(id)).filter((e) => e.type === 'xp');
    expect(read.map((e) => e.payload.n)).toEqual([1, 2, 3, 4, 5]);
  });
});
