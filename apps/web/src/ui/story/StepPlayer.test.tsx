import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { ChapterPack, LessonBlock } from '@centum/content-schema';
import { openStore, type Store } from '@centum/progress-store';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { LessonRun } from '@/ui/play/LessonRun';
import { autoplayDelay, marksLabel } from './autoplay';
import { StepPlayer } from './StepPlayer';

const search = vi.hoisted(() => ({ params: new URLSearchParams() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/play/', useSearchParams: () => search.params }));

type Board = Extract<LessonBlock, { type: 'storyboard' }>;
const board: Board = {
  type: 'storyboard',
  id: 'terminal-voltage',
  title: 'Terminal voltage of a cell',
  steps: [
    { md: 'Start from the loop: $E = IR + Ir$.', changed: ['loop rule'], marks: 0.5 },
    { md: 'Since $V = IR$ across the load, $E = V + Ir$.', changed: ['$V = IR$'], marks: 1 },
    { md: 'So $V = E - Ir$.', changed: ['rearranged'], marks: 1.5 },
  ],
};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.documentElement.removeAttribute('data-motion');
  search.params = new URLSearchParams();
});

const live = () => screen.getByTestId('story-announcer');
const stepText = () => screen.getByTestId('story-step').textContent ?? '';

describe('StepPlayer', () => {
  it('next and back move one step and announce it', () => {
    render(<StepPlayer board={board} />);
    expect(screen.getByRole('region', { name: board.title })).toBeTruthy();
    expect(live().getAttribute('aria-live')).toBe('polite');
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText('Step 2 of 3')).toBeTruthy();
    expect(live().textContent).toContain('Step 2 of 3');
    fireEvent.click(screen.getByRole('button', { name: /^back$/i }));
    expect(live().textContent).toContain('Step 1 of 3');
    expect((screen.getByRole('button', { name: /^back$/i }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('shows what changed and the marks for the step', () => {
    render(<StepPlayer board={board} />);
    const changed = screen.getByRole('list', { name: /what changed/i });
    expect(changed.textContent).toContain('loop rule');
    expect(screen.getByText('½ mark')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText('1 mark')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText('1½ marks')).toBeTruthy();
  });

  it('autoplay advances after the reading-time delay and stops on the last step', () => {
    vi.useFakeTimers();
    render(<StepPlayer board={board} />);
    fireEvent.change(screen.getByRole('combobox', { name: /speed/i }), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /^play$/i }));
    const first = autoplayDelay(board.steps[0]!.md, 2);
    act(() => {
      vi.advanceTimersByTime(first - 1);
    });
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText('Step 2 of 3')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(autoplayDelay(board.steps[1]!.md, 2));
    });
    expect(screen.getByText('Step 3 of 3')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByText('Step 3 of 3')).toBeTruthy();
    // Stopped on the last step: the button offers to play again from the start.
    expect(screen.getByRole('button', { name: /play again/i })).toBeTruthy();
  });

  it('offers the four speeds', () => {
    render(<StepPlayer board={board} />);
    const options = [...(screen.getByRole('combobox', { name: /speed/i }) as HTMLSelectElement).options].map((o) => o.textContent);
    expect(options).toEqual(['0.5×', '1×', '2×', '3×']);
  });

  it('reduced motion still steps but without transition classes', () => {
    document.documentElement.setAttribute('data-motion', 'reduce');
    render(<StepPlayer board={board} />);
    expect(screen.getByTestId('story-step').className).not.toMatch(/story-enter/);
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(stepText()).toContain('across the load');
    expect(screen.getByText('Step 2 of 3')).toBeTruthy();
    expect(screen.getByTestId('story-step').className).not.toMatch(/story-enter/);
  });

  it('with motion, a new step slides in', () => {
    document.documentElement.setAttribute('data-motion', 'full');
    render(<StepPlayer board={board} />);
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByTestId('story-step').className).toMatch(/story-enter/);
  });

  it('initialStep opens that step, clamped to the board', () => {
    render(<StepPlayer board={board} initialStep={1} />);
    expect(screen.getByText('Step 2 of 3')).toBeTruthy();
    cleanup();
    render(<StepPlayer board={board} initialStep={-4} />);
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
  });
});

describe('marksLabel and autoplayDelay', () => {
  it('writes marks the way a marking scheme does', () => {
    expect(marksLabel(0.5)).toBe('½ mark');
    expect(marksLabel(1)).toBe('1 mark');
    expect(marksLabel(1.5)).toBe('1½ marks');
    expect(marksLabel(2)).toBe('2 marks');
  });

  it('gives longer steps more time and divides by the speed', () => {
    const short = autoplayDelay('One line.', 1);
    const long = autoplayDelay(Array.from({ length: 80 }, () => 'word').join(' '), 1);
    expect(long).toBeGreaterThan(short);
    expect(autoplayDelay('One line.', 2)).toBe(Math.round(short / 2));
  });
});

describe('storyboards in a lesson', () => {
  let pack: ChapterPack;
  let store: Store;
  beforeAll(async () => {
    ({ pack } = await FIXTURE_CHAPTERS[0]!.load());
    store = await openStore({ forceMemory: true });
    const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
    await store.setSettings({ activeLearnerId: l.id });
  });

  it('?step=99 opens the last step', async () => {
    search.params = new URLSearchParams('level=phy12-99.L02&step=99');
    const withBoard: ChapterPack = { ...pack, lessons: [{ ...pack.lessons[0]!, blocks: [{ type: 'text', md: 'Intro.' }, board] }] };
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <LessonRun pack={withBoard} levelId="phy12-99.L02" />
      </StoreProvider>,
    );
    expect(await screen.findByRole('region', { name: board.title })).toBeTruthy();
    expect(screen.getByText('Step 3 of 3')).toBeTruthy();
  });
});
