import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { ProfileGate } from './ProfileGate';

const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: replace }),
  usePathname: () => '/',
}));

let store: Store;

function renderGate() {
  return render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <ProfileGate />
    </StoreProvider>,
  );
}

describe('ProfileGate', () => {
  beforeEach(async () => {
    store = await openStore({ forceMemory: true });
    replace.mockReset();
  });
  afterEach(cleanup);

  it('shows the create form when there are no learners', async () => {
    renderGate();
    expect(await screen.findByLabelText(/nickname/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /start learning/i })).toBeTruthy();
  });

  it('submitting a nickname creates a learner and sets activeLearnerId', async () => {
    renderGate();
    fireEvent.change(await screen.findByLabelText(/nickname/i), { target: { value: 'Asha' } });
    fireEvent.click(screen.getByRole('button', { name: /start learning/i }));
    await waitFor(async () => expect(await store.listLearners()).toHaveLength(1));
    const [made] = await store.listLearners();
    expect(made?.nickname).toBe('Asha');
    expect(made?.classLevel).toBe('XII');
    await waitFor(async () => expect((await store.getSettings()).activeLearnerId).toBe(made?.id));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/home/'));
  });

  it('empty nickname shows an error and creates nothing', async () => {
    renderGate();
    await screen.findByLabelText(/nickname/i);
    fireEvent.click(screen.getByRole('button', { name: /start learning/i }));
    expect(await screen.findByText(/enter a nickname/i)).toBeTruthy();
    expect(await store.listLearners()).toHaveLength(0);
  });
});
