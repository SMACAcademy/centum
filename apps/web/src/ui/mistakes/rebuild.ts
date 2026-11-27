import { parseGenId, type ChapterPack, type Question } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { rebuildQuestions } from '@centum/learning';

export { parseGenId };

/** One question back from its id: null when it no longer exists; `changed` when its template version moved on. */
export function rebuildQuestionsSafe(pack: ChapterPack, templates: Template[], id: string): { question: Question | null; changed: boolean } {
  const r = rebuildQuestions(pack, templates, [id]);
  return { question: r.questions[0] ?? null, changed: r.changed.length > 0 };
}
