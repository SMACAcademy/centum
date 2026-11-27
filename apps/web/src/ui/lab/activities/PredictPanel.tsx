// Ported from Lumen apps/web/components/activities/PredictPanel.tsx@2f04f77. Centum: restyled on tokens; options
// carry their meaning in words (no arrows or colour alone); the run uses reduced motion; each run is counted for the
// discover level, and the prediction's `given` values are set before it runs.
'use client';

import { givenWrites, type PredictionItem, type PredictionMeasurement, type PredictionOption, predictionSetup } from '@centum/lab';
import { formatNumber } from '@centum/units';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/ui/primitives/Button';
import { RichText } from '@/ui/rich/RichText';
import { applyWrites, runExperiment } from '../experiment';
import { formatControlValue, formatQuantityValue } from '../format';
import { useLab } from '../lab-context';

const OPTION_LABEL: Record<PredictionOption, string> = { increase: 'Increase', decrease: 'Decrease', same: 'Stay the same' };
const OUTCOME_WORD: Record<PredictionOption, string> = { increase: 'increased', decrease: 'decreased', same: 'stayed the same' };

type Phase = 'choose' | 'running' | 'result';
interface Attempt {
  choice: PredictionOption;
  measurement: PredictionMeasurement;
}

export function PredictPanel() {
  const { spec } = useLab();
  const items = spec.activities.predict;
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({});
  const item = items[index];
  const made = Object.keys(attempts).length;
  const surprises = Object.values(attempts).filter((a) => a.choice !== a.measurement.outcome).length;

  if (!item) return <p className="soft">This lab has no predictions.</p>;
  return (
    <div className="lab-activity">
      <p className="soft small">
        Prediction {index + 1} of {items.length}. {made} made, {surprises} {surprises === 1 ? 'was a surprise' : 'were surprises'}.
      </p>
      <PredictionCard key={item.id} item={item} attempt={attempts[item.id]} onResult={(attempt) => setAttempts((prev) => ({ ...prev, [item.id]: attempt }))} />
      {items.length > 1 && (
        <div className="row-wrap">
          <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            Previous
          </Button>
          <Button variant="ghost" disabled={index === items.length - 1} onClick={() => setIndex(index + 1)}>
            Next prediction
          </Button>
        </div>
      )}
    </div>
  );
}

function PredictionCard({ item, attempt, onResult }: { item: PredictionItem; attempt: Attempt | undefined; onResult: (attempt: Attempt) => void }) {
  const { spec, session, quantities, ui, dispatch, emit, progress, reducedMotion } = useLab();
  const { setBusy, recordPrediction } = progress;
  const [phase, setPhase] = useState<Phase>(attempt ? 'result' : 'choose');
  const [choice, setChoice] = useState<PredictionOption | null>(attempt?.choice ?? null);
  const cancel = useRef<(() => void) | null>(null);
  const quantity = [...quantities.values()].find((q) => q.result === item.quantity);

  useEffect(
    () => () => {
      cancel.current?.();
      setBusy(false);
    },
    [setBusy],
  );

  /** Run the experiment in the real lab: jump to `from`, then sweep to `to`. */
  const run = (picked: PredictionOption) => {
    setChoice(picked);
    setPhase('running');
    setBusy(true);
    emit('predict');
    if (item.mode) dispatch({ type: 'setMode', mode: item.mode });
    session.pause();
    applyWrites(session, givenWrites(spec, item));
    cancel.current = runExperiment(
      session,
      predictionSetup(spec, item),
      (measurement) => {
        cancel.current = null;
        setBusy(false);
        recordPrediction(item.id);
        onResult({ choice: picked, measurement });
        setPhase('result');
      },
      reducedMotion,
    );
  };

  const variable = spec.variables.find((v) => v.id === item.variable);
  const label = (value: number) => (variable?.control.type === 'range' ? formatControlValue(value, variable.control, ui.angleUnit) : formatNumber(value, 2));
  const show = (value: number) => (quantity ? formatQuantityValue(quantity, value, ui.angleUnit) : formatNumber(value, 4));
  const matched = attempt ? attempt.choice === attempt.measurement.outcome : false;

  return (
    <div className="lab-card">
      <p>
        <strong>{item.question}</strong>
      </p>
      <p className="soft small">
        Predict first, then the lab runs the experiment: {variable?.name ?? item.variable} goes from {label(item.from)} to {label(item.to)}.
      </p>
      <div className="lab-choices" role="group" aria-label="Your prediction">
        {item.options.map((option) => {
          const truth = phase === 'result' ? attempt?.measurement.outcome : undefined;
          const state = truth === option ? ' right' : phase === 'result' && choice === option ? ' wrong' : '';
          return (
            <button key={option} type="button" disabled={phase === 'running'} aria-pressed={choice === option} onClick={() => run(option)} className={`lab-choice${state}`}>
              {OPTION_LABEL[option]}
              {truth === option && <span className="small"> (what happened)</span>}
            </button>
          );
        })}
      </div>
      {phase === 'running' && (
        <p className="soft" role="status">
          Running the experiment. Watch the {quantity?.name.toLowerCase() ?? 'value'} change.
        </p>
      )}
      {phase === 'result' && attempt && (
        <div role="status" className={`lab-note ${matched ? 'good' : 'warn'}`}>
          <p>
            <strong>{matched ? 'Your prediction matched the experiment.' : 'Surprise: the experiment disagreed.'}</strong>
          </p>
          <p className="lab-mono">
            {quantity?.symbol ?? item.quantity}: {show(attempt.measurement.before)} → {show(attempt.measurement.after)} ({OUTCOME_WORD[attempt.measurement.outcome]})
          </p>
          <RichText as="p" text={item.explanation} />
          <button type="button" className="lab-link" onClick={() => run(attempt.choice)}>
            Run the experiment again
          </button>
        </div>
      )}
    </div>
  );
}
