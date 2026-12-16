import { describe, expect, it } from 'vitest';
import { backupFileName, exportBackup, importBackup, sealBackup, validateBackup, type BackupFile } from './backup';
import { AVATAR_COUNT, EVENT_TYPES, NICKNAME_MAX_LENGTH, openStore, type EventPayloads, type Learner, type Store } from './index';

const input: Omit<Learner, 'id' | 'createdAt'> = {
  nickname: 'Asha',
  classLevel: 'XII',
  subject: 'physics',
  target: 'board-jee',
  dailyGoalXp: 50,
  avatar: 1,
};

async function storeWith(nickname = 'Asha', sessions = 0): Promise<{ store: Store; learner: Learner }> {
  const store = await openStore({ forceMemory: true });
  const learner = await store.createLearner({ ...input, nickname });
  for (let i = 0; i < sessions; i++) await store.appendEvents([{ type: 'session_started', learnerId: learner.id, at: i + 1, payload: {} }]);
  return { store, learner };
}

async function expectRejected(json: unknown, reason: RegExp) {
  const result = await validateBackup(json);
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.reason).toMatch(reason);
}

describe('exportBackup and validateBackup', () => {
  it('export then validate round-trips and preview counts events per learner', async () => {
    const { store } = await storeWith('Asha', 2);
    const file = await exportBackup(store);
    const result = await validateBackup(JSON.parse(JSON.stringify(file)));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.file).toEqual(file);
    expect(result.preview.learners).toEqual([{ id: file.learners[0]!.id, nickname: 'Asha', classLevel: 'XII', events: 3 }]);
    expect(result.preview.exportedAt).toBe(file.exportedAt);
  });

  it('accepts the file as text too', async () => {
    const { store } = await storeWith();
    const file = await exportBackup(store);
    expect((await validateBackup(JSON.stringify(file))).ok).toBe(true);
  });

  it('exportBackup(store, id) contains only that learner and their events', async () => {
    const { store, learner } = await storeWith('Asha', 1);
    await store.createLearner({ ...input, nickname: 'Ravi' });
    const file = await exportBackup(store, learner.id);
    expect(file.learners.map((l) => l.nickname)).toEqual(['Asha']);
    expect(file.events.every((e) => e.learnerId === learner.id)).toBe(true);
    expect(file.events).toHaveLength(2);
  });

  it('names the file after the learner and the date', async () => {
    const { store, learner } = await storeWith('Asha K');
    const one = await exportBackup(store, learner.id);
    expect(backupFileName(one)).toBe(`centum-backup-asha-k-${one.exportedAt.slice(0, 10)}.json`);
    await store.createLearner({ ...input, nickname: 'Ravi' });
    const all = await exportBackup(store);
    expect(backupFileName(all)).toBe(`centum-backup-all-${all.exportedAt.slice(0, 10)}.json`);
  });
});

describe('validateBackup rejects wrong files', () => {
  it('another app', async () => {
    await expectRejected({ app: 'foundation-ladder', schemaVersion: 1 }, /not a Centum backup/);
  });

  it('a PDF or other non-JSON text', async () => {
    await expectRejected('%PDF-1.7', /not a Centum backup/);
  });

  it('a real Centum backup cut short (download or copy stopped) is damaged, not foreign (1A review M1)', async () => {
    const { store } = await storeWith('Asha', 3);
    const text = JSON.stringify(await exportBackup(store), null, 1);
    for (const cut of [0.2, 0.5, 0.9]) await expectRejected(text.slice(0, Math.floor(text.length * cut)), /^This backup file is damaged/);
  });

  it('truncated JSON from another app is still not a Centum backup', async () => {
    await expectRejected('{"app": "foundation-ladder", "schemaVersion": 1, "learn', /not a Centum backup/);
    await expectRejected('{"name": "centum notes", "items": [', /not a Centum backup/);
  });

  it('a newer schema version', async () => {
    const { store } = await storeWith();
    const file = await exportBackup(store);
    await expectRejected({ ...file, schemaVersion: 2 }, /newer version of Centum/);
  });

  it('a tampered event (checksum mismatch)', async () => {
    const { store } = await storeWith('Asha', 1);
    const file = await exportBackup(store);
    const tampered = structuredClone(file);
    tampered.events[0]!.at = 999;
    await expectRejected(tampered, /damaged/);
  });

  it('a file missing its events', async () => {
    const { store } = await storeWith();
    const file: Partial<BackupFile> = { ...(await exportBackup(store)) };
    delete file.events;
    await expectRejected(file, /damaged/);
  });

  it('an event whose learner is not in the file', async () => {
    const { store } = await storeWith('Asha', 1);
    const file = await exportBackup(store);
    const orphaned = await sealBackup({ ...file, events: file.events.map((e) => ({ ...e, learnerId: 'nobody' })) });
    await expectRejected(orphaned, /damaged/);
  });
});

describe('nickname length (1A review M16)', () => {
  it('the backup schema allows exactly the nickname length the profile form allows', async () => {
    expect(NICKNAME_MAX_LENGTH).toBe(24);
    const longest = await storeWith('A'.repeat(NICKNAME_MAX_LENGTH));
    expect((await validateBackup(await exportBackup(longest.store))).ok).toBe(true);
    const file = await exportBackup((await storeWith('Asha')).store);
    const tooLong = await sealBackup({ ...file, learners: file.learners.map((l) => ({ ...l, nickname: 'A'.repeat(NICKNAME_MAX_LENGTH + 1) })) });
    await expectRejected(tooLong, /damaged/);
  });

  it('avatars come from a fixed set', () => {
    expect(AVATAR_COUNT).toBe(6);
  });
});

