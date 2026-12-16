import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { Template } from '@centum/generators';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LevelSpec } from '@centum/content-schema';
import { isUnlocked, planSession, rebuildQuestions, resumePlan, testedOut } from './ladder';
import type { Progress } from './progress';
import { practiceLevel, practiseNow, recommendNext } from './recommend';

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

describe('isUnlocked (Phase A Ruling 1: no locks)', () => {
  it('opens every level of the ladder for a new learner', () => {
    for (const l of pack.ladder) expect(isUnlocked(pack.ladder, l.id)).toBe(true);
  });

  it('opens a level past an optional one, and a later level, with nothing passed', () => {
    const lv = (n: number, kind: LevelSpec['kind'], optional?: true): LevelSpec => ({ id: `phy12-03.L0${n}`, kind, title: kind, count: 3, passMark: 0.8, source: {}, ...(optional ? { optional } : {}) });
    const ladder = [lv(1, 'discover'), lv(2, 'lesson'), lv(3, 'cards'), lv(4, 'easy'), lv(5, 'entrance', true), lv(6, 'mixed')];
    for (const l of ladder) expect(isUnlocked(ladder, l.id)).toBe(true);
  });

  it('does not open a level that is not in the ladder', () => {
    expect(isUnlocked(pack.ladder, 'phy12-99.L42')).toBe(false);
  });

  it('plans no questions for a discover level', () => {
    expect(planSession(pack, templates, level(1), 'l1', 1).questions).toEqual([]);
  });
});

/** A small ladder in the real chapters' shape: reading levels, question levels, an optional entrance level, a checkpoint. */
const lv = (n: number, kind: LevelSpec['kind'], ch = 'phy12-03', optional?: true): LevelSpec => ({
  id: `${ch}.L0${n}`,
  kind,
  title: `${ch} ${kind}`,
  count: kind === 'discover' || kind === 'lesson' || kind === 'cards' ? 0 : 3,
  passMark: 0.8,
  source: {},
  ...(optional ? { optional } : {}),
});
const ladderOf = (ch: string) => [lv(1, 'discover', ch), lv(2, 'lesson', ch), lv(3, 'cards', ch), lv(4, 'easy', ch), lv(5, 'entrance', ch, true), lv(6, 'mixed', ch), lv(7, 'checkpoint', ch), lv(8, 'lookback', ch)];
const passedLevels = (ids: string[]): Progress['levels'] => Object.fromEntries(ids.map((id) => [id, { bestScore: 1, max: 1, stars: 3 as const, passed: true, attempts: 1, lastAt: 0 }]));

