import type { ChapterPack } from '@centum/content-schema';
import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { Progress } from '@centum/learning';
import type { StoredEvent } from '@centum/progress-store';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { fullMarksItems } from './fullMarks';
import { QuickSheet } from './QuickSheet';

/** Plan 1C Task 12: the printable quick sheet and the Full-Marks checklist (ticked from progress, never authored). */
let pack: ChapterPack;
beforeAll(async () => {
  pack = (await FIXTURE_CHAPTERS[0]!.load()).pack;
});
afterEach(cleanup);

const progress = (over: Partial<Progress> = {}): Progress => ({ levels: {}, cards: {}, mistakes: [], ...over }) as unknown as Progress;
const passed = { bestScore: 1, max: 1, stars: 3, passed: true, attempts: 1, lastAt: 0 };
const item = (id: string, p: Progress, events: StoredEvent[] = []) => fullMarksItems(pack, p, events).find((i) => i.id === id)!;

describe('QuickSheet', () => {
  it('lists every formula with its validity, and every trap', () => {
    const sheet = { ...pack.quickSheet, formulas: [...pack.quickSheet.formulas, { id: 'avg', name: 'Average speed', tex: 'v = d/t', symbols: 'totals', validity: 'Over the whole trip.', why: 'Totals, not a mean.' }] };
    render(<QuickSheet pack={{ ...pack, quickSheet: sheet }} />);
    for (const f of sheet.formulas) {
      expect(screen.getByRole('heading', { name: f.name })).toBeTruthy();
      expect(screen.getByText(f.validity)).toBeTruthy();
    }
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(sheet.traps.length);
  });
});

describe('QuickSheet wide formulas (Phase A, W4 Task 3)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('a formula wider than its box is a tab stop, says it scrolls sideways, and fades at the edge', () => {
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(800);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(200);
    const { container } = render(<QuickSheet pack={pack} />);
    const boxes = screen.getAllByRole('group', { name: 'formula, scrolls sideways' });
    expect(boxes).toHaveLength(pack.quickSheet.formulas.length);
    for (const box of boxes) {
      expect(box.getAttribute('tabindex')).toBe('0');
      expect(box.getAttribute('data-fade')).toBe('end');
      expect(box.querySelector('.katex')).not.toBeNull();
    }
    expect(container.querySelectorAll('.sheet-formula .math-display')).toHaveLength(pack.quickSheet.formulas.length);
  });

  it('measures again once the maths fonts have loaded, since wider glyphs can push a formula past its box', async () => {
    let fontsLoaded!: () => void;
    const ready = new Promise<void>((resolve) => (fontsLoaded = resolve));
    Object.defineProperty(document, 'fonts', { value: { ready }, configurable: true });
    const scroll = vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(200);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(200);
    try {
      render(<QuickSheet pack={pack} />);
      expect(screen.queryAllByRole('group', { name: /scrolls sideways/ })).toHaveLength(0);
      scroll.mockReturnValue(800);
      await act(async () => fontsLoaded());
      expect(screen.getAllByRole('group', { name: 'formula, scrolls sideways' })).toHaveLength(pack.quickSheet.formulas.length);
    } finally {
      delete (document as { fonts?: unknown }).fonts;
    }
  });

  it('a formula that fits is not a tab stop and shows no fade', () => {
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(200);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(200);
    const { container } = render(<QuickSheet pack={pack} />);
    expect(screen.queryAllByRole('group', { name: /scrolls sideways/ })).toHaveLength(0);
    expect(container.querySelector('.sheet-formula [tabindex]')).toBeNull();
    expect(container.querySelector('.sheet-formula [data-fade]')).toBeNull();
  });
});

describe('fullMarksItems', () => {
  it('lists six items, all open for a new learner except "no open mistakes"', () => {
    const items = fullMarksItems(pack, progress(), []);
    expect(items.map((i) => i.id)).toEqual(['lesson', 'cards', 'board', 'checkpoint', 'mistakes', 'sheet']);
    expect(items.filter((i) => i.done).map((i) => i.id)).toEqual(['mistakes']);
  });

  it('ticks the board item only after a passed board-level result', () => {
    const board = pack.ladder.find((l) => l.kind === 'board');
    if (!board) {
      // The demo chapter has no board level: the item can never tick, and says so.
      expect(item('board', progress()).done).toBe(false);
      expect(item('board', progress()).label).toMatch(/board/i);
      return;
    }
    expect(item('board', progress({ levels: { [board.id]: { ...passed, passed: false } } as Progress['levels'] })).done).toBe(false);
    expect(item('board', progress({ levels: { [board.id]: passed } as Progress['levels'] })).done).toBe(true);
  });

  it('counts only this chapter’s open mistakes', () => {
    const m = (chapterId: string, open: boolean) => ({ key: chapterId, chapterId, open }) as unknown as Progress['mistakes'][number];
    expect(item('mistakes', progress({ mistakes: [m('phy12-01', true)] })).done).toBe(true);
    expect(item('mistakes', progress({ mistakes: [m(pack.chapter.id, false)] })).done).toBe(true);
    expect(item('mistakes', progress({ mistakes: [m(pack.chapter.id, true)] })).done).toBe(false);
  });

  it('ticks the sheet item from a sheetSeen preference for this chapter only', () => {
    const seen = (chapterId: string) => ({ type: 'preference_set', payload: { sheetSeen: chapterId } }) as unknown as StoredEvent;
    expect(item('sheet', progress(), [seen('phy12-01')]).done).toBe(false);
    expect(item('sheet', progress(), [seen(pack.chapter.id)]).done).toBe(true);
  });

  it('ticks cards only when every card has been reviewed', () => {
    const some = Object.fromEntries(pack.cards.slice(1).map((c) => [c.id, {}]));
    const all = Object.fromEntries(pack.cards.map((c) => [c.id, {}]));
    expect(item('cards', progress({ cards: some as Progress['cards'] })).done).toBe(false);
    expect(item('cards', progress({ cards: all as Progress['cards'] })).done).toBe(true);
  });
});
