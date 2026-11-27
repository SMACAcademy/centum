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
