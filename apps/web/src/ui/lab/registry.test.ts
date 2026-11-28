import { describe, expect, it } from 'vitest';
import { LAB_MODELS } from './registry';

describe('LAB_MODELS', () => {
  it('registers the circuit lab and the two optics labs (plan 2A Task 1)', () => {
    expect(Object.keys(LAB_MODELS).sort()).toEqual(['dccircuit', 'rayoptics', 'waveoptics']);
  });

  it.each(Object.keys(LAB_MODELS))('%s loads a model and a renderer of that id', async (id) => {
    const lab = await LAB_MODELS[id]!();
    expect(lab.model.id).toBe(id);
    expect(lab.renderer.id).toBe(id);
  });
});
