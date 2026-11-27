import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUBJECTS } from '@centum/progress-store';
import { describe, expect, it } from 'vitest';

/**
 * Reads tokens.css block by block and checks WCAG 2.2 contrast floors in every theme: text 4.5:1, subject
 * hues 3:1 (they mark identity, never carry text alone). Adapted from CA_Foundation themeTokens.test.ts.
 */
const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function block(selector: string): Record<string, string> {
  const found = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) =>
    (m[1] ?? '')
      .split(',')
      .map((s) => s.trim())
      .includes(selector),
  );
  expect(found, selector).toHaveLength(1);
  return Object.fromEntries(
    (found[0]?.[2] ?? '')
      .split(';')
      .map((d) => d.trim())
      .filter((d) => d.startsWith('--'))
      .map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]),
  );
}

function luminance(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m?.[1]) throw new Error(`Not a #rrggbb colour: ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1]!.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const TEXT_PAIRS: [string, string][] = [
  ['--ink', '--bg'],
  ['--ink', '--surface'],
  ['--ink', '--surface-2'],
  ['--ink-soft', '--surface'],
  ['--ink-soft', '--bg'],
  ['--primary-ink', '--primary'],
  ['--primary', '--surface'],
  ['--good', '--surface'],
  ['--bad', '--surface'],
  ['--warn', '--surface'],
];
// Every subject in the table needs a hue token that passes (ADR 0006).
const HUES = SUBJECTS.map((s) => `--${s.hue}`);

describe.each(['[data-theme=dark]', '[data-theme=light]', '[data-theme=contrast]'])('%s tokens', (selector) => {
  const t = block(selector);

  it.each(TEXT_PAIRS)('%s on %s reaches 4.5:1', (fg, bg) => {
    expect(contrast(t[fg]!, t[bg]!)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(HUES)('%s reaches 3:1 against the surface', (hue) => {
    expect(contrast(t[hue]!, t['--surface']!)).toBeGreaterThanOrEqual(3);
  });
});
