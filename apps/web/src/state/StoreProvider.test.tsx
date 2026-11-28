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
