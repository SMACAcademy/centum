import type { NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import type { Condition } from '@centum/lab';
import { checkLab } from '@centum/lab/spec';
import { levelTemplates, planSession } from '@centum/learning';
import { hydrogenModel, type HydrogenParams, type HydrogenState } from '@centum/physics-models';
import { roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';
import { CONSTANTS_USED } from './templates';
import { GIVEN } from './templates/kit';

/**
 * XII-12 Atoms (plan 2D Task 4): the chapter's own floor, lab and depth checks, on top of the generic checks every
 * staged chapter gets in content.test.ts (pack rules, labs, harness at 300 seeds, misconception ids, ladders, buildsOn
 * links). The depth rules are modern-authoring's: hydrogen line spectra are qualitative only for CBSE (no series
 * wavelength, no series limit, no Rydberg constant, no He⁺ or Li²⁺), and de Broglie's explanation of the second
 * postulate is examinable.
 */
const { pack, templates, marker } = chapter;
const ENTRANCE_CONCEPTS = ['rydberg-series'];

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

describe('phy12-12 floor (plan 2D Global Constraints)', () => {
  it('is marked for the offline pack builder', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-12');
  });

  it('has every planned generator, each with a unique id, at least 20, across easy, medium and complex', () => {
    const names = templates.map((t) => t.id.replace('phy12-12.', ''));
    expect(new Set(names).size).toBe(names.length);
    for (const name of [
      'closest-approach',
      'closest-approach-change',
      'alpha-energy',
      'orbit-radius',
      'orbit-number',
      'orbit-speed',
      'angular-momentum',
      'radius-from-constants',
      'speed-from-constants',
      'bohr-change',
      'orbit-debroglie',
      'level-energy',
      'kinetic-potential',
      'ionisation-energy',
      'energy-from-constants',
      'level-from-energy',
      'excitation-energy',
      'emitted-photon-energy',
      'transition-frequency',
      'line-count',
      'electron-impact',
      'series-wavelength',
      'series-limit',
      'hydrogenic-ion',
      'series-region',
    ]) {
      expect(names, name).toContain(name);
    }
    expect(templates.length).toBeGreaterThanOrEqual(20);
    expect(templates.filter((t) => t.exams.includes('cbse12')).length).toBeGreaterThanOrEqual(20);
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.some((t) => t.difficulty === d && t.exams.includes('cbse12')), d).toBe(true);
  });

  it('has at least 18 cards, 20 hand-written questions and an exam block for every concept', () => {
    expect(pack.cards.length).toBeGreaterThanOrEqual(18);
    expect(pack.handwritten.length).toBeGreaterThanOrEqual(20);
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('hand-written questions include assertion–reason, the Bohr derivations in order, and 2-, 3- and 5-mark long answers with marks per point', () => {
    const kinds = new Set(pack.handwritten.map((q) => q.kind));
    for (const k of ['ar', 'order', 'long', 'mcq'] as const) expect(kinds.has(k), k).toBe(true);
    const longs = pack.handwritten.filter((q) => q.kind === 'long');
    const longMarks = new Set(longs.map((q) => q.marks));
    for (const m of [2, 3, 5]) expect(longMarks.has(m), `${m}-mark`).toBe(true);
    for (const q of longs) if (q.kind === 'long') for (const p of q.model) expect(p.marks, `${q.id}: ${p.text}`).toBeGreaterThan(0);
    // The board derivations in order: the radius of the nth orbit and the energy of the nth orbit.
    const orders = pack.handwritten.filter((q) => q.kind === 'order' && q.exams.includes('cbse12'));
    expect(orders.map((q) => q.conceptId)).toEqual(expect.arrayContaining(['bohr-orbits', 'bohr-energy']));
    expect(pack.handwritten.some((q) => q.learningStage === 'entrance')).toBe(true);
  });

  it('asks de Broglie’s explanation of the second postulate as a CBSE board item (2026-27 sample paper Q21 B)', () => {
    const items = pack.handwritten.filter((q) => q.conceptId === 'debroglie-orbits' && q.exams.includes('cbse12'));
    expect(items.some((q) => q.kind === 'long' && q.learningStage === 'board')).toBe(true);
    const concept = pack.concepts.find((c) => c.id === 'debroglie-orbits')!;
    expect(concept.exams).toContain('cbse12');
  });

  it('spreads hand-written MCQ answers over all four positions', () => {
    const answers = pack.handwritten.flatMap((q) => (q.kind === 'mcq' ? [q.answer] : []));
    for (const a of ['a', 'b', 'c', 'd']) expect(answers, a).toContain(a);
  });

  it('has the derivation storyboards with marks on every step', () => {
    for (const id of ['sb-bohr-radius', 'sb-bohr-energy', 'sb-debroglie-orbit']) {
      const story = pack.lessons.flatMap((l) => l.blocks).find((b) => b.type === 'storyboard' && b.id === id);
      expect(story, id).toBeDefined();
      if (story?.type === 'storyboard') for (const s of story.steps) expect(s.marks, s.md).toBeGreaterThan(0);
    }
  });
});

describe('phy12-12: every prompt states its constants and units (modern-authoring, Review Focus 1)', () => {
  const questions = sample();

  it('every template lists the constants its prompt states, and every prompt states them', () => {
    for (const t of templates) expect(CONSTANTS_USED[t.id], t.id).toBeDefined();
    for (const q of questions) {
      for (const c of CONSTANTS_USED[q.templateId!] ?? []) expect(q.prompt, `${q.id} states ${c}`).toContain(GIVEN[c]);
    }
  });

  it('a numeric item on hydrogen’s level energies states Eₙ = −13.6/n² eV, unless it gives the level energies itself', () => {
    // These give their own energies, work from the constants, or only count lines.
    const OWN_ENERGIES = ['phy12-12.transition-frequency', 'phy12-12.kinetic-potential', 'phy12-12.energy-from-constants', 'phy12-12.line-count'];
    for (const t of templates.filter((x) => ['bohr-energy', 'energy-levels', 'line-spectra'].includes(x.conceptId) && !OWN_ENERGIES.includes(x.id))) {
      expect(CONSTANTS_USED[t.id], t.id).toContain('En');
    }
  });

  it('a prompt that works from the constants states every one it needs', () => {
    expect(CONSTANTS_USED['phy12-12.radius-from-constants']).toEqual(expect.arrayContaining(['h', 'me', 'e', 'eps0']));
    expect(CONSTANTS_USED['phy12-12.speed-from-constants']).toEqual(expect.arrayContaining(['h', 'e', 'eps0']));
    expect(CONSTANTS_USED['phy12-12.energy-from-constants']).toEqual(expect.arrayContaining(['h', 'me', 'e', 'eps0']));
    for (const id of ['closest-approach', 'alpha-energy']) expect(CONSTANTS_USED[`phy12-12.${id}`], id).toEqual(expect.arrayContaining(['k', 'e', 'MeV']));
  });

  it('every numeric prompt names the unit of its answer (or asks for a ratio or a number)', () => {
    for (const q of questions.filter((x): x is NumericQuestion => x.kind === 'numeric')) {
      if (q.unit === '1') expect(q.prompt, q.id).toMatch(/ratio|times|how many|number of/i);
      else expect(q.prompt, q.id).toContain(`in ${q.unit}`);
    }
  });

  it('hand-written items that calculate with Bohr’s levels state −13.6/n² eV or the level energies they use', () => {
    for (const q of pack.handwritten.filter((x) => ['bohr-energy', 'energy-levels'].includes(x.conceptId) && /\b(Calculate|Find|calculate|find)\b/.test(x.prompt) && /\d/.test(x.prompt))) {
      expect(q.prompt.includes(GIVEN.En) || /−\d+(\.\d+)? eV/.test(q.prompt), q.id).toBe(true);
    }
  });
});

describe('phy12-12 lab phy12-12.lab.atom (Discover)', () => {
  const lab = pack.labs.find((l) => l.id === 'phy12-12.lab.atom')!;
  const params: HydrogenParams = { species: 'H' };
  const results = (set: Partial<HydrogenState>) => hydrogenModel.derive({ ...hydrogenModel.initialize(params), ...set }, params) as unknown as Record<string, number>;
  const conditionsIn = (c: Condition | undefined): Condition[] => {
    if (c === undefined) return [];
    if (c.type === 'all' || c.type === 'any') return [c, ...c.conditions.flatMap(conditionsIn)];
    if (c.type === 'not') return [c, ...conditionsIn(c.condition)];
    return [c];
  };

  it('is the discover level on the hydrogen model, and passes checkLab', () => {
    expect(lab).toBeDefined();
    expect(lab.simulation.model).toBe('hydrogen');
    expect(pack.ladder[0]).toMatchObject({ kind: 'discover', labId: 'phy12-12.lab.atom' });
    expect(checkLab(lab, hydrogenModel)).toEqual([]);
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

  it('is hydrogen only: the species is fixed at H and no control or Watch step changes it', () => {
    expect(lab.simulation.params).toEqual({ species: 'H' });
    expect(lab.variables.map((v) => v.binding.key)).not.toContain('species');
    for (const step of lab.watch) expect(Object.keys(step.set ?? {}), step.narration).not.toContain('species');
    const givens = [...lab.activities.predict.map((p) => p.given ?? {}), ...lab.activities.challenges.map((c) => c.given ?? {})];
    for (const g of givens) expect((g as Record<string, unknown>).species ?? 'H').toBe('H');
    expect(JSON.stringify(lab)).not.toMatch(/He⁺|Li²⁺|He\+|Li2\+/);
  });

  it('reads the level and photon energies to 3 significant figures: −13.6, −3.40 and −1.51 eV as the reprint prints them', () => {
    for (const id of ['energyUpper', 'energyLower', 'photonEnergy', 'ionisationEnergy', 'ionisationFromLower']) {
      const q = lab.quantities.find((x) => x.result === id);
      expect(q, id).toBeDefined();
      expect(q!.format, id).toEqual({ kind: 'sig', figures: 3 });
    }
    expect(roundSig(results({ upper: 2, lower: 1 }).energyLower!, 3)).toBe(-13.6);
    expect(roundSig(results({ upper: 3, lower: 2 }).energyUpper!, 3)).toBe(-1.51);
    // rulings-2-phy12-12 R2-06: the model's levels are the reprint's −13.6/n² eV, so n = 2 reads −3.40 eV.
    expect(roundSig(results({ upper: 3, lower: 2 }).energyLower!, 3)).toBe(-3.4);
    expect(roundSig(results({ upper: 5, lower: 4 }).energyLower!, 3)).toBe(-0.85);
    expect(roundSig(results({ upper: 2, lower: 1 }).photonEnergy!, 3)).toBe(10.2);
    expect(roundSig(results({ upper: 3, lower: 1 }).photonEnergy!, 3)).toBe(12.1);
    expect(roundSig(results({ upper: 3, lower: 2 }).ionisationEnergy!, 3)).toBe(13.6);
  });

  it('tells the renderer to print the energies to the readouts’ figures and to draw no series limit (R2-06, R2-07)', () => {
    const energyFigures = new Set(lab.quantities.filter((q) => q.unit === 'eV').map((q) => (q.format.kind === 'sig' ? q.format.figures : -1)));
    expect([...energyFigures]).toEqual([3]);
    expect(lab.visualization.options).toEqual({ figures: 3, seriesLimit: false });
  });

  it('shows no series limit and no wavenumber, and no activity checks a wavelength or frequency as a number', () => {
    const outputs = lab.quantities.map((q) => q.result);
    for (const banned of ['seriesLimit', 'wavenumber', 'Z']) expect(outputs, banned).not.toContain(banned);
    const conditions = [
      ...lab.activities.observe.flatMap((o) => conditionsIn(o.condition)),
      ...lab.activities.challenges.flatMap((c) => conditionsIn(c.goal)),
      ...lab.activities.explain.flatMap((e) => conditionsIn(e.when)),
    ];
    for (const c of conditions) if (c.type === 'compare') expect(['wavelength', 'frequency', 'seriesLimit', 'wavenumber'], c.quantity).not.toContain(c.quantity);
    for (const p of lab.activities.predict) expect(['seriesLimit', 'wavenumber'], p.id).not.toContain(p.quantity);
    expect(lab.activities.experiment.columns).not.toContain('wavelength');
    expect(lab.activities.experiment.columns).not.toContain('seriesLimit');
  });

  it('every readout has a value in every state the controls can reach, so no unavailable rule is needed', () => {
    for (let upper = 2; upper <= 6; upper++) {
      for (let lower = 1; lower < upper && lower <= 3; lower++) {
        const r = results({ upper, lower });
        for (const q of lab.quantities) expect(Number.isFinite(r[q.result]), `${q.result} at ${upper} → ${lower}`).toBe(true);
        expect(r.photonEnergy!).toBeGreaterThan(0);
      }
    }
    expect(lab.quantities.filter((q) => q.unavailable && q.unavailable.length > 0)).toEqual([]);
  });

  it('teaches only CBSE concepts', () => {
    for (const c of lab.conceptIds) expect(ENTRANCE_CONCEPTS, c).not.toContain(c);
  });

  it('keeps the landing level on the three series the reprint names (n = 1, 2, 3)', () => {
    const lower = lab.variables.find((v) => v.binding.key === 'lower')!;
    expect(lower.control.type === 'range' && lower.control.max).toBe(3);
    const series = lab.quantities.find((q) => q.result === 'series');
    if (series && series.format.kind === 'label') expect(Object.keys(series.format.labels).sort()).toEqual(['1', '2', '3']);
  });
});

describe('phy12-12 depth (modern-authoring, CBSE depth)', () => {
  const RYDBERG = /Rydberg|series limit|limit of the|wavenumber|cm⁻¹|He⁺|Li²⁺|He\+|Li2\+|hydrogen-like ion|1\.097/i;

  it('the Rydberg series is Entrance only (JEE Main, JEE Advanced and NEET), with no cbse12', () => {
    const c = pack.concepts.find((x) => x.id === 'rydberg-series')!;
    expect(c.exams).not.toContain('cbse12');
    for (const s of pack.syllabus.filter((x) => x.covers.includes('rydberg-series'))) expect(s.exams, s.line).not.toContain('cbse12');
  });

  it('no CBSE item names the Rydberg constant, a series limit, wavenumbers or another hydrogen-like ion', () => {
    const cbse = [...sample(20), ...pack.handwritten, ...lessonChecks()].filter((q) => q.exams.includes('cbse12'));
    for (const q of cbse) expect(JSON.stringify(q), q.id).not.toMatch(RYDBERG);
  });

  it('no CBSE numerical asks for the wavelength or frequency of a hydrogen line (line spectra are qualitative only)', () => {
    const cbse = [...sample(20), ...pack.handwritten].filter((q) => q.exams.includes('cbse12'));
    for (const q of cbse.filter((x): x is NumericQuestion => x.kind === 'numeric')) {
      expect(['nm', 'Å'], q.id).not.toContain(q.unit);
      if (q.unit === 'm') expect(['alpha-trajectory', 'bohr-orbits', 'debroglie-orbits'], q.id).toContain(q.conceptId);
      if (q.unit === 'Hz') expect(q.prompt, q.id).not.toMatch(/hydrogen/i);
    }
    // Long answers: a CBSE long answer never asks for a hydrogen line's wavelength.
    for (const q of pack.handwritten.filter((x) => x.kind === 'long' && x.exams.includes('cbse12'))) {
      expect(q.prompt, q.id).not.toMatch(/wavelength of the (photon|line|radiation) (emitted|absorbed)/i);
    }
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

  it('the checkpoint passes at 80% and always has a numeric item on Bohr’s orbits or energies', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    expect(checkpoint.passMark).toBe(0.8);
    for (let i = 0; i < 20; i++) {
      const qs = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric' && ['bohr-orbits', 'bohr-energy', 'energy-levels'].includes(q.conceptId))).toBe(true);
    }
  });

  it('covers every concept in the syllabus lines and marks the entrance extras', () => {
    const covered = new Set(pack.syllabus.flatMap((s) => s.covers));
    for (const c of pack.concepts) expect(covered.has(c.id), c.id).toBe(true);
    for (const s of pack.syllabus.filter((x) => /Entrance/.test(x.line))) expect(s.exams, s.line).not.toContain('cbse12');
  });
});
