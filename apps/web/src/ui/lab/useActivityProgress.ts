// Ported from Lumen apps/web/components/activities/useActivityProgress.ts@2f04f77. Centum: it also counts the
// predictions made, and it is fed explicitly (it runs before the lab context exists). Progress lives in component
// state only; nothing is saved until a discover level is passed (plan 1C Review Focus 5).
'use client';

import { type Condition, ConditionTracker, evaluateCondition, type LabSpec, traceCoverage } from '@centum/lab';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LabEventListener } from './lab-context';
import type { AnyLabSession } from './useLabSession';

export interface ActivityProgress {
  /** Observe step ids the learner has completed (latched). */
  observed: ReadonlySet<string>;
  /** Challenge ids the learner has solved (latched). */
  solved: ReadonlySet<string>;
  /** Prediction ids the learner has run. */
  predicted: ReadonlySet<string>;
  recordPrediction: (id: string) => void;
  /** While a prediction run or a Watch step moves the lab, challenges must not complete by themselves. */
  setBusy: (busy: boolean) => void;
}

/**
 * Watches the simulation and lab events, and latches observe checkpoints and challenge goals declared in the spec.
 * Nothing here is lab-specific.
 */
export function useActivityProgress({
  spec,
  session,
  mode,
  onEvent,
}: {
  spec: LabSpec;
  session: AnyLabSession;
  mode: string;
  onEvent: (listener: LabEventListener) => () => void;
}): ActivityProgress {
  const { observe, challenges } = spec.activities;
  const tracker = useMemo(() => new ConditionTracker(new Map<string, Condition>(observe.map((s) => [s.id, s.condition]))), [observe]);
  const [observed, setObserved] = useState<ReadonlySet<string>>(new Set());
  const [solved, setSolved] = useState<ReadonlySet<string>>(new Set());
  const [predicted, setPredicted] = useState<ReadonlySet<string>>(new Set());
  const busy = useRef(false);
  const modeRef = useRef(mode);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const update = () => {
      const snap = session.getSnapshot();
      const ctx = { results: snap.results, mode: modeRef.current, traceCoverage: snap.trace ? traceCoverage(snap.trace) : 0 };
      const newly = tracker.update(ctx);
      if (newly.length > 0) setObserved(new Set(tracker.satisfied()));

      // A challenge counts only when the learner has placed the lab there on purpose.
      if (snap.playback.playing || busy.current) return;
      setSolved((prev) => {
        let next: Set<string> | null = null;
        for (const c of challenges) {
          if (prev.has(c.id)) continue;
          if (evaluateCondition(c.goal, { ...ctx, events: new Set() })) (next ??= new Set(prev)).add(c.id);
        }
        return next ?? prev;
      });
    };
    update();
    const offSession = session.subscribe(update);
    const offEvents = onEvent((name) => {
      tracker.recordEvent(name);
      update();
    });
    return () => {
      offSession();
      offEvents();
    };
  }, [session, tracker, challenges, onEvent]);

  // Mode is UI state, not simulation state: re-evaluate when it changes.
  useEffect(() => {
    const snap = session.getSnapshot();
    const newly = tracker.update({ results: snap.results, mode, traceCoverage: snap.trace ? traceCoverage(snap.trace) : 0 });
    if (newly.length > 0) setObserved(new Set(tracker.satisfied()));
  }, [mode, session, tracker]);

  const recordPrediction = useCallback((id: string) => setPredicted((prev) => (prev.has(id) ? prev : new Set([...prev, id]))), []);
  const setBusy = useCallback((b: boolean) => {
    busy.current = b;
  }, []);
  return useMemo(() => ({ observed, solved, predicted, recordPrediction, setBusy }), [observed, solved, predicted, recordPrediction, setBusy]);
}
