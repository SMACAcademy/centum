import type { ChapterPack } from '@centum/content-schema';
import type { Progress } from '@centum/learning';
import type { StoredEvent } from '@centum/progress-store';

export interface FullMarksItem {
  id: 'lesson' | 'cards' | 'board' | 'checkpoint' | 'mistakes' | 'sheet';
  label: string;
  done: boolean;
}

/** True when the learner has opened this chapter's quick sheet (a `preference_set` event with `sheetSeen`). */
export function sheetSeen(events: StoredEvent[], chapterId: string): boolean {
  return events.some((e) => e.type === 'preference_set' && (e.payload as { sheetSeen?: unknown }).sheetSeen === chapterId);
}

/**
 * The chapter's Full-Marks checklist (master prompt §7.8), ticked only from what the learner has done — never authored.
 * A level the chapter does not have (a fixture without a board level) can never tick.
 */
export function fullMarksItems(pack: ChapterPack, progress: Progress, events: StoredEvent[]): FullMarksItem[] {
  const passedKind = (kind: string) => {
    const level = pack.ladder.find((l) => l.kind === kind);
    return Boolean(level && progress.levels[level.id]?.passed);
  };
  const id = pack.chapter.id;
  return [
    { id: 'lesson', label: 'Finish the lesson', done: passedKind('lesson') },
    { id: 'cards', label: 'Review every card at least once', done: pack.cards.length > 0 && pack.cards.every((c) => progress.cards[c.id] !== undefined) },
    { id: 'board', label: 'Pass the board-form level', done: passedKind('board') },
    { id: 'checkpoint', label: 'Pass the mastery checkpoint (80% or more)', done: passedKind('checkpoint') },
    { id: 'mistakes', label: 'No open mistakes in this chapter', done: !progress.mistakes.some((m) => m.chapterId === id && m.open) },
    { id: 'sheet', label: 'Read the quick sheet', done: sheetSeen(events, id) },
  ];
}
