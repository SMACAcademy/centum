// Ported from Lumen apps/web/lib/lab-context.tsx@2f04f77. Centum: the spec is a LabSpec, activity progress lives in
// the lab's own state (no Lumen progress store), and reduced motion travels with the context.
'use client';

import type { LabSpec, Mode, Quantity } from '@centum/lab';
import type { AnySimulationRenderer } from '@centum/lab-render';
import type { AngleUnit } from '@centum/units';
import { createContext, useContext } from 'react';
import type { LabModule } from './registry';
import type { ActivityProgress } from './useActivityProgress';
import type { AnyLabSession } from './useLabSession';

/** Presentation state owned by the lab UI (not by the simulation). */
export interface LabUIState {
  mode: string;
  angleUnit: AngleUnit;
  /** Visualization layer emphasised because the learner is hovering or focusing something. */
  highlight: string | null;
  /** Discoverable equations the learner has unlocked. */
  revealed: readonly string[];
}

export type LabUIAction =
  | { type: 'setMode'; mode: string }
  | { type: 'setHighlight'; layer: string | null }
  | { type: 'reveal'; equation: string };

export function labUIReducer(state: LabUIState, action: LabUIAction): LabUIState {
  switch (action.type) {
    case 'setMode':
      return state.mode === action.mode ? state : { ...state, mode: action.mode };
    case 'setHighlight':
      return state.highlight === action.layer ? state : { ...state, highlight: action.layer };
    case 'reveal':
      return state.revealed.includes(action.equation) ? state : { ...state, revealed: [...state.revealed, action.equation] };
  }
}

/** Lab-level UI events (play, record, mode change…) consumed by activities. */
export type LabEventListener = (name: string) => void;

export interface LabContextValue {
  spec: LabSpec;
  model: LabModule['model'];
  renderer: AnySimulationRenderer;
  session: AnyLabSession;
  ui: LabUIState;
  dispatch: (action: LabUIAction) => void;
  mode: Mode;
  quantities: ReadonlyMap<string, Quantity>;
  emit: (event: string) => void;
  onEvent: (listener: LabEventListener) => () => void;
  /** Stills instead of motion: prefers-reduced-motion or the device setting. */
  reducedMotion: boolean;
  progress: ActivityProgress;
}

export const LabContext = createContext<LabContextValue | null>(null);

export function useLab(): LabContextValue {
  const value = useContext(LabContext);
  if (!value) throw new Error('useLab must be used inside <LabView>');
  return value;
}
