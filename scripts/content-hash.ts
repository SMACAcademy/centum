// Pins released content: writes content/content-hash.json = { "<templateId>@<version>": sha256 of seeds 1..50 }.
// A unit test fails when a pinned template's questions change without a version bump (master prompt §6.5).
// Usage: pnpm content:hash. Ported in spirit from CA_Foundation scripts/content-hash.ts.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHAPTERS } from '../content/src/registry';
import { STAGED } from '../content/src/staged';
import { FIXTURE_CHAPTERS } from '../content/src/fixtures';
import { templateHashes } from '../content/src/hash';

const hashes = await templateHashes([...CHAPTERS, ...STAGED.filter((s) => !CHAPTERS.some((c) => c.id === s.id)), ...FIXTURE_CHAPTERS]);
const sorted = Object.fromEntries(Object.entries(hashes).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(join(import.meta.dirname, '..', 'content', 'content-hash.json'), `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`content:hash pinned ${Object.keys(sorted).length} templates`);
