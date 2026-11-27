// Fails the release when test-only code or fixture content reaches the production export (plan 1B Global
// Constraints). Ported in spirit from CA_Foundation scripts/check-no-test-code.mjs.
// Usage: node scripts/check-no-test-code.mjs [dir]   (default apps/web/out)
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// 'phy12-99' is the demo chapter's id: it appears in its runtime code and survives minification (review I4).
export const MARKERS = ['__centum', 'seedLearner', 'centum-fixture', 'phy12-99'];
const TEXT = /\.(html|js|mjs|css|json|txt|map|webmanifest)$/i;

/** Every file under `dir` that contains a marker, with the marker found. */
export function findTestCode(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !TEXT.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    const text = readFileSync(path, 'utf8');
    for (const marker of MARKERS) if (text.includes(marker)) found.push({ file: relative(dir, path), marker });
  }
  return found;
}

const isCli = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  const dir = process.argv[2] ?? join(fileURLToPath(new URL('.', import.meta.url)), '..', 'apps', 'web', 'out');
  const found = findTestCode(dir);
  for (const f of found) console.error(`test code in production build: ${f.file} contains "${f.marker}"`);
  if (found.length > 0) process.exit(1);
  console.log('check-no-test-code: clean');
}
