// Fixes Next 16's static export on Windows. The client router asks for per-segment prefetch files with dotted
// names (home/__next.!KGFwcCk.home.__PAGE__.txt). Next makes those names by replacing "/" with "." in the segment
// path, but on Windows the path it walks uses "\", so it writes nested folders instead
// (home/__next.!KGFwcCk/home/__PAGE__.txt) and every client-side prefetch 404s. This moves each nested file to the
// dotted name. On Linux (the GitHub Pages build) the export is already flat and nothing changes.
// Runs after `next build` in the web app's build script: `node scripts/flatten-segment-files.mjs [outDir]`.
import { readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Every file under `dir`, as paths relative to it. */
function filesUnder(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)));
}

/** Flattens nested `__next.*` folders under `outDir`; returns how many files were moved. */
export function flattenSegmentFiles(outDir) {
  let moved = 0;
  for (const entry of readdirSync(outDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(outDir, entry.name);
    if (entry.name.startsWith('__next.')) {
      for (const file of filesUnder(path)) {
        renameSync(join(path, file), join(outDir, `${entry.name}.${file.split(sep).join('.')}`));
        moved++;
      }
      rmSync(path, { recursive: true, force: true });
    } else if (entry.name !== '_next') {
      moved += flattenSegmentFiles(path);
    }
  }
  return moved;
}

const isCli = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
  const outDir = process.argv[2] ?? join(root, 'apps', 'web', process.env.CENTUM_OUT_DIR ?? 'out');
  if (!statSync(outDir, { throwIfNoEntry: false })?.isDirectory()) {
    console.error(`flatten-segment-files: ${outDir} does not exist`);
    process.exit(1);
  }
  const moved = flattenSegmentFiles(outDir);
  console.log(moved > 0 ? `flatten-segment-files: moved ${moved} prefetch files to their dotted names` : 'flatten-segment-files: export already flat');
}
