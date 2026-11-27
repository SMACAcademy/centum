import { createHash } from 'node:crypto';
import { buildQuestion } from '@centum/generators';
import type { ChapterEntry } from './registry';

/** Seeds 1–50 of every template pin what is live; changing them needs a version bump (master prompt §6.5). */
export const HASH_SEEDS = 50;

/** JSON with sorted keys, so the same question always hashes the same. */
export function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

/** `{ "<templateId>@<version>": sha256 of seeds 1..50 }` for every template of the given chapters. */
export async function templateHashes(chapters: ChapterEntry[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const chapter of chapters) {
    const { templates } = await chapter.load();
    for (const t of templates) {
      const key = `${t.id}@${t.version}`;
      if (key in out) throw new Error(`duplicate template ${key}`);
      const questions = Array.from({ length: HASH_SEEDS }, (_, i) => buildQuestion(t, i + 1).question);
      out[key] = createHash('sha256').update(stableStringify(questions)).digest('hex');
    }
  }
  return out;
}
