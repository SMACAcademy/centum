import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { ChapterPack } from '@centum/content-schema';
import { eventsForReading } from '@centum/play';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { LessonRun } from './LessonRun';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/play/', useSearchParams: () => new URLSearchParams() }));

let pack: ChapterPack;
let store: Store;
let learnerId: string;
beforeAll(async () => {
  ({ pack } = await FIXTURE_CHAPTERS[0]!.load());
});
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  learnerId = l.id;
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(cleanup);

describe('LessonRun', () => {
  it('a double click on Finish lesson writes one result and one XP award', async () => {
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <LessonRun pack={pack} levelId="phy12-99.L02" />
      </StoreProvider>,
    );
    await screen.findByRole('region', { name: 'Lesson' });
    let next = screen.queryByRole('button', { name: /^next$/i });
    while (next) {
      fireEvent.click(next);
      next = screen.queryByRole('button', { name: /^next$/i });
    }
    const finish = await screen.findByRole('button', { name: /finish lesson/i });
    fireEvent.click(finish);
    fireEvent.click(finish);
    expect(await screen.findByRole('heading', { name: /lesson complete/i })).toBeTruthy();
    // Every level is open now (Phase A Ruling 1), so the result names what comes next instead (review 11).
    expect(screen.queryByText(/next level is open/i)).toBeNull();
    expect(screen.getByText(/next in this chapter/i)).toBeTruthy();
    await waitFor(async () => expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'level_result')).toHaveLength(1));
    expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'xp')).toHaveLength(1);
  });

  it('finishing a lesson already passed (a reload, a revisit) writes no second level_result', async () => {
    await store.appendEvents(eventsForReading('phy12-99.L02', pack.chapter.id, learnerId, 1, false));
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <LessonRun pack={pack} levelId="phy12-99.L02" />
      </StoreProvider>,
    );
    await screen.findByRole('region', { name: 'Lesson' });
    let next = screen.queryByRole('button', { name: /^next$/i });
    while (next) {
      fireEvent.click(next);
      next = screen.queryByRole('button', { name: /^next$/i });
    }
    fireEvent.click(await screen.findByRole('button', { name: /finish lesson/i }));
    expect(await screen.findByRole('heading', { name: /lesson complete/i })).toBeTruthy();
    expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'level_result')).toHaveLength(1);
  });

  describe('focus (backlog 1B)', () => {
    function showLesson(p: ChapterPack = pack) {
      render(
        <StoreProvider open={() => Promise.resolve(store)}>
          <LessonRun pack={p} levelId="phy12-99.L02" />
        </StoreProvider>,
      );
    }

    it('Next and Back move focus to the new step heading, and Finish to the result', async () => {
      showLesson();
      await screen.findByRole('region', { name: 'Lesson' });
      fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
      await waitFor(() => expect(document.activeElement?.getAttribute('data-focus')).toBe('step'));
      expect(document.activeElement?.textContent).toMatch(/step 2 of/i);
      fireEvent.click(screen.getByRole('button', { name: /^back$/i }));
      await waitFor(() => expect(document.activeElement?.textContent).toMatch(/step 1 of/i));
      let next = screen.queryByRole('button', { name: /^next$/i });
      while (next) {
        fireEvent.click(next);
        next = screen.queryByRole('button', { name: /^next$/i });
      }
      fireEvent.click(await screen.findByRole('button', { name: /finish lesson/i }));
      const done = await screen.findByRole('heading', { name: /lesson complete/i });
      await waitFor(() => expect(document.activeElement).toBe(done));
    });

    it('a quick check moves focus to its verdict', async () => {
      const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
      showLesson({ ...pack, lessons: [{ ...pack.lessons[0]!, blocks: [{ type: 'check', question: mcq }] }] });
      fireEvent.click(await screen.findByRole('radio', { name: /the speed/i }));
      fireEvent.click(screen.getByRole('button', { name: /^check$/i }));
      await waitFor(() => expect(document.activeElement?.getAttribute('data-focus')).toBe('verdict'));
    });

    it('a checked quick check marks the learner’s answer and the correct one, in words (review Important 3)', async () => {
      const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
      showLesson({ ...pack, lessons: [{ ...pack.lessons[0]!, blocks: [{ type: 'check', question: mcq }] }] });
      fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
      fireEvent.click(screen.getByRole('button', { name: /^check$/i }));
      expect(await screen.findByRole('radio', { name: /the distance covered.*your answer/i })).toBeTruthy();
      expect(screen.getByRole('radio', { name: /the speed.*correct answer/i })).toBeTruthy();
    });
  });

  describe('page head and reading width (Phase A, W4 Task 2)', () => {
    async function showLesson() {
      render(
        <StoreProvider open={() => Promise.resolve(store)}>
          <LessonRun pack={pack} levelId="phy12-99.L02" />
        </StoreProvider>,
      );
      await screen.findByRole('region', { name: 'Lesson' });
    }
    const stepCount = () => pack.lessons.reduce((n, l) => n + l.blocks.length, 0);

    it('has an h1 with the level title, and the concept name as the subtitle', async () => {
      await showLesson();
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Lesson: steady and average speed');
      expect(screen.getByRole('heading', { level: 2 }).textContent).toContain('Steady speed');
    });

    // Next's <Link> drops the trailing slash under test (no next.config), so the slash is optional here.
    it('links back to the chapter', async () => {
      await showLesson();
      expect(screen.getByRole('link', { name: `← ${pack.chapter.title}` }).getAttribute('href')).toMatch(new RegExp(`^/learn/chapter/?\\?id=${pack.chapter.id}$`));
    });

    it('shows a styled progress bar with the step and the total, in place of the native <progress>', async () => {
      await showLesson();
      const bar = screen.getByRole('progressbar', { name: /progress through the lesson/i });
      expect(bar.getAttribute('aria-valuenow')).toBe('1');
      expect(bar.getAttribute('aria-valuemax')).toBe(String(stepCount()));
      expect(bar.getAttribute('aria-valuetext')).toBe(`Step 1 of ${stepCount()}`);
      expect(document.querySelector('progress')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
      await waitFor(() => expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('2'));
    });

    it('draws one bar segment per concept', async () => {
      await showLesson();
      expect(screen.getByRole('progressbar').querySelectorAll('.progress-bar-seg')).toHaveLength(pack.lessons.length);
    });

    it('sets lesson prose in a column of at most 66 characters', async () => {
      await showLesson();
      expect(document.querySelector('.lesson-run .lesson-text')).not.toBeNull();
      const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'LessonRun.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      const rule = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find((m) => (m[1] ?? '').split(',').map((x) => x.trim()).includes('.lesson-run .lesson-text'));
      expect(rule?.[2]).toMatch(/max-width:\s*min\(66ch,\s*100%\)/);
    });
  });

  it('a worked example draws its figure on the same screen (Phase A, W4 Task 3)', async () => {
    const figure = { type: 'charges', scene: 'triangle', params: { s1: 1, s2: 1, s3: 1 }, labels: { q1: '3 µC', q2: '3 µC', q3: '3 µC', a: '30 cm' }, ariaSummary: 'An equilateral triangle of charges.' } as const;
    const example = { type: 'example', title: 'Three equal charges', md: 'Each pair of the charges in the figure repels.', figure } as const;
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <LessonRun pack={{ ...pack, lessons: [{ ...pack.lessons[0]!, blocks: [example] }] }} levelId="phy12-99.L02" />
      </StoreProvider>,
    );
    await screen.findByRole('region', { name: 'Lesson' });
    const card = document.querySelector('.lesson-example')!;
    expect(card.textContent).toContain('in the figure');
    expect(card.querySelector('[role="img"][aria-label="An equilateral triangle of charges."]')).not.toBeNull();
  });
});
