// Ported from Lumen apps/web/components/activities/ActivityDock.tsx@2f04f77. Centum: restyled on tokens; counts are
// text ("1/2"), and a finished discovery says "found" in words, never a colour or a tick alone.
'use client';

import { type KeyboardEvent, useId, useRef, useState } from 'react';
import { useLab } from '../lab-context';
import { Panel } from '../Panel';
import { ChallengePanel } from './ChallengePanel';
import { ExperimentPanel } from './ExperimentPanel';
import { ExplainPanel } from './ExplainPanel';
import { ObservePanel } from './ObservePanel';
import { PredictPanel } from './PredictPanel';

const TABS = ['observe', 'predict', 'experiment', 'explain', 'challenge'] as const;
type Tab = (typeof TABS)[number];
const LABEL: Record<Tab, string> = { observe: 'Observe', predict: 'Predict', experiment: 'Experiment', explain: 'Explain', challenge: 'Challenge' };

/** The learning loop: Observe → Predict → Experiment → Explain → Challenge. */
export function ActivityDock() {
  const { spec, ui, progress } = useLab();
  const [tab, setTab] = useState<Tab>('observe');
  const base = useId();
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const { observe, predict, challenges, experiment } = spec.activities;
  const badge: Record<Tab, string | null> = {
    observe: `${progress.observed.size}/${observe.length}`,
    predict: predict.length > 0 ? `${progress.predicted.size}/${predict.length}` : null,
    experiment: ui.revealed.includes(experiment.discovery.reveals) ? 'found' : null,
    explain: null,
    challenge: `${progress.solved.size}/${challenges.length}`,
  };

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.indexOf(tab);
    const target = e.key === 'ArrowRight' ? (i + 1) % TABS.length : e.key === 'ArrowLeft' ? (i + TABS.length - 1) % TABS.length : e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : -1;
    if (target < 0) return;
    e.preventDefault();
    e.stopPropagation();
    const next = TABS[target]!;
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <Panel title="Activities" subtitle="Observe, predict, experiment, explain, then take the challenge.">
      <div role="tablist" aria-label="Activities" onKeyDown={onKeyDown} className="lab-tabs lab-tabs-small">
        {TABS.map((t) => (
          <button
            key={t}
            ref={(el) => {
              tabRefs.current[t] = el;
            }}
            role="tab"
            type="button"
            id={`${base}-tab-${t}`}
            aria-selected={tab === t}
            aria-controls={`${base}-panel-${t}`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            className="lab-tab"
          >
            {LABEL[t]}
            {badge[t] && <span className="lab-badge">{badge[t]}</span>}
          </button>
        ))}
      </div>
      {/* Panels stay mounted so their work survives tab switches. */}
      {TABS.map((t) => (
        <div key={t} role="tabpanel" id={`${base}-panel-${t}`} aria-labelledby={`${base}-tab-${t}`} hidden={tab !== t} className="lab-tabpanel">
          {t === 'observe' && <ObservePanel observed={progress.observed} onNext={() => setTab('predict')} />}
          {t === 'predict' && <PredictPanel />}
          {t === 'experiment' && <ExperimentPanel />}
          {t === 'explain' && tab === 'explain' && <ExplainPanel />}
          {t === 'challenge' && <ChallengePanel solved={progress.solved} onOpen={progress.openChallenge} />}
        </div>
      ))}
    </Panel>
  );
}
