import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACK_RULES, validatePack, type Question } from '@centum/content-schema';
import { checkLab } from '@centum/lab/spec';
import {
  acCircuitModel,
  capacitorModel,
  cmassModel,
  collisionModel,
  dcCircuitModel,
  efieldModel,
  energyModel,
  flowModel,
  fluidsModel,
  forcesModel,
  gasboxModel,
  gasprocessModel,
  heatengineModel,
  moleculesModel,
  pendulumModel,
  heatflowModel,
  hydrogenModel,
  inductionModel,
  kinematicsModel,
  lorentzModel,
  magMatterModel,
  materialsModel,
  moduliModel,
  nucleusModel,
  orbitFieldModel,
  orbitsModel,
  photoelectricModel,
  projectileModel,
  pulleysModel,
  rayOpticsModel,
  relmotionModel,
  rollingModel,
  rotationModel,
  semiconductorModel,
  soundModel,
  springModel,
  thermalModel,
  vectorModel,
  waveOpticsModel,
  waveModel,
} from '@centum/physics-models';
import { buildQuestion, runHarness } from '@centum/generators';
import { levelTemplates, planSession } from '@centum/learning';
import { describe, expect, it } from 'vitest';
import { FIXTURE_CHAPTERS } from './fixtures';
import { FIXTURE_RULES } from './fixtures/rules';
import { coverageGaps } from './coverage';
import { SHARES, shareOf } from './harness/share';
import { templateHashes } from './hash';
import { CHAPTERS } from './registry';
import { STAGED } from './staged';

const here = dirname(fileURLToPath(import.meta.url));
const pins = JSON.parse(readFileSync(join(here, '..', 'content-hash.json'), 'utf8')) as Record<string, string>;

