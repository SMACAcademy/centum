'use client';

import { resolveGiven } from '@centum/lab';
import { useEffect, useState } from 'react';
import { Button } from '@/ui/primitives/Button';
import { RichText } from '@/ui/rich/RichText';
import { applyWrites } from './experiment';
import { useLab } from './lab-context';

/**
 * Watch: the lab's guided script (plan 1C). Each step sets the lab (its variables and mode) and reads a line of
 * narration; Back and Next move one step. The narration is a polite live region, so each step is read once.
 */
export function WatchPanel({ active }: { active: boolean }) {
  const { spec, session, dispatch, progress } = useLab();
  const { setBusy } = progress;
  const [index, setIndex] = useState(0);
  const step = spec.watch[index]!;
  const last = spec.watch.length - 1;

  // Set the lab for the step whenever it is shown (and again when the learner comes back to Watch).
  useEffect(() => {
    if (!active) return;
    const s = spec.watch[index];
    if (!s) return;
    setBusy(true);
    session.pause();
    if (s.mode) dispatch({ type: 'setMode', mode: s.mode });
    applyWrites(session, resolveGiven(spec, s.set));
    setBusy(false);
  }, [active, index, spec, session, dispatch, setBusy]);

  return (
    <div className="lab-panel lab-watch">
      <p className="label">
        Step {index + 1} of {spec.watch.length}
      </p>
      <div aria-live="polite" className="lab-narration">
        <RichText as="p" text={step.narration} />
      </div>
      <div className="row-wrap">
        <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Back
        </Button>
        <Button variant="primary" disabled={index === last} onClick={() => setIndex(index + 1)}>
          Next
        </Button>
      </div>
      {index === last && <p className="soft small">That is the whole story. Try it yourself in Play, or test yourself in Activities.</p>}
    </div>
  );
}
