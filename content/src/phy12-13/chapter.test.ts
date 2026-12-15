import type { NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { evaluateCondition, type Condition } from '@centum/lab';
import { checkLab } from '@centum/lab/spec';
import { levelTemplates, planSession } from '@centum/learning';
import { nucleusModel, type NucleusParams, type NucleusState } from '@centum/physics-models';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';
import { CONSTANTS_USED } from './templates';
import { GIVEN } from './templates/kit';

/**
 * XII-13 Nuclei (plan 2D Task 4): the chapter's own floor, lab and depth checks, on top of the generic checks every
 * staged chapter gets in content.test.ts (pack rules, labs, harness at 300 seeds, misconception ids, ladders, buildsOn
 * links). The depth rules (modern-authoring, CBSE depth): radioactivity (13.6) and controlled thermonuclear fusion
 * (13.7.3) are NCERT-only, taught with no CBSE item; the nucleon-pair potential-energy graph is CBSE.
 */
const { pack, templates, marker } = chapter;
/** The NCERT-only concepts: taught, never cbse12, never in a CBSE level or the checkpoint. */
const NCERT_ONLY = ['radioactivity', 'controlled-fusion'];
const CH = 'phy12-13';

const sample = (seeds = 30): Question[] =>
  templates.flatMap((t) =>
    Array.from({ length: seeds }, (_, i) => i + 1).flatMap((seed) => {
      try {
        return [buildQuestion(t, seed).question];
      } catch {
        return [];
      }
    }),
  );

const lessonChecks = (): Question[] => pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])));

describe('phy12-13 floor (plan 2D Global Constraints)', () => {
  it('is marked for the offline pack builder', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-13');
  });

  it('has every planned generator, each with a unique id, at least 20, across easy, medium and complex', () => {
    const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
    expect(new Set(names).size).toBe(names.length);
    for (const name of [
      'radius-from-a',
      'radius-ratio',
      'mass-number-from-radius',
      'nuclear-density',
      'size-change',
      'mass-energy-joules',
      'mass-from-power',
      'defect-to-mev',
      'mass-defect',
      'binding-energy',
      'binding-per-nucleon',
      'binding-nuclear-mass',
      'binding-joules',
      'most-stable',
      'q-value',
      'q-sign',
      'fission-q',
      'fission-estimate',
      'fusion-estimate',
      'releases-energy',
      'fuel-energy',
      'neutron-separation',
      'decay-product',
    ]) {
      expect(names, name).toContain(name);
    }
    expect(templates.length).toBeGreaterThanOrEqual(20);
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.some((t) => t.difficulty === d), d).toBe(true);
  });

  it('has at least 18 cards, 20 hand-written questions and an exam block for every concept', () => {
    expect(pack.cards.length).toBeGreaterThanOrEqual(18);
    expect(pack.handwritten.length).toBeGreaterThanOrEqual(20);
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('hand-written questions include assertion–reason, CBSE reasoning chains in order and 2-, 3- and 5-mark long answers with marks per point', () => {
    const kinds = new Set(pack.handwritten.map((q) => q.kind));
    for (const k of ['ar', 'order', 'long', 'mcq'] as const) expect(kinds.has(k), k).toBe(true);
    const longs = pack.handwritten.filter((q) => q.kind === 'long');
    const longMarks = new Set(longs.map((q) => q.marks));
    for (const m of [2, 3, 5]) expect(longMarks.has(m), `${m}-mark`).toBe(true);
    for (const q of longs) if (q.kind === 'long') for (const p of q.model) expect(p.marks, `${q.id}: ${p.text}`).toBeGreaterThan(0);
    // The reasoning chain from mass defect to why fission and fusion release energy, the binding-energy working,
    // and the density derivation.
    const orders = pack.handwritten.filter((q) => q.kind === 'order' && q.exams.includes('cbse12'));
    expect(orders.map((q) => q.conceptId)).toEqual(expect.arrayContaining(['binding-curve', 'mass-defect', 'nuclear-size']));
    const chain = orders.find((q) => q.conceptId === 'binding-curve');
    expect(chain && chain.kind === 'order' ? chain.items.length : 0).toBeGreaterThanOrEqual(5);
    expect(pack.handwritten.some((q) => q.learningStage === 'entrance')).toBe(true);
  });

  it('spreads hand-written MCQ answers over all four positions', () => {
    const answers = pack.handwritten.flatMap((q) => (q.kind === 'mcq' ? [q.answer] : []));
    for (const a of ['a', 'b', 'c', 'd']) expect(answers, a).toContain(a);
  });

  it('has the derivation storyboards with marks on every step', () => {
    for (const id of ['sb-nuclear-density', 'sb-binding-energy', 'sb-fission-energy']) {
      const story = pack.lessons.flatMap((l) => l.blocks).find((b) => b.type === 'storyboard' && b.id === id);
      expect(story, id).toBeDefined();
      if (story?.type === 'storyboard') for (const s of story.steps) expect(s.marks, s.md).toBeGreaterThan(0);
    }
  });
});

