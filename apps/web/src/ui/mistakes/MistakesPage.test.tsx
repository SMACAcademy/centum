import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { MistakesPage } from './MistakesPage';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/practice/mistakes/', useSearchParams: () => new URLSearchParams() }));

let store: Store;
let learnerId: string;

function wrong(questionId: string, response: unknown) {
  return {
    type: 'attempt' as const,
    learnerId,
    at: Date.now() - 1000,
    payload: {
      sessionId: 's1',
      levelId: 'phy12-99.L03',
      chapterId: 'phy12-99',
      questionId,
      templateId: questionId.startsWith('gen:') ? questionId.split(':')[1] : null,
      conceptId: 'speed',
      kind: 'mcq',
      difficulty: 'easy',
      response,
      result: { correct: false, score: 0, maxScore: 1 },
      hintsUsed: 0,
      ms: 900,
    },
  };
}

beforeEach(async () => {
  vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '1');
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  learnerId = l.id;
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

function show() {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <MistakesPage />
    </StoreProvider>,
  );
}

describe('MistakesPage', () => {
  it('lists an open mistake with the right answer and why', async () => {
    await store.appendEvents([wrong('hw:phy12-99:04', { kind: 'mcq', option: 'a' })]);
    show();
    expect(await screen.findByText(/read the height of the line/i)).toBeTruthy();
    expect(screen.getByText(/the height is the distance/i)).toBeTruthy();
    expect(screen.getAllByText(/the speed/i).length).toBeGreaterThan(0);
  });

  it('tagging a mistake writes mistake_tagged', async () => {
    await store.appendEvents([wrong('hw:phy12-99:04', { kind: 'mcq', option: 'a' })]);
    show();
    fireEvent.click(await screen.findByRole('button', { name: /misread/i }));
    await waitFor(async () => expect((await store.eventsFor(learnerId)).some((e) => e.type === 'mistake_tagged' && e.payload.tag === 'misread')).toBe(true));
  });

  it('a mistake whose template version changed says the question was updated', async () => {
    await store.appendEvents([wrong('gen:phy12-99.speed-mcq:0:5', { kind: 'mcq', option: 'a' })]);
    show();
    expect(await screen.findByText(/this question was updated/i)).toBeTruthy();
  });

  it('with no open mistakes says so', async () => {
    show();
    expect(await screen.findByText(/no mistakes to clear/i)).toBeTruthy();
  });
});
