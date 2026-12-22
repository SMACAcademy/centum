import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { ChapterPack, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { LEARNING_CONFIG, planSession, type SessionPlan } from '@centum/learning';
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

/** A one-question plan on the demo chapter's easy level, or on a level of another kind. */
function planWith(question: Question, levelKind?: SessionPlan['levelKind']): SessionPlan {
  const plan = { ...planSession(pack, templates, pack.ladder[4]!, learnerId, 1), questions: [question] };
  return levelKind ? { ...plan, levelKind } : plan;
}

function show(plan: SessionPlan, withTemplates: Template[] = templates, startOnFirstAnswer = false) {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <QuestionRun pack={pack} templates={withTemplates} plan={plan} startOnFirstAnswer={startOnFirstAnswer} />
    </StoreProvider>,
  );
}

const attempts = async () => (await store.eventsFor(learnerId)).filter((e) => e.type === 'attempt');
const numericTemplate = () => templates.find((t) => t.id === 'phy12-99.speed-numeric')!;

describe('QuestionRun start record (final review, re-graded Important 7)', () => {
  it('when the first answer could not be saved, the next answer still writes the try’s start', async () => {
    const real = store;
    let failFirst = true;
    store = {
      ...real,
      appendEvents: (events) => {
        if (failFirst) {
          failFirst = false;
          return Promise.reject(new Error('quota'));
        }
        return real.appendEvents(events);
      },
    };
    const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
    const plan = { ...planWith(mcq), questions: [mcq, { ...mcq, id: 'hw:phy12-99:04b' } as Question] };
    show(plan, templates, true);
    fireEvent.click(await screen.findByRole('radio', { name: /the speed/i }));
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    fireEvent.click(await screen.findByRole('button', { name: /next question/i }));
    fireEvent.click(await screen.findByRole('radio', { name: /the speed/i }));
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    await waitFor(async () => expect(await attempts()).toHaveLength(1));
    const starts = (await real.eventsFor(learnerId)).filter((e) => e.type === 'session_started');
    expect(starts.map((e) => (e.payload as { sessionId: string }).sessionId)).toEqual([plan.sessionId]);
  });
});

