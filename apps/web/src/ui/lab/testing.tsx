/** Helpers shared by the lab tests (never imported by app code). */
import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { ChapterPack, LabSpec } from '@centum/content-schema';
import { act, fireEvent, screen } from '@testing-library/react';
import { LAB_MODELS, type LabModule } from './registry';

export async function demo(): Promise<{ pack: ChapterPack; spec: LabSpec; lab: LabModule }> {
  const { pack } = await FIXTURE_CHAPTERS[0]!.load();
  const spec = pack.labs.find((l) => l.id === 'phy12-99.lab.demo')!;
  const lab = await LAB_MODELS[spec.simulation.model]!();
  return { pack, spec, lab };
}

/** jsdom has no canvas; the renderer has its own tests. */
export function stubCanvas() {
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
}

export function setSlider(name: RegExp, value: number) {
  act(() => {
    fireEvent.change(screen.getByRole('slider', { name }), { target: { value: String(value) } });
  });
}
