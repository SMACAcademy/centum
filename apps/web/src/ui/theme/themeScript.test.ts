import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEME_MIRROR_KEY, followDevice, resolveTheme, themeScript } from './themeScript';

describe('resolveTheme', () => {
  it('follows the device when both are "system"', () => {
    expect(resolveTheme({ theme: 'system', motion: 'system' }, { dark: true, reduce: true })).toEqual({ theme: 'dark', motion: 'reduce' });
    expect(resolveTheme({ theme: 'system', motion: 'system' }, { dark: false, reduce: false })).toEqual({ theme: 'light', motion: 'full' });
  });

  it('an explicit choice beats the device', () => {
    expect(resolveTheme({ theme: 'light', motion: 'full' }, { dark: true, reduce: true })).toEqual({ theme: 'light', motion: 'full' });
    expect(resolveTheme({ theme: 'contrast', motion: 'reduce' }, { dark: false, reduce: false })).toEqual({ theme: 'contrast', motion: 'reduce' });
  });
});

/** A matchMedia whose answers can change, firing 'change' like a browser does when the OS setting flips. */
function liveMedia(initial: { dark: boolean; reduce: boolean }) {
  const os = { ...initial };
  const lists = new Map<string, { matches: boolean; listeners: Set<() => void> }>();
  const listFor = (q: string) => {
    let list = lists.get(q);
    if (!list) {
      const listeners = new Set<() => void>();
      list = {
        listeners,
        get matches() {
          return q.includes('dark') ? os.dark : q.includes('reduce') ? os.reduce : false;
        },
        addEventListener: (_: string, fn: () => void) => listeners.add(fn),
        removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
      } as never;
      lists.set(q, list!);
    }
    return list!;
  };
  return {
    matchMedia: (q: string) => listFor(q),
    flip(next: Partial<typeof os>) {
      Object.assign(os, next);
      for (const list of lists.values()) for (const fn of [...list.listeners]) fn();
    },
    listenerCount: () => [...lists.values()].reduce((n, l) => n + l.listeners.size, 0),
  };
}

describe('followDevice (1A review M9: "Device" follows live OS changes)', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-motion');
    vi.unstubAllGlobals();
  });

  it('applies now, then re-applies when the OS colour scheme or motion setting changes', () => {
    const media = liveMedia({ dark: false, reduce: false });
    vi.stubGlobal('matchMedia', media.matchMedia);
    const stop = followDevice({ theme: 'system', motion: 'system' });
    expect(document.documentElement.dataset.theme).toBe('light');
    media.flip({ dark: true });
    expect(document.documentElement.dataset.theme).toBe('dark');
    media.flip({ reduce: true });
    expect(document.documentElement.dataset.motion).toBe('reduce');
    stop();
    expect(media.listenerCount()).toBe(0);
    media.flip({ dark: false });
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('does not listen when neither setting follows the device', () => {
    const media = liveMedia({ dark: false, reduce: false });
    vi.stubGlobal('matchMedia', media.matchMedia);
    const stop = followDevice({ theme: 'dark', motion: 'full' });
    expect(media.listenerCount()).toBe(0);
    media.flip({ dark: false, reduce: true });
    expect(document.documentElement.dataset).toMatchObject({ theme: 'dark', motion: 'full' });
    stop();
  });

  it('works where matchMedia is missing', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(() => followDevice({ theme: 'system', motion: 'system' })()).not.toThrow();
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});

describe('themeScript (runs before first paint)', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-motion');
    vi.unstubAllGlobals();
  });

  function runWith(media: { dark: boolean; reduce: boolean }) {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('dark') ? media.dark : q.includes('reduce') ? media.reduce : false }));
    new Function(themeScript)();
    return { theme: document.documentElement.dataset.theme, motion: document.documentElement.dataset.motion };
  }

  it('with nothing saved, takes dark and reduced motion from the device', () => {
    expect(runWith({ dark: true, reduce: true })).toEqual({ theme: 'dark', motion: 'reduce' });
  });

  it('uses the saved mirror over the device', () => {
    localStorage.setItem(THEME_MIRROR_KEY, JSON.stringify({ theme: 'light', motion: 'full' }));
    expect(runWith({ dark: true, reduce: true })).toEqual({ theme: 'light', motion: 'full' });
  });

  it('ignores a damaged mirror and falls back to the device', () => {
    localStorage.setItem(THEME_MIRROR_KEY, '{not json');
    expect(runWith({ dark: true, reduce: false })).toEqual({ theme: 'dark', motion: 'full' });
  });
});
