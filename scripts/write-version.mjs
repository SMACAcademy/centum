// Writes apps/web/public/version.json = { commit, builtAt } before every build, so the release script can
// check that the live site serves the commit it just deployed. Runs first in the web app's build script.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
let commit = 'unknown';
try {
  commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
} catch {
  // Not a git checkout (for example a downloaded zip); the version file still says when it was built.
}
const dir = join(ROOT, 'apps', 'web', 'public');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'version.json'), `${JSON.stringify({ commit, builtAt: new Date().toISOString() })}\n`);
console.log(`version.json: ${commit.slice(0, 7)}`);
