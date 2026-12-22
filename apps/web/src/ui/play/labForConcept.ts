import type { ChapterPack, LabSpec } from '@centum/content-schema/lite';

/**
 * The lab that shows a concept: the first lab block in that concept's lesson, with its mode. Questions find their
 * simulation this way, so no question needs tagging (root-cause panel N1, 17 Dec).
 */
export function labForConcept(pack: Pick<ChapterPack, 'labs' | 'lessons'>, conceptId: string): { spec: LabSpec; mode?: string } | null {
  const lesson = pack.lessons.find((l) => l.conceptId === conceptId);
  for (const block of lesson?.blocks ?? []) {
    if (block.type !== 'lab') continue;
    const spec = pack.labs.find((l) => l.id === block.labId);
    if (spec) return block.mode ? { spec, mode: block.mode } : { spec };
  }
  return null;
}
