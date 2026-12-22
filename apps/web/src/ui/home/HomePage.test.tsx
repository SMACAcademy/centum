import { CHAPTERS } from '@centum/content';
import { openStore, type ClassLevel, type NewEvent } from '@centum/progress-store';
import { dayKey } from '@centum/learning';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { simulationOfTheDay, simulationsOf } from '@/ui/lab/catalog';
import { HomePage } from './HomePage';

async function renderFor(classLevel: ClassLevel, history: (learnerId: string) => NewEvent[] = () => []): Promise<string> {
  const store = await openStore({ forceMemory: true });
  const learner = await store.createLearner({ nickname: 'Asha', classLevel, subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: learner.id });
  const past = history(learner.id);
  if (past.length > 0) await store.appendEvents(past);
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <HomePage />
    </StoreProvider>,
  );
  await screen.findByRole('heading', { name: /hello, asha/i });
  return learner.id;
}

describe('HomePage copy follows the learner class', () => {
  afterEach(cleanup);

  it('Class 12 learners hear that Current Electricity comes first', async () => {
    await renderFor('XII');
    expect(screen.getByText(/current electricity/i)).toBeTruthy();
  });

  it('Class 11 learners are not told a Class 12 chapter is theirs', async () => {
    await renderFor('XI');
    expect(screen.queryByText(/current electricity/i)).toBeNull();
    expect(screen.getByText(/class 11 physics/i)).toBeTruthy();
  });
});

describe('HomePage subject rings (backlog 1B)', () => {
  afterEach(cleanup);

  it('the Physics ring shows the share of levels passed in the registered chapters; the others stay at 0', async () => {
    const entry = CHAPTERS.find((c) => c.classLevel === 'XII')!;
    const { pack } = await entry.load();
    const passed = pack.ladder.slice(0, 2);
    const at = Date.now() - 60_000;
    await renderFor('XII', (learnerId) =>
      passed.map((l, i) => ({
        type: 'level_result' as const,
        learnerId,
        at: at + i,
        payload: { sessionId: `s${i}`, levelId: l.id, chapterId: pack.chapter.id, score: 1, max: 1, passed: true, stars: 3, questionIds: [] },
      })),
    );
    const ladders = await Promise.all(CHAPTERS.filter((c) => c.classLevel === 'XII').map(async (c) => (await c.load()).pack.ladder.length));
    const total = ladders.reduce((a, b) => a + b, 0);
    const want = Math.round((100 * passed.length) / total);
    expect(await screen.findByRole('img', { name: `Physics progress: ${want} of 100` })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Chemistry progress: 0 of 100' })).toBeTruthy();
  }, 30_000); // loads every registered chapter: a cold import, slow when the release check runs beside content:check
});

describe('HomePage practice and Full-Marks ring (Phase A Rulings 3 and 7)', () => {
  afterEach(cleanup);

  const passedLevel = (learnerId: string, levelId: string): NewEvent => ({
    type: 'level_result' as const,
    learnerId,
    at: Date.now() - 60_000,
    payload: { sessionId: `seed:${levelId}`, levelId, chapterId: levelId.split('.')[0]!, score: 1, max: 1, passed: true, stars: 3, questionIds: [] },
  });

  it("'Practise now' opens the recommended chapter's mixed level in one tap", async () => {
    await renderFor('XII');
    const link = await screen.findByRole('link', { name: /practise now/i });
    expect(link.getAttribute('href')).toMatch(/\/play\/?\?level=phy12-01\.L11$/);
  }, 30_000);

  it('the Full-Marks ring is 0 for a new learner', async () => {
    await renderFor('XII');
    await screen.findByRole('link', { name: /practise now/i });
    expect(screen.getByRole('img', { name: 'Physics Full-Marks progress: 0 of 100' })).toBeTruthy();
  }, 30_000);

  it('the Full-Marks ring rises above 0 after a passed lesson', async () => {
    await renderFor('XII', (learnerId) => [passedLevel(learnerId, 'phy12-01.L02')]);
    await screen.findByRole('link', { name: /practise now/i });
    const ring = screen.getByRole('img', { name: /physics full-marks progress/i });
    const value = Number(/: (\d+) of 100/.exec(ring.getAttribute('aria-label') ?? '')?.[1]);
    expect(value).toBeGreaterThan(0);
  }, 30_000);
});

describe('HomePage links to Progress (Phase B W3)', () => {
  afterEach(cleanup);

  it('has a "Your progress" link to the Progress page', async () => {
    await renderFor('XII');
    expect(screen.getByRole('link', { name: 'Your progress' }).getAttribute('href')).toMatch(/\/progress\/?$/);
  });
});

describe('HomePage simulation of the day (root-cause panel S3)', () => {
  afterEach(cleanup);

  it('shows one mode of one of the learner’s labs, what to look for, and a button to it', async () => {
    const learnerId = await renderFor('XII');
    const packs = await Promise.all(CHAPTERS.filter((c) => c.classLevel === 'XII').map(async (c) => (await c.load()).pack));
    const { sim, mode } = simulationOfTheDay(simulationsOf(packs), dayKey(Date.now()), learnerId)!;
    const card = await screen.findByRole('region', { name: /try a simulation/i });
    expect(within(card).getByRole('heading', { name: mode.label })).toBeTruthy();
    expect(within(card).getByText(mode.description)).toBeTruthy();
    const href = within(card).getByRole('link', { name: /open the simulation/i }).getAttribute('href');
    // Outside the Next build, Link drops the trailing slash that trailingSlash: true adds in the export.
    expect(href?.replace('/lab?', '/lab/?')).toBe(`/lab/?chapter=${sim.chapterId}&lab=${sim.spec.id}&mode=${mode.id}`);
  }, 30_000);

  it('a Class 11 learner gets a simulation from a Class 11 chapter (XI-3, 23 Dec)', async () => {
    await renderFor('XI');
    const card = await screen.findByRole('region', { name: /try a simulation/i });
    expect(within(card).getByRole('link', { name: /open the simulation/i }).getAttribute('href')).toMatch(/chapter=phy11-/);
  }, 30_000);
});
