/** Permanent ids (plan 1B Global Constraints). Never reuse one; retire with active:false and bump versions. */

import { chapterIdPattern } from '@centum/progress-store';

const CHAPTER_ID = chapterIdPattern();
const GEN_ID = /^gen:(.+):(\d+):(\d+)$/;

export function isChapterId(id: string): boolean {
  return CHAPTER_ID.test(id);
}

/** `phy12-03.L03` */
export function levelId(chapterId: string, n: number): string {
  return `${chapterId}.L${String(n).padStart(2, '0')}`;
}

/** `gen:<templateId>:<version>:<seed>` */
export function genId(templateId: string, version: number, seed: number): string {
  return `gen:${templateId}:${version}:${seed}`;
}

export function parseGenId(id: string): { templateId: string; version: number; seed: number } | null {
  const m = GEN_ID.exec(id);
  if (!m?.[1]) return null;
  return { templateId: m[1], version: Number(m[2]), seed: Number(m[3]) };
}

/** `hw:<chapterId>:<nn>` */
export function handwrittenIdPattern(chapterId: string): RegExp {
  return new RegExp(`^hw:${chapterId.replace(/[-]/g, '\\-')}:\\d{2}$`);
}
