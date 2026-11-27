import type { LabSpec } from '@centum/content-schema';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { LabView, type ActivitySummary } from '../LabView';
import type { LabModule } from '../registry';
import { demo, setSlider, stubCanvas } from '../testing';

let spec: LabSpec;
let lab: LabModule;
beforeAll(async () => {
  ({ spec, lab } = await demo());
  stubCanvas();
});
// Reduced motion: a prediction run jumps straight to its end instead of animating.
beforeEach(() => document.documentElement.setAttribute('data-motion', 'reduce'));
afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute('data-motion');
});

const openTab = (name: RegExp) => fireEvent.click(screen.getByRole('tab', { name }));

describe('activities', () => {
  it('observe checkpoints latch as the learner explores, and leaving does not undo them', () => {
    render(<LabView spec={spec} lab={lab} initialTab="activities" />);
    const observe = screen.getByRole('tab', { name: /observe/i });
    expect(observe.textContent).toContain('0/2');
    setSlider(/load/i, 16);
    expect(observe.textContent).toContain('1/2');
    setSlider(/load/i, 5);
    expect(observe.textContent).toContain('1/2');
    setSlider(/load/i, 2);
    expect(observe.textContent).toContain('2/2');
    expect(within(screen.getByRole('tabpanel', { name: /observe/i })).getAllByText(/\(done\)/)).toHaveLength(2);
  });

  it('a prediction runs the experiment in the lab and says whether it matched', () => {
    render(<LabView spec={spec} lab={lab} initialTab="activities" />);
    openTab(/predict/i);
    const panel = within(screen.getByRole('tabpanel', { name: /predict/i }));
    fireEvent.click(panel.getByRole('button', { name: /decrease/i }));
    expect(panel.getByText(/your prediction matched/i)).toBeTruthy();
    // The run leaves the lab at the end value: load 10 Ω, I = 6 / 11 A.
    expect(within(screen.getByLabelText('Live values')).getByText('0.55 A')).toBeTruthy();
  });

  it('a wrong prediction is a surprise, with the measured change', () => {
    render(<LabView spec={spec} lab={lab} initialTab="activities" />);
    openTab(/predict/i);
    const panel = within(screen.getByRole('tabpanel', { name: /predict/i }));
    fireEvent.click(panel.getByRole('button', { name: /increase/i }));
    expect(panel.getByText(/the experiment disagreed/i)).toBeTruthy();
    expect(panel.getByText(/2\.00 A → 0\.55 A/)).toBeTruthy();
  });

  it('discovery: recording observations and answering reveals the hidden law', () => {
    render(<LabView spec={spec} lab={lab} initialTab="activities" />);
    openTab(/experiment/i);
    const panel = within(screen.getByRole('tabpanel', { name: /experiment/i }));
    for (const load of [2, 5, 10]) {
      setSlider(/load/i, load);
      fireEvent.click(panel.getByRole('button', { name: /record observation/i }));
    }
    expect(panel.getAllByRole('row')).toHaveLength(4);
    fireEvent.click(panel.getByLabelText(/emf less i times r/i));
    expect(panel.getByText(/you discovered a law/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Play' }));
    expect(screen.queryByText(/a hidden relationship/i)).toBeNull();
  });

  it('a wrong discovery answer gives a nudge instead of the answer', () => {
    render(<LabView spec={spec} lab={lab} initialTab="activities" />);
    openTab(/experiment/i);
    const panel = within(screen.getByRole('tabpanel', { name: /experiment/i }));
    for (const load of [2, 5, 10]) {
      setSlider(/load/i, load);
      fireEvent.click(panel.getByRole('button', { name: /record observation/i }));
    }
    fireEvent.click(panel.getByLabelText(/always equals the emf/i));
    expect(panel.getByRole('status').textContent).toMatch(/look at the table again/i);
    expect(panel.queryByText(/you discovered a law/i)).toBeNull();
  });

  it('explain fills in live values', () => {
    render(<LabView spec={spec} lab={lab} initialTab="activities" />);
    openTab(/explain/i);
    const panel = within(screen.getByRole('tabpanel', { name: /explain/i }));
    expect(panel.getByText(/drives 1\.00 A and the terminal voltage is 5\.00 V/)).toBeTruthy();
    expect(panel.queryByRole('heading', { name: /a small load/i })).toBeNull();
    setSlider(/load/i, 2);
    expect(panel.getByRole('heading', { name: /a small load/i })).toBeTruthy();
  });

  // Final review, Important 1: the learner must do the tasks; Watch, Predict and unopened challenges must not.
  it('Watch steps that place the lab in a goal state complete no checkpoint and no challenge', () => {
    const scripted: LabSpec = { ...spec, watch: [{ narration: 'Large load.', set: { load: 16 } }, { narration: 'Small load.', set: { load: 2 } }, { narration: 'Nine volts.', set: { emf: 12, intR: 1, load: 3 } }] };
    render(<LabView spec={scripted} lab={lab} initialTab="watch" />);
    for (let i = 0; i < 2; i++) fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    openTab(/activities/i);
    expect(screen.getByRole('tab', { name: /observe/i }).textContent).toContain('0/2');
    expect(screen.getByRole('tab', { name: /challenge/i }).textContent).toContain('0/1');
    // Leaving the scripted state and coming back by hand counts.
    setSlider(/load/i, 5);
    setSlider(/load/i, 2);
    expect(screen.getByRole('tab', { name: /observe/i }).textContent).toContain('1/2');
  });

  it('a challenge counts only after the learner opens it, even if its goal already holds', () => {
    render(<LabView spec={spec} lab={lab} initialTab="activities" />);
    setSlider(/emf/i, 12);
    setSlider(/internal resistance/i, 1);
    setSlider(/load/i, 3);
    const challenge = screen.getByRole('tab', { name: /challenge/i });
    expect(challenge.textContent).toContain('0/1');
    openTab(/challenge/i);
    fireEvent.click(screen.getByRole('button', { name: /exactly 9 v/i }));
    setSlider(/load/i, 4);
    setSlider(/load/i, 3);
    expect(challenge.textContent).toContain('1/1');
  });

  it('challenges complete when the learner meets the goal, and starting one sets its given values', () => {
    const onActivity = vi.fn<(s: ActivitySummary) => void>();
    render(<LabView spec={spec} lab={lab} initialTab="activities" onActivity={onActivity} />);
    const challenge = screen.getByRole('tab', { name: /challenge/i });
    expect(challenge.textContent).toContain('0/1');
    openTab(/challenge/i);
    fireEvent.click(screen.getByRole('button', { name: /exactly 9 v/i }));
    expect((screen.getByRole('slider', { name: /emf/i }) as HTMLInputElement).value).toBe('12');
    setSlider(/internal resistance/i, 1);
    setSlider(/load/i, 3);
    expect(challenge.textContent).toContain('1/1');
    expect(onActivity).toHaveBeenLastCalledWith(expect.objectContaining({ solved: 1, challengeTotal: 1 }));
  });
});
