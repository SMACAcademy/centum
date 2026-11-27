'use client';

import { LEARNING_CONFIG } from '@centum/learning';
import { Button } from '@/ui/primitives/Button';
import { RichText } from '@/ui/rich/RichText';

/** Hints open one at a time; each one opened costs a little XP unless the level has hints open (master prompt §6.4). */
export function HintPanel({ hints, shown, open, onHint, disabled }: { hints: string[]; shown: number; open: boolean; onHint(): void; disabled?: boolean }) {
  const visible = open ? hints.length : shown;
  return (
    <div className="hints">
      {hints.slice(0, visible).map((h, i) => (
        <p key={i} className="hint">
          <span className="label">Hint {i + 1}</span> <RichText text={h} />
        </p>
      ))}
      {!open && visible < hints.length && (
        <Button variant="ghost" onClick={onHint} disabled={disabled}>
          Show a hint ({LEARNING_CONFIG.xp.hint} XP)
        </Button>
      )}
    </div>
  );
}
