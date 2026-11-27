import { openStore, type Store } from '@centum/progress-store';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { LearnPage } from './LearnPage';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/learn/', useSearchParams: () => new URLSearchParams() }));

let store: Store;
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

function show() {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <LearnPage />
    </StoreProvider>,
  );
}

describe('LearnPage', () => {
  it('in production lists only the examined chapter, XII-3 Current Electricity, and no test fixture', async () => {
    vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '');
    show();
    const link = await screen.findByRole('link', { name: /current electricity/i });
    expect(link.getAttribute('href')).toMatch(/\/learn\/chapter\/?\?id=phy12-03/);
    expect(screen.queryByRole('link', { name: /demo chapter/i })).toBeNull();
  });

  it('in test mode lists the demo chapter with its progress ring', async () => {
    vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '1');
    show();
    const link = await screen.findByRole('link', { name: /demo chapter/i });
    // Outside the Next build, Link drops the trailing slash that trailingSlash: true adds in the export.
    expect(link.getAttribute('href')).toMatch(/\/learn\/chapter\/?\?id=phy12-99/);
    expect(await screen.findByRole('img', { name: /demo chapter.*of 100/i })).toBeTruthy();
  });
});
