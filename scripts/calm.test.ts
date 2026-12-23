import { describe, expect, it } from 'vitest';
import { waitForCalm } from './calm.mjs';

describe('waitForCalm', () => {
  it('counts again from zero after a slow connection', async () => {
    const times = [5, 5, 9000, 5, 5, 5];
    let k = 0;
    expect(await waitForCalm({ inRow: 3, everyMs: 0, open: async () => times[k++] ?? 5 })).toBe(true);
    expect(k).toBe(6);
  });

  it('gives up when it never gets calm', async () => {
    expect(await waitForCalm({ inRow: 2, everyMs: 1, limitMs: 40, open: async () => 5000 })).toBe(false);
  });

  it('opens real connections of its own', async () => {
    expect(await waitForCalm({ inRow: 2, everyMs: 0 })).toBe(true);
  });
});
