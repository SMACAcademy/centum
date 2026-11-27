import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { Template } from '@centum/generators';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LevelSpec } from '@centum/content-schema';
import { isUnlocked, planSession, rebuildQuestions, resumePlan } from './ladder';
import type { Progress } from './progress';
import { recommendNext } from './recommend';

let pack: Awaited<ReturnType<(typeof FIXTURE_CHAPTERS)[number]['load']>>['pack'];
let templates: Template[];
beforeAll(async () => {
  ({ pack, templates } = await FIXTURE_CHAPTERS[0]!.load());
});

const level = (n: number) => pack.ladder[n - 1]!;

describe('planSession', () => {
  it('is deterministic for the same learner, level and attempt, and differs for attempt 2', () => {
    const a = planSession(pack, templates, level(5), 'L', 1);
    expect(planSession(pack, templates, level(5), 'L', 1)).toEqual(a);
    expect(a.sessionId).toBe('L:phy12-99.L05:1');
    expect(a.questions).toHaveLength(4);
    expect(planSession(pack, templates, level(5), 'L', 2).questions.map((q) => q.id)).not.toEqual(a.questions.map((q) => q.id));
  });

  it('puts hand-written questions first, then generated ones', () => {
    const plan = planSession(pack, templates, level(4), 'L', 1);
    const kinds = plan.questions.map((q) => (q.id.startsWith('hw:') ? 'hw' : 'gen'));
    // L04 lists three hand-written questions and draws one generated question to make four.
    expect(kinds).toEqual(['hw', 'hw', 'hw', 'gen']);
  });

  it('gives no questions for discover, lesson and cards levels, and opens hints on guided levels', () => {
    for (const n of [1, 2, 3]) expect(planSession(pack, templates, level(n), 'L', 1).questions).toEqual([]);
    expect(planSession(pack, templates, { ...level(5), kind: 'guided' }, 'L', 1).hintsOpen).toBe(true);
  });
});

describe('rebuildQuestions', () => {
  it('rebuilds generated and hand-written ids, and reports a bumped template version under changed', () => {
    const plan = planSession(pack, templates, level(5), 'L', 1);
    const ids = plan.questions.map((q) => q.id);
    expect(rebuildQuestions(pack, templates, ids).questions.map((q) => q.id)).toEqual(ids);
    const bumped = templates.map((t) => ({ ...t, version: t.version + 1 }));
    const result = rebuildQuestions(pack, bumped, ids);
    expect(result.changed.length).toBeGreaterThan(0);
    expect(result.changed.every((id) => id.startsWith('gen:'))).toBe(true);
    expect(rebuildQuestions(pack, templates, ['gen:nope:1:1', 'hw:phy12-99:42']).missing).toEqual(['gen:nope:1:1', 'hw:phy12-99:42']);
  });
});

describe('isUnlocked', () => {
  const passed = (ids: string[]): Progress['levels'] => Object.fromEntries(ids.map((id) => [id, { bestScore: 1, max: 1, stars: 3, passed: true, attempts: 1, lastAt: 0 }]));
  it('the first three levels (discover, lesson, cards) are always open; later ones need the previous one passed; unlockAll opens all', () => {
    expect(isUnlocked(pack.ladder, 'phy12-99.L01', {}, false)).toBe(true);
    expect(isUnlocked(pack.ladder, 'phy12-99.L02', {}, false)).toBe(true);
    expect(isUnlocked(pack.ladder, 'phy12-99.L03', {}, false)).toBe(true);
    expect(isUnlocked(pack.ladder, 'phy12-99.L04', {}, false)).toBe(false);
    expect(isUnlocked(pack.ladder, 'phy12-99.L04', passed(['phy12-99.L03']), false)).toBe(true);
    expect(isUnlocked(pack.ladder, 'phy12-99.L06', {}, true)).toBe(true);
  });
});

describe('isUnlocked with discover and optional levels (plan 1C Task 2)', () => {
  const lv = (n: number, kind: LevelSpec['kind'], optional?: true): LevelSpec => ({ id: `phy12-03.L0${n}`, kind, title: kind, count: kind === 'discover' || kind === 'lesson' || kind === 'cards' ? 0 : 3, passMark: 0.8, source: {}, ...(optional ? { optional } : {}) });
  const ladder = [lv(1, 'discover'), lv(2, 'lesson'), lv(3, 'cards'), lv(4, 'easy'), lv(5, 'entrance', true), lv(6, 'mixed')];
  const passed = (ids: string[]): Progress['levels'] => Object.fromEntries(ids.map((id) => [id, { bestScore: 1, max: 1, stars: 3, passed: true, attempts: 1, lastAt: 0 }]));

  it('keeps discover, lesson and cards always open', () => {
    for (const id of ['phy12-03.L01', 'phy12-03.L02', 'phy12-03.L03']) expect(isUnlocked(ladder, id, {}, false)).toBe(true);
    expect(isUnlocked(ladder, 'phy12-03.L04', {}, false)).toBe(false);
    expect(isUnlocked(ladder, 'phy12-03.L04', passed(['phy12-03.L03']), false)).toBe(true);
  });

  it('opens the level after an optional level when the level before the optional one is passed', () => {
    expect(isUnlocked(ladder, 'phy12-03.L05', passed(['phy12-03.L04']), false)).toBe(true);
    expect(isUnlocked(ladder, 'phy12-03.L06', passed(['phy12-03.L04']), false)).toBe(true);
    expect(isUnlocked(ladder, 'phy12-03.L06', passed(['phy12-03.L03']), false)).toBe(false);
  });

  it('plans no questions for a discover level', () => {
    expect(planSession(pack, templates, ladder[0]!, 'l1', 1).questions).toEqual([]);
  });
});

