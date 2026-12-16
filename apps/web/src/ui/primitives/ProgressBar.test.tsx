import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ProgressBar } from './ProgressBar';

afterEach(cleanup);

const fills = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[data-part="fill"]')].map((f) => f.style.width);

describe('ProgressBar', () => {
  it('is a progressbar with its value, max and label', () => {
    render(<ProgressBar value={3} max={10} label="Progress through the level" />);
    const bar = screen.getByRole('progressbar', { name: 'Progress through the level' });
    expect(bar.getAttribute('aria-valuenow')).toBe('3');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('10');
    expect(bar.getAttribute('aria-valuetext')).toBeNull();
  });

  it('reads its value text when given one', () => {
    render(<ProgressBar value={2} max={5} label="Lesson" valueText="Step 2 of 5" />);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe('Step 2 of 5');
  });

  it('draws one segment per step, the first `value` of them filled', () => {
    const { container } = render(<ProgressBar value={3} max={5} label="Level" />);
    expect(fills(container)).toEqual(['100%', '100%', '100%', '0%', '0%']);
  });

  it('draws one segment per group, filled in proportion', () => {
    const { container } = render(<ProgressBar value={5} max={10} groups={[4, 4, 2]} label="Lesson" />);
    expect(fills(container)).toEqual(['100%', '25%', '0%']);
  });

  it('draws a long run with no groups as one continuous bar, so segments never shrink to dots', () => {
    const { container } = render(<ProgressBar value={15} max={60} label="Lesson" />);
    expect(fills(container)).toEqual(['25%']);
  });

  it('clamps the value to 0 to max', () => {
    render(<ProgressBar value={12} max={10} label="Over" />);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('10');
    cleanup();
    render(<ProgressBar value={-2} max={10} label="Under" />);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('0');
  });
});

/** jsdom does not paint, so the bar's colours and motion are checked on the stylesheets. */
describe('ProgressBar styles', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');
  const barCss = strip(readFileSync(join(here, 'ProgressBar.css'), 'utf8'));
  const tokensCss = strip(readFileSync(join(here, '..', 'theme', 'tokens.css'), 'utf8'));

  function block(css: string, selector: string): Record<string, string> {
    const m = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find((x) => (x[1] ?? '').split(',').map((s) => s.trim()).includes(selector));
    expect(m, selector).toBeDefined();
    return Object.fromEntries(
      (m![2] ?? '')
        .split(';')
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]),
    );
  }
  function luminance(hex: string): number {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  }
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
  };
  const tokenOf = (value: string | undefined) => /var\((--[a-z0-9-]+)\)/.exec(value ?? '')?.[1];

  it.each(['[data-theme=dark]', '[data-theme=light]', '[data-theme=contrast]'])('%s: the fill and the empty-segment outline show at 3:1 on the page and on cards', (theme) => {
    const tokens = block(tokensCss, theme);
    const fill = tokenOf(block(barCss, '.progress-bar-fill').background);
    const outline = tokenOf(block(barCss, '.progress-bar-seg')['box-shadow']);
    expect(fill).toBeDefined();
    expect(outline).toBeDefined();
    for (const ground of ['--bg', '--surface', '--surface-2']) {
      expect(contrast(tokens[fill!]!, tokens[ground]!), `${fill} on ${ground}`).toBeGreaterThanOrEqual(3);
      expect(contrast(tokens[outline!]!, tokens[ground]!), `${outline} on ${ground}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('stops the fill from sliding when the learner asks for reduced motion', () => {
    expect(barCss).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.progress-bar-fill\s*\{[^}]*transition:\s*none/);
  });
});
