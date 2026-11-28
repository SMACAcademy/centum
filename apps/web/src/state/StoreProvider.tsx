'use client';

import { chapterPrefixFor, deriveProgress, type Progress } from '@centum/learning';
import { DEFAULT_SETTINGS, UnknownLearnerError, openStore, type DeviceSettings, type Learner, type NewEvent, type Store, type StoredEvent } from '@centum/progress-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { followDevice } from '@/ui/theme/themeScript';

interface StoreState {
  store: Store | null;
  /** True once the store has opened and the first learners and settings have loaded. */
  ready: boolean;
  persistent: boolean;
  learners: Learner[];
  settings: DeviceSettings;
  active: Learner | null;
  /** The active learner's event log, in (at, uid) order. */
  events: StoredEvent[];
  /** A message the screens must show, such as a profile removed in another tab. */
  notice: string | null;
  /** Another tab upgraded the database; this page must reload. */
  reloadNeeded: boolean;
  /** The store could not be opened or first read, so `ready` will not come; the screens say so (1A review M8). */
  openFailed: boolean;
}

interface StoreContextValue extends StoreState {
  /** Progress for the active learner's current course (master prompt §8.3: derived, never stored). */
  progress: Progress | null;
  /**
   * Writes events in one transaction. Returns false (and sets `notice`) when the write cannot be made; a later
   * successful write clears the notice.
   */
  write(events: NewEvent[]): Promise<boolean>;
  /** Hides `notice` (the learner read it). */
  dismissNotice(): void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

/** One store per page load, even when React mounts the provider twice in development. */
let shared: Promise<Store> | null = null;
function openShared(): Promise<Store> {
  shared ??= openStore();
  return shared;
}

export const REMOVED_ELSEWHERE = 'This profile was removed in another tab. Choose or create a profile to carry on.';
export const READ_FAILED = 'Centum could not read your latest progress just now. Reload the page if something looks out of date.';

/** Opens the progress store once and keeps learners, settings, events and progress in React state; applies the theme. */
export function StoreProvider({ children, open = openShared }: { children: ReactNode; open?: () => Promise<Store> }) {
  const [state, setState] = useState<StoreState>({
    store: null,
    ready: false,
    persistent: true,
    learners: [],
    settings: DEFAULT_SETTINGS,
    active: null,
    events: [],
    notice: null,
    reloadNeeded: false,
    openFailed: false,
  });

  // Loads overlap when writes come quickly; each one's reads can finish in any order. Only the latest call may set
  // state, so an older read landing late never overwrites a newer one (1A review M17).
  const latestLoad = useRef(0);
  const load = useCallback(async (store: Store) => {
    const call = ++latestLoad.current;
    try {
      const [learners, settings] = await Promise.all([store.listLearners(), store.getSettings()]);
      const active = learners.find((l) => l.id === settings.activeLearnerId) ?? null;
      const events = active ? await store.eventsFor(active.id) : [];
      if (call !== latestLoad.current) return;
      setState((s) => ({ ...s, store, ready: true, persistent: store.persistent, learners, settings, active, events }));
    } catch (error) {
      if (call !== latestLoad.current) return;
      console.warn('Progress could not be read.', error);
      // Before the first read there is nothing to show; after it, the screens keep what they have and say so.
      setState((s) => (s.ready ? { ...s, notice: READ_FAILED } : { ...s, openFailed: true }));
    }
  }, []);

  useEffect(() => {
    let stops: (() => void)[] = [];
    let cancelled = false;
    void open().then(
      async (store) => {
        if (cancelled) return;
        stops = [store.subscribe(() => void load(store)), store.onReloadNeeded(() => setState((s) => ({ ...s, reloadNeeded: true })))];
        await load(store);
      },
      (error: unknown) => {
        console.warn('The progress store could not be opened.', error);
        if (!cancelled) setState((s) => ({ ...s, openFailed: true }));
      },
    );
    return () => {
      cancelled = true;
      for (const stop of stops) stop();
    };
  }, [open, load]);

  const { theme, motion } = state.settings;
  useEffect(() => {
    if (state.ready) return followDevice({ theme, motion });
  }, [state.ready, theme, motion]);

  const progress = useMemo(
    () => (state.active ? deriveProgress(state.events, Date.now(), { chapterPrefix: chapterPrefixFor(state.active) }) : null),
    [state.active, state.events],
  );

  const write = useCallback(
    async (events: NewEvent[]) => {
      if (!state.store) return false;
      // Nothing to save proves nothing about saving, so it must not clear a "could not be saved" notice (1D review).
      if (events.length === 0) return true;
      try {
        await state.store.appendEvents(events);
        // Saving works again, so a notice from an earlier failure is out of date.
        setState((s) => (s.notice === null ? s : { ...s, notice: null }));
        return true;
      } catch (error) {
        const notice = error instanceof UnknownLearnerError ? REMOVED_ELSEWHERE : 'Your progress could not be saved just now. Back up from Me, then reload.';
        setState((s) => ({ ...s, notice }));
        return false;
      }
    },
    [state.store],
  );

  const dismissNotice = useCallback(() => setState((s) => (s.notice === null ? s : { ...s, notice: null })), []);

  const value = useMemo(() => ({ ...state, progress, write, dismissNotice }), [state, progress, write, dismissNotice]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function useStoreState(): StoreContextValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside <StoreProvider>');
  return value;
}

/** The whole store state: store (null until open), ready, persistent, learners, settings, active learner, events, progress. */
export function useStore(): StoreContextValue {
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
