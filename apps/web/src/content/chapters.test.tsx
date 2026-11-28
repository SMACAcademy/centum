import type { ChapterEntry } from '@centum/content';
import { act, cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ChapterLoadNotice } from '@/ui/shell/ChapterLoadNotice';
import { clearChapterLoadFailures, loadChapter, useLoadedChapters } from './chapters';

/**
 * Final review, Important 1: a chapter whose code is not on this device while offline used to leave Home and Learn
 * blank with no message. Each chapter now loads on its own, and the shell names the missing one.
 */
const entry = (id: string, title: string, ok: boolean): ChapterEntry =>
  ({
    id,
    subject: 'physics',
    classLevel: 'XII',
    number: 1,
    title,
    load: () => (ok ? Promise.resolve({ pack: { chapter: { id } }, templates: [] }) : Promise.reject(new TypeError('Failed to fetch dynamically imported module'))),
  }) as unknown as ChapterEntry;

afterEach(() => {
  cleanup();
  act(() => clearChapterLoadFailures());
});

describe('loading chapters', () => {
  it('a chapter that cannot load does not stop the others, and is reported', async () => {
    const good = entry('phy12-03', 'Current Electricity', true);
    const bad = entry('phy12-04', 'Moving Charges', false);
    const { result } = renderHook(() => useLoadedChapters([good, bad]));
    await waitFor(() => expect(Object.keys(result.current)).toEqual(['phy12-03']));
    render(<ChapterLoadNotice />);
    expect(screen.getByRole('alert').textContent).toMatch(/Moving Charges is not on this device yet/);
    expect(screen.getByRole('alert').textContent).toMatch(/Me and settings → Offline/);
  });

  it('a chapter that loads later (back online) clears its notice', async () => {
    render(<ChapterLoadNotice />);
    await act(async () => {
      expect(await loadChapter(entry('phy12-04', 'Moving Charges', false))).toBeNull();
    });
    expect(screen.getByRole('alert')).toBeTruthy();
    await act(async () => {
      expect(await loadChapter(entry('phy12-04', 'Moving Charges', true))).not.toBeNull();
    });
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
