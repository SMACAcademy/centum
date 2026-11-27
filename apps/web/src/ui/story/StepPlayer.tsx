// Ported from AlgoVerse apps/web/src/features/viz/StepPlayer.tsx@0ba95e1. Centum: a derivation storyboard instead of
// an algorithm trace (no code panel, variables or predictions); each step shows what changed and the marks it earns;
// English only, Centum buttons and tokens; reduced motion drops the slide-in.
'use client';

import type { LessonBlock } from '@centum/content-schema';
import { useCallback, useId } from 'react';
import { useReducedMotion } from '@/ui/lab/useReducedMotion';
import { Button } from '@/ui/primitives/Button';
import { RichText } from '@/ui/rich/RichText';
import { autoplayDelay, marksLabel } from './autoplay';
import { SPEEDS, type Speed, usePlayer } from './usePlayer';

export type Storyboard = Extract<LessonBlock, { type: 'storyboard' }>;

/**
 * Plays a derivation one step at a time: Back, Play / Pause, Next and a speed of 0.5× to 3×. Autoplay waits each step's
 * reading time. The step number is announced politely. `initialStep` (0-based) is clamped to the board.
 */
export function StepPlayer({ board, initialStep = 0 }: { board: Storyboard; initialStep?: number }) {
  const reduced = useReducedMotion();
  const speedId = useId();
  const delay = useCallback((i: number, speed: Speed) => autoplayDelay(board.steps[i]?.md ?? '', speed), [board]);
  const player = usePlayer(board.steps.length, delay, initialStep);
  const step = board.steps[player.index];
  const total = board.steps.length;
  if (!step) return null;
  const position = `Step ${player.index + 1} of ${total}`;

  return (
    <section className="story" aria-label={board.title}>
      <div className="story-head">
        <h3>{board.title}</h3>
        <span className="soft small">{position}</span>
      </div>
      <div key={player.index} data-testid="story-step" className={`story-step${reduced ? '' : ' story-enter'}`}>
        <RichText as="div" className="story-md" text={step.md} />
        <div className="row-wrap">
          {step.changed.length > 0 && (
            <ul className="story-changed" aria-label="What changed">
              {step.changed.map((c, i) => (
                <li key={i} className="chip chip-neutral">
                  <RichText text={c} />
                </li>
              ))}
            </ul>
          )}
          {step.marks !== undefined && <span className="chip chip-board">{marksLabel(step.marks)}</span>}
        </div>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true" data-testid="story-announcer">
        {position}.
      </p>
      <div className="row-wrap story-controls">
        <Button variant="ghost" onClick={player.prev} disabled={player.atStart}>
          Back
        </Button>
        {player.atEnd ? (
          <Button variant="primary" onClick={player.replay} disabled={total < 2}>
            Play again
          </Button>
        ) : player.playing ? (
          <Button variant="primary" onClick={player.pause}>
            Pause
          </Button>
        ) : (
          <Button variant="primary" onClick={player.play}>
            Play
          </Button>
        )}
        <Button variant="secondary" onClick={player.next} disabled={player.atEnd}>
          Next
        </Button>
        <span className="lab-speed">
          <label htmlFor={speedId} className="soft small">
            Speed
          </label>
          <select id={speedId} value={player.speed} onChange={(e) => player.setSpeed(Number(e.target.value) as Speed)}>
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>
        </span>
      </div>
    </section>
  );
}
