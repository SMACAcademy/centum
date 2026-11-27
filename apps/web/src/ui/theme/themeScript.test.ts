import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEME_MIRROR_KEY, resolveTheme, themeScript } from './themeScript';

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