describe('QuestionRun', () => {
  it('a question first met in a test still earns the first-try bonus in practice; one met in practice does not', async () => {
    const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
    const earlier = (levelId: string, sessionId: string) => ({
      type: 'attempt' as const,
      learnerId,
      at: Date.now() - 60_000,
      payload: { sessionId, levelId, chapterId: 'phy12-99', questionId: mcq.id, templateId: null, conceptId: mcq.conceptId, kind: 'mcq', difficulty: mcq.difficulty, response: { kind: 'mcq', option: 'a' }, result: { correct: false, score: 0, maxScore: 1 }, hintsUsed: 0, ms: 1000 },
    });
    const xpFor = async () =>
      (await store.eventsFor(learnerId))
        .filter((e) => e.type === 'xp' && (e.payload as { reason: string }).reason === 'answer')
        .map((e) => (e.payload as { amount: number }).amount);
    const { xp } = LEARNING_CONFIG;

    await store.appendEvents([earlier('exam:chapter:phy12-99', 'exam:chapter:phy12-99:1')]);
    show(planWith(mcq, 'medium'));
    fireEvent.click(await screen.findByRole('radio', { name: /the speed/i }));
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    await waitFor(async () => expect(await xpFor()).toEqual([xp.answer + xp.firstTry]));

    cleanup();
    store = await openStore({ forceMemory: true });
    learnerId = (await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 })).id;
    await store.setSettings({ activeLearnerId: learnerId });
    await store.appendEvents([earlier('phy12-99.L05', 'practice-1')]);
    show(planWith(mcq, 'medium'));
    fireEvent.click(await screen.findByRole('radio', { name: /the speed/i }));
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    await waitFor(async () => expect(await xpFor()).toEqual([xp.answer]));
  });

  it("after an answer, offers the concept's lab when its lesson has one, and not before", async () => {
    const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
    const lab = { id: 'phy12-99.lab.motion', title: 'Motion graphs', simulation: { model: 'dccircuit' }, variables: [], quantities: [], modes: [{ id: 'graph', label: 'Distance and time' }] };
    const withLab = { ...pack, labs: [...pack.labs, lab], lessons: [{ conceptId: mcq.conceptId, blocks: [{ type: 'lab', labId: lab.id, mode: 'graph' }] }] } as unknown as ChapterPack;
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <QuestionRun pack={withLab} templates={templates} plan={planWith(mcq, 'medium')} />
      </StoreProvider>,
    );
    fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
    expect(screen.queryByRole('button', { name: /see it in the lab/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect((await screen.findByRole('button', { name: /see it in the lab/i })).textContent).toContain('Distance and time');
  });

  it('a wrong MCQ answer shows the named mistake and why, and writes the attempt once', async () => {
    const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
    show(planWith(mcq, 'medium'));
    fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(await screen.findByText(/read the height of the line/i)).toBeTruthy();
    expect(screen.getByText(/the height is the distance/i)).toBeTruthy();
    await waitFor(async () => expect(await attempts()).toHaveLength(1));
  });

  it('shows the styled progress bar, not the native <progress>, with the question number and the total', async () => {
    const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
    show(planWith(mcq, 'medium'));
    const bar = await screen.findByRole('progressbar', { name: /progress through the level/i });
    expect(bar.getAttribute('aria-valuemax')).toBe('1');
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    expect(bar.getAttribute('aria-valuetext')).toBe('Question 1 of 1');
    expect(document.querySelector('progress')).toBeNull();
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
    show({ ...planWith(q1, 'medium'), questions: [q1, q2] });
    fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
    await waitFor(() => expect(document.activeElement?.textContent).toMatch(/not quite/i));
    expect(screen.getByRole('status').textContent).toMatch(/not quite/i);
    fireEvent.click(screen.getByRole('button', { name: /next question/i }));
    await waitFor(() => expect(document.activeElement?.classList.contains('question-prompt')).toBe(true));
  });

  describe('one more try on early levels (Phase A W3 Task 2, Ruling 4)', () => {
    const slope = () => pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;

    it('Check stays off until the learner changes the answer, and the status names the mistake (review Important 2 and 5)', async () => {
      show(planWith(slope(), 'recognition'));
      fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
      fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
      await screen.findByTestId('retry');
      expect(screen.getByRole('status').textContent).toMatch(/read the height of the line/i);
      const check = screen.getByRole('button', { name: /check answer/i }) as HTMLButtonElement;
      expect(check.disabled).toBe(true);
      fireEvent.click(screen.getByRole('radio', { name: /the speed/i }));
      expect(check.disabled).toBe(false);
    });

    it('on a recognition level a wrong MCQ says "Try once more", names the mistake and keeps the options open', async () => {
      show(planWith(slope(), 'recognition'));
      fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
      fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
      const retry = await screen.findByTestId('retry');
      expect(retry.textContent).toMatch(/not quite\. try once more/i);
      expect(retry.textContent).toMatch(/read the height of the line/i);
      expect(screen.getByRole('status').textContent).toMatch(/try once more/i);
      const speed = screen.getByRole('radio', { name: /the speed/i }) as HTMLButtonElement;
      expect(speed.disabled).toBe(false);
      // The right option is not given away before the second try.
      expect(screen.getAllByRole('radio').filter((r) => /answer/i.test(r.textContent ?? ''))).toHaveLength(0);
      expect(screen.queryByRole('button', { name: /next question|see result/i })).toBeNull();
      expect(await attempts()).toHaveLength(0);
    });

    it('a right second answer records one attempt, correct, with one hint', async () => {
      show(planWith(slope(), 'recognition'));
      fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
      fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
      await screen.findByTestId('retry');
      fireEvent.click(screen.getByRole('radio', { name: /the speed/i }));
      fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
      expect(await screen.findByRole('button', { name: /see result/i })).toBeTruthy();
      await waitFor(async () => expect(await attempts()).toHaveLength(1));
      const payload = (await attempts())[0]!.payload as { result: { correct: boolean }; hintsUsed: number };
      expect(payload.result.correct).toBe(true);
      expect(payload.hintsUsed).toBe(1);
    });

    it('on a medium level there is no retry', async () => {
      show(planWith(slope(), 'medium'));
      fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
      fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
      expect(await screen.findByRole('button', { name: /see result/i })).toBeTruthy();
      expect(screen.queryByTestId('retry')).toBeNull();
      await waitFor(async () => expect(await attempts()).toHaveLength(1));
    });
  });

  describe('board answers (Phase A W3 Task 3, Ruling 8)', () => {
    it('each model point shows once, with its marks, in the tick list beside the feedback (review Important 7)', async () => {
      const long = pack.handwritten.find((q) => q.id === 'hw:phy12-99:03')!;
      show(planWith(long, 'medium'));
      fireEvent.click(await screen.findByRole('button', { name: /show the model answer/i }));
      fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
      await screen.findByRole('button', { name: /see result/i });
      expect(document.querySelectorAll('.feedback .model-points li')).toHaveLength(0);
      const ticks = screen.getAllByRole('checkbox').map((c) => c.closest('label')?.textContent ?? '');
      expect(ticks).toHaveLength(2);
      expect(ticks[0]).toMatch(/Times:.*1 mark/);
      expect(ticks[1]).toMatch(/Average speed.*1 mark/);
    });
  });

  describe('right and wrong marked on the options (Phase A W3 Task 1)', () => {
    it('after a wrong MCQ answer the options name the learner’s answer and the correct one', async () => {
      const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
      show(planWith(mcq, 'medium'));
      fireEvent.click(await screen.findByRole('radio', { name: /the distance covered/i }));
      fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
      expect(await screen.findByRole('radio', { name: /the distance covered.*your answer/i })).toBeTruthy();
      expect(screen.getByRole('radio', { name: /the speed.*correct answer/i })).toBeTruthy();
    });

    it('AR feedback names the right option and its statement, not the letter alone', async () => {
      const ar = pack.handwritten.find((q) => q.id === 'hw:phy12-99:01')!;
      show(planWith(ar, 'medium'));
      fireEvent.click(await screen.findByRole('radio', { name: /not the correct explanation/i }));
      fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
      await screen.findByRole('radio', { name: /your answer/i });
      const feedback = document.querySelector('.feedback')!;
      expect(feedback.textContent).toMatch(/Option A: Both A and R are true, and R is the correct explanation of A\./);
    });
  });

  describe('Try a similar question (backlog 1B)', () => {
    async function answerAndAskForSimilar(q: Question, withTemplates: Template[]) {
      show(planWith(q), withTemplates);
      fireEvent.change(await screen.findByRole('textbox', { name: /your answer/i }), { target: { value: q.kind === 'numeric' ? q.display : '' } });
      fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
      fireEvent.click(await screen.findByRole('button', { name: /try a similar question/i }));
    }

    it('a seed the template rejects is skipped for the next one', async () => {
      const t = numericTemplate();
      let first: number | undefined;
      const picky: Template = {
        ...t,
        generate: (rng, ctx) => {
          first ??= ctx.seed;
          return ctx.seed === first ? null : t.generate(rng, ctx);
        },
      };
      const q = buildQuestion(t, 3).question;
      await answerAndAskForSimilar(q, templates.map((x) => (x.id === t.id ? picky : x)));
      const similar = await screen.findByTestId('similar-question');
      expect(similar.textContent).toMatch(/cyclist rides/i);
    });

    it('says so when no seed gives a similar question', async () => {
      const t = numericTemplate();
      const q = buildQuestion(t, 3).question;
      await answerAndAskForSimilar(q, templates.map((x) => (x.id === t.id ? { ...t, generate: () => null } : x)));
      expect(await screen.findByText(/no similar question this time/i)).toBeTruthy();
      expect(screen.queryByTestId('similar-question')).toBeNull();
    });

    it('says when the similar question answer cannot be read', async () => {
      const q = buildQuestion(numericTemplate(), 3).question;
      await answerAndAskForSimilar(q, templates);
      const similar = await screen.findByTestId('similar-question');
      const box = similar.querySelector('input[type="text"]')!;
      fireEvent.change(box, { target: { value: '3,6' } });
      fireEvent.click(screen.getByRole('button', { name: /check this one/i }));
      expect(similar.textContent).toMatch(/couldn.t read that number/i);
    });
  });

  describe('the challenge countdown across a reload (backlog 1B)', () => {
    afterEach(() => {
      vi.restoreAllMocks();
      Object.defineProperty(document, 'hidden', { value: false, configurable: true });
      localStorage.clear();
    });

    const setHidden = (hidden: boolean) => {
      Object.defineProperty(document, 'hidden', { value: hidden, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    };

    it('when time runs out, a choice the learner never sent is not marked as their answer (review Important 1)', async () => {
      const t0 = 1_800_000_000_000;
      let now = t0;
      vi.spyOn(Date, 'now').mockImplementation(() => now);
      const mcq = pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
      show({ ...planSession(pack, templates, pack.ladder[5]!, learnerId, 1), questions: [mcq] });
      const radios = await screen.findAllByRole('radio');
      for (const r of radios) fireEvent.click(r);
      now = t0 + 25_000;
      await waitFor(() => expect(screen.getByText(/correct answer/i)).toBeTruthy());
      expect(screen.queryByText(/your answer/i)).toBeNull();
    });

    it('a reload continues the same countdown; the time the page was away does not count, as when hidden', async () => {
      const t0 = 1_800_000_000_000;
      let now = t0;
      vi.spyOn(Date, 'now').mockImplementation(() => now);
      const challenge = planSession(pack, templates, pack.ladder[5]!, learnerId, 1);
      show(challenge);
      expect((await screen.findByText(/^\d+s$/)).textContent).toBe('20s');
      now = t0 + 5_000;
      await waitFor(() => expect(document.querySelector('.countdown-value')?.textContent).toBe('15s'));
      // Leaving or reloading the page hides it first.
      setHidden(true);
      cleanup();
      now = t0 + 120_000;
      setHidden(false);
      show(challenge);
      await screen.findByText(/^\d+s$/);
      expect(document.querySelector('.countdown-value')?.textContent).toBe('15s');
      now = t0 + 123_000;
      await waitFor(() => expect(document.querySelector('.countdown-value')?.textContent).toBe('12s'));
    });

    it('leaving the run inside the app and coming back continues the countdown too', async () => {
      const t0 = 1_800_000_000_000;
      let now = t0;
      vi.spyOn(Date, 'now').mockImplementation(() => now);
      const challenge = planSession(pack, templates, pack.ladder[5]!, learnerId, 1);
      show(challenge);
      await screen.findByText('20s');
      now = t0 + 8_000;
      await waitFor(() => expect(document.querySelector('.countdown-value')?.textContent).toBe('12s'));
      cleanup();
      now = t0 + 60_000;
      show(challenge);
      expect((await screen.findByText(/^\d+s$/)).textContent).toBe('12s');
    });
  });
});

describe('QuestionRun: the new kinds answer and mark (Phase B W2 Task 3)', () => {
  const hw = (n: number) => pack.handwritten.find((q) => q.id === `hw:phy12-99:${String(n).padStart(2, '0')}`)!;
  const check = () => fireEvent.click(screen.getByRole('button', { name: /check answer/i }));
  const verdict = async () => (await screen.findByRole('heading', { level: 3 })).textContent;
  const recorded = async () => {
    await waitFor(async () => expect(await attempts()).toHaveLength(1));
    return (await attempts())[0]!.payload as { kind: string; response: unknown; result: { correct: boolean; score: number; maxScore: number } };
  };

  it('integer: a right whole number is correct', async () => {
    show(planWith(hw(6), 'medium'));
    fireEvent.change(await screen.findByRole('textbox', { name: 'Your answer' }), { target: { value: ' 5 ' } });
    check();
    expect(await verdict()).toMatch(/correct/i);
    expect(await recorded()).toMatchObject({ kind: 'integer', response: { kind: 'integer', text: ' 5 ' }, result: { correct: true } });
  });

  it('integer: text that is not a whole number asks again and writes nothing', async () => {
    show(planWith(hw(6), 'medium'));
    fireEvent.change(await screen.findByRole('textbox', { name: 'Your answer' }), { target: { value: '5.5' } });
    check();
    expect((await screen.findByRole('alert')).textContent).toMatch(/whole number/i);
    expect(await attempts()).toHaveLength(0);
  });

  it('statements: a wrong choice names its mistake and gives the answer', async () => {
    show(planWith(hw(7), 'medium'));
    fireEvent.click(await screen.findByRole('radio', { name: /both statement i and statement ii are true/i }));
    check();
    expect(await verdict()).toMatch(/not quite/i);
    expect(screen.getByText('Averaged the two speeds')).toBeTruthy();
    expect(screen.getByText(/option c: statement i is true, but statement ii is false/i)).toBeTruthy();
    expect(await recorded()).toMatchObject({ kind: 'statements', result: { correct: false } });
  });

  it('match: the right pairing is correct, and the options show their marks', async () => {
    show(planWith(hw(8), 'medium'));
    fireEvent.click(await screen.findByRole('radio', { name: /A–2, B–4, C–1, D–3/ }));
    check();
    expect(await verdict()).toMatch(/correct/i);
    expect(screen.getByRole('radio', { name: /A–2, B–4, C–1, D–3.*your answer, correct/i })).toBeTruthy();
    expect(await recorded()).toMatchObject({ kind: 'match', response: { kind: 'match', option: 'c' }, result: { correct: true } });
  });

  it('multi: Check stays off until an option is ticked; two of three right is partly right', async () => {
    show(planWith(hw(9), 'medium'));
    const first = await screen.findByRole('checkbox', { name: /the first part takes 6 s/i });
    expect((screen.getByRole('button', { name: /check answer/i }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(first);
    fireEvent.click(screen.getByRole('checkbox', { name: /the whole trip takes 9 s/i }));
    check();
    expect(await verdict()).toMatch(/partly right: 2 of 3/i);
    expect(screen.getByRole('checkbox', { name: /below 15 m\/s.*correct answer/i })).toBeTruthy();
    expect(await recorded()).toMatchObject({ kind: 'multi', response: { kind: 'multi', options: ['a', 'c'] }, result: { correct: false, score: 2, maxScore: 3 } });
  });

  it('a case-study MCQ shows its case above the prompt and marks as an MCQ', async () => {
    show(planWith(hw(11), 'medium'));
    const box = await screen.findByRole('group', { name: 'Case study: A train between two stations' });
    expect(box.textContent).toMatch(/last 1000 m in 100 s/);
    fireEvent.click(screen.getByRole('radio', { name: /16 m\/s/ }));
    check();
    expect(await verdict()).toMatch(/correct/i);
  });
});
