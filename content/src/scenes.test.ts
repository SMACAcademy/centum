import { CURVE_SCENES, LEVEL_SCENES, type Figure, type Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from './registry';

/**
 * Scenes that no registered chapter needs to use, each with its reason. A scene drawn for one chapter but never
 * placed in it is a gap a learner meets (plan 2D final review: the photocurrent graphs were drawn but never shown).
 */
const UNUSED_ALLOWED: Record<string, string> = {};

/** Every figure a question shows: with its prompt, and in its model answer. */
function questionFigures(q: Question): Figure[] {
  const out: Figure[] = q.figure ? [q.figure] : [];
  if (q.kind === 'long') for (const step of q.model) if (step.figure) out.push(step.figure);
  return out;
}

async function usedScenes(): Promise<Set<string>> {
  const used = new Set<string>();
  const note = (f: Figure) => {
    if (f.type === 'curve' || f.type === 'levels') used.add(`${f.type}:${f.scene}`);
  };
  for (const entry of CHAPTERS) {
    const { pack, templates } = await entry.load();
    for (const lesson of pack.lessons) {
      for (const block of lesson.blocks) {
        if (block.type === 'figure') note(block.figure);
        if (block.type === 'check') questionFigures(block.question).forEach(note);
      }
    }
    for (const q of pack.handwritten) questionFigures(q).forEach(note);
    for (const t of templates) {
      for (let seed = 1; seed <= 20; seed++) {
        try {
          questionFigures(buildQuestion(t, seed).question).forEach(note);
        } catch {
          // A seed the template rejects draws nothing.
        }
      }
    }
  }
  return used;
}

describe('figure scenes', () => {
  it('every declared curve and levels scene is used by some registered chapter (or listed with a reason)', async () => {
    const used = await usedScenes();
    const declared = [...Object.keys(CURVE_SCENES).map((s) => `curve:${s}`), ...Object.keys(LEVEL_SCENES).map((s) => `levels:${s}`)];
    expect(declared.filter((s) => !used.has(s) && !Object.hasOwn(UNUSED_ALLOWED, s))).toEqual([]);
  });
});