describe('recommendNext', () => {
  const now = Date.UTC(2026, 10, 28);
  const empty = (): Progress => ({
    xpTotal: 0,
    xpToday: 0,
    xpByDay: [],
    streak: { current: 0, best: 0, freezes: 1, usedFreezeDays: [], repair: null },
    levels: {},
    concepts: {},
    cards: {},
    openSession: null,
    openSessions: {},
    mistakes: [],
    mistakesCorrected: 0,
  });
  const chapters = () => [{ id: 'phy12-99', ladder: pack.ladder }];
  const mistake = (q: string) => ({ key: q, questionId: q, templateId: null, chapterId: 'phy12-99', conceptId: 'speed', firstAt: 0, lastAt: 0, sessionId: 's', response: null, result: { correct: false, score: 0, maxScore: 1 }, open: true });

  it('an open session beats everything', () => {
    const p = { ...empty(), openSession: { sessionId: 's', levelId: 'phy12-99.L03', questionIds: [], answered: 1 }, mistakes: [mistake('a'), mistake('b'), mistake('c')] };
    expect(recommendNext({ progress: p, chapters: chapters(), unlockAll: false, now })).toMatchObject({ kind: 'resume', href: '/play/?level=phy12-99.L03' });
  });

  it('three open mistakes beat due cards', () => {
    const cards = Object.fromEntries(['1', '2', '3', '4', '5'].map((c) => [c, { step: 0, ease: 2.3, interval: 1, due: now - 1, lapses: 0 }]));
    const p = { ...empty(), cards, mistakes: [mistake('a'), mistake('b'), mistake('c')] };
    expect(recommendNext({ progress: p, chapters: chapters(), unlockAll: false, now }).kind).toBe('mistakes');
    expect(recommendNext({ progress: { ...p, mistakes: [] }, chapters: chapters(), unlockAll: false, now }).kind).toBe('cards');
  });

  it('otherwise the first unlocked, unpassed level, then done, then none', () => {
    expect(recommendNext({ progress: empty(), chapters: chapters(), unlockAll: false, now })).toMatchObject({ kind: 'level', href: '/play/?level=phy12-99.L01' });
    const all = Object.fromEntries(pack.ladder.map((l) => [l.id, { bestScore: 1, max: 1, stars: 3 as const, passed: true, attempts: 1, lastAt: 0 }]));
    expect(recommendNext({ progress: { ...empty(), levels: all }, chapters: chapters(), unlockAll: false, now }).kind).toBe('done');
    expect(recommendNext({ progress: empty(), chapters: [], unlockAll: false, now }).kind).toBe('none');
  });

  it('always says why', () => {
    for (const chs of [chapters(), []]) expect(recommendNext({ progress: empty(), chapters: chs, unlockAll: false, now }).why.trim()).not.toBe('');
  });
});

describe('resumePlan', () => {
  it('resumes the stored questions even when the level pool has grown', () => {
    const first = planSession(pack, templates, level(5), 'L', 1);
    const open = { sessionId: first.sessionId, questionIds: first.questions.map((q) => q.id) };
    const grown = [...templates, { ...templates[0]!, id: 'phy12-99.extra' }];
    const r = resumePlan(pack, grown, { ...level(5), count: 6 }, open);
    expect('plan' in r && r.plan.questions.map((q) => q.id)).toEqual(open.questionIds);
    expect('plan' in r && r.plan.sessionId).toBe(first.sessionId);
  });

  it('asks to abandon when a stored question changed or vanished', () => {
    const first = planSession(pack, templates, level(5), 'L', 1);
    const open = { sessionId: first.sessionId, questionIds: first.questions.map((q) => q.id) };
    const bumped = templates.map((t) => ({ ...t, version: t.version + 1 }));
    expect(resumePlan(pack, bumped, level(5), open)).toEqual({ abandon: first.sessionId });
  });
});
