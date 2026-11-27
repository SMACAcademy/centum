import type { ChapterPack } from '@centum/content-schema';
import { CBSE12_PHYSICS } from './syllabus/cbse12-physics';

const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

/** CBSE lines of the chapter that its pack's syllabus does not list (master prompt §5.3). Covers are checked by the pack rules. */
export function coverageGaps(pack: { chapter: Pick<ChapterPack['chapter'], 'id'>; syllabus: ChapterPack['syllabus'] }): string[] {
  const listed = new Set(pack.syllabus.map((s) => norm(s.line)));
  return (CBSE12_PHYSICS[pack.chapter.id] ?? []).filter((line) => !listed.has(norm(line)));
}
