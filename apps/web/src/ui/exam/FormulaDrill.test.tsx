import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { formulaCards } from './drill';
import { FormulaDrill } from './FormulaDrill';

let params = new URLSearchParams('chapter=phy12-99');
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/exam/drill/', useSearchParams: () => params }));
vi.mock('@centum/content', () => ({ CHAPTERS: [] }));
vi.mock('@centum/content/staged', () => ({ STAGED: [] }));

let store: Store;
let learnerId: string;
beforeEach(async () => {
  vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '1');
  params = new URLSearchParams('chapter=phy12-99');
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board-jee', dailyGoalXp: 50, avatar: 0 });
  learnerId = l.id;
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  document.documentElement.removeAttribute('data-motion');
});

function show(durationMs?: number) {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <FormulaDrill durationMs={durationMs} />
    </StoreProvider>,
  );
}

const ofType = async (type: string) => (await store.eventsFor(learnerId)).filter((e) => e.type === type);

/** Picks the right option (or the first wrong one) on the formula shown. */
function answer(right: boolean) {
  const asked = document.querySelector<HTMLElement>('[data-focus="drill-prompt"]')!.dataset.cardId;
  const options = within(screen.getByRole('group', { name: /pick the formula/i })).getAllByRole('button');
  fireEvent.click(options.find((b) => (b.dataset.cardId === asked) === right)!);
}

describe('FormulaDrill (Phase B W4 Task 4)', () => {
  it('runs every formula, moving on at each answer, then shows the score and time and writes one drill result', async () => {
    const { pack } = await FIXTURE_CHAPTERS[0]!.load();
    const total = formulaCards(pack).length;
    expect(total).toBeGreaterThanOrEqual(4);
    show();
    expect(await screen.findByRole('heading', { level: 1, name: 'Formula drill: Demo chapter (test only)' })).toBeTruthy();
    expect(screen.getByText(/60 seconds/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Start the drill' }));

    for (let i = 0; i < total; i++) {
      expect(await screen.findByText(`Formula ${i + 1} of ${total}`)).toBeTruthy();
      const options = within(screen.getByRole('group', { name: /pick the formula/i })).getAllByRole('button');
      expect(options.map((b) => b.getAttribute('aria-label')?.slice(0, 3))).toEqual(['A: ', 'B: ', 'C: ', 'D: ']);
      // Focus is on the prompt, so a screen reader reads the new formula's name first.
      await waitFor(() => expect(document.activeElement?.getAttribute('data-focus')).toBe('drill-prompt'));
      answer(i !== 1);
    }

    const done = await screen.findByRole('heading', { name: 'Drill over' });
    await waitFor(() => expect(document.activeElement).toBe(done));
    expect(screen.getByText('Score').closest('li')!.textContent).toContain(`${total - 1} / ${total}`);
    expect(screen.getByText('Time used').closest('li')!.textContent).toMatch(/\d+ s/);

    await waitFor(async () => expect(await ofType('exam_result')).toHaveLength(1));
    const [result] = await ofType('exam_result');
    const payload = result!.payload as { examId: string; patternId: string; score: number; maxScore: number; rows: { status: string }[] };
    expect(payload.patternId).toBe('drill:phy12-99');
    expect(payload.score).toBe(total - 1);
    expect(payload.maxScore).toBe(total);
    expect(payload.rows.filter((r) => r.status === 'wrong')).toHaveLength(1);
    expect(await ofType('attempt')).toHaveLength(0);
    expect(await ofType('xp')).toHaveLength(0);
    const href = screen.getByRole('link', { name: /see every formula/i }).getAttribute('href')!;
    expect(href).toMatch(/^\/exam\/result\/?\?id=/);
    expect(href.endsWith(`?id=${encodeURIComponent(payload.examId)}&fresh=1`)).toBe(true);
    expect(screen.queryByText(/XP/)).toBeNull();
  });

  it('ends when the time is up: the formulas not reached count as not answered', async () => {
    show(1500);
    fireEvent.click(await screen.findByRole('button', { name: 'Start the drill' }));
    await screen.findByText(/^Formula 1 of/);
    answer(true);
    expect(await screen.findByRole('heading', { name: 'Drill over' }, { timeout: 4000 })).toBeTruthy();
    await waitFor(async () => expect(await ofType('exam_result')).toHaveLength(1));
    const rows = ((await ofType('exam_result'))[0]!.payload as { rows: { status: string }[] }).rows;
    expect(rows[0]!.status).toBe('correct');
    expect(rows.slice(1).every((r) => r.status === 'unanswered')).toBe(true);
    expect(screen.getByText(/time is up/i)).toBeTruthy();
  });

  it('says so for a chapter with too few formulas, or one that does not exist', async () => {
    params = new URLSearchParams('chapter=phy12-42');
    show();
    expect(await screen.findByText(/no chapter with this link/i)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Start the drill' })).toBeNull();
  });
});
