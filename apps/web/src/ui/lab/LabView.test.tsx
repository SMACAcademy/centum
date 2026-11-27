import type { LabSpec } from '@centum/content-schema';
import type { RenderInput } from '@centum/lab-render';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { LabView } from './LabView';
import type { LabModule } from './registry';
import { demo, setSlider, stubCanvas } from './testing';

let spec: LabSpec;
let lab: LabModule;
beforeAll(async () => {
  ({ spec, lab } = await demo());
  stubCanvas();
});
beforeEach(() => document.documentElement.setAttribute('data-motion', 'reduce'));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.documentElement.removeAttribute('data-motion');
});

const values = () => within(screen.getByLabelText('Live values'));

describe('LabView (built from the lab spec)', () => {
  it('renders the lab with live values from the model', () => {
    render(<LabView spec={spec} lab={lab} initialTab="play" />);
    expect(screen.getByRole('heading', { name: 'A cell and its load' })).toBeTruthy();
    expect(values().getByText('1.00 A')).toBeTruthy();
    expect(values().getByText('5.00 V')).toBeTruthy();
  });

  it('moving the load slider updates the current and the terminal voltage', () => {
    render(<LabView spec={spec} lab={lab} initialTab="play" />);
    setSlider(/load/i, 11);
    expect(values().getByText('0.50 A')).toBeTruthy();
    expect(values().getByText('5.50 V')).toBeTruthy();
  });

  it('toggles play and pause', () => {
    render(<LabView spec={spec} lab={lab} initialTab="play" />);
    fireEvent.click(screen.getByRole('button', { name: /^play$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^pause$/i }));
    expect(screen.getByRole('button', { name: /^play$/i })).toBeTruthy();
  });

  it('switching mode changes what the picture shows', () => {
    render(<LabView spec={spec} lab={lab} initialTab="play" />);
    const numbers = screen.getByRole('button', { name: /with numbers/i });
    expect(numbers.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(numbers);
    expect(numbers.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('img', { name: /with numbers mode/i })).toBeTruthy();
  });

  it('a slider moves by its step with ArrowRight and announces the new value', () => {
    vi.useFakeTimers();
    render(<LabView spec={spec} lab={lab} initialTab="play" />);
    const emf = screen.getByRole('slider', { name: /emf/i });
    const live = screen.getByTestId('lab-announcer');
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.textContent).toBe('');
    act(() => {
      fireEvent.keyDown(emf, { key: 'ArrowRight' });
    });
    expect((emf as HTMLInputElement).value).toBe('6.5');
    expect(live.textContent).toContain('I = 1.08 A');
    // A second change inside the same second waits, so the region speaks at most once a second.
    act(() => {
      fireEvent.keyDown(emf, { key: 'ArrowRight' });
    });
    expect(live.textContent).toContain('I = 1.08 A');
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(live.textContent).toContain('I = 1.17 A');
  });

  it('Home and End jump a slider to its ends', () => {
    render(<LabView spec={spec} lab={lab} initialTab="play" />);
    const load = screen.getByRole('slider', { name: /load/i }) as HTMLInputElement;
    act(() => {
      fireEvent.keyDown(load, { key: 'End' });
    });
    expect(load.value).toBe('20');
    act(() => {
      fireEvent.keyDown(load, { key: 'Home' });
    });
    expect(load.value).toBe('1');
  });

  it('Watch steps through the narration and sets the lab for each step', () => {
    render(<LabView spec={spec} lab={lab} initialTab="watch" />);
    expect(screen.getByText(/step 1 of 2/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText(/step 2 of 2/i)).toBeTruthy();
    // Step 2 sets the load to 2 Ω: I = 6 / (2 + 1) = 2 A.
    expect(values().getByText('2.00 A')).toBeTruthy();
    expect(screen.getByRole('button', { name: /with numbers/i }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /^back$/i }));
    expect(values().getByText('1.00 A')).toBeTruthy();
  });

  it('shows the exam form beside the picture', () => {
    render(<LabView spec={spec} lab={lab} initialTab="play" />);
    const exam = screen.getByRole('region', { name: /exam form/i });
    expect(within(exam).getByText('Current')).toBeTruthy();
    expect(within(exam).getByText('Terminal voltage')).toBeTruthy();
  });

  it('the Watch, Play and Activities tabs move with the arrow keys', () => {
    render(<LabView spec={spec} lab={lab} initialTab="watch" />);
    const watch = screen.getByRole('tab', { name: 'Watch' });
    expect(watch.getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(watch, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'Play' }).getAttribute('aria-selected')).toBe('true');
  });

  it('passes reduced motion to the renderer', () => {
    const inputs: RenderInput[] = [];
    const renderer = { ...lab.renderer, draw: (_ctx: unknown, _layout: unknown, input: RenderInput) => void inputs.push(input) };
    const getContext = HTMLCanvasElement.prototype.getContext;
    const width = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
    HTMLCanvasElement.prototype.getContext = (() => ({ setTransform() {} })) as unknown as typeof getContext;
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 360 });
    try {
      render(<LabView spec={spec} lab={{ ...lab, renderer }} initialTab="play" />);
      expect(inputs.length).toBeGreaterThan(0);
      expect(inputs.at(-1)!.reducedMotion).toBe(true);
      expect([...inputs.at(-1)!.layers]).toEqual(['cells']);
    } finally {
      HTMLCanvasElement.prototype.getContext = getContext;
      if (width) Object.defineProperty(HTMLElement.prototype, 'clientWidth', width);
    }
  });
});
