import { openStore, type Store } from '@centum/progress-store';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider, useStore } from './StoreProvider';

let store: Store;
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-motion');
});

/** The latest context value, for assertions. */
let seen: ReturnType<typeof useStore> | null = null;
function Probe() {
  seen = useStore();
  return null;
}

function mount(s: Store = store) {
  seen = null;
  render(
    <StoreProvider open={() => Promise.resolve(s)}>
      <Probe />
    </StoreProvider>,
  );
}

describe('StoreProvider loads (1A review M17)', () => {
  it('an older load that finishes after a newer one does not overwrite the newer state', async () => {
    const learner = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
    await store.setSettings({ activeLearnerId: learner.id });
    let hold = false;
    let release: () => void = () => undefined;
    const gate = new Promise<void>((r) => (release = r));
    const outOfOrder: Store = {
      ...store,
      listLearners: async () => {
        const result = await store.listLearners();
        if (hold) await gate;
        return result;
      },
    };
    mount(outOfOrder);
    await waitFor(() => expect(seen?.active?.nickname).toBe('Asha'));

    hold = true;
    await act(async () => {
      await store.updateLearner(learner.id, { nickname: 'Old' }); // this load reads "Old", then stalls
    });
    hold = false;
    await act(async () => {
      await store.updateLearner(learner.id, { nickname: 'New' }); // this later load reads "New" and lands first
    });
    await waitFor(() => expect(seen?.active?.nickname).toBe('New'));
    await act(async () => {
      release();
      await new Promise((r) => setTimeout(r, 10));
    });
    expect(seen?.active?.nickname).toBe('New');
    expect(seen?.learners.map((l) => l.nickname)).toEqual(['New']);
  });
});

describe('StoreProvider notice (1B review)', () => {
  it('a "could not be saved" notice clears on the next successful write', async () => {
    const learner = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
    let failNext = true;
    const flaky: Store = {
      ...store,
      appendEvents: (events) => {
        if (failNext) {
          failNext = false;
          return Promise.reject(new Error('quota'));
        }
        return store.appendEvents(events);
      },
    };
    mount(flaky);
    await waitFor(() => expect(seen?.ready).toBe(true));
    const event = { type: 'session_started' as const, learnerId: learner.id, at: Date.now(), payload: {} };
    await act(async () => {
      expect(await seen!.write([event])).toBe(false);
    });
    expect(seen?.notice).toMatch(/could not be saved/i);
    await act(async () => {
      expect(await seen!.write([event])).toBe(true);
    });
    expect(seen?.notice).toBeNull();
  });

  it('an empty write (a passed reading level finished again) does not hide the notice while saving still fails', async () => {
    // Final review, re-graded Important 8.
    const broken: Store = { ...store, appendEvents: (events) => (events.length === 0 ? Promise.resolve([]) : Promise.reject(new Error('quota'))) };
    mount(broken);
    await waitFor(() => expect(seen?.ready).toBe(true));
    await act(async () => {
      await seen!.write([{ type: 'session_started', learnerId: 'x', at: 1, payload: {} }]);
    });
    await act(async () => {
      expect(await seen!.write([])).toBe(true);
    });
    expect(seen?.notice).toMatch(/could not be saved/i);
  });

  it('the learner can dismiss a notice', async () => {
    const broken: Store = { ...store, appendEvents: () => Promise.reject(new Error('quota')) };
    mount(broken);
    await waitFor(() => expect(seen?.ready).toBe(true));
    await act(async () => {
      await seen!.write([{ type: 'session_started', learnerId: 'x', at: 1, payload: {} }]);
    });
    expect(seen?.notice).not.toBeNull();
    act(() => seen!.dismissNotice());
    expect(seen?.notice).toBeNull();
  });
});

describe('StoreProvider theme (1A review M9)', () => {
  it('"Device" theme follows a live OS colour-scheme change without a reload', async () => {
    let dark = false;
    const listeners = new Set<() => void>();
    vi.stubGlobal('matchMedia', (q: string) => ({
      get matches() {
        return q.includes('dark') ? dark : false;
      },
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    }));
    mount();
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'));
    dark = true;
    act(() => listeners.forEach((fn) => fn()));
    expect(document.documentElement.dataset.theme).toBe('dark');
    await act(async () => {
      await store.setSettings({ theme: 'light' });
    });
    await waitFor(() => expect(seen?.settings.theme).toBe('light'));
    act(() => listeners.forEach((fn) => fn()));
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
