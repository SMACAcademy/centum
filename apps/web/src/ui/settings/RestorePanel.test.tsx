import { exportBackup, openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { RestorePanel } from './RestorePanel';

let store: Store;
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function show() {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <RestorePanel />
    </StoreProvider>,
  );
}

/** 1A review M14. */
describe('RestorePanel', () => {
  it('asks the file picker for JSON by type first, then by extension (Android pickers)', async () => {
    show();
    const input = (await screen.findByLabelText(/choose a backup file/i)) as HTMLInputElement;
    expect(input.getAttribute('accept')).toBe('application/json,.json');
  });

  it('lists two profiles with the same nickname and record count without a key collision', async () => {
    const source = await openStore({ forceMemory: true });
    const base = { classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 } as const;
    await source.createLearner({ ...base, nickname: 'Asha' });
    await source.createLearner({ ...base, nickname: 'Asha' });
    const text = JSON.stringify(await exportBackup(source));
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    show();
    const input = await screen.findByLabelText(/choose a backup file/i);
    fireEvent.change(input, { target: { files: [new File([text], 'centum-backup-all.json', { type: 'application/json' })] } });
    expect(await screen.findAllByText(/Asha · Class XII · 1 record/)).toHaveLength(2);
    expect(errors.mock.calls.flat().join(' ')).not.toMatch(/same key/i);
  });
});
