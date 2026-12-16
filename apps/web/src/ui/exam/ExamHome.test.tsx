import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import { assemblePaper, chapterTestPattern, examPool, finishAttempt, paperMs, startAttempt } from '@centum/exam';
import { openStore, type TargetProfile } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { durationText, savedKey, writeSaved } from './examRoom';
import { ExamHome } from './ExamHome';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: push, push }), usePathname: () => '/exam/' }));
// Only the demo chapter, with four formula cards, and a second chapter with one: fast, and the drill rule shows.
vi.mock('@centum/content', () => ({ CHAPTERS: [] }));
vi.mock('@centum/content/staged', () => ({ STAGED: [] }));
vi.mock('@centum/content/fixtures', async (importOriginal) => {
  const { FIXTURE_CHAPTERS: [demo] } = await importOriginal<typeof import('@centum/content/fixtures')>();
  const formula = (n: number) => ({ id: `phy12-99.cardF${n}`, conceptId: 'speed', kind: 'formula' as const, front: `Formula ${n}`, back: `$x_${n}$`, example: 'e', usualMistake: 'm' });
  const four = async () => {
    const { pack, templates } = await demo!.load();
    return { pack: { ...pack, cards: [...pack.cards.filter((c) => c.kind !== 'formula'), formula(1), formula(2), formula(3), formula(4)] }, templates };
  };
  const one = async () => {
    const { pack } = await demo!.load();
    return { pack: { ...pack, chapter: { ...pack.chapter, id: 'phy12-98', number: 98, title: 'Second demo' }, handwritten: [], cards: [formula(1)] }, templates: [] };
  };
  return {
    FIXTURE_CHAPTERS: [
      { ...demo!, load: four },
      { ...demo!, id: 'phy12-98', number: 98, title: 'Second demo', load: one },
    ],
  };
});

let learnerId = '';
beforeEach(() => vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '1'));
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  localStorage.clear();
  push.mockReset();
  document.documentElement.removeAttribute('data-motion');
});

async function show(target: TargetProfile = 'board-jee') {
  const store = await openStore({ forceMemory: true });
  const learner = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target, dailyGoalXp: 50, avatar: 0 });
  learnerId = learner.id;
  await store.setSettings({ activeLearnerId: learner.id });
  return store;
}

function renderWith(store: Awaited<ReturnType<typeof openStore>>) {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <ExamHome />
    </StoreProvider>,
  );
}

const ready = () => waitFor(() => expect(document.documentElement.dataset.motion).toBeTruthy());

