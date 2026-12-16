// Ported from Lumen apps/web/components/lab/ConceptLaboratory.tsx@2f04f77. Centum: a lab is part of a chapter pack
// (LabSpec), with Watch / Play / Activities tabs and the exam form beside the picture; Lumen's header (theme toggles)
// and its window-wide keyboard shortcuts are left out, since Centum's shell owns the theme and every control is a
// focusable button or slider.
'use client';

import type { LabSpec } from '@centum/lab';
import { type KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ActivityDock } from './activities/ActivityDock';
import { ExamFormPanel } from './ExamFormPanel';
import { LabContext, type LabContextValue } from './lab-context';
import { LiveFormula } from './LiveFormula';
import { LiveValues, ResultsPanel } from './LiveValues';
import { ModeSwitch } from './ModeSwitch';
import { PlaybackControls } from './PlaybackControls';
import type { LabModule } from './registry';
import { SimulationStage } from './SimulationStage';
import type { ActivityRecord } from './savedProgress';
import { useActivityProgress } from './useActivityProgress';
import { useLabCore } from './useLabSession';
import { useReducedMotion } from './useReducedMotion';
import { VariablePanel } from './VariablePanel';
import { WatchPanel } from './WatchPanel';

export type LabTab = 'watch' | 'play' | 'activities';
const TABS: LabTab[] = ['watch', 'play', 'activities'];
const TAB_LABEL: Record<LabTab, string> = { watch: 'Watch', play: 'Play', activities: 'Activities' };

/** What the learner has done in the activities so far (for a discover level). */
export interface ActivitySummary {
  observed: number;
  observeTotal: number;
  predicted: number;
  predictTotal: number;
  solved: number;
  challengeTotal: number;
  /** The ids behind the counts, for saving. */
  record: ActivityRecord;
}

/**
 * The lab: everything comes from the spec. The model and renderer arrive loaded (see LazyLab). Watch plays the guided
 * script, Play is free exploration, Activities is the Observe → Predict → Experiment → Explain → Challenge loop.
 */
export function LabView({
  spec,
  lab,
  initialTab = 'watch',
  initialMode,
  onActivity,
  restored,
}: {
  spec: LabSpec;
  lab: LabModule;
  initialTab?: LabTab;
  initialMode?: string;
  onActivity?: (summary: ActivitySummary) => void;
  /** Activity progress saved on an earlier visit (a discover level). */
  restored?: ActivityRecord;
}) {
  const { session, ui, dispatch, mode, quantities, emit, onEvent } = useLabCore(spec, lab, initialMode);
  const reducedMotion = useReducedMotion();
  const progress = useActivityProgress({ spec, session, mode: ui.mode, onEvent, restored });
  const [tab, setTab] = useState<LabTab>(initialTab);
  const base = useId();
  const tabRefs = useRef<Partial<Record<LabTab, HTMLButtonElement | null>>>({});

  const value: LabContextValue = useMemo(
    () => ({ spec, model: lab.model, renderer: lab.renderer, session, ui, dispatch, mode, quantities, emit, onEvent, reducedMotion, progress }),
    [spec, lab, session, ui, dispatch, mode, quantities, emit, onEvent, reducedMotion, progress],
  );

  const { observe, predict, challenges } = spec.activities;
  const summary = useMemo<ActivitySummary>(
    () => ({
      observed: progress.observed.size,
      observeTotal: observe.length,
      predicted: progress.predicted.size,
      predictTotal: predict.length,
      solved: progress.solved.size,
      challengeTotal: challenges.length,
      record: { observed: [...progress.observed], predicted: [...progress.predicted], solved: [...progress.solved] },
    }),
    [progress.observed, progress.predicted, progress.solved, observe.length, predict.length, challenges.length],
  );
  const report = useRef(onActivity);
  useEffect(() => {
    report.current = onActivity;
  }, [onActivity]);
  useEffect(() => {
    report.current?.(summary);
  }, [summary]);

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.indexOf(tab);
    const target = e.key === 'ArrowRight' ? (i + 1) % TABS.length : e.key === 'ArrowLeft' ? (i + TABS.length - 1) % TABS.length : e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : -1;
    if (target < 0) return;
    e.preventDefault();
    const next = TABS[target]!;
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <LabContext.Provider value={value}>
      <div className="lab-view">
        <div className="lab-head">
          <h2>{spec.title}</h2>
          {spec.visualization.hint && <p className="soft small">{spec.visualization.hint}</p>}
        </div>
        <div role="tablist" aria-label="Lab views" className="lab-tabs" onKeyDown={onTabKey}>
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
              className="lab-tab"
              onClick={() => setTab(t)}
            >
              {TAB_LABEL[t]}
            </button>
          ))}
        </div>

        <div className="lab-layout">
          <section className="lab-stage-card" aria-label="Simulation">
            <ModeSwitch />
            <SimulationStage />
            <LiveValues />
          </section>
          <ExamFormPanel />
        </div>

        {TABS.map((t) => (
          <div key={t} role="tabpanel" id={`${base}-panel-${t}`} aria-labelledby={`${base}-tab-${t}`} hidden={tab !== t} className="lab-tabpanel">
            {t === 'watch' && <WatchPanel active={tab === 'watch'} />}
            {t === 'play' && tab === 'play' && (
              <div className="lab-columns">
                <div className="lab-col">
                  <PlaybackControls />
                  <VariablePanel />
                </div>
                <div className="lab-col">
                  <LiveFormula />
                  <ResultsPanel />
                </div>
              </div>
            )}
            {t === 'activities' && (
              <div className="lab-columns">
                <div className="lab-col">{tab === 'activities' && <VariablePanel />}</div>
                <div className="lab-col">
                  <ActivityDock />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </LabContext.Provider>
  );
}
