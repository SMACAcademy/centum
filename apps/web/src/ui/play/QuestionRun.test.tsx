import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { ChapterPack, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { planSession, type SessionPlan } from '@centum/learning';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { QuestionRun } from './QuestionRun';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/play/', useSearchParams: () => new URLSearchParams() }));

let pack: ChapterPack;
let templates: Template[];
let store: Store;
let learnerId: string;

beforeAll(async () => {
  ({ pack, templates } = await FIXTURE_CHAPTERS[0]!.load());
});

beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  const learner = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  learnerId = learner.id;
  await store.setSettings({ activeLearnerId: learnerId });
});
afterEach(cleanup);

function planWith(question: Question): SessionPlan {
  return { ...planSession(pack, templates, pack.ladder[4]!, learnerId, 1), questions: [question] };
}

function show(plan: SessionPlan) {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <QuestionRun pack={pack} templates={templates} plan={plan} />
    </StoreProvider>,
  );
}

const attempts = async () => (await store.eventsFor(learnerId)).filter((e) => e.type === 'attempt');
const numericTemplate = () => templates.find((t) => t.id === 'phy12-99.speed-numeric')!;

describe('QuestionRun', () => {
  it('a wrong MCQ answer shows the named mistake and why, and writes the attempt once', async () => {
    const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
    show(planWith(mcq));
    fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(await screen.findByText(/read the height of the line/i)).toBeTruthy();
    expect(screen.getByText(/the height is the distance/i)).toBeTruthy();
    await waitFor(async () => expect(await attempts()).toHaveLength(1));
  });

  it('an unreadable numeric answer asks again and writes nothing', async () => {
    show(planWith(buildQuestion(numericTemplate(), 3).question));
    fireEvent.change(await screen.findByRole('textbox', { name: /your answer/i }), { target: { value: '3,6' } });
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(await screen.findByText(/couldn.t read that number/i)).toBeTruthy();
    expect(await attempts()).toHaveLength(0);
  });

  it('Try a similar question shows a new question from the same template and writes no attempt', async () => {
    const q = buildQuestion(numericTemplate(), 3).question;
    show(planWith(q));
    fireEvent.change(await screen.findByRole('textbox', { name: /your answer/i }), { target: { value: q.kind === 'numeric' ? q.display : '' } });
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    fireEvent.click(await screen.findByRole('button', { name: /try a similar question/i }));
    const similar = await screen.findByTestId('similar-question');
    expect(similar.textContent).not.toContain(q.prompt);
    expect(similar.textContent).toMatch(/cyclist rides/i);
    await waitFor(async () => expect(await attempts()).toHaveLength(1));
  });

  it('answering after the profile was deleted elsewhere says so and does not throw', async () => {
    const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
    show(planWith(mcq));
    await screen.findByRole('radio', { name: /the speed/i });
    await store.deleteLearner(learnerId);
    // The run stops at once, so nothing can be written for a profile that no longer exists.
    expect(await screen.findByText(/this profile was removed in another tab/i)).toBeTruthy();
    expect(screen.queryByRole('radio', { name: /the speed/i })).toBeNull();
  });

  it('stops writing when another tab switches to a different profile', async () => {
    const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
    show(planWith(mcq));
    await screen.findByRole('radio', { name: /the speed/i });
    const ravi = await store.createLearner({ nickname: 'Ravi', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 1 });
    await store.setSettings({ activeLearnerId: ravi.id });
    expect(await screen.findByText(/the profile changed in another tab/i)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /check answer/i })).toBeNull();
    expect((await store.eventsFor(ravi.id)).filter((e) => e.type === 'attempt')).toHaveLength(0);
    expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'attempt')).toHaveLength(0);
  });

  it('moves focus to the verdict after answering and to the next question after Next, and announces the verdict', async () => {
    const q1 = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
    const q2 = buildQuestion(numericTemplate(), 5).question;
    show({ ...planWith(q1), questions: [q1, q2] });
    fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    await waitFor(() => expect(document.activeElement?.textContent).toMatch(/not quite/i));
    expect(screen.getByRole('status').textContent).toMatch(/not quite/i);
    fireEvent.click(screen.getByRole('button', { name: /next question/i }));
    await waitFor(() => expect(document.activeElement?.classList.contains('question-prompt')).toBe(true));
  });
});
