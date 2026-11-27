import type { CardGrade } from '@centum/progress-store';

/**
 * A cards run (after CA_Foundation src/play/cards.ts): Again puts the card back at the end of the queue; any other
 * grade takes it off. The run ends when every card has been graded Hard, Good or Easy once.
 */
export interface CardsRun {
  queue: string[];
  done: boolean;
}

export function startCardsRun(cardIds: string[]): CardsRun {
  return { queue: [...cardIds], done: cardIds.length === 0 };
}

export function advanceCards(run: CardsRun, grade: CardGrade): CardsRun {
  const [current, ...rest] = run.queue;
  if (current === undefined) return { queue: [], done: true };
  const queue = grade === 'again' ? [...rest, current] : rest;
  return { queue, done: queue.length === 0 };
}