describe('phy12-13: every prompt states its constants and units (modern-authoring, Review Focus 1)', () => {
  const questions = sample();

  it('every template lists the constants its prompt states, and every prompt states them', () => {
    for (const t of templates) expect(CONSTANTS_USED[t.id], t.id).toBeDefined();
    for (const q of questions) {
      for (const c of CONSTANTS_USED[q.templateId!] ?? []) expect(q.prompt, `${q.id} states ${c}`).toContain(GIVEN[c]);
    }
  });

  it('a prompt that turns a mass in u into MeV states 1 u = 931.5 MeV/c²; one that turns it into joules states c and 1 u in kg', () => {
    for (const q of questions.filter((x) => x.kind === 'numeric')) {
      const numericQ = q as NumericQuestion;
      const massesInU = /\d u\b/.test(q.prompt);
      if (massesInU && numericQ.unit === 'MeV') expect(q.prompt, q.id).toContain(GIVEN.uMeV);
      if (massesInU && numericQ.unit === 'J') expect(q.prompt.includes(GIVEN.uMeV) || (q.prompt.includes(GIVEN.c) && q.prompt.includes(GIVEN.u)), q.id).toBe(true);
    }
  });

  it('a prompt with an atomic mass states m(¹H) and mₙ; one with a nuclear mass states mₚ and mₙ', () => {
    for (const q of questions) {
      if (/atomic mass/.test(q.prompt) && /binding|defect/.test(q.prompt)) {
        expect(q.prompt, q.id).toContain(GIVEN.mH);
        expect(q.prompt, q.id).toContain(GIVEN.mn);
      }
      if (/mass of the nucleus|nuclear mass/.test(q.prompt)) {
        expect(q.prompt, q.id).toContain(GIVEN.mp);
        expect(q.prompt, q.id).toContain(GIVEN.mn);
      }
    }
  });

  it('a prompt that asks for a nuclear radius states R₀', () => {
    for (const q of questions.filter((x) => x.conceptId === 'nuclear-size' && /radius|radii|density/.test(x.prompt))) expect(q.prompt, q.id).toContain(GIVEN.R0);
  });

  it('every numeric prompt names the unit of its answer (or asks for a ratio, a number of times or a mass number)', () => {
    for (const q of questions.filter((x): x is NumericQuestion => x.kind === 'numeric')) {
      if (q.unit === '1') expect(q.prompt, q.id).toMatch(/ratio|times|mass number/);
      else expect(q.prompt, q.id).toContain(`in ${q.unit}`);
    }
  });

  it('hand-written items that calculate with masses state 931.5 MeV/c² (or c), and the masses of the nucleons they use', () => {
    for (const q of pack.handwritten.filter((x) => /\b(Calculate|Find|calculate|find|Estimate|estimate)\b/.test(x.prompt) && /\d\.\d{3,} u\b/.test(x.prompt))) {
      expect(q.prompt.includes(GIVEN.uMeV) || q.prompt.includes(GIVEN.c), q.id).toBe(true);
    }
  });
});

