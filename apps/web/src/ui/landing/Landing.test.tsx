import { openStore, SUBJECTS, type Store } from '@centum/progress-store';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { Landing } from './Landing';
import { SECTION_STOPS, WORLD_OBJECTS } from './objects';
import type { LandingStats } from './stats';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/' }));

/** Made-up numbers, so the test can see that the page shows what it is given rather than numbers of its own. */
const STATS: LandingStats = {
  chapters: 14,
  concepts: 163,
  labs: 17,
  templates: 412,
  questions: 433,
  levels: { min: 12, max: 13 },
  exams: { board: 161, jeeMain: 151, jeeAdv: 139, neet: 147 },
  subjects: {
    physics: { chapters: 14, concepts: 163, labs: 17, withLabs: 13, classes: ['XII'], first: 'Electric Charges and Fields', last: 'Semiconductor Electronics: Materials, Devices and Simple Circuits' },
    maths: { chapters: 0, concepts: 0, labs: 0, withLabs: 0, classes: [] },
    chemistry: { chapters: 0, concepts: 0, labs: 0, withLabs: 0, classes: [] },
    biology: { chapters: 0, concepts: 0, labs: 0, withLabs: 0, classes: [] },
  },
};

let store: Store;
// Next's Link drops the trailing slash outside a build with trailingSlash (the export keeps it).
const START = /^\/start\/?$/;
const HOME = /^\/home\/?$/;

async function renderLanding(stats: LandingStats = STATS) {
  await act(async () => {
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <Landing stats={stats} />
      </StoreProvider>,
    );
  });
}

const hero = () => document.querySelector<HTMLElement>('section[aria-labelledby="hero-title"]')!;

beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  // jsdom has no WebGL: the world must step aside and leave the page whole.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Landing', () => {
  it('renders every section, each named by its own heading, in heading order, without WebGL', async () => {
    await renderLanding();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/score a centum/i);
    for (const s of SUBJECTS) expect(screen.getByRole('heading', { level: 2, name: s.name })).toBeTruthy();
    for (const name of [/how you learn here/i, /built for your exams/i, /works offline/i, /start with physics/i]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeTruthy();
    }
    const sections = Array.from(document.querySelectorAll('main section'));
    expect(sections).toHaveLength(SECTION_STOPS.length);
    for (const section of sections) {
      const label = section.getAttribute('aria-labelledby');
      expect(label && document.getElementById(label)?.tagName, label ?? '').toMatch(/^H[12]$/);
    }
    // No h3 before the first h2, so the outline never skips a level.
    const order = Array.from(document.querySelectorAll('h1, h2, h3')).map((h) => Number(h.tagName[1]));
    order.forEach((level, i) => i > 0 && expect(level - order[i - 1]!).toBeLessThanOrEqual(1));
  });

  it('shows the still backdrop and no canvas when WebGL is missing, hidden from assistive technology', async () => {
    await renderLanding();
    const world = document.querySelector('.lp-world')!;
    expect(world.getAttribute('aria-hidden')).toBe('true');
    expect(world.getAttribute('data-world-state')).toBe('still');
    expect(world.querySelector('canvas')).toBeNull();
    expect(world.querySelector('.lp-world-backdrop')).not.toBeNull();
  });

  it('asks for WebGL only where a GPU draws it: a software-only browser (no GPU) gets the still backdrop', async () => {
    // A context that only software can give is refused by failIfMajorPerformanceCaveat; drawing the world on the CPU
    // would make a weak phone (or a test browser) crawl.
    const asked: unknown[] = [];
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockImplementation(((_kind: string, options?: unknown) => {
      asked.push(options);
      return null;
    }) as never);
    await renderLanding();
    expect(asked.length).toBeGreaterThan(0);
    for (const options of asked) expect(options).toMatchObject({ failIfMajorPerformanceCaveat: true });
    expect(document.querySelector('.lp-world')!.getAttribute('data-world-state')).toBe('still');
  });

  it('in the test build the world stays still and never asks for WebGL, unless the address says ?world', async () => {
    // Several headless browsers sharing one GPU stall on a live WebGL loop (leaving the page took 30 s), so the
    // browser tests see the still backdrop; the world is decoration, and runs in every real build.
    vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '1');
    try {
      await renderLanding();
      expect(HTMLCanvasElement.prototype.getContext).not.toHaveBeenCalled();
      expect(document.querySelector('.lp-world')!.getAttribute('data-world-state')).toBe('still');
      cleanup();
      window.history.replaceState(null, '', '/?world');
      await renderLanding();
      expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalled();
    } finally {
      window.history.replaceState(null, '', '/');
      vi.unstubAllEnvs();
    }
  });

  it('marks where the camera should be for each section, deeper as the page goes down', async () => {
    await renderLanding();
    const depths = Array.from(document.querySelectorAll<HTMLElement>('[data-world-z]')).map((el) => Number(el.dataset.worldZ));
    expect(depths).toEqual(SECTION_STOPS.map((s) => s.z));
    expect(depths).toEqual([...depths].sort((a, b) => b - a));
  });

  it('shows the numbers it is given: chapters, concepts and labs in the hero, the rest further down', async () => {
    await renderLanding();
    const stats = within(hero());
    expect(stats.getByText('14')).toBeTruthy();
    expect(stats.getByText('163')).toBeTruthy();
    expect(stats.getByText('17')).toBeTruthy();
    expect(screen.getByText(/412 question templates/)).toBeTruthy();
    expect(screen.getByText(/433 hand-written questions/)).toBeTruthy();
    expect(screen.getByText(/up to 13 short levels/)).toBeTruthy();
    for (const n of ['161', '151', '139', '147']) expect(screen.getByText(n)).toBeTruthy();
  });

  it('says plainly that Physics is live and the other subjects are coming, with no dead links', async () => {
    await renderLanding();
    const physics = within(document.getElementById('physics')!);
    expect(physics.getByText(/live now/i)).toBeTruthy();
    expect(physics.getByText(/14 Class 12 chapters/)).toBeTruthy();
    expect(physics.getByText(/a lab in 13 of them/)).toBeTruthy();
    expect(physics.getByRole('link', { name: /start with physics/i }).getAttribute('href')).toMatch(START);
    for (const id of ['maths', 'chemistry', 'biology']) {
      const zone = within(document.getElementById(id)!);
      expect(zone.getAllByText(/coming/i).length, id).toBeGreaterThan(0);
      expect(zone.queryAllByRole('link'), id).toEqual([]);
    }
    // What floats past in 3D is also listed in words.
    for (const o of WORLD_OBJECTS) expect(screen.getAllByText(o.title).length, o.kind).toBeGreaterThan(0);
  });

  it('links into the app, to each zone, to Lumen once, and carries the disclaimer', async () => {
    await renderLanding();
    for (const link of screen.getAllByRole('link', { name: /^start learning$/i })) expect(link.getAttribute('href')).toMatch(START);
    expect(within(hero()).getByRole('link', { name: /fly through it/i }).getAttribute('href')).toBe('#physics');
    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    for (const s of SUBJECTS) expect(nav.getByRole('link', { name: s.name }).getAttribute('href')).toBe(`#${s.id}`);
    expect(nav.getByRole('link', { name: /how it works/i }).getAttribute('href')).toBe('#how');
    const lumen = screen.getAllByRole('link', { name: /lumen/i });
    expect(lumen).toHaveLength(1);
    expect(lumen[0]!.getAttribute('href')).toBe('https://smacacademy.github.io/lumen/');
    expect(screen.getByText(/may contain mistakes: always check with your NCERT textbook/)).toBeTruthy();
    expect(screen.getByText(/Not affiliated with NCERT, CBSE or NTA/)).toBeTruthy();
    expect(screen.getByText(/no account/i, { selector: 'h2' })).toBeTruthy();
  });

  it('offers a returning learner Continue straight into the app', async () => {
    const learner = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
    await store.setSettings({ activeLearnerId: learner.id });
    await renderLanding();
    const go = await within(hero()).findByRole('link', { name: /continue as asha/i });
    expect(go.getAttribute('href')).toMatch(HOME);
    expect(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: /continue/i }).getAttribute('href')).toMatch(HOME);
  });

  it('sends a device with profiles but none chosen to the chooser', async () => {
    await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
    await store.setSettings({ activeLearnerId: null });
    await renderLanding();
    const go = await within(hero()).findByRole('link', { name: /^continue$/i });
    expect(go.getAttribute('href')).toMatch(START);
  });
});
