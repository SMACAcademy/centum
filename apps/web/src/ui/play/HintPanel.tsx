'use client';

import { LEARNING_CONFIG } from '@centum/learning';
import { Button } from '@/ui/primitives/Button';
import { RichText } from '@/ui/rich/RichText';

interface Props {
  hints: string[];
  shown: number;
  /** Hints already counted for this question, a retry included (Phase A Ruling 4); defaults to `shown`. */
  used?: number;
  open: boolean;
  onHint(): void;
  disabled?: boolean;
}

/**
 * Hints open one at a time unless the level has hints open (master prompt §6.4). The first counted hint is free; each
 * later one costs a little XP (Phase A Ruling 5), and the button says which.
 */
export function HintPanel({ hints, shown, used = shown, open, onHint, disabled }: Props) {
  const visible = open ? hints.length : shown;
  const cost = used === 0 ? 'free' : `−${Math.abs(LEARNING_CONFIG.xp.hint)} XP`;
  return (
    <div className="hints">
      {hints.slice(0, visible).map((h, i) => (
        <p key={i} className="hint">
          <span className="label">Hint {i + 1}</span> <RichText text={h} />
        </p>
      ))}
      {!open && visible < hints.length && (
        <Button variant="ghost" onClick={onHint} disabled={disabled}>
          Show a hint ({cost})
        </Button>
      )}
    </div>
  );
}
