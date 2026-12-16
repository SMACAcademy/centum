import type { ChapterPack } from '@centum/content-schema';
import { eventsForReading } from '@centum/play';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { demo, setSlider, stubCanvas } from '@/ui/lab/testing';
import { LabRun } from './LabRun';
import { LessonRun } from './LessonRun';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/play/', useSearchParams: () => new URLSearchParams() }));

let pack: ChapterPack;
let store: Store;
let learnerId: string;
beforeAll(async () => {
  ({ pack } = await demo());
  stubCanvas();
});
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  learnerId = l.id;
  // Reduced motion (the device setting, applied by the theme): a prediction run jumps to its end at once.
  await store.setSettings({ activeLearnerId: l.id, motion: 'reduce' });
});
afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute('data-motion');
});

const results = async () => (await store.eventsFor(learnerId)).filter((e) => e.type === 'level_result');

function renderRun() {
  // The store opens a moment after the lab draws, as on a slow device (and as a loaded test run once showed).
  return render(
    <StoreProvider open={() => new Promise((resolve) => setTimeout(() => resolve(store), 50))}>
      <LabRun pack={pack} levelId="phy12-99.L01" />
    </StoreProvider>,
  );
}

/**
 * The lab draws before the store is ready; until then there is no active learner (Finish stays disabled) and no
 * reduced-motion setting (a prediction still animates). Readiness brings both at once and marks <html data-motion>.
 */
async function openRun() {
  renderRun();
  await waitFor(() => expect(document.documentElement.getAttribute('data-motion')).toBe('reduce'));
}

/** Every observe checkpoint, one prediction and one challenge: what the discover level asks for. */
function passTheLab() {
  fireEvent.click(screen.getByRole('tab', { name: 'Activities' }));
  setSlider(/load/i, 16);
  setSlider(/load/i, 2);
  fireEvent.click(screen.getByRole('tab', { name: /predict/i }));
  fireEvent.click(within(screen.getByRole('tabpanel', { name: /predict/i })).getByRole('button', { name: /decrease/i }));
  // A challenge counts only once the learner opens it (final review, Important 1).
  fireEvent.click(screen.getByRole('tab', { name: /challenge/i }));
  fireEvent.click(screen.getByRole('button', { name: /exactly 9 v/i }));
  setSlider(/emf/i, 12);
  setSlider(/internal resistance/i, 1);
  setSlider(/load/i, 3);
}

describe('LabRun (discover level)', () => {
  it('opens the lab in Watch and says what is left before the level is passed', async () => {
    await openRun();
    expect((await screen.findByRole('tab', { name: 'Watch' })).getAttribute('aria-selected')).toBe('true');
    const finish = screen.getByRole('button', { name: /finish lab/i }) as HTMLButtonElement;
    expect(finish.disabled).toBe(true);
    expect(screen.getByText(/observe: 0 of 2 done/i)).toBeTruthy();
    expect(screen.getByText(/predict: 0 of 1 made/i)).toBeTruthy();
    expect(screen.getByText(/challenge: 0 of 1 solved/i)).toBeTruthy();
    expect(await results()).toHaveLength(0);
  });

  it('LabRun writes one level_result after the last activity even when Finish is clicked twice', async () => {
    await openRun();
    await screen.findByRole('tab', { name: 'Activities' });
    passTheLab();
    const finish = screen.getByRole('button', { name: /finish lab/i }) as HTMLButtonElement;
    expect(finish.disabled).toBe(false);
    fireEvent.click(finish);
    fireEvent.click(finish);
    expect(await screen.findByRole('heading', { name: /lab complete/i }, { timeout: 5000 })).toBeTruthy();
    expect(screen.queryByText(/next level is open/i)).toBeNull();
    await waitFor(async () => expect(await results()).toHaveLength(1));
    expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'xp')).toHaveLength(1);
    expect(screen.getByRole('link', { name: /lesson/i }).getAttribute('href')).toMatch(/^\/play\/?\?level=phy12-99\.L02$/);
  }, 20_000);

  it('says progress is saved as the learner goes, not that nothing is saved', async () => {
    await openRun();
    expect(await screen.findByText('Your progress is saved as you go.')).toBeTruthy();
    expect(screen.queryByText(/nothing is saved/i)).toBeNull();
  }, 20_000);

  it('after one observe step, leaving and coming back restores the step as done (Phase A W1 Task 2)', async () => {
    await openRun();
    await screen.findByRole('tab', { name: 'Activities' });
    fireEvent.click(screen.getByRole('tab', { name: 'Activities' }));
    setSlider(/load/i, 16);
    expect(screen.getByText(/observe: 1 of 2 done/i)).toBeTruthy();
    // Saved under the level's own key, as the quick sheet's `sheetSeen` is.
    await waitFor(async () => expect((await store.eventsFor(learnerId)).some((e) => e.type === 'preference_set' && 'lab:phy12-99.L01' in e.payload)).toBe(true));
    cleanup();
    await openRun();
    expect(await screen.findByText(/observe: 1 of 2 done/i, undefined, { timeout: 5000 })).toBeTruthy();
    expect(await results()).toHaveLength(0);
  }, 20_000);

  it('a step saved on an earlier visit still counts toward passing, and passing writes level_result once', async () => {
    await openRun();
    await screen.findByRole('tab', { name: 'Activities' });
    fireEvent.click(screen.getByRole('tab', { name: 'Activities' }));
    setSlider(/load/i, 16);
    await waitFor(async () => expect((await store.eventsFor(learnerId)).some((e) => e.type === 'preference_set')).toBe(true));
    cleanup();
    await openRun();
    await screen.findByText(/observe: 1 of 2 done/i, undefined, { timeout: 5000 });
    // Only the second observe step, one prediction and one challenge are left.
    fireEvent.click(screen.getByRole('tab', { name: 'Activities' }));
    passTheLab();
    fireEvent.click(screen.getByRole('button', { name: /finish lab/i }));
    expect(await screen.findByRole('heading', { name: /lab complete/i }, { timeout: 5000 })).toBeTruthy();
    await waitFor(async () => expect(await results()).toHaveLength(1));
    expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'xp')).toHaveLength(1);
  }, 20_000);

  it('finishing the lab again after a reload writes no second level_result', async () => {
    // An earlier visit passed the level (under its own session id); this mount is the reload.
    await store.appendEvents(eventsForReading('phy12-99.L01', pack.chapter.id, learnerId, 1, false));
    await openRun();
    await screen.findByRole('tab', { name: 'Activities' });
    passTheLab();
    fireEvent.click(screen.getByRole('button', { name: /finish lab/i }));
    expect(await screen.findByRole('heading', { name: /lab complete/i }, { timeout: 5000 })).toBeTruthy();
    expect(await results()).toHaveLength(1);
    expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'xp')).toHaveLength(1);
    // The wait above allows 5 s; the test's own limit must be longer, or a loaded machine fails it (plan 2C release check).
  }, 20_000);
});

describe('lab blocks in a lesson', () => {
  it('a lab block in a lesson renders the lab in Play mode', async () => {
    const withLab: ChapterPack = { ...pack, lessons: [{ ...pack.lessons[0]!, blocks: [{ type: 'lab', labId: 'phy12-99.lab.demo', mode: 'numbers' }] }] };
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <LessonRun pack={withLab} levelId="phy12-99.L02" />
      </StoreProvider>,
    );
    expect((await screen.findByRole('tab', { name: 'Play' })).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('button', { name: /with numbers/i }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('slider', { name: /load/i })).toBeTruthy();
  });
});
