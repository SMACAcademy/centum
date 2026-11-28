import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/** jsdom does not lay out, so the touch-target floor is checked on the stylesheet itself. */
const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'app.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function declarations(selector: string): Record<string, string>[] {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) =>
      (m[1] ?? '')
        .split(',')
        .map((s) => s.trim())
        .includes(selector),
    )
    .map((m) =>
      Object.fromEntries(
        (m[2] ?? '')
          .split(';')
          .map((d) => d.trim())
          .filter(Boolean)
          .map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]),
      ),
    );
}

describe('start page restore summary (1A review M12)', () => {
  it('is at least 44 px tall, the touch-target floor', () => {
    const rules = declarations('.gate-restore summary');
    expect(rules.length).toBeGreaterThan(0);
    const minHeights = rules.map((r) => r['min-height']).filter((v): v is string => v !== undefined);
    expect(minHeights.length).toBeGreaterThan(0);
    for (const v of minHeights) expect(Number.parseFloat(v), v).toBeGreaterThanOrEqual(44);
    for (const r of rules) expect(r.height).toBeUndefined();
  });
});
