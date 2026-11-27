import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACK_RULES, validatePack } from '@centum/content-schema';
import { checkLab } from '@centum/lab';
import { dcCircuitModel } from '@centum/physics-models';
import { buildQuestion, runHarness } from '@centum/generators';
import { describe, expect, it } from 'vitest';
import { FIXTURE_CHAPTERS, FIXTURE_RULES } from './fixtures';
import { coverageGaps } from './coverage';
import { templateHashes } from './hash';
import { CHAPTERS } from './registry';
import { STAGED } from './staged';

const here = dirname(fileURLToPath(import.meta.url));
const pins = JSON.parse(readFileSync(join(here, '..', 'content-hash.json'), 'utf8')) as Record<string, string>;

const REAL = [...CHAPTERS, ...STAGED.filter((s) => !CHAPTERS.some((c) => c.id === s.id))];
const LAB_MODELS = { dccircuit: dcCircuitModel } as const;

describe('real chapters (registered and staged)', () => {
  it.each(REAL.map((c) => [c.id, c] as const))('%s validates with the full pack rules', async (_id, entry) => {
    const result = validatePack((await entry.load()).pack);
    expect(result.ok ? [] : result.errors).toEqual([]);
  });

  it.each(REAL.map((c) => [c.id, c] as const))('%s labs pass every integrity check (predictions measured, challenges reachable)', async (_id, entry) => {
    const { pack } = await entry.load();
    for (const lab of pack.labs) {
      const model = LAB_MODELS[lab.simulation.model as keyof typeof LAB_MODELS];
      expect(model, `${lab.id}: no model ${lab.simulation.model}`).toBeDefined();
      expect(checkLab(lab, model), lab.id).toEqual([]);
    }
  });

  it.each(REAL.map((c) => [c.id, c] as const))('%s templates pass the harness at 300 seeds', async (_id, entry) => {
    const { templates } = await entry.load();
    expect(runHarness(templates, { seeds: 300 }).issues).toEqual([]);
  });

  it.each(REAL.map((c) => [c.id, c] as const))('%s: every misconceptionId names a misconception of the question’s own concept (§11.2)', async (_id, entry) => {
    const { pack, templates } = await entry.load();
    const ids = new Map(pack.concepts.map((c) => [c.id, new Set(c.misconceptions.map((m) => m.id))]));
    const questions = [
      ...pack.handwritten,
      ...pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : []))),
      ...templates.flatMap((t) => Array.from({ length: 40 }, (_, i) => i + 1).flatMap((seed) => {
        try {
          return [buildQuestion(t, seed).question];
        } catch {
          return [];
        }
      })),
    ];
    const bad = questions.flatMap((q) => ('errors' in q ? q.errors : []).filter((e) => !ids.get(q.conceptId)?.has(e.misconceptionId)).map((e) => `${q.id}: ${e.misconceptionId}`));
    expect([...new Set(bad)]).toEqual([]);
  });

  it.each(REAL.map((c) => [c.id, c] as const))('%s lists every CBSE content line', async (_id, entry) => {
    expect(coverageGaps((await entry.load()).pack)).toEqual([]);
  });
});

describe('phy12-03 generators (plan 1C Task 10)', () => {
  it('has every planned template, each with a unique id', async () => {
    const { templates } = await import('./phy12-03');
    const names = templates.map((t) => t.id.replace('phy12-03.', ''));
    expect(new Set(names).size).toBe(names.length);
    for (const name of ['charge-time', 'electron-count', 'ohm-v-ir', 'wire-resistance', 'stretched-wire', 'conductivity', 'drift-speed', 'mobility', 'relaxation-time', 'drift-change', 'temp-resistance', 'temp-alpha', 'temp-find-t', 'power-v2r', 'energy-cost', 'bulbs-series', 'heater-voltage', 'line-loss', 'terminal-voltage', 'internal-resistance', 'charging', 'max-power', 'cells-series', 'cells-parallel', 'cell-reversed', 'mixed-grouping', 'junction', 'loop-two-cells', 'two-loop', 'potential-difference', 'bridge-unknown', 'bridge-balanced', 'bridge-current', 'metre-bridge', 'series-parallel', 'mixed-network']) {
      expect(names, name).toContain(name);
    }
  });

  it('entrance extras never carry cbse12', async () => {
    const { templates } = await import('./phy12-03');
    for (const t of templates.filter((x) => x.learningStage === 'entrance')) expect(t.exams, t.id).not.toContain('cbse12');
  });
});

describe('content', () => {
  it('the production registry is empty in Phase 1B', () => {
    expect(CHAPTERS).toHaveLength(0);
  });

  it.each(FIXTURE_CHAPTERS.map((c) => [c.id, c] as const))('fixture %s validates with relaxed rules', async (_id, entry) => {
    const { pack } = await entry.load();
    const result = validatePack(pack, FIXTURE_RULES);
    expect(result.ok ? [] : result.errors).toEqual([]);
    expect(FIXTURE_RULES.minConcepts).toBeLessThan(PACK_RULES.minConcepts);
  });

  it.each(FIXTURE_CHAPTERS.map((c) => [c.id, c] as const))('fixture %s templates pass the harness at 300 seeds', async (_id, entry) => {
    const { templates } = await entry.load();
    expect(runHarness(templates, { seeds: 300 }).issues).toEqual([]);
  });

  it.each(FIXTURE_CHAPTERS.map((c) => [c.id, c] as const))('fixture %s ladder template ids and hand-written ids resolve', async (_id, entry) => {
    const { pack, templates } = await entry.load();
    const templateIds = new Set(templates.map((t) => t.id));
    const hwIds = new Set(pack.handwritten.map((q) => q.id));
    for (const level of pack.ladder) {
      for (const id of level.source.templateIds ?? []) expect(templateIds.has(id), `${level.id} → ${id}`).toBe(true);
      for (const id of level.source.handwrittenIds ?? []) expect(hwIds.has(id), `${level.id} → ${id}`).toBe(true);
    }
  });

  it('fixture packs carry the centum-fixture marker that the production leak guard looks for', async () => {
    for (const entry of FIXTURE_CHAPTERS) expect(JSON.stringify((await entry.load()).pack)).toContain('centum-fixture');
  });

  it('every registered chapter lists every CBSE content line of its chapter (master prompt §5.3)', async () => {
    for (const entry of CHAPTERS) expect(coverageGaps((await entry.load()).pack), entry.id).toEqual([]);
  });

  it('released templates still match their pinned hash', async () => {
    const all = [...REAL, ...FIXTURE_CHAPTERS];
    const current = await templateHashes(all);
    expect(Object.keys(pins).length, 'run pnpm content:hash to create the pins').toBeGreaterThan(0);
    for (const [key, hash] of Object.entries(pins)) {
      if (key in current) expect(current[key], `content changed for ${key}; bump version and run content:hash`).toBe(hash);
      else {
        const [id, version] = key.split('@');
        const newer = Object.keys(current).some((k) => k.startsWith(`${id}@`) && Number(k.split('@')[1]) > Number(version));
        expect(newer, `${key} disappeared without a higher version`).toBe(true);
      }
    }
  });
});

describe('hand-written and lesson-check questions', () => {
  it.each(FIXTURE_CHAPTERS.map((c) => [c.id, c] as const))('fixture %s hand-written and lesson-check questions pass the question rules', async (_id, entry) => {
    const { checkQuestion } = await import('@centum/generators');
    const { pack } = await entry.load();
    const questions = [...pack.handwritten, ...pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])))];
    expect(questions.flatMap((q) => checkQuestion(q))).toEqual([]);
  });
});