describe('ExamHome (Phase B W4 Task 1)', () => {
  it('lists the JEE sectional for a JEE learner, a chapter test per chapter, and a drill only where a chapter has four formulas', async () => {
    renderWith(await show('board-jee'));
    await ready();
    const sectionals = await screen.findByRole('region', { name: 'Sectional tests' });
    expect(within(sectionals).getByText('JEE Main Physics sectional')).toBeTruthy();
    expect(within(sectionals).getByText(/25 questions · 60 min · \+4 right, −1 wrong/)).toBeTruthy();
    expect(within(sectionals).queryByText(/NEET/)).toBeNull();

    const chapterTests = await screen.findByRole('region', { name: 'Chapter tests' });
    expect(await within(chapterTests).findByRole('button', { name: /start the chapter test: demo chapter/i })).toBeTruthy();
    expect(within(chapterTests).getByRole('button', { name: /start the chapter test: second demo/i })).toBeTruthy();

    const drills = await screen.findByRole('region', { name: 'Formula drills' });
    const link = await within(drills).findByRole('link', { name: /start the formula drill: demo chapter/i });
    expect(link.getAttribute('href')).toMatch(/\/exam\/drill\/?\?chapter=phy12-99$/);
    expect(within(drills).queryByRole('link', { name: /second demo/i })).toBeNull();
    // No XP in the exam room.
    expect(screen.queryByText(/XP/)).toBeNull();
  });

  it('shows NEET to a NEET learner, both to a learner aiming at all, and both as entrance practice to a board-only learner', async () => {
    renderWith(await show('board-neet'));
    await ready();
    const neet = await screen.findByRole('region', { name: 'Sectional tests' });
    expect(within(neet).getByText('NEET Physics sectional')).toBeTruthy();
    expect(within(neet).queryByText(/JEE/)).toBeNull();
    cleanup();

    renderWith(await show('board-all'));
    await ready();
    const all = await screen.findByRole('region', { name: 'Sectional tests' });
    expect(within(all).getByText('NEET Physics sectional')).toBeTruthy();
    expect(within(all).getByText('JEE Main Physics sectional')).toBeTruthy();
    cleanup();

    renderWith(await show('board'));
    await ready();
    const entrance = await screen.findByRole('region', { name: 'Entrance practice' });
    expect(within(entrance).getByText('NEET Physics sectional')).toBeTruthy();
    expect(within(entrance).getByText('JEE Main Physics sectional')).toBeTruthy();
  });

  it('gives the rules before a test, with the time of the paper actually built and a note when it is short, then starts it', async () => {
    renderWith(await show());
    await ready();
    fireEvent.click(await screen.findByRole('button', { name: /start the chapter test: demo chapter/i }));

    const confirm = await screen.findByRole('region', { name: 'Chapter test: Demo chapter (test only)' });
    const pattern = chapterTestPattern('phy12-99', 'Demo chapter (test only)');
    const { pack, templates } = await FIXTURE_CHAPTERS[0]!.load();
    const { items, short } = assemblePaper(pattern, examPool([{ pack, templates }], 1), 1);
    expect(short).toBeGreaterThan(0);
    expect(await within(confirm).findByText(`${items.length} questions`)).toBeTruthy();
    expect(within(confirm).getByText(durationText(paperMs(pattern, items.length)))).toBeTruthy();
    expect(within(confirm).queryByText('24 min')).toBeNull();
    expect(within(confirm).getByText(/fewer questions than the full pattern/i)).toBeTruthy();
    expect(within(confirm).getByText(/clock keeps running/i)).toBeTruthy();
    expect(within(confirm).getByText(/\+4 for a right answer/)).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(within(confirm).getByRole('heading', { level: 2 })));

    fireEvent.click(within(confirm).getByRole('button', { name: /start the test/i }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/exam/run/'));
    const saved = JSON.parse(localStorage.getItem(savedKey(learnerId))!) as { patternId: string; items: unknown[]; endsAt: number; startedAt: number };
    expect(saved.patternId).toBe('chapter:phy12-99');
    expect(saved.items).toHaveLength(items.length);
    expect(saved.endsAt - saved.startedAt).toBe(paperMs(pattern, items.length));
  });

  it('Back returns to the list without starting anything', async () => {
    renderWith(await show());
    await ready();
    fireEvent.click(await screen.findByRole('button', { name: /start the chapter test: demo chapter/i }));
    fireEvent.click(await screen.findByRole('button', { name: /^back$/i }));
    expect(await screen.findByRole('region', { name: 'Chapter tests' })).toBeTruthy();
    expect(push).not.toHaveBeenCalled();
    expect(localStorage.getItem(savedKey(learnerId))).toBeNull();
  });

  it('offers "Continue your test" when one is saved, and will not start a second one over it', async () => {
    const store = await show();
    const pattern = chapterTestPattern('phy12-99', 'Demo chapter (test only)');
    const { pack, templates } = await FIXTURE_CHAPTERS[0]!.load();
    const { items } = assemblePaper(pattern, examPool([{ pack, templates }], 3), 3);
    writeSaved(learnerId, startAttempt(pattern, items, Date.now()));
    renderWith(store);
    await ready();

    const resume = await screen.findByRole('region', { name: 'Continue your test' });
    expect(within(resume).getByText(/Chapter test: Demo chapter/)).toBeTruthy();
    expect(within(resume).getByText(/left/)).toBeTruthy();
    expect(within(resume).getByRole('link', { name: /continue/i }).getAttribute('href')).toMatch(/\/exam\/run\/?$/);

    fireEvent.click(await screen.findByRole('button', { name: /start the chapter test: second demo/i }));
    const confirm = await screen.findByRole('region', { name: 'Chapter test: Second demo' });
    expect(within(confirm).getByText(/test in progress/i)).toBeTruthy();
    expect(within(confirm).queryByRole('button', { name: /start the test/i })).toBeNull();
  });

  it('a submitted test whose result is not saved yet is worded by how it ended: submitted by hand, or time up', async () => {
    const pattern = chapterTestPattern('phy12-99', 'Demo chapter (test only)');
    const { pack, templates } = await FIXTURE_CHAPTERS[0]!.load();
    const { items } = assemblePaper(pattern, examPool([{ pack, templates }], 3), 3);
    const started = startAttempt(pattern, items, Date.now() - 60_000);

    let store = await show();
    writeSaved(learnerId, finishAttempt(started, Date.now() - 1000));
    renderWith(store);
    await ready();
    let resume = await screen.findByRole('region', { name: 'Continue your test' });
    expect(resume.textContent).toMatch(/you submitted it/i);
    expect(resume.textContent).not.toMatch(/time is up/i);

    cleanup();
    store = await show();
    writeSaved(learnerId, finishAttempt(started, started.endsAt + 1000));
    renderWith(store);
    await ready();
    resume = await screen.findByRole('region', { name: 'Continue your test' });
    expect(resume.textContent).toMatch(/time is up/i);
  });

  it('says when a chapter has no questions for a test yet, and offers no start', async () => {
    renderWith(await show());
    await ready();
    fireEvent.click(await screen.findByRole('button', { name: /start the chapter test: second demo/i }));
    const confirm = await screen.findByRole('region', { name: 'Chapter test: Second demo' });
    expect(await within(confirm).findByText(/no questions ready for this test yet/i)).toBeTruthy();
    expect(within(confirm).queryByRole('button', { name: /start the test/i })).toBeNull();
  });
});
