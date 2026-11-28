import { describe, expect, it } from 'vitest';
import { liveChecks } from './live-checks.mjs';

/** Plan 1D Task 9 (1A M13): after a deploy, the release checks the files a student's first visit needs. */
const SITE = 'https://example.test/centum-pcmb';
const SHA = 'abc1234def';
const FONT = '/_next/static/media/inter.woff2';

type Answer = { status?: number; type: string; body: string };
const GOOD: Record<string, Answer> = {
  '/version.json': { type: 'application/json; charset=utf-8', body: JSON.stringify({ commit: SHA }) },
  '/sw.js': { type: 'application/javascript', body: "const CACHE_PREFIX = 'centum-';" },
  '/manifest.webmanifest': { type: 'application/manifest+json', body: '{"name":"Centum"}' },
  '/offline-packs.1.json': { type: 'application/json', body: '{"version":"x"}' },
  '/home/': { type: 'text/html; charset=utf-8', body: '<meta http-equiv="Content-Security-Policy" content="x"/>' },
  [FONT]: { type: 'font/woff2', body: 'wOF2' },
};

function fakeFetch(answers: Record<string, Answer>) {
  return async (url: string) => {
    const path = new URL(url).pathname.replace('/centum-pcmb', '');
    const a = answers[path];
    if (!a) return new Response('missing', { status: 404 });
    return new Response(a.body, { status: a.status ?? 200, headers: { 'content-type': a.type } });
  };
}

describe('liveChecks', () => {
  it('passes when every file is there with the right type and the live commit is this one', async () => {
    expect(await liveChecks(fakeFetch(GOOD), SITE, SHA, FONT)).toEqual([]);
  });

  it('reports a stale commit', async () => {
    const stale = { ...GOOD, '/version.json': { type: 'application/json', body: JSON.stringify({ commit: 'old' }) } };
    expect(await liveChecks(fakeFetch(stale), SITE, SHA, FONT)).toEqual(['/version.json names old, not abc1234def']);
  });

  it('reports a missing file and a wrong type', async () => {
    const { ['/sw.js']: _gone, ...rest } = GOOD;
    const wrong = { ...rest, '/manifest.webmanifest': { type: 'text/html', body: '<html>' } };
    expect(await liveChecks(fakeFetch(wrong), SITE, SHA, FONT)).toEqual(['/sw.js answered 404', '/manifest.webmanifest is text/html, not manifest']);
  });

  it('reports a page without its policy and a worker that is not Centum’s', async () => {
    const bad = { ...GOOD, '/home/': { type: 'text/html', body: '<html></html>' }, '/sw.js': { type: 'application/javascript', body: 'x' } };
    expect(await liveChecks(fakeFetch(bad), SITE, SHA, FONT)).toEqual(['/sw.js lacks centum-', '/home/ lacks Content-Security-Policy']);
  });

  it('asks past the Pages cache', async () => {
    const asked: string[] = [];
    const f = fakeFetch(GOOD);
    await liveChecks(async (url: string) => (asked.push(url), f(url)), SITE, SHA, FONT);
    expect(asked.every((u) => /[?&]v=\d+/.test(u))).toBe(true);
  });
});
