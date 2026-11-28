// The checks the release runs on the live site after a deploy (plan 1D Task 9, 1A review M13): the version file
// names this commit, and the files a student's first visit and offline use need are served with the right types.
// Every request carries a fresh query, because Pages' cache holds a file for up to 10 minutes.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/** What each file must be: its content type (a substring) and, for some, text it must contain. */
const FILES = [
  { path: '/sw.js', type: 'javascript', has: 'centum-' },
  { path: '/manifest.webmanifest', type: 'manifest' },
  { path: '/offline-packs.1.json', type: 'json' },
  { path: '/home/', type: 'text/html', has: 'Content-Security-Policy' },
];

/** A woff2 font of the export in `outDir`, as a site path, to prove fonts are served. */
export function someFont(outDir) {
  const name = readdirSync(join(outDir, '_next', 'static', 'media')).find((f) => f.endsWith('.woff2'));
  return name ? `/_next/static/media/${name}` : null;
}

/** The problems found on `site` (empty when all is well). `fetchFn(url)` returns a Response. */
export async function liveChecks(fetchFn, site, sha, fontPath) {
  const problems = [];
  const get = (path) => fetchFn(`${site}${path}${path.includes('?') ? '&' : '?'}v=${Date.now()}`);
  try {
    const version = await get('/version.json');
    if (!version.ok) problems.push(`/version.json answered ${version.status}`);
    else {
      const { commit } = await version.json();
      if (commit !== sha) problems.push(`/version.json names ${commit}, not ${sha}`);
    }
  } catch (error) {
    problems.push(`/version.json failed: ${error instanceof Error ? error.message : String(error)}`);
  }
  const files = fontPath ? [...FILES, { path: fontPath, type: 'font/woff2' }] : FILES;
  for (const { path, type, has } of files) {
    try {
      const response = await get(path);
      if (!response.ok) {
        problems.push(`${path} answered ${response.status}`);
        continue;
      }
      const served = response.headers.get('content-type') ?? '';
      if (!served.includes(type)) {
        problems.push(`${path} is ${served}, not ${type}`);
        continue;
      }
      if (has && !(await response.text()).includes(has)) problems.push(`${path} lacks ${has}`);
    } catch (error) {
      problems.push(`${path} failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return problems;
}
