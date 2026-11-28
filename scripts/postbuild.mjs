// Runs after `next build` (the web app's build script), in this order, on the export folder:
//   1. flatten the segment prefetch files (Windows only changes anything);
//   2. add the CSP meta tag to every page;
//   3. write sitemap.xml;
//   4. check every route has a title and a policy;
//   5. build the service worker and the offline pack index (it hashes the final pages, so it runs last).
// The folder is apps/web/<CENTUM_OUT_DIR or out>, or the first argument.
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');

/** The export folder this build writes: apps/web/out, or apps/web/<CENTUM_OUT_DIR> for the test build. */
export function resolveOutDir(env) {
  return join(ROOT, 'apps', 'web', env.CENTUM_OUT_DIR || 'out');
}

const isCli = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  const outDir = process.argv[2] ?? resolveOutDir(process.env);
  const { flattenSegmentFiles } = await import('./flatten-segment-files.mjs');
  const { addCsp } = await import('./add-csp.mjs');
  const { writeSitemap } = await import('./write-sitemap.mjs');
  const { checkRoutes } = await import('./check-routes.mjs');
  const moved = flattenSegmentFiles(outDir);
  console.log(`postbuild: flattened ${moved} prefetch files`);
  const csp = addCsp(outDir);
  console.log(`postbuild: CSP on ${csp.pages} pages (${csp.hashes} inline script hashes)`);
  console.log(`postbuild: sitemap lists ${writeSitemap(outDir).length} routes`);
  const problems = checkRoutes(outDir);
  for (const p of problems) console.error(`postbuild: ${p}`);
  if (problems.length > 0) process.exit(1);
  const { buildServiceWorkerCli } = await import('./build-sw.mjs');
  await buildServiceWorkerCli(outDir);
}
