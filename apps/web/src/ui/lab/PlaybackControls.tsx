// Ported from Lumen apps/web/components/lab/PlaybackControls.tsx@2f04f77. Centum: buttons are the shared 44 px
// buttons, the speed is a native select (keyboard-ready everywhere), and the speeds are @centum/lab's.
'use client';

import { SPEED_MULTIPLIERS, type SpeedMultiplier } from '@centum/lab';
import { useId } from 'react';
import { Button } from '@/ui/primitives/Button';
import { useLab } from './lab-context';
import { useLabSelector } from './useLabSession';

const SPEED_LABEL = (s: SpeedMultiplier) => (s === 0.25 ? '¼×' : s === 0.5 ? '½×' : `${s}×`);

export function PlaybackControls() {
  const { spec, session, emit } = useLab();
  const playing = useLabSelector(session, (s) => s.playback.playing);
  const speed = useLabSelector(session, (s) => s.playback.speed);
  const speedId = useId();
  return (
    <div className="lab-playback" role="group" aria-label="Playback controls">
      <Button
        variant="primary"
        onClick={() => {
          session.togglePlay();
          if (!playing) emit('play');
        }}
      >
        {playing ? 'Pause' : (spec.simulation.playLabel ?? 'Play')}
      </Button>
      <Button variant="secondary" aria-label="Step back" onClick={() => (session.step(-1), emit('step'))}>
        <span aria-hidden="true">‹</span>
      </Button>
      <Button variant="secondary" aria-label="Step forward" onClick={() => (session.step(1), emit('step'))}>
        <span aria-hidden="true">›</span>
      </Button>
      <Button variant="ghost" onClick={() => (session.reset(), emit('reset'))}>
        Reset
      </Button>
      <span className="lab-speed">
        <label htmlFor={speedId} className="soft small">
          Speed
        </label>
        <select id={speedId} value={speed} onChange={(e) => session.setSpeed(Number(e.target.value) as SpeedMultiplier)}>
          {SPEED_MULTIPLIERS.map((s) => (
            <option key={s} value={s}>
              {SPEED_LABEL(s)}
            </option>
          ))}
        </select>
      </span>
    </div>
  );
}
