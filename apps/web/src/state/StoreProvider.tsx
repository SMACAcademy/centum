'use client';

import { DEFAULT_SETTINGS, openStore, type DeviceSettings, type Learner, type Store } from '@centum/progress-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { applyTheme } from '@/ui/theme/themeScript';

interface StoreState {
  store: Store | null;
  /** True once the store has opened and the first learners and settings have loaded. */
  ready: boolean;
  persistent: boolean;
  learners: Learner[];
  settings: DeviceSettings;
  active: Learner | null;
}

const StoreContext = createContext<StoreState | null>(null);

/** One store per page load, even when React mounts the provider twice in development. */
let shared: Promise<Store> | null = null;
function openShared(): Promise<Store> {
  shared ??= openStore();
  return shared;
}

/** Opens the progress store once and keeps learners and settings in React state; applies the theme. */
export function StoreProvider({ children, open = openShared }: { children: ReactNode; open?: () => Promise<Store> }) {
  const [state, setState] = useState<StoreState>({
    store: null,
    ready: false,
    persistent: true,
    learners: [],
    settings: DEFAULT_SETTINGS,
    active: null,
  });

  const load = useCallback(async (store: Store) => {
    const [learners, settings] = await Promise.all([store.listLearners(), store.getSettings()]);
    const active = learners.find((l) => l.id === settings.activeLearnerId) ?? null;
    setState({ store, ready: true, persistent: store.persistent, learners, settings, active });
  }, []);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    void open().then(async (store) => {
      if (cancelled) return;
      stop = store.subscribe(() => void load(store));
      await load(store);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [open, load]);

  useEffect(() => {
    if (state.ready) applyTheme(state.settings);
  }, [state.ready, state.settings]);

  return <StoreContext.Provider value={state}>{children}</StoreContext.Provider>;
}

function useStoreState(): StoreState {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside <StoreProvider>');
  return value;
}

/** The whole store state: store (null until open), ready, persistent, learners, settings, active learner. */
export function useStore(): StoreState {
  return useStoreState();
}

export function useLearners(): Learner[] {
  return useStoreState().learners;
}

export function useActiveLearner(): Learner | null {
  return useStoreState().active;
}

/** Settings, and a setter that writes them to the store (the theme follows automatically). */
export function useSettings(): [DeviceSettings, (patch: Partial<DeviceSettings>) => Promise<void>] {
  const { store, settings } = useStoreState();
  const update = useMemo(
    () => async (patch: Partial<DeviceSettings>) => {
      if (store) await store.setSettings(patch);
    },
    [store],
  );
  return [settings, update];
}
