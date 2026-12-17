import type { ChapterPack, LabSpec } from '@centum/content-schema/lite';

/** A simulation the learner can open: a chapter's lab, with the chapter it belongs to. */
export interface Simulation {
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  spec: LabSpec;
}

/** Every lab of these chapters, in chapter order, then in the order each pack lists its labs. */
export function simulationsOf(packs: readonly ChapterPack[]): Simulation[] {
  return packs.flatMap((p) => p.labs.map((spec) => ({ chapterId: p.chapter.id, chapterNumber: p.chapter.number, chapterTitle: p.chapter.title, spec })));
}

/** `/lab/?chapter=&lab=&mode=`: the full-screen lab, open in Play. */
export function labHref(chapterId: string, labId: string, modeId?: string): string {
  const q = new URLSearchParams({ chapter: chapterId, lab: labId });
  if (modeId) q.set('mode', modeId);
  return `/lab/?${q.toString()}`;
}