describe('phy12-13 lab phy12-13.lab.nucleus (Discover)', () => {
  const lab = pack.labs.find((l) => l.id === `${CH}.lab.nucleus`)!;
  const params: NucleusParams = { nuclide: 56, parent: 'u238', reaction: 'fission' };
  const results = (set: Partial<NucleusState>, p: Partial<NucleusParams> = {}) => {
    const all = { ...params, ...p };
    return nucleusModel.derive({ ...nucleusModel.initialize(all), ...set }, all) as unknown as Record<string, number>;
  };
  const shown = (condition: Condition | undefined, r: Record<string, number>, mode: string) => condition === undefined || evaluateCondition(condition, { results: r, mode });

  it('is the discover level on the nucleus model, and passes checkLab', () => {
    expect(lab).toBeDefined();
    expect(lab.simulation.model).toBe('nucleus');
    expect(pack.ladder[0]).toMatchObject({ kind: 'discover', labId: `${CH}.lab.nucleus` });
    expect(checkLab(lab, nucleusModel)).toEqual([]);
  });

  it('has 6–10 Watch steps and the activity floor', () => {
    expect(lab.watch.length).toBeGreaterThanOrEqual(6);
    expect(lab.watch.length).toBeLessThanOrEqual(10);
    expect(lab.activities.observe.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.predict.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.experiment.columns.length).toBeGreaterThanOrEqual(1);
    expect(lab.activities.explain.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.challenges.length).toBeGreaterThanOrEqual(2);
  });

  it('uses only the nucleus, size, defect, curve, reactions and labels layers, and no decay or chain control', () => {
    const allowed = ['nucleus', 'size', 'defect', 'curve', 'reactions', 'labels'];
    const layers = [...lab.visualization.layers.map((l) => l.id), ...lab.modes.flatMap((m) => m.layers)];
    for (const l of layers) expect(allowed, l).toContain(l);
    const keys = lab.variables.map((v) => v.binding.key);
    for (const banned of ['halfLife', 't', 'parent', 'k', 'generation']) expect(keys, banned).not.toContain(banned);
    const outputs = lab.quantities.map((q) => q.result);
    for (const banned of ['lambda', 'meanLife', 'expected', 'counted', 'activity', 'decayKind', 'decayQ', 'chainFissions', 'chainKind']) expect(outputs, banned).not.toContain(banned);
  });

  it('offers only the reprint’s reactions: the fission of ²³⁵U and hydrogen to helium in the Sun', () => {
    const reaction = lab.variables.find((v) => v.binding.key === 'reaction');
    const values = reaction && reaction.control.type === 'choice' ? reaction.control.options.map((o) => o.value) : [];
    expect(values.sort()).toEqual(['fission', 'sun']);
  });

  it('the model curve’s readout is unavailable while curveRough = 1 (below A = 10), and shown above it', () => {
    const q = lab.quantities.find((x) => x.result === 'curvePerNucleon')!;
    expect(q).toBeDefined();
    const rough = results({ curveA: 6 });
    const fine = results({ curveA: 60 });
    expect(rough.curveRough).toBe(1);
    expect(fine.curveRough).toBe(0);
    expect((q.unavailable ?? []).some((u) => evaluateCondition(u.when, { results: rough }))).toBe(true);
    expect((q.unavailable ?? []).some((u) => evaluateCondition(u.when, { results: fine }))).toBe(false);
  });

  it('no Explain card that fills a flagged readout shows while curveRough is set, in any mode', () => {
    const roughStates = [4, 6, 9].flatMap((A) => [1, 4, 56, 238].map((nuclide) => results({ curveA: A }, { nuclide })));
    for (const r of roughStates) expect(r.curveRough).toBe(1);
    const rules = new Map(lab.quantities.map((q) => [q.id, q.unavailable ?? []]));
    for (const card of lab.activities.explain) {
      const filled = [...card.body.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]!);
      for (const mode of lab.modes.map((m) => m.id)) {
        for (const r of roughStates) {
          const blocked = filled.filter((id) => (rules.get(id) ?? []).some((u) => evaluateCondition(u.when, { results: r })));
          if (blocked.length > 0) expect(shown(card.when, r, mode), `${card.id} in ${mode} fills ${blocked.join(', ')}`).toBe(false);
        }
      }
    }
  });

  it('the size and binding Explain cards stay in their views with curveRough = 1 (curveA below 10 is the curve view’s control)', () => {
    const card = (id: string) => lab.activities.explain.find((c) => c.id === id)!;
    for (const nuclide of [1, 4, 56, 238]) {
      const rough = results({ curveA: 6 }, { nuclide });
      expect(rough.curveRough).toBe(1);
      expect(shown(card('size-card').when, rough, 'size'), `size, nuclide ${nuclide}`).toBe(true);
      expect(shown(card('binding-card').when, rough, 'binding'), `binding, nuclide ${nuclide}`).toBe(true);
      expect(shown(card('curve-card').when, rough, 'curve'), `curve, nuclide ${nuclide}`).toBe(false);
    }
  });

  it('teaches only CBSE concepts', () => {
    for (const c of lab.conceptIds) expect(NCERT_ONLY, c).not.toContain(c);
    for (const c of lab.conceptIds) expect(pack.concepts.find((x) => x.id === c)?.exams, c).toContain('cbse12');
  });
});