describe('importBackup', () => {
  it('merge import from a device that shares history adds only new events', async () => {
    const { store: a, learner } = await storeWith('Asha', 1);
    const b = await openStore({ forceMemory: true });
    await importBackup(b, await exportBackup(a), 'replace');

    for (let i = 0; i < 3; i++) await a.appendEvents([{ type: 'session_started', learnerId: learner.id, at: 100 + i, payload: {} }]);
    const result = await importBackup(b, await exportBackup(a), 'merge');
    expect(result).toEqual({ learnersAdded: 0, eventsAdded: 3 });
    expect(await b.eventsFor(learner.id)).toHaveLength(5);
  });

  it('replace import leaves no learner that was only on this device', async () => {
    const { store: a } = await storeWith('Asha');
    const { store: b } = await storeWith('Only here');
    await importBackup(b, await exportBackup(a), 'replace');
    expect((await b.listLearners()).map((l) => l.nickname)).toEqual(['Asha']);
  });

  it('a rejected file changes nothing', async () => {
    const { store } = await storeWith('Asha', 1);
    const before = await store.dump();
    const bad = { ...(await exportBackup(store)), schemaVersion: 2 } as unknown as BackupFile;
    await expect(importBackup(store, bad, 'replace')).rejects.toThrow(/newer version of Centum/);
    expect(await store.dump()).toEqual(before);
  });
});

describe('review fixes', () => {
  it('a backup made on this device restores even when stored data has extra keys', async () => {
    const { store } = await storeWith('Asha', 1);
    // An older or future build may have written a setting this version does not know.
    await store.setSettings({ fontSize: 'large' } as unknown as Partial<import('./types').DeviceSettings>);
    const file = await exportBackup(store);
    const result = await validateBackup(JSON.parse(JSON.stringify(file)));
    expect(result.ok).toBe(true);
    const target = await openStore({ forceMemory: true });
    await importBackup(target, file, 'replace');
    expect((await target.listLearners()).map((l) => l.nickname)).toEqual(['Asha']);
  });

  it('settings keep only known keys', async () => {
    const store = await openStore({ forceMemory: true });
    const next = await store.setSettings({ fontSize: 'large' } as unknown as Partial<import('./types').DeviceSettings>);
    expect(Object.keys(next)).not.toContain('fontSize');
  });

  it('a backup that holds no profiles is refused, so Replace cannot empty the device', async () => {
    const empty = await openStore({ forceMemory: true });
    await expectRejected(await exportBackup(empty), /holds no profiles/);
  });
});

describe('learning events in backups', () => {
  it('a backup holding attempt, level_result, card_review, xp and mistake_tagged events exports, validates and restores', async () => {
    const { store, learner } = await storeWith('Asha');
    const at = Date.now();
    await store.appendEvents([
      { type: 'session_started', learnerId: learner.id, at, payload: { sessionId: 's1', levelId: 'phy12-99.L03', chapterId: 'phy12-99', seed: 's1', questionIds: ['q1'] } },
      { type: 'attempt', learnerId: learner.id, at, payload: { sessionId: 's1', questionId: 'q1' } },
      { type: 'level_result', learnerId: learner.id, at, payload: { sessionId: 's1', passed: true } },
      { type: 'card_review', learnerId: learner.id, at, payload: { cardId: 'c1', grade: 'good' } },
      { type: 'xp', learnerId: learner.id, at, payload: { amount: 10, reason: 'answer' } },
      { type: 'mistake_tagged', learnerId: learner.id, at, payload: { sessionId: 's1', questionId: 'q1', tag: 'units' } },
    ]);
    const file = await exportBackup(store);
    expect((await validateBackup(JSON.parse(JSON.stringify(file)))).ok).toBe(true);
    const target = await openStore({ forceMemory: true });
    await importBackup(target, file, 'replace');
    expect(await target.eventsFor(learner.id)).toHaveLength(7);
  });

  it('a backup holding an exam_result event exports, validates and restores (Phase B)', async () => {
    const { store, learner } = await storeWith('Asha');
    const at = Date.now();
    const payload: EventPayloads['exam_result'] = {
      examId: 'exam:jee-main-physics:1',
      patternId: 'jee-main-physics',
      title: 'JEE Main Physics sectional',
      startedAt: at - 60_000,
      finishedAt: at,
      score: 3,
      maxScore: 8,
      budgetMs: 144_000,
      rows: [
        { questionId: 'q1', templateId: null, chapterId: 'phy12-99', conceptId: 'speed', section: 'Section A', status: 'correct', marks: 4, timeMs: 20_000, response: { kind: 'mcq', option: 'b' } },
        { questionId: 'gen:t:1:5~mcq', templateId: 't', chapterId: 'phy12-99', conceptId: 'speed', section: 'Section A', status: 'wrong', marks: -1, timeMs: 40_000, response: { kind: 'mcq', option: 'a' } },
      ],
    };
    await store.appendEvents([{ type: 'exam_result', learnerId: learner.id, at, payload }]);
    const file = await exportBackup(store);
    const checked = await validateBackup(JSON.parse(JSON.stringify(file)));
    expect(checked.ok).toBe(true);
    const target = await openStore({ forceMemory: true });
    await importBackup(target, file, 'replace');
    const restored = (await target.eventsFor(learner.id)).find((e) => e.type === 'exam_result');
    expect(restored?.payload).toEqual(payload);
    expect(EVENT_TYPES).toContain('exam_result');
  });
});
