import type { ReactNode } from 'react';

export type ChipKind = 'board' | 'jee-main' | 'jee-adv' | 'neet' | 'entrance' | 'neutral';

/** A small label for exam scope and status. The text always says what it means; colour only adds to it. */
export function Chip({ kind, children }: { kind: ChipKind; children: ReactNode }) {
  return <span className={`chip chip-${kind}`}>{children}</span>;
}
