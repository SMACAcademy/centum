import { NICKNAME_MAX_LENGTH, openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { ProfileGate } from './ProfileGate';

const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: replace }),
  usePathname: () => '/',
}));
// The real helper also schedules a full page load in case the move stalls; here it only moves, and is watched.
const surely = vi.hoisted(() => vi.fn((router: { replace: (p: string) => void }, path: string) => router.replace(path)));
vi.mock('@/ui/navigation/replaceSurely', () => ({ replaceSurely: surely }));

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

  it('moves to Home through replaceSurely, so a stalled background request cannot leave the learner on "Opening Centum…"', async () => {
    surely.mockClear();
    renderGate();
    fireEvent.change(await screen.findByLabelText(/nickname/i), { target: { value: 'Kavin' } });
    fireEvent.click(screen.getByRole('button', { name: /start learning/i }));
    await waitFor(() => expect(surely).toHaveBeenCalledWith(expect.anything(), '/home/'));
  });

  it('warns on the start page that progress is not saved when storage is blocked, mentioning private windows (1A review M3)', async () => {
    // The memory store (IndexedDB blocked or missing) says persistent: false.
    renderGate();
    await screen.findByLabelText(/nickname/i);
    const banner = screen.getByText(/not being saved/i);
    expect(banner.getAttribute('role')).toBe('status');
    expect(banner.textContent).toMatch(/private window/i);
    expect(banner.textContent).toMatch(/lost/i);
  });

  it('shows no not-saving warning when the store is saving', async () => {
    const saving: Store = { ...store, persistent: true };
    render(
      <StoreProvider open={() => Promise.resolve(saving)}>
        <ProfileGate />
      </StoreProvider>,
    );
    await screen.findByLabelText(/nickname/i);
    expect(screen.queryByText(/not being saved/i)).toBeNull();
  });

  it('a profile that cannot be created shows an error and lets the learner try again (1A review M8)', async () => {
    const broken: Store = { ...store, createLearner: () => Promise.reject(new Error('quota')) };
    render(
      <StoreProvider open={() => Promise.resolve(broken)}>
        <ProfileGate />
      </StoreProvider>,
    );
    fireEvent.change(await screen.findByLabelText(/nickname/i), { target: { value: 'Asha' } });
    fireEvent.click(screen.getByRole('button', { name: /start learning/i }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/could not be created/i);
    expect((screen.getByRole('button', { name: /start learning/i }) as HTMLButtonElement).disabled).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });

  it('a store that cannot be read on first load says so instead of spinning (1A review M8)', async () => {
    const broken: Store = { ...store, listLearners: () => Promise.reject(new Error('read failed')) };
    render(
      <StoreProvider open={() => Promise.resolve(broken)}>
        <ProfileGate />
      </StoreProvider>,
    );
    expect((await screen.findByRole('alert')).textContent).toMatch(/could not open your progress/i);
    expect(screen.queryByText(/opening centum/i)).toBeNull();
    expect(screen.getByRole('button', { name: /reload/i })).toBeTruthy();
  });

  it('a store that cannot be opened at all says so too', async () => {
    render(
      <StoreProvider open={() => Promise.reject(new Error('open failed'))}>
        <ProfileGate />
      </StoreProvider>,
    );
    expect((await screen.findByRole('alert')).textContent).toMatch(/could not open your progress/i);
  });

  it('a nickname over the shared limit shows an error and creates nothing (1A review M16)', async () => {
    renderGate();
    fireEvent.change(await screen.findByLabelText(/nickname/i), { target: { value: 'A'.repeat(NICKNAME_MAX_LENGTH + 1) } });
    fireEvent.click(screen.getByRole('button', { name: /start learning/i }));
    expect(await screen.findByText(`Keep the nickname to ${NICKNAME_MAX_LENGTH} characters or fewer.`)).toBeTruthy();
    expect(await store.listLearners()).toHaveLength(0);
  });

  it('empty nickname shows an error and creates nothing', async () => {
    renderGate();
    await screen.findByLabelText(/nickname/i);
    fireEvent.click(screen.getByRole('button', { name: /start learning/i }));
    expect(await screen.findByText(/enter a nickname/i)).toBeTruthy();
    expect(await store.listLearners()).toHaveLength(0);
  });
});
