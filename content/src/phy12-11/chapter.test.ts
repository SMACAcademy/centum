import { curveParams, type CurveFigure, type Figure, type NumericQuestion, type Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { evaluateCondition, type Condition } from '@centum/lab';
import { checkLab } from '@centum/lab/spec';
import { levelTemplates, planSession } from '@centum/learning';
import { photoelectricModel, type PhotoelectricParams, type PhotoelectricState } from '@centum/physics-models';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';
import { CONSTANTS_USED } from './templates';
import { GIVEN } from './templates/kit';

/**
 * XII-11 Dual Nature of Radiation and Matter (plan 2D Task 4): the chapter's own floor, lab and depth checks, on top
 * of the generic checks every staged chapter gets in content.test.ts (pack rules, labs, harness at 300 seeds,
 * misconception ids, ladders, buildsOn links).
 */
const { pack, templates, marker } = chapter;
const ENTRANCE_CONCEPTS = ['radiation-pressure'];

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

describe('phy12-11 floor (plan 2D Global Constraints)', () => {
  it('is marked for the offline pack builder', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-11');
  });

  it('has every planned generator, each with a unique id, at least 20, across easy, medium and complex', () => {
    const names = templates.map((t) => t.id.replace('phy12-11.', ''));
    expect(new Set(names).size).toBe(names.length);
    for (const name of [
      'photon-energy-frequency',
      'photon-energy-wavelength',
      'photon-momentum',
      'photon-rate',
      'photon-wavelength',
      'photon-change',
      'electron-volt',
      'stopping-from-kmax',
      'kmax-from-stopping',
      'saturation-current',
      'photocurrent-change',
      'threshold-frequency',
      'threshold-wavelength',
      'kmax-from-light',
      'stopping-potential',
      'emission-check',
      'max-speed',
      'work-function-from-stopping',
      'wavelength-for-stopping',
      'threshold-from-speed',
      'planck-from-slope',
      'two-readings',
      'graph-stopping',
      'debroglie-electron',
      'debroglie-object',
      'debroglie-speed',
      'debroglie-voltage',
      'debroglie-kinetic',
      'debroglie-ratio',
      'debroglie-change',
      'photon-electron-energy',
      'light-force',
      'speed-ratio-work-function',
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

  it('hand-written questions include assertion–reason, CBSE derivations in order and 2-, 3- and 5-mark long answers with marks per point', () => {
    const kinds = new Set(pack.handwritten.map((q) => q.kind));
    for (const k of ['ar', 'order', 'long', 'mcq'] as const) expect(kinds.has(k), k).toBe(true);
    const longs = pack.handwritten.filter((q) => q.kind === 'long');
    const longMarks = new Set(longs.map((q) => q.marks));
    for (const m of [2, 3, 5]) expect(longMarks.has(m), `${m}-mark`).toBe(true);
    for (const q of longs) if (q.kind === 'long') for (const p of q.model) expect(p.marks, `${q.id}: ${p.text}`).toBeGreaterThan(0);
    // The two board derivations: Einstein's equation to the V₀–ν line, and λ of an electron through V.
    const orders = pack.handwritten.filter((q) => q.kind === 'order' && q.exams.includes('cbse12'));
    expect(orders.map((q) => q.conceptId)).toEqual(expect.arrayContaining(['stopping-line', 'debroglie-energy']));
    expect(pack.handwritten.some((q) => q.learningStage === 'entrance')).toBe(true);
  });

  it('spreads hand-written MCQ answers over all four positions', () => {
    const answers = pack.handwritten.flatMap((q) => (q.kind === 'mcq' ? [q.answer] : []));
    for (const a of ['a', 'b', 'c', 'd']) expect(answers, a).toContain(a);
  });

  it('has the two derivation storyboards with marks on every step', () => {
    for (const id of ['sb-stopping-line', 'sb-debroglie-voltage']) {
      const story = pack.lessons.flatMap((l) => l.blocks).find((b) => b.type === 'storyboard' && b.id === id);
      expect(story, id).toBeDefined();
      if (story?.type === 'storyboard') for (const s of story.steps) expect(s.marks, s.md).toBeGreaterThan(0);
    }
  });
});

describe('phy12-11: every prompt states its constants and units (modern-authoring, Review Focus 1)', () => {
  const questions = sample();

  it('every template lists the constants its prompt states, and every prompt states them', () => {
    for (const t of templates) expect(CONSTANTS_USED[t.id], t.id).toBeDefined();
    for (const q of questions) {
      for (const c of CONSTANTS_USED[q.templateId!] ?? []) expect(q.prompt, `${q.id} states ${c}`).toContain(GIVEN[c]);
    }
  });

  it('a numeric item on photons, the photoelectric equation or matter waves states h, unless its answer needs only e or c', () => {
    const NEED_H = ['photon', 'einstein-equation', 'matter-waves', 'debroglie-energy'];
    const NO_H = ['phy12-11.planck-from-slope', 'phy12-11.two-readings', 'phy12-11.light-force', 'phy12-11.debroglie-ratio', 'phy12-11.speed-ratio-work-function'];
    for (const t of templates.filter((x) => x.kind === 'numeric' && NEED_H.includes(x.conceptId) && !NO_H.includes(x.id))) {
      expect(CONSTANTS_USED[t.id], t.id).toContain('h');
    }
  });

  it('a prompt that mentions electronvolts and asks for (or gives) joules, hertz, metres or a speed states 1 eV in joules', () => {
    for (const q of questions.filter((x) => x.kind === 'numeric')) {
      const numericQ = q as NumericQuestion;
      const mixes = /\beV\b/.test(q.prompt) && (/\b(J|Hz|nm|m\/s)\b/.test(q.prompt) || ['J', 'Hz', 'nm', 'm/s', 'kg m/s'].includes(numericQ.unit));
      if (mixes) expect(q.prompt.includes(GIVEN.eV) || q.prompt.includes(GIVEN.e), q.id).toBe(true);
    }
  });

  it('an item about an electron’s speed or matter wave states the electron’s mass', () => {
    for (const q of questions.filter((x) => x.kind === 'numeric' && /electron/.test(x.prompt) && /(speed|wavelength)/.test(x.prompt) && ['matter-waves', 'debroglie-energy'].includes(x.conceptId))) {
      expect(q.prompt, q.id).toContain(GIVEN.me);
    }
  });

  it('every numeric prompt names the unit of its answer (or asks for a ratio or a count per second)', () => {
    for (const q of questions.filter((x): x is NumericQuestion => x.kind === 'numeric')) {
      if (q.unit === '1') expect(q.prompt, q.id).toMatch(/ratio|times/);
      else if (q.unit === 's⁻¹') expect(q.prompt, q.id).toMatch(/per second/);
      else expect(q.prompt, q.id).toContain(`in ${q.unit}`);
    }
  });

  it('hand-written items that calculate with photons, the equation or matter waves state h in the prompt', () => {
    const NEED_H = ['photon', 'einstein-equation', 'matter-waves', 'debroglie-energy'];
    for (const q of pack.handwritten.filter((x) => NEED_H.includes(x.conceptId) && /\b(Calculate|Find|calculate|find)\b/.test(x.prompt) && /\d/.test(x.prompt))) {
      expect(q.prompt, q.id).toContain(GIVEN.h);
    }
  });
});

describe('phy12-11 lab phy12-11.lab.photoelectric (Discover)', () => {
  const lab = pack.labs.find((l) => l.id === 'phy12-11.lab.photoelectric')!;
  const params: PhotoelectricParams = { metal: 'cs' };
  const results = (set: Partial<PhotoelectricState>, metal: PhotoelectricParams['metal'] = 'cs') => {
    const p = { ...params, metal };
    return photoelectricModel.derive({ ...photoelectricModel.initialize(p), ...set }, p) as unknown as Record<string, number>;
  };
  const shown = (condition: Condition | undefined, r: Record<string, number>, mode: string) => condition === undefined || evaluateCondition(condition, { results: r, mode });

  it('is the discover level on the photoelectric model, and passes checkLab', () => {
    expect(lab).toBeDefined();
    expect(lab.simulation.model).toBe('photoelectric');
    expect(pack.ladder[0]).toMatchObject({ kind: 'discover', labId: 'phy12-11.lab.photoelectric' });
    expect(checkLab(lab, photoelectricModel)).toEqual([]);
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

  it('uses none of the electron-gun or scattering views, nor their controls', () => {
    const layers = [...lab.visualization.layers.map((l) => l.id), ...lab.modes.flatMap((m) => m.layers)];
    for (const banned of ['gun', 'scatter']) expect(layers, banned).not.toContain(banned);
    const keys = lab.variables.map((v) => v.binding.key);
    for (const banned of ['accel', 'detector']) expect(keys, banned).not.toContain(banned);
    const outputs = lab.quantities.map((q) => q.result);
    for (const banned of ['hasPeak', 'peakAngle', 'peakHeight', 'detectorReading', 'gratingWavelength', 'electronWavelength', 'electronMomentum']) expect(outputs, banned).not.toContain(banned);
  });

  it('every flagged readout has an unavailable rule that fires when its flag is set (emits = 0, noElectrons = 1)', () => {
    const below = results({ wavelength: 700, power: 1 });
    const dark = results({ wavelength: 400, power: 0 });
    expect(below.emits).toBe(0);
    expect(dark.noElectrons).toBe(1);
    const flagged: Record<string, Record<string, number>[]> = { kMax: [below], stoppingPotential: [below], vMax: [below], collected: [below, dark] };
    for (const [id, states] of Object.entries(flagged)) {
      const q = lab.quantities.find((x) => x.result === id);
      if (!q) continue;
      for (const r of states) expect((q.unavailable ?? []).some((u) => evaluateCondition(u.when, { results: r })), `${id} unavailable`).toBe(true);
    }
    // Shown above the threshold with light on.
    const lit = results({ wavelength: 400, power: 1 });
    for (const id of Object.keys(flagged)) {
      const q = lab.quantities.find((x) => x.result === id);
      if (q) expect((q.unavailable ?? []).some((u) => evaluateCondition(u.when, { results: lit })), `${id} shown when lit`).toBe(false);
    }
    expect(lab.quantities.some((q) => q.result === 'stoppingPotential')).toBe(true);
  });

  it('no Explain card that fills a flagged readout shows while that readout is unavailable, in any mode', () => {
    const flaggedStates = [
      ...['cs', 'k', 'na', 'ca', 'cu', 'pt'].map((m) => results({ wavelength: 740, power: 1 }, m as PhotoelectricParams['metal'])),
      results({ wavelength: 400, power: 0 }),
      results({ wavelength: 200, power: 0, collector: -1 }),
    ];
    for (const r of flaggedStates) expect(r.emits === 0 || r.noElectrons === 1).toBe(true);
    const rules = new Map(lab.quantities.map((q) => [q.id, q.unavailable ?? []]));
    for (const card of lab.activities.explain) {
      const filled = [...card.body.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]!);
      for (const mode of lab.modes.map((m) => m.id)) {
        for (const r of flaggedStates) {
          const blocked = filled.filter((id) => (rules.get(id) ?? []).some((u) => evaluateCondition(u.when, { results: r })));
          if (blocked.length > 0) expect(shown(card.when, r, mode), `${card.id} in ${mode} fills ${blocked.join(', ')}`).toBe(false);
        }
      }
    }
  });

  it('a card with no flagged readout is not hidden just because no electrons leave (rulings-2-phy12-11 R2-04)', () => {
    const red = results({ wavelength: 700, power: 1 });
    expect(red.emits).toBe(0);
    const card = (id: string) => lab.activities.explain.find((c) => c.id === id)!;
    // Photons below the threshold are still photons: the photon card shows in the photons view with the light on.
    expect(shown(card('photon-card').when, red, 'photons')).toBe(true);
    expect(shown(card('photon-card').when, results({ wavelength: 700, power: 0 }), 'photons')).toBe(false);
    // What the lab simplifies is true in every state.
    for (const mode of lab.modes.map((m) => m.id)) expect(shown(card('simplified').when, red, mode), mode).toBe(true);
  });

  it('teaches only CBSE concepts', () => {
    for (const c of lab.conceptIds) expect(ENTRANCE_CONCEPTS, c).not.toContain(c);
  });
});

describe('phy12-11 depth (modern-authoring, CBSE depth)', () => {
  it('Davisson–Germer appears nowhere: not in the pack, the lab or any generated question', () => {
    const text = JSON.stringify(pack) + JSON.stringify(sample(10));
    expect(text).not.toMatch(/davisson|germer/i);
  });

  it('the force of light is Entrance only, for JEE Main and Advanced', () => {
    const c = pack.concepts.find((x) => x.id === 'radiation-pressure')!;
    expect(c.exams).toEqual(['jee-main', 'jee-adv']);
  });

  it('every item on an entrance concept, and every non-CBSE item, is entrance stage', () => {
    const items = [...templates, ...pack.handwritten];
    for (const t of items) {
      if (ENTRANCE_CONCEPTS.includes(t.conceptId)) expect(t.exams, t.id).not.toContain('cbse12');
      if (!t.exams.includes('cbse12')) expect(t.learningStage, t.id).toBe('entrance');
    }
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
          expect(ENTRANCE_CONCEPTS, `${level.id} → ${q.id}`).not.toContain(q.conceptId);
          expect(q.exams, `${level.id} → ${q.id}`).toContain('cbse12');
        }
      }
    }
  });

  it('the checkpoint passes at 80% and always has a numeric item on Einstein’s equation', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    expect(checkpoint.passMark).toBe(0.8);
    for (let i = 0; i < 20; i++) {
      const qs = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric' && q.conceptId === 'einstein-equation')).toBe(true);
    }
  });

  it('covers every concept in the syllabus lines and marks the entrance extras', () => {
    const covered = new Set(pack.syllabus.flatMap((s) => s.covers));
    for (const c of pack.concepts) expect(covered.has(c.id), c.id).toBe(true);
    for (const s of pack.syllabus.filter((x) => /Entrance/.test(x.line))) expect(s.exams, s.line).not.toContain('cbse12');
  });
});

describe('phy12-11 graphs (plan 2D final review: the photocurrent graphs were drawn but never shown)', () => {
  const curves = (figures: (Figure | undefined)[], scene: string) => figures.filter((f): f is CurveFigure => f?.type === 'curve' && f.scene === scene);
  const lessonFigures = (conceptId: string) => pack.lessons.find((l) => l.conceptId === conceptId)!.blocks.flatMap((b) => (b.type === 'figure' ? [b.figure] : []));
  const modelFigures = (k: number) => {
    const q = pack.handwritten.find((x) => x.id === `hw:phy12-11:${String(k).padStart(2, '0')}`)!;
    return q.kind === 'long' ? q.model.map((m) => m.figure) : [];
  };
  /** Two intensities: one −V₀ for both curves, the brighter (curve1) saturating higher. */
  const intensityRight = (f: CurveFigure) => {
    const p = curveParams(f);
    expect(f.labels.V0).toBe('−V₀');
    expect(p.Isat1!).toBeGreaterThan(p.Isat2!);
    expect(f.labels.curve1).toMatch(/higher intensity/);
    expect(f.labels.curve2).toMatch(/lower intensity/);
  };
  /** Two frequencies: one saturation current, the higher frequency (curve2) cut off at the larger |V₀|. */
  const frequencyRight = (f: CurveFigure) => {
    const p = curveParams(f);
    expect(p.V02!).toBeGreaterThan(p.V01!);
    expect(f.labels.Isat).toBeTruthy();
    expect(f.labels.curve2).toMatch(/ν₂ > ν₁/);
    expect(f.labels.curve1).toBe('ν₁');
  };

  it('the photocurrent lesson draws two intensities, and the frequency lesson two frequencies', () => {
    const a = curves(lessonFigures('photocurrent'), 'photocurrent-intensity');
    const b = curves(lessonFigures('frequency-effect'), 'photocurrent-frequency');
    expect(a).toHaveLength(1);
    expect(b).toHaveLength(1);
    intensityRight(a[0]!);
    frequencyRight(b[0]!);
    expect(pack.lessons.find((l) => l.conceptId === 'frequency-effect')!.blocks.find((x) => x.type === 'exam')!.md).not.toMatch(/for three frequencies/);
  });

  it('item 19’s model answer draws both photocurrent graphs, each beside its sketch point', () => {
    const figures = modelFigures(19);
    const a = curves(figures, 'photocurrent-intensity');
    const b = curves(figures, 'photocurrent-frequency');
    expect(a).toHaveLength(1);
    expect(b).toHaveLength(1);
    intensityRight(a[0]!);
    frequencyRight(b[0]!);
  });

  it('item 22’s model answer draws two parallel V₀–ν lines, the larger work function to the right', () => {
    const [f, ...rest] = curves(modelFigures(22), 'stopping-frequency');
    expect(rest).toEqual([]);
    const p = curveParams(f!);
    expect(p.nu0b!).toBeGreaterThan(p.nu0!);
    expect(f!.labels).toMatchObject({ nu0: 'ν₀', nu0b: 'ν₀′' });
    expect(f!.labels.curve1).toMatch(/smaller φ₀/);
    expect(f!.labels.curve2).toMatch(/larger φ₀/);
  });
});
