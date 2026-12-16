import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { PlayScreen } from './PlayScreen';

const CH = 'phy12-99';
let level = `${CH}.L04`;
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/play/',
  useSearchParams: () => new URLSearchParams({ level }),
}));

let store: Store;
let learnerId: string;
beforeEach(async () => {
  vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '1');
  level = `${CH}.L04`;
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  learnerId = l.id;
  await store.setSettings({ activeLearnerId: l.id });
  await store.appendEvents(
    [`${CH}.L02`, `${CH}.L03`].map((levelId, i) => ({
      type: 'level_result' as const,
      learnerId,
      at: Date.now() - 60_000 + i,
      payload: { sessionId: `seed:${levelId}`, levelId, chapterId: CH, score: 1, max: 1, passed: true, stars: 3, questionIds: [] },
    })),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

function show() {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <PlayScreen />
    </StoreProvider>,
  );
}

const ofType = async (type: string) => (await store.eventsFor(learnerId)).filter((e) => e.type === type);

describe('PlayScreen (backlog 1B)', () => {
  it('opening a level writes no session until the first answer, so Home offers no "Resume 0/4"', async () => {
    show();
    expect(await screen.findByText('1 / 4')).toBeTruthy();
    // Give any write the planner might make time to land.
    await new Promise((r) => setTimeout(r, 50));
    expect(await ofType('session_started')).toHaveLength(0);

    const radio = screen.queryAllByRole('radio')[0];
    if (radio) fireEvent.click(radio);
    else fireEvent.change(screen.getByRole('textbox', { name: /your answer/i }), { target: { value: '1' } });
    const model = screen.queryByRole('button', { name: /show the model answer/i });
    if (model) fireEvent.click(model);
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    // A wrong first answer on an early level gets one more try (Phase A Ruling 4); the second answer is the one written.
    // Check stays off until the answer changes, so the retry picks another option (or types another number).
    if (screen.queryByTestId('retry')) {
      const other = screen.queryAllByRole('radio').find((r) => r.getAttribute('aria-checked') === 'false');
      if (other) fireEvent.click(other);
      else fireEvent.change(screen.getByRole('textbox', { name: /your answer/i }), { target: { value: '2' } });
      fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    }
    await waitFor(async () => expect(await ofType('attempt')).toHaveLength(1));
    const started = await ofType('session_started');
    expect(started).toHaveLength(1);
    expect((await ofType('attempt'))[0]!.payload.sessionId).toBe(started[0]!.payload.sessionId);
  });

  it('leaving before answering and coming back gives the same questions', async () => {
    show();
    await screen.findByText('1 / 4');
    const prompt = document.querySelector('.question-prompt')?.textContent;
    cleanup();
    show();
    await screen.findByText('1 / 4');
    expect(document.querySelector('.question-prompt')?.textContent).toBe(prompt);
  });
});