describe('testedOut (Phase A Ruling 2)', () => {
  const ladder = ladderOf('phy12-03');

  it('is empty while the checkpoint is not passed', () => {
    expect(testedOut(ladder, {})).toEqual(new Set());
    expect(testedOut(ladder, passedLevels(['phy12-03.L04', 'phy12-03.L06']))).toEqual(new Set());
  });

  it('a passed checkpoint tests out the unpassed question levels before it, not the reading levels, passed levels or later levels', () => {
    expect(testedOut(ladder, passedLevels(['phy12-03.L04', 'phy12-03.L07']))).toEqual(new Set(['phy12-03.L05', 'phy12-03.L06']));
  });

  it('a failed checkpoint attempt tests out nothing', () => {
    const levels = { 'phy12-03.L07': { bestScore: 1, max: 4, stars: 0 as const, passed: false, attempts: 1, lastAt: 0 } };
    expect(testedOut(ladder, levels)).toEqual(new Set());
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
    expect(recommendNext({ progress: p, chapters: chapters(), now })).toMatchObject({ kind: 'resume', href: '/play/?level=phy12-99.L03' });
  });

  it('three open mistakes beat due cards', () => {
    const cards = Object.fromEntries(['1', '2', '3', '4', '5'].map((c) => [c, { step: 0, ease: 2.3, interval: 1, due: now - 1, lapses: 0 }]));
    const p = { ...empty(), cards, mistakes: [mistake('a'), mistake('b'), mistake('c')] };
    expect(recommendNext({ progress: p, chapters: chapters(), now }).kind).toBe('mistakes');
    expect(recommendNext({ progress: { ...p, mistakes: [] }, chapters: chapters(), now }).kind).toBe('cards');
  });

  it('otherwise the first unlocked, unpassed level, then done, then none', () => {
    expect(recommendNext({ progress: empty(), chapters: chapters(), now })).toMatchObject({ kind: 'level', href: '/play/?level=phy12-99.L01' });
    const all = Object.fromEntries(pack.ladder.map((l) => [l.id, { bestScore: 1, max: 1, stars: 3 as const, passed: true, attempts: 1, lastAt: 0 }]));
    expect(recommendNext({ progress: { ...empty(), levels: all }, chapters: chapters(), now }).kind).toBe('done');
    expect(recommendNext({ progress: empty(), chapters: [], now }).kind).toBe('none');
  });

  it('skips a chapter whose checkpoint is passed, and points into the next chapter', () => {
    const a = ladderOf('phy12-03');
    const b = ladderOf('phy12-04');
    const two = [
      { id: 'phy12-03', title: 'A', ladder: a },
      { id: 'phy12-04', title: 'B', ladder: b },
    ];
    expect(recommendNext({ progress: empty(), chapters: two, now })).toMatchObject({ kind: 'level', href: '/play/?level=phy12-03.L01' });
    expect(recommendNext({ progress: { ...empty(), levels: passedLevels(['phy12-03.L07']) }, chapters: two, now })).toMatchObject({ kind: 'level', href: '/play/?level=phy12-04.L01' });
    const bDone = passedLevels(['phy12-03.L07', ...b.map((l) => l.id)]);
    expect(recommendNext({ progress: { ...empty(), levels: bDone }, chapters: two, now }).kind).toBe('done');
  });

  it('always says why', () => {
    for (const chs of [chapters(), []]) expect(recommendNext({ progress: empty(), chapters: chs, now }).why.trim()).not.toBe('');
  });
});

describe('practiceLevel (Phase A Ruling 3)', () => {
  it("is the chapter's mixed level", () => {
    expect(practiceLevel(ladderOf('phy12-03'))?.id).toBe('phy12-03.L06');
  });

  it('falls back to the first question level when the chapter has no mixed level', () => {
    expect(practiceLevel(pack.ladder)?.id).toBe('phy12-99.L04');
  });

  it('is undefined for a ladder of reading levels only', () => {
    expect(practiceLevel(ladderOf('phy12-03').slice(0, 3))).toBeUndefined();
  });
});

describe('practiseNow (Phase A Ruling 3)', () => {
  const now = Date.UTC(2026, 10, 28);
  const fresh = (over: Partial<Progress> = {}): Progress => ({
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
    ...over,
  });
  const two = [
    { id: 'phy12-03', title: 'A', ladder: ladderOf('phy12-03') },
    { id: 'phy12-04', title: 'B', ladder: ladderOf('phy12-04') },
  ];
  const go = (progress: Progress, chapters = two) => practiseNow({ progress, chapters }, recommendNext({ progress, chapters, now }));

  it("opens the recommended chapter's mixed level", () => {
    expect(go(fresh())).toMatchObject({ chapterId: 'phy12-03', title: 'A', href: '/play/?level=phy12-03.L06' });
  });

  it('moves to the next chapter when the first is tested out', () => {
    expect(go(fresh({ levels: passedLevels(['phy12-03.L07']) }))).toMatchObject({ chapterId: 'phy12-04', href: '/play/?level=phy12-04.L06' });
  });

  it('follows a resumed session into its chapter', () => {
    const openSession = { sessionId: 's', levelId: 'phy12-04.L04', questionIds: ['q'], answered: 0 };
    expect(go(fresh({ openSession }))).toMatchObject({ chapterId: 'phy12-04', href: '/play/?level=phy12-04.L06' });
  });

  it('uses the first chapter when every chapter is done, and is null with no chapters', () => {
    const all = passedLevels(two.flatMap((c) => c.ladder.map((l) => l.id)));
    expect(go(fresh({ levels: all }))).toMatchObject({ chapterId: 'phy12-03' });
    expect(go(fresh(), [])).toBeNull();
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
