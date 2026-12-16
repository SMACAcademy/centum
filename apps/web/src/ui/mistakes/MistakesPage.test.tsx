import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { NumericQuestion } from '@centum/content-schema/lite';
import { numericAsMcq } from '@centum/exam';
import { buildQuestion } from '@centum/generators';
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
      levelId: 'phy12-99.L04',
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

  it('a wrong answer to a numeric question shown as an MCQ in a test shows that MCQ, not "updated" (Phase B W4)', async () => {
    const { templates } = await FIXTURE_CHAPTERS[0]!.load();
    const numeric = templates.find((t) => t.id === 'phy12-99.speed-numeric')!;
    const twin = [...Array(50).keys()].map((seed) => numericAsMcq(buildQuestion(numeric, seed + 1).question as NumericQuestion)).find((q) => q !== null)!;
    const wrongOption = twin.options.find((o) => o.id !== twin.answer)!.id;
    await store.appendEvents([wrong(twin.id, { kind: 'mcq', option: wrongOption })]);
    show();
    const shown = await screen.findByTestId('question');
    expect(shown.getAttribute('data-question-id')).toBe(twin.id);
    expect(screen.queryByText(/this question was updated/i)).toBeNull();
  });

  it('a mistake whose template version changed says the question was updated', async () => {
    await store.appendEvents([wrong('gen:phy12-99.speed-mcq:0:5', { kind: 'mcq', option: 'a' })]);
    show();
    expect(await screen.findByText(/this question was updated/i)).toBeTruthy();
  });

  it('shows an order answer as the steps text, not their ids (backlog 1B)', async () => {
    await store.appendEvents([wrong('hw:phy12-99:02', { kind: 'order', ids: ['answer', 'formula', 'substitute'] })]);
    show();
    const answer = (await screen.findByText('Your answer')).parentElement!;
    expect(answer.textContent).toMatch(/State the speed with its unit\..*Write.*Substitute the distance and time with units\./);
    expect(answer.textContent).not.toMatch(/answer → formula/);
  });

  it('with no open mistakes says so', async () => {
    show();
    expect(await screen.findByText(/no mistakes to clear/i)).toBeTruthy();
  });
});

describe('MistakesPage review fixes', () => {
  it('the review serves a fresh seed of a generated mistake, not the question whose answer is shown', async () => {
    await store.appendEvents([wrong('gen:phy12-99.speed-mcq:1:5', { kind: 'mcq', option: 'a' })]);
    show();
    const review = await screen.findByRole('button', { name: /review these mistakes/i });
    await waitFor(() => expect((review as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(review);
    const q = await screen.findByTestId('question');
    expect(q.getAttribute('data-question-id')).toMatch(/^gen:phy12-99\.speed-mcq:1:/);
    expect(q.getAttribute('data-question-id')).not.toBe('gen:phy12-99.speed-mcq:1:5');
  });

  it('the review stays on screen after the last mistake is cleared', async () => {
    await store.appendEvents([wrong('hw:phy12-99:04', { kind: 'mcq', option: 'a' })]);
    show();
    const review = await screen.findByRole('button', { name: /review these mistakes/i });
    await waitFor(() => expect((review as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(review);
    fireEvent.click(await screen.findByRole('radio', { name: /the speed/i }));
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(await screen.findByRole('heading', { name: /^correct$/i })).toBeTruthy();
    await waitFor(async () => expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'attempt')).toHaveLength(2));
    fireEvent.click(screen.getByRole('button', { name: /see result/i }));
    expect(await screen.findByRole('heading', { name: /review done/i })).toBeTruthy();
  });

  it('a mistake whose question was removed can be dismissed', async () => {
    await store.appendEvents([wrong('gen:phy12-99.gone:1:3', { kind: 'mcq', option: 'a' })]);
    show();
    fireEvent.click(await screen.findByRole('button', { name: /dismiss/i }));
    await waitFor(async () => expect((await store.eventsFor(learnerId)).some((e) => e.type === 'mistake_dismissed')).toBe(true));
    expect(await screen.findByText(/no mistakes to clear/i)).toBeTruthy();
  });
});

describe('MistakesPage: answers of the new kinds read in words (Phase B W2)', () => {
  const yourAnswer = async () => (await screen.findByText('Your answer')).parentElement!.textContent;

  it('an integer answer as typed', async () => {
    await store.appendEvents([wrong('hw:phy12-99:06', { kind: 'integer', text: '4500' })]);
    show();
    expect(await yourAnswer()).toMatch(/4500/);
  });

  it('a Statement I/II answer as its fixed wording', async () => {
    await store.appendEvents([wrong('hw:phy12-99:07', { kind: 'statements', option: 'A' })]);
    show();
    expect(await yourAnswer()).toMatch(/Option A: Both Statement I and Statement II are true\./);
  });

  it('a match answer as its pairs', async () => {
    await store.appendEvents([wrong('hw:phy12-99:08', { kind: 'match', option: 'b' })]);
    show();
    expect(await yourAnswer()).toMatch(/\(b\) A–3, B–1, C–2, D–4/);
  });

  it('a multi-correct answer as each option chosen', async () => {
    await store.appendEvents([wrong('hw:phy12-99:09', { kind: 'multi', options: ['a', 'b'] })]);
    show();
    expect(await yourAnswer()).toMatch(/\(A\) The first part takes 6 s\..*\(B\) The average speed is 15 m\/s\./);
  });
});
