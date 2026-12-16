import type { LevelSpec } from '@centum/content-schema';
import { LEARNING_CONFIG } from './config';
import type { LevelProgress, Progress } from './progress';

/** What to do next, always with a reason the learner can read (master prompt §7.1). After CA_Foundation recommend.ts. */
export interface NextStep {
  kind: 'resume' | 'mistakes' | 'cards' | 'level' | 'done' | 'none';
  label: string;
  why: string;
  /** An app route without the base path (Next's Link adds it). */
  href: string;
}

export function recommendNext(input: { progress: Progress; chapters: { id: string; title?: string; ladder: LevelSpec[] }[]; now: number }): NextStep {
  const { progress, chapters, now } = input;
  const c = LEARNING_CONFIG.recommend;
  const levelTitle = (id: string) => chapters.flatMap((ch) => ch.ladder).find((l) => l.id === id)?.title ?? 'your level';

  if (progress.openSession) {
    const s = progress.openSession;
    return { kind: 'resume', label: `Resume ${levelTitle(s.levelId)}`, why: `You answered ${s.answered} of ${s.questionIds.length} questions last time; carry on from where you stopped.`, href: `/play/?level=${s.levelId}` };
  }
  const open = progress.mistakes.filter((m) => m.open).length;
  if (open >= c.mistakes) {
    return { kind: 'mistakes', label: `Clear ${open} mistakes`, why: `${open} mistakes are waiting. Each one clears when you get it right in a new session.`, href: '/practice/mistakes/' };
  }
  const due = Object.values(progress.cards).filter((s) => s.due <= now).length;
  if (due >= c.dueCards && chapters[0]) {
    const cardsLevel = chapters[0].ladder.find((l) => l.kind === 'cards');
    if (cardsLevel) return { kind: 'cards', label: `Review ${due} cards`, why: `${due} cards are due today. A quick review now keeps them in memory.`, href: `/play/?level=${cardsLevel.id}` };
  }
  if (chapters.length === 0) {
    return { kind: 'none', label: 'Chapters are on the way', why: 'No chapter is ready yet; the first one arrives in the next update.', href: '/learn/' };
  }
  for (const ch of chapters) {
    const level = nextInChapter(ch.ladder, progress.levels);
    if (level) {
      return { kind: 'level', label: level.title, why: `It is the next level you have not passed in ${ch.title ?? 'this chapter'}.`, href: `/play/?level=${level.id}` };
    }
  }
  return { kind: 'done', label: 'Every level passed', why: 'You have passed or tested out every level that is ready. Review cards and mistakes to keep them fresh.', href: '/learn/' };
}

/**
 * The level the ladder order recommends next in one chapter: its first unpassed level. Every level is open (Phase A
 * Ruling 1), so the order is only a recommendation. None when every level is passed, or when the chapter's checkpoint
 * is passed, which tests the chapter out (Ruling 2).
 */
export function nextInChapter(ladder: LevelSpec[], levels: Record<string, LevelProgress>): LevelSpec | undefined {
  if (ladder.some((l) => l.kind === 'checkpoint' && levels[l.id]?.passed)) return undefined;
  return ladder.find((l) => !levels[l.id]?.passed);
}
