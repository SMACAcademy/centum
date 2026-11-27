// Ported from AlgoVerse apps/web/src/features/viz/usePlayer.ts@0ba95e1. Centum: each step waits its own reading time
// (autoplayDelay) instead of a fixed second, the player starts at 1× and can open on any step.
'use client';

import { useCallback, useEffect, useState } from 'react';

export const SPEEDS = [0.5, 1, 2, 3] as const;
export type Speed = (typeof SPEEDS)[number];
export const DEFAULT_SPEED: Speed = 1;

const clamp = (i: number, last: number) => Math.min(Math.max(0, Math.trunc(Number.isFinite(i) ? i : 0)), last);

/**
 * Step-player state for a fixed list of steps: current index, play/pause and speed. Playback holds on the last step.
 * `delay(index, speed)` is how long autoplay stays on a step. Give the component a new `key` to start over.
 */
export function usePlayer(stepCount: number, delay: (index: number, speed: Speed) => number, initialStep = 0) {
  const last = Math.max(0, stepCount - 1);
  const [index, setIndex] = useState(() => clamp(initialStep, last));
  const [wantsPlay, setWantsPlay] = useState(false);
  const [speed, setSpeed] = useState<Speed>(DEFAULT_SPEED);
  const playing = wantsPlay && index < last;

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, last)), [last]);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(next, delay(index, speed));
    return () => clearTimeout(timer);
  }, [playing, index, speed, next, delay]);

  const stopAnd = (f: () => void) => () => {
    setWantsPlay(false);
    f();
  };

  return {
    index,
    last,
    atStart: index === 0,
    atEnd: index >= last,
    playing,
    speed,
    setSpeed,
    play: () => setWantsPlay(true),
    pause: () => setWantsPlay(false),
    next: stopAnd(next),
    prev: stopAnd(() => setIndex((i) => Math.max(i - 1, 0))),
    reset: stopAnd(() => setIndex(0)),
    replay: () => {
      setIndex(0);
      setWantsPlay(true);
    },
  };
}
