// The release check (pnpm release:check; scripts/release.mjs runs it before every deploy).
//   node scripts/release-check.mjs                 everything
//   node scripts/release-check.mjs --since <sha>   skip the browser tests when only chapter content or docs changed
//                                                  since <sha> (the live commit)
//   --full                                         never skip
// Independent checks run side by side; each step's output goes to .release-logs/<step>.log, and a failing step
// prints the end of its log.
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { waitForCalm } from './calm.mjs';
import { contentOnly, releaseSteps } from './release-plan.mjs';

const LOGS = '.release-logs';
const arg = (f) => {
  const i = process.argv.indexOf(f);
  return i > 0 ? process.argv[i + 1] : undefined;
};

function changedSince(sha) {
  if (!sha) return null;
  try {
    return execFileSync('git', ['diff', '--name-only', `${sha}..HEAD`], { encoding: 'utf8' }).split('\n').filter(Boolean);
  } catch {
    return null; // the live commit is not in this history
  }
}

const quick = !process.argv.includes('--full') && contentOnly(changedSince(arg('--since')));
mkdirSync(LOGS, { recursive: true });
console.log(quick ? 'Only chapter content or docs changed since the live commit: the browser tests are skipped (--full runs them).' : 'Full check, browser tests included.');

const secs = (t) => `${Math.round((Date.now() - t) / 1000)}s`;

function runStep(step) {
  const log = join(LOGS, `${step.name.replace(/[^a-z0-9]+/gi, '-')}.log`);
  const started = Date.now();
  return new Promise((done) => {
    const child = spawn(step.cmd, step.args, { shell: process.platform === 'win32', env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' } });
    let text = '';
    child.stdout.on('data', (d) => (text += d));
    child.stderr.on('data', (d) => (text += d));
    child.on('close', async (code) => {
      writeFileSync(log, text);
      if (code !== 0) {
        console.log(`✗ ${step.name} (${secs(started)}), the end of ${log}:\n${text.split('\n').slice(-40).join('\n')}`);
        if (!step.again) return done(false);
        const failed = text.match(/^\s+\d+ failed\r?\n((?:\s+\[.*(?:\r?\n|$))+)/m);
        if (!failed) return done(false);
        console.log(`  ⚠ these failed and run once more by themselves:\n${failed[1].trimEnd()}`);
        console.log((await waitForCalm()) ? '  the computer is calm: connections open normally' : '  the computer did not become calm in 5 min');
        return done(await runStep(step.again));
      }
      console.log(`✓ ${step.name} (${secs(started)})`);
      // Browser tests retry once; every test that needed it is named, so a flake is never hidden.
      const flaky = text.match(/^\s+\d+ flaky\r?\n((?:\s+\[.*(?:\r?\n|$))+)/m);
      if (flaky) console.log(`  ⚠ passed only on a retry (flaky):\n${flaky[1].trimEnd()}`);
      done(step.after ? await runStep(step.after) : true);
    });
  });
}

const total = Date.now();
for (const group of releaseSteps({ quick })) {
  const results = await Promise.all(group.map(runStep));
  if (results.includes(false)) {
    console.log(`\nThe release check failed after ${secs(total)}.`);
    process.exit(1);
  }
}
console.log(`\nThe release check passed in ${secs(total)}.`);
