import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createStaticServer } from './static-server.mjs';

let origin = '';
let close: () => void = () => {};

beforeAll(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'centum-static-'));
  mkdirSync(join(dir, 'home'));
  writeFileSync(join(dir, 'home', 'index.txt'), 'payload');
  const server = createStaticServer(dir, '/centum');
  // By address, not as localhost: looking the name up waited past 10 s on a full machine (23 Dec).
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => server.close();
});
afterAll(() => close());

describe('the end-to-end static server', () => {
  it('serves under the prefix', async () => {
    const r = await fetch(`${origin}/centum/home/index.txt?_rsc=abc`);
    expect(r.status).toBe(200);
    expect(await r.text()).toBe('payload');
  });

  it('tells the browser not to store anything: two identical requests at once must not wait on each other in the HTTP cache', async () => {
    // Chrome makes a second identical request wait for the first's cache entry; on a busy machine that wait ran to
    // ~10 s and left a page on "Opening Centum…" (the flaky browser tests of 2026-12-15). Tests never need the cache.
    const r = await fetch(`${origin}/centum/home/index.txt`);
    expect(r.headers.get('cache-control')).toBe('no-store');
  });
});
