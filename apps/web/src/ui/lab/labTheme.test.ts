import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * The lab renderer reads --lab-* colours; app.css maps them onto Centum tokens. In every theme, colours the renderer
 * draws text in need 4.5:1 against the canvas, and the other drawing colours 3:1 (WCAG 2.2 AA, 1.4.3 and 1.4.11).
 */
const here = dirname(fileURLToPath(import.meta.url));
const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const tokensCss = strip(readFileSync(join(here, '..', 'theme', 'tokens.css'), 'utf8'));
const appCss = strip(readFileSync(join(here, '..', 'app.css'), 'utf8'));

function declarations(css: string, selector: string): Record<string, string> {
  const block = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find((m) => (m[1] ?? '').split(',').map((s) => s.trim()).includes(selector));
  expect(block, selector).toBeDefined();
  return Object.fromEntries(
    (block![2] ?? '')
      .split(';')
      .map((d) => d.trim())
      .filter((d) => d.startsWith('--'))
      .map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]),
  );
}

function luminance(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m?.[1]) throw new Error(`Not a #rrggbb colour: ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1]!.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

const lab = declarations(appCss, ':root');
/** Colours the dccircuit renderer prints text in. */
const TEXT = ['--lab-text', '--lab-muted', '--lab-sine', '--lab-cosine', '--lab-curve', '--lab-secant', '--lab-angle', '--lab-accent'];
/** Colours used only for lines, dots and fills. */
const GRAPHIC = ['--lab-axis', '--lab-tangent', '--lab-point', '--lab-neutral', '--lab-reference', '--lab-vector'];

describe.each(['[data-theme=dark]', '[data-theme=light]', '[data-theme=contrast]'])('%s lab colours', (selector) => {
  const tokens = declarations(tokensCss, selector);
  const resolve = (name: string) => {
    const value = lab[name];
    expect(value, name).toMatch(/^var\(--[a-z0-9-]+\)$/);
    const token = value!.slice(4, -1);
    expect(tokens[token], `${name} → ${token}`).toBeDefined();
    return tokens[token]!;
  };
  const canvas = () => resolve('--lab-canvas');

  it.each(TEXT)('%s is readable text on the canvas (4.5:1)', (name) => {
    expect(contrast(resolve(name), canvas())).toBeGreaterThanOrEqual(4.5);
  });

  it.each(GRAPHIC)('%s is a visible drawing colour on the canvas (3:1)', (name) => {
    expect(contrast(resolve(name), canvas())).toBeGreaterThanOrEqual(3);
  });
});