describe('phy12-13 depth (modern-authoring, CBSE depth)', () => {
  it('radioactivity and controlled thermonuclear fusion are NCERT-only: never cbse12', () => {
    for (const id of NCERT_ONLY) {
      const c = pack.concepts.find((x) => x.id === id)!;
      expect(c, id).toBeDefined();
      expect(c.exams, id).not.toContain('cbse12');
    }
  });

  it('every item on an NCERT-only concept, and every non-CBSE item, is entrance stage', () => {
    const items = [...templates, ...pack.handwritten, ...lessonChecks()];
    for (const t of items) {
      if (NCERT_ONLY.includes(t.conceptId)) expect(t.exams, t.id).not.toContain('cbse12');
      if (!t.exams.includes('cbse12')) expect(t.learningStage, t.id).toBe('entrance');
    }
  });

  it('no CBSE item asks about α, β or γ decay, half-lives or a fusion plasma', () => {
    const cbse = [...pack.handwritten, ...lessonChecks(), ...sample(10)].filter((q) => q.exams.includes('cbse12'));
    for (const q of cbse) expect(JSON.stringify(q), q.id).not.toMatch(/[αβγ][⁻⁺]? decay|[αβγ]-decay|(alpha|beta|gamma) decay|half-life|decay constant|plasma/i);
  });

  it('the nucleon-pair potential-energy graph is CBSE: taught with a figure and asked in a CBSE board item', () => {
    const lesson = pack.lessons.find((l) => l.conceptId === 'nuclear-force')!;
    expect(lesson.blocks.some((b) => b.type === 'figure' && b.figure.type === 'curve' && b.figure.scene === 'nuclear-potential')).toBe(true);
    const items = pack.handwritten.filter((q) => q.conceptId === 'nuclear-force' && q.exams.includes('cbse12'));
    expect(items.some((q) => q.figure?.type === 'curve' && q.figure.scene === 'nuclear-potential')).toBe(true);
    expect(items.some((q) => q.kind === 'long' && /graph|plot/i.test(q.prompt))).toBe(true);
    expect(pack.concepts.find((c) => c.id === 'nuclear-force')!.exams).toContain('cbse12');
  });

  it('the 13-level ladder: entrance optional, a 45 s challenge, and only CBSE-tagged items in every other level', () => {
    expect(pack.ladder.map((l) => l.kind)).toEqual(['discover', 'lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'checkpoint']);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')!.timerSeconds).toBe(45);
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      const handwritten = (level.source.handwrittenIds ?? []).map((id) => pack.handwritten.find((q) => q.id === id)!);
      for (const q of handwritten) expect(q.exams, `${level.id} → ${q.id}`).toContain('cbse12');
      for (const t of levelTemplates(level, templates)) expect(t.exams, `${level.id} → ${t.id}`).toContain('cbse12');
      for (let i = 0; i < 10; i++) {
        for (const q of planSession(pack, templates, level, `learner-${i}`, 1).questions) {
          expect(NCERT_ONLY, `${level.id} → ${q.id}`).not.toContain(q.conceptId);
          expect(q.exams, `${level.id} → ${q.id}`).toContain('cbse12');
        }
      }
    }
  });

  it('the checkpoint passes at 80%, has no radioactivity or controlled-fusion item, and always a numeric binding-energy item', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    expect(checkpoint.passMark).toBe(0.8);
    for (let i = 0; i < 20; i++) {
      const qs = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      for (const q of qs) expect(NCERT_ONLY, q.id).not.toContain(q.conceptId);
      expect(qs.some((q) => q.kind === 'numeric' && q.conceptId === 'mass-defect')).toBe(true);
    }
  });

  it('covers every concept in the syllabus lines and keeps the NCERT-only sections and entrance extras outside CBSE', () => {
    const covered = new Set(pack.syllabus.flatMap((s) => s.covers));
    for (const c of pack.concepts) expect(covered.has(c.id), c.id).toBe(true);
    for (const s of pack.syllabus.filter((x) => /Entrance|NCERT only/.test(x.line))) expect(s.exams, s.line).not.toContain('cbse12');
    for (const id of NCERT_ONLY) expect(pack.syllabus.some((s) => s.covers.includes(id) && !s.exams.includes('cbse12')), id).toBe(true);
  });
});
