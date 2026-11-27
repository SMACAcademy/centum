// Ported from Lumen apps/web/components/activities/ObservePanel.tsx@2f04f77, restyled on tokens. Each step says
// "(done)" or "(current step)" in words as well as by its marker.
'use client';

import { useState } from 'react';
import { Button } from '@/ui/primitives/Button';
import { Icon } from '@/ui/primitives/Icon';
import { useLab } from '../lab-context';

export function ObservePanel({ observed, onNext }: { observed: ReadonlySet<string>; onNext: () => void }) {
  const { spec } = useLab();
  const steps = spec.activities.observe;
  const current = steps.find((s) => !observed.has(s.id));
  const [hintFor, setHintFor] = useState<string | null>(null);

  return (
    <div className="lab-activity">
      <p className="soft small">Explore first. Each step completes itself when you do it in the lab.</p>
      <ol className="lab-steps">
        {steps.map((step, i) => {
          const done = observed.has(step.id);
          const active = step === current;
          return (
            <li key={step.id} className={`lab-step${done ? ' done' : ''}${active ? ' current' : ''}`}>
              <span aria-hidden="true" className="lab-step-n">
                {done ? <Icon name="check" size={14} /> : i + 1}
              </span>
              <div>
                <p>
                  {step.prompt}
                  <span className="sr-only">{done ? ' (done)' : active ? ' (current step)' : ''}</span>
                  {done && <span className="soft small"> Done.</span>}
                </p>
                {active && step.hint && (
                  <button type="button" className="lab-link" aria-expanded={hintFor === step.id} onClick={() => setHintFor(hintFor === step.id ? null : step.id)}>
                    {hintFor === step.id ? 'Hide hint' : 'Need a hint?'}
                  </button>
                )}
                {active && hintFor === step.id && <p className="soft small">{step.hint}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      {!current && (
        <div className="lab-note good">
          <p>
            <strong>Well observed.</strong> Now test your intuition: can you predict what the circuit will do?
          </p>
          <Button variant="secondary" onClick={onNext}>
            Go to Predict
          </Button>
        </div>
      )}
    </div>
  );
}
