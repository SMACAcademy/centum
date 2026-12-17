import type { ChapterPack, LabSpec } from '@centum/content-schema/lite';

type Mode = LabSpec['modes'][number];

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

/**
 * Home's simulation to try today (root-cause panel S3): one mode of one lab, the same all day for a learner and
 * different from day to day (an FNV-1a hash of the day and the learner's id). Null when there are no labs.
 */
export function simulationOfTheDay(sims: readonly Simulation[], day: string, learnerId: string): { sim: Simulation; mode: Mode } | null {
  const all = sims.flatMap((sim) => sim.spec.modes.map((mode) => ({ sim, mode })));
  if (all.length === 0) return null;
  let h = 0x811c9dc5;
  for (const ch of `${day}|${learnerId}`) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  return all[(h >>> 0) % all.length]!;
}
