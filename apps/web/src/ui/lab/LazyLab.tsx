'use client';

import type { LabSpec } from '@centum/lab';
import { type ComponentType, useEffect, useState } from 'react';
import type { ActivitySummary, LabTab } from './LabView';
import { LAB_MODELS, type LabModule } from './registry';
import type { ActivityRecord } from './savedProgress';

type ViewProps = { spec: LabSpec; lab: LabModule; initialTab?: LabTab; initialMode?: string; onActivity?: (s: ActivitySummary) => void; restored?: ActivityRecord };
type Loaded = { View: ComponentType<ViewProps>; lab: LabModule } | { error: string } | null;

/**
 * Loads a lab on demand: the lab screen and its model and renderer come in their own chunks with `import()`, so pages
 * that never open a lab (Home among them) never download lab code (plan 1C §8.5).
 */
export function LazyLab({ spec, initialTab, initialMode, onActivity, restored }: Omit<ViewProps, 'lab'>) {
  const [loaded, setLoaded] = useState<Loaded>(null);
  useEffect(() => {
    let live = true;
    const load = LAB_MODELS[spec.simulation.model];
    if (!load) {
      setLoaded({ error: `This lab needs the “${spec.simulation.model}” model, which is not available.` });
      return;
    }
    Promise.all([import('./LabView'), load()]).then(
      ([m, lab]) => live && setLoaded({ View: m.LabView, lab }),
      () => live && setLoaded({ error: 'The lab could not be loaded. Check your connection and reload the page.' }),
    );
    return () => {
      live = false;
    };
  }, [spec.simulation.model]);

  if (!loaded) {
    return (
      <p className="soft" role="status">
        Loading the lab…
      </p>
    );
  }
  if ('error' in loaded) return <p role="alert">{loaded.error}</p>;
  const { View, lab } = loaded;
  return <View spec={spec} lab={lab} initialTab={initialTab} initialMode={initialMode} onActivity={onActivity} restored={restored} />;
}
