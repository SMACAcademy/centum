// Writes sitemap.xml into the export: every exported route as an absolute URL on the live site (master prompt §8.2).
// Usage: node scripts/write-sitemap.mjs [outDir]   (normally run by scripts/postbuild.mjs)
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { htmlFiles } from './add-csp.mjs';

export const SITE = 'https://muthu4all.github.io/centum-pcmb';
/** Pages that exist only to answer unknown addresses. */
export const NOT_ROUTES = new Set(['404.html', '404/index.html', '_not-found/index.html']);

/** The routes of the export (folder URLs ending in "/"), sorted, without the not-found pages. */
export function routesOf(outDir) {
  return htmlFiles(outDir)
    .filter((f) => !NOT_ROUTES.has(f) && (f === 'index.html' || f.endsWith('/index.html')))
    .map((f) => `/${f.slice(0, -'index.html'.length)}`)
    .sort();
}

/** Writes `outDir/sitemap.xml` and returns the URLs it lists. */
export function writeSitemap(outDir, site = SITE) {
  const urls = routesOf(outDir).map((route) => `${site}${route}`);
  const body = urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n');
  writeFileSync(join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
  return urls;
}

const isCli = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  const { resolveOutDir } = await import('./postbuild.mjs');
  console.log(`write-sitemap: ${writeSitemap(process.argv[2] ?? resolveOutDir(process.env)).length} routes`);
}