const REAL = [...CHAPTERS, ...STAGED.filter((s) => !CHAPTERS.some((c) => c.id === s.id))];
const LAB_MODELS = {
  dccircuit: dcCircuitModel,
  rayoptics: rayOpticsModel,
  waveoptics: waveOpticsModel,
  lorentz: lorentzModel,
  magmatter: magMatterModel,
  induction: inductionModel,
  accircuit: acCircuitModel,
  efield: efieldModel,
  capacitor: capacitorModel,
  photoelectric: photoelectricModel,
  hydrogen: hydrogenModel,
  nucleus: nucleusModel,
  semiconductor: semiconductorModel,
  projectile: projectileModel,
  relmotion: relmotionModel,
  'vector-2d': vectorModel,
  'kinematics-1d': kinematicsModel,
  'forces-block': forcesModel,
  pulleys: pulleysModel,
  'energy-track': energyModel,
  collisions: collisionModel,
  cmass: cmassModel,
  rotation: rotationModel,
  rolling: rollingModel,
  orbits: orbitsModel,
  orbitfield: orbitFieldModel,
  materials: materialsModel,
  moduli: moduliModel,
  fluids: fluidsModel,
  flow: flowModel,
  thermal: thermalModel,
  heatflow: heatflowModel,
  gasprocess: gasprocessModel,
  heatengine: heatengineModel,
  gasbox: gasboxModel,
  spring: springModel,
  pendulum: pendulumModel,
  wave: waveModel,
  sound: soundModel,
  molecules: moleculesModel,
} as const;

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

  it('every chapter’s generators are in one share of the 300-seed test, and every share has its file (content/src/harness)', () => {
    const shares = Array.from({ length: SHARES }, (_, i) => i + 1);
    expect(shares.flatMap((k) => shareOf(k).map((c) => c.id)).sort()).toEqual(REAL.map((c) => c.id).sort());
    for (const k of shares) expect(readFileSync(join(here, 'harness', `share${k}.test.ts`), 'utf8')).toContain(`testShare(${k});`);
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

  // Plan 2C: chapters authored in parallel guessed each other's concept ids, and nothing checked the guesses.
  it('every buildsOn link names a real concept, in its own chapter or another real one', async () => {
    const concepts = new Map<string, Set<string>>();
    for (const entry of REAL) concepts.set(entry.id, new Set((await entry.load()).pack.concepts.map((c) => c.id)));
    const bad: string[] = [];
    for (const entry of REAL) {
      for (const concept of (await entry.load()).pack.concepts) {
        for (const link of concept.buildsOn ?? []) {
          const [chapter, id] = link.includes(':') ? link.split(':') : [entry.id, link];
          if (!concepts.get(chapter!)?.has(id!)) bad.push(`${entry.id}:${concept.id} → ${link}`);
        }
      }
    }
    expect(bad).toEqual([]);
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

/** The board tag of a chapter's class: cbse11 for Class XI, cbse12 for Class XII (XI-3, 23 Dec). */
const boardTag = (entry: { classLevel: string }) => (entry.classLevel === 'XI' ? 'cbse11' : 'cbse12');

describe('real chapter ladders (plan 1C Task 11)', () => {
  it.each(REAL.map((c) => [c.id, c] as const))('%s: no CBSE level draws a template or question without its board tag', async (_id, entry) => {
    const { pack, templates } = await entry.load();
    const board = boardTag(entry);
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance')) {
      for (let attempt = 1; attempt <= 5; attempt++) {
        for (const q of planSession(pack, templates, level, 'learner', attempt).questions) expect(q.exams, `${level.id} → ${q.id}`).toContain(board);
      }
    }
  });

  it.each(REAL.map((c) => [c.id, c] as const))('%s: every item a CBSE level could ever draw carries its board tag (its whole pool, not samples)', async (_id, entry) => {
    const board = boardTag(entry);
    // Plan 2A: the XII-8 examiner found a level whose template list fell back to every template once its hand-written
    // list ran short. Sampling five sessions could miss that; this checks the pool itself.
    const { pack, templates } = await entry.load();
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      const handwritten = (level.source.handwrittenIds ?? []).map((id) => pack.handwritten.find((q) => q.id === id)!);
      for (const q of handwritten) expect(q.exams, `${level.id} → ${q.id}`).toContain(board);
      if (handwritten.length >= level.count) continue;
      for (const t of levelTemplates(level, templates)) expect(t.exams, `${level.id} → ${t.id}`).toContain(board);
    }
  });

  it.each(REAL.map((c) => [c.id, c] as const))('%s: every question level plans a full session for 20 learners', async (_id, entry) => {
    const { pack, templates } = await entry.load();
    for (const level of pack.ladder.filter((l) => l.count > 0)) {
      for (let i = 0; i < 20; i++) expect(planSession(pack, templates, level, `learner-${i}`, 1).questions, `${level.id} learner-${i}`).toHaveLength(level.count);
    }
  });

  it('phy12-03 checkpoint passes at 80% and always includes a numeric item and a transfer item (two-loop or cells-parallel)', async () => {
    const { pack, templates } = await import('./phy12-03');
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    expect(checkpoint.passMark).toBe(0.8);
    for (let i = 0; i < 20; i++) {
      const qs = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric')).toBe(true);
      expect(qs.some((q) => q.templateId === 'phy12-03.two-loop' || q.templateId === 'phy12-03.cells-parallel')).toBe(true);
    }
  });

  it('phy12-03 has 13 levels, with entrance form optional and a 45 s challenge', async () => {
    const { pack } = await import('./phy12-03');
    expect(pack.ladder.map((l) => l.kind)).toEqual(['discover', 'lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'checkpoint']);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')!.timerSeconds).toBe(45);
    expect(pack.handwritten.length).toBeGreaterThanOrEqual(24);
  });
});

describe('content', () => {
  it('the production registry holds only examined chapters: XII-3 (1C), XII-8 to XII-10 (2A), XII-4 to XII-7 (2B), XII-1 and XII-2 (2C), XII-11 to XII-14 (2D), XI-2 to XI-14 (23 Dec)', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['phy11-02', 'phy11-03', 'phy11-04', 'phy11-05', 'phy11-06', 'phy11-07', 'phy11-08', 'phy11-09', 'phy11-10', 'phy11-11', 'phy11-12', 'phy11-13', 'phy11-14', 'phy12-01', 'phy12-02', 'phy12-03', 'phy12-04', 'phy12-05', 'phy12-06', 'phy12-07', 'phy12-08', 'phy12-09', 'phy12-10', 'phy12-11', 'phy12-12', 'phy12-13', 'phy12-14']);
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

// Phase A Ruling 6: a hand-written item's exam tags follow its form. Long answers and derivation steps in order are
// board forms; an assertion–reason item is set by the board and by NEET, never by JEE. Items written for the entrance
// form (no cbse12, from an explicit entrance constant) keep their tags.
describe('hand-written exam tags follow the question form (Phase A Ruling 6)', () => {
  it.each(REAL.map((c) => [c.id, c] as const))('%s: a hand-written long or order item is tagged for the board only', async (_id, entry) => {
    const { pack } = await entry.load();
    const tag = boardTag(entry);
    const board = pack.handwritten.filter((q) => (q.kind === 'long' || q.kind === 'order') && q.exams.includes(tag));
    expect(board.filter((q) => q.exams.join() !== tag).map((q) => `${q.id}: ${q.exams.join()}`)).toEqual([]);
  });

  it.each(REAL.map((c) => [c.id, c] as const))('%s: a board AR item carries no JEE tag', async (_id, entry) => {
    const { pack } = await entry.load();
    const tag = boardTag(entry);
    const board = pack.handwritten.filter((q) => q.kind === 'ar' && q.exams.includes(tag));
    expect(board.filter((q) => q.exams.join() !== `${tag},neet`).map((q) => `${q.id}: ${q.exams.join()}`)).toEqual([]);
  });

  // Phase B (plan W5–W7): an integer item is set by JEE; Statement I/II and match items by NEET and JEE Main; a
  // multi-correct item by JEE Advanced; a case study by the board.
  const NEW_KIND_TAGS: Partial<Record<Question['kind'], readonly string[]>> = {
    integer: ['jee-main', 'jee-adv'],
    statements: ['neet', 'jee-main'],
    match: ['neet', 'jee-main'],
    multi: ['jee-adv'],
  };
  const newKindProblems = (questions: Question[]) => [
    ...questions.flatMap((q) => {
      const allowed = NEW_KIND_TAGS[q.kind];
      return allowed && q.exams.some((e) => !allowed.includes(e)) ? [`${q.id} (${q.kind}): ${q.exams.join()}`] : [];
    }),
    ...questions.filter((q) => q.case && !q.exams.some((e) => e === 'cbse11' || e === 'cbse12')).map((q) => `${q.id} (case ${q.case!.id}): ${q.exams.join()}`),
  ];

  it.each([...REAL, ...FIXTURE_CHAPTERS].map((c) => [c.id, c] as const))('%s: a new-kind item carries only its form’s exam tags, and a case study a board tag', async (_id, entry) => {
    const { pack } = await entry.load();
    expect(newKindProblems(pack.handwritten)).toEqual([]);
  });

  it('the new-kind tag rule refuses a board tag on an integer item and a case study with no board tag', async () => {
    const { pack } = await FIXTURE_CHAPTERS[0]!.load();
    const integer = pack.handwritten.find((q) => q.kind === 'integer')!;
    const study = pack.handwritten.find((q) => q.case)!;
    expect(newKindProblems([{ ...integer, exams: ['cbse12', 'jee-main'] }, { ...study, exams: ['neet'] }])).toHaveLength(2);
  });
});

// Phase A Ruling 10: a question may point at a picture only when it carries one. hw:phy12-04:02 named a diagram of a
// wire with ⊙ that no scene draws; it now describes the set-up in words.
describe('no question refers to a diagram it does not show (Phase A Ruling 10)', () => {
  const POINTS_AT_PICTURE = /diagram shows|the diagram|the figure/i;
  const shownText = (q: Question) =>
    [
      q.prompt,
      ...(q.case ? [q.case.text] : []),
      ...(q.kind === 'ar' ? [q.assertion, q.reason] : []),
      ...(q.kind === 'statements' ? q.statements : []),
      ...(q.kind === 'mcq' || q.kind === 'multi' ? q.options.map((o) => o.text) : []),
      ...(q.kind === 'match' ? [...q.listI, ...q.listII].map((i) => i.text) : []),
    ].join('\n');
  // A case study's figure is drawn above the prompt, so it counts as shown.
  const hasFigure = (q: Question) => Boolean(q.figure ?? q.case?.figure);

  it.each(REAL.map((c) => [c.id, c] as const))('%s: no hand-written prompt or lesson check names a diagram unless the item has a figure', async (_id, entry) => {
    const { pack } = await entry.load();
    // A lesson check may point at the figure block just above it (chk:phy12-07:04 does), so that counts as shown.
    const checks = pack.lessons.flatMap((l) => l.blocks.flatMap((b, i) => (b.type === 'check' ? [{ q: b.question, shown: l.blocks[i - 1]?.type === 'figure' }] : [])));
    const items = [...pack.handwritten.map((q) => ({ q, shown: false })), ...checks];
    expect(items.filter(({ q, shown }) => !hasFigure(q) && !shown && POINTS_AT_PICTURE.test(shownText(q))).map(({ q }) => q.id)).toEqual([]);
  });
});
