// Ported from Lumen apps/web/components/activities/useActivityProgress.ts@2f04f77. Centum: it also counts the
// predictions made, and it is fed explicitly (it runs before the lab context exists). A discover level saves the
// progress after every step and hands it back as `restored` (Phase A W1 Task 2).
'use client';

import { type Condition, ConditionTracker, evaluateCondition, type LabSpec, traceCoverage } from '@centum/lab';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LabEventListener } from './lab-context';
import type { ActivityRecord } from './savedProgress';
import type { AnyLabSession } from './useLabSession';

export interface ActivityProgress {
  /** Observe step ids the learner has completed (latched). */
  observed: ReadonlySet<string>;
  /** Challenge ids the learner has solved (latched). */
  solved: ReadonlySet<string>;
  /** Prediction ids the learner has run. */
  predicted: ReadonlySet<string>;
  recordPrediction: (id: string) => void;
  /** While a prediction run or a Watch step moves the lab, nothing completes by itself. */
  setBusy: (busy: boolean) => void;
  /** The learner opened a challenge (its given values are applied): only an opened challenge can be solved. */
  openChallenge: (id: string) => void;
}

/**
 * Watches the simulation and lab events, and latches observe checkpoints and challenge goals declared in the spec.
 *
 * Centum (final review, Important 1): only the learner completes tasks. While a Watch step or a prediction run
 * moves the lab (`busy`) nothing latches, and any goal that holds in the state such a script leaves behind, or in the
 * state a challenge starts from, is suppressed until the learner leaves it and comes back. A challenge counts only
 * after the learner has opened it.
 */
export function useActivityProgress({
  spec,
  session,
  mode,
  onEvent,
  restored,
}: {
  spec: LabSpec;
  session: AnyLabSession;
  mode: string;
  onEvent: (listener: LabEventListener) => () => void;
  /** Progress saved on an earlier visit; it may arrive after the lab has drawn, and is joined to what is done here. */
  restored?: ActivityRecord;
}): ActivityProgress {
  const { observe, challenges } = spec.activities;
  // The tracker keeps the history (events, visited values); latching is decided here.
  const tracker = useMemo(() => new ConditionTracker(new Map<string, Condition>(observe.map((s) => [s.id, s.condition]))), [observe]);
  const events = useRef(new Set<string>());
  const [observed, setObserved] = useState<ReadonlySet<string>>(new Set());
  const [solved, setSolved] = useState<ReadonlySet<string>>(new Set());
  const [predicted, setPredicted] = useState<ReadonlySet<string>>(new Set());
  const busy = useRef(false);
  const opened = useRef(new Set<string>());
  /** Task ids (observe or challenge) whose goal holds in a state the learner did not reach themselves. */
  const suppressed = useRef(new Set<string>());
  const modeRef = useRef(mode);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const context = useCallback(() => {
    const snap = session.getSnapshot();
    tracker.update({ results: snap.results, mode: modeRef.current, traceCoverage: snap.trace ? traceCoverage(snap.trace) : 0 });
    return { snap, ctx: { results: snap.results, mode: modeRef.current, traceCoverage: snap.trace ? traceCoverage(snap.trace) : 0, events: events.current } };
  }, [session, tracker]);

  /** Marks every goal that holds right now as not earned by the learner. */
  const suppressCurrent = useCallback(() => {
    const { ctx } = context();
    for (const s of observe) if (evaluateCondition(s.condition, ctx)) suppressed.current.add(s.id);
    for (const c of challenges) if (evaluateCondition(c.goal, ctx)) suppressed.current.add(c.id);
  }, [context, observe, challenges]);

  const update = useCallback(() => {
    if (busy.current) return;
    const { snap, ctx } = context();
    const holds = (id: string, condition: Condition) => {
      if (!evaluateCondition(condition, ctx)) {
        suppressed.current.delete(id);
        return false;
      }
      return !suppressed.current.has(id);
    };
    setObserved((prev) => {
      let next: Set<string> | null = null;
      for (const s of observe) if (!prev.has(s.id) && holds(s.id, s.condition)) (next ??= new Set(prev)).add(s.id);
      return next ?? prev;
    });
    // A challenge counts only when the learner has opened it and placed the lab there on purpose.
    if (snap.playback.playing) return;
    setSolved((prev) => {
      let next: Set<string> | null = null;
      for (const c of challenges) {
        if (prev.has(c.id) || !opened.current.has(c.id)) continue;
        if (holds(c.id, c.goal)) (next ??= new Set(prev)).add(c.id);
      }
      return next ?? prev;
    });
  }, [context, observe, challenges]);

  useEffect(() => {
    update();
    const offSession = session.subscribe(update);
    const offEvents = onEvent((name) => {
      tracker.recordEvent(name);
      events.current.add(name);
      update();
    });
    return () => {
      offSession();
      offEvents();
    };
  }, [session, tracker, update, onEvent]);

  // Saved progress latches as if done here. Ids the spec no longer has are dropped, so a count never passes its total.
  useEffect(() => {
    if (!restored) return;
    const join = (known: readonly { id: string }[], ids: string[]) => (prev: ReadonlySet<string>) => {
      const extra = ids.filter((id) => !prev.has(id) && known.some((k) => k.id === id));
      return extra.length > 0 ? new Set([...prev, ...extra]) : prev;
    };
    setObserved(join(observe, restored.observed));
    setPredicted(join(spec.activities.predict, restored.predicted));
    setSolved(join(challenges, restored.solved));
  }, [restored, observe, challenges, spec.activities.predict]);

  // Mode is UI state, not simulation state: re-evaluate when it changes.
  useEffect(() => {
    update();
  }, [mode, update]);

  const recordPrediction = useCallback((id: string) => setPredicted((prev) => (prev.has(id) ? prev : new Set([...prev, id]))), []);
  const setBusy = useCallback(
    (b: boolean) => {
      busy.current = b;
      // The state a script leaves behind was not reached by the learner.
      if (!b) suppressCurrent();
    },
    [suppressCurrent],
  );
  const openChallenge = useCallback(
    (id: string) => {
      opened.current.add(id);
      suppressCurrent();
    },
    [suppressCurrent],
  );
  return useMemo(() => ({ observed, solved, predicted, recordPrediction, setBusy, openChallenge }), [observed, solved, predicted, recordPrediction, setBusy, openChallenge]);
}
