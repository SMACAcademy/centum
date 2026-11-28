import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Plan 1D Task 6: Settings → Offline saves a whole subject through the service worker. */
const packs = { version: 'v', chapters: { 'phy12-03': { subject: 'physics', bytes: 640_000, urls: ['/a.js', '/b.js'] } } };
const state = { packs: packs as unknown, saved: [] as string[], allSaved: false, failed: [] as string[] };

vi.mock('@/ui/pwa/offlinePacks', async (original) => {
  const real = await original<typeof import('@/ui/pwa/offlinePacks')>();
  return {
    ...real,
    offlinePacksHere: vi.fn(async () => state.packs),
    savedSubjects: vi.fn(async () => state.saved),
    allSaved: vi.fn(async () => state.allSaved),
    downloadFiles: vi.fn(async (_w: unknown, subject: string, urls: string[], onProgress: (p: { done: number; total: number }) => void) => {
      onProgress({ done: 1, total: urls.length });
      if (state.failed.length === 0) {
        state.saved = [subject];
        state.allSaved = true;
      }
      return state.failed;
    }),
  };
});

const { OfflinePanel } = await import('./OfflinePanel');

beforeEach(() => {
  Object.assign(state, { packs, saved: [], allSaved: false, failed: [] });
  Object.defineProperty(navigator, 'serviceWorker', { value: { controller: { postMessage: vi.fn() } }, configurable: true });
});
afterEach(cleanup);

describe('OfflinePanel', () => {
  it('offers each subject with chapters, with its size, and shows Saved after the download', async () => {
    render(<OfflinePanel />);
    expect(await screen.findByText(/Physics: 1 chapter, about 0\.6 MB/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /save physics for offline use/i }));
    expect(await screen.findByText(/saved on this device/i)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /save physics/i })).toBeNull();
  });

  it('says which files failed and lets the learner try again', async () => {
    state.failed = ['/b.js'];
    render(<OfflinePanel />);
    fireEvent.click(await screen.findByRole('button', { name: /save physics for offline use/i }));
    expect(await screen.findByText(/some files could not be saved/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /save physics for offline use/i })).toBeTruthy();
  });

  it('says offline saving is not available where there is no worker or pack index', async () => {
    state.packs = null;
    render(<OfflinePanel />);
    expect(await screen.findByText(/not available in this browser/i)).toBeTruthy();
  });
});
