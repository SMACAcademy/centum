import { openStore } from '@centum/progress-store';
import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { Landing } from '@/ui/landing/Landing';
import { landingStats } from '@/ui/landing/stats';
import { ProfileGate } from '@/ui/learners/ProfileGate';
import { ExamHome } from '@/ui/exam/ExamHome';
import { ExamResult } from '@/ui/exam/ExamResult';
import { ExamRun } from '@/ui/exam/ExamRun';
import { FormulaDrill } from '@/ui/exam/FormulaDrill';
import { ProgressPage } from '@/ui/progress/ProgressPage';
import { AppShell } from '@/ui/shell/AppShell';
import LandingPage from './page';
import ExamRoute, { metadata as examMetadata } from './(app)/exam/page';
import DrillRoute, { metadata as drillMetadata } from './(app)/exam/drill/page';
import ExamResultRoute, { metadata as examResultMetadata } from './(app)/exam/result/page';
import ExamRunRoute, { metadata as examRunMetadata } from './(app)/exam/run/page';
import ProgressRoute, { metadata as progressMetadata } from './(app)/progress/page';
import StartPage, { metadata as startMetadata } from './start/page';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace, push: replace }), usePathname: () => '/home/' }));
afterEach(() => {
  cleanup();
  replace.mockReset();
});

/** The root is the landing page; the learner chooser has its own route, /start/. */
describe('routes', () => {
  it('serves the landing at the root, with numbers counted from the real chapters', async () => {
    const page = await LandingPage();
    expect(page.type).toBe(Landing);
    expect(page.props.stats).toEqual(await landingStats());
  }, 30_000);

  it('serves the learner chooser at /start/, with a title of its own', () => {
    expect(StartPage().type).toBe(ProfileGate);
    expect(startMetadata.title).toBe('Start · Centum');
  });

  it('serves the Progress page at /progress/, with a title of its own', () => {
    expect(ProgressRoute().type).toBe(ProgressPage);
    expect(progressMetadata.title).toBe('Progress · Centum');
  });

  it('serves the exam room at /exam/, no longer a placeholder', () => {
    expect(ExamRoute().type).toBe(ExamHome);
    expect(examMetadata.title).toBe('Exam · Centum');
  });

  it('serves the test in progress at /exam/run/', () => {
    expect(ExamRunRoute().type).toBe(ExamRun);
    expect(examRunMetadata.title).toBe('Test · Centum');
  });

  it('serves a test result at /exam/result/, read from the query string inside Suspense', () => {
    expect(ExamResultRoute().props.children.type).toBe(ExamResult);
    expect(examResultMetadata.title).toBe('Test result · Centum');
  });

  it('serves the formula drill at /exam/drill/, its chapter read from the query string inside Suspense', () => {
    expect(DrillRoute().props.children.type).toBe(FormulaDrill);
    expect(drillMetadata.title).toBe('Formula drill · Centum');
  });

  it('sends a visitor with no active profile from an app page to the chooser, not to the landing', async () => {
    const store = await openStore({ forceMemory: true });
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <AppShell>
          <p>Page</p>
        </AppShell>
      </StoreProvider>,
    );
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/start/'));
  });
});
