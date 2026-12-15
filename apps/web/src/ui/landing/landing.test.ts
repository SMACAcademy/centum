import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUBJECTS } from '@centum/progress-store';
import { describe, expect, it } from 'vitest';

/**
 * The landing keeps its own dark theme (landing.css), whatever the app's theme. Its text must still meet WCAG AA:
 * 4.5:1 for body text, including the small coloured zone labels. Translucent glass is checked at its solid fallback,
 * the colour it settles to where backdrop blur is missing.
 */
const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, 'landing.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function block(selector: string): Record<string, string> {
  const found = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) =>
    (m[1] ?? '')
      .split(',')
      .map((s) => s.trim())
      .includes(selector),
  );
  expect(found.length, selector).toBeGreaterThan(0);
  return Object.fromEntries(
    (found[0]?.[2] ?? '')
      .split(';')
      .map((d) => d.trim())
      .filter((d) => d.startsWith('--'))
      .map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]),
  );
}

function rgb(colour: string): [number, number, number] {
  const hex = /^#([0-9a-f]{6})$/i.exec(colour.trim());
  if (hex?.[1]) return [0, 2, 4].map((i) => parseInt(hex[1]!.slice(i, i + 2), 16)) as [number, number, number];
  const fn = /^rgba?\(([^)]+)\)$/.exec(colour.trim());
  if (fn?.[1]) return fn[1].split(',').slice(0, 3).map((v) => Number(v.trim())) as [number, number, number];
  throw new Error(`Not a colour: ${colour}`);
}

function luminance(colour: string): number {
  const [r, g, b] = rgb(colour).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

describe('landing tokens', () => {
  const t = block('.landing');
  const backgrounds = [t['--lp-bg']!, t['--lp-surface']!, t['--lp-surface-2']!, t['--lp-glass-fallback']!];

  it('keeps text and muted text at AA on every dark surface', () => {
    for (const bg of backgrounds) {
      expect(contrast(t['--lp-ink']!, bg), bg).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t['--lp-muted']!, bg), bg).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t['--lp-accent']!, bg), bg).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps every subject hue at AA, since the zone labels are small text in it', () => {
    for (const s of SUBJECTS) {
      const hue = t[`--lp-${s.id}`];
      expect(hue, s.id).toBeDefined();
      for (const bg of backgrounds) expect(contrast(hue!, bg), `${s.id} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('gives the primary button AA text', () => {
    expect(contrast(t['--lp-button-ink']!, t['--lp-button']!)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the high-contrast theme’s muted text and glass solid', () => {
    const hc = block("[data-theme='contrast'] .landing");
    expect(hc['--lp-glass-bg']).toBe('var(--lp-glass-fallback)');
    expect(contrast(hc['--lp-muted']!, t['--lp-glass-fallback']!)).toBeGreaterThanOrEqual(7);
  });
});
