import type { LabSpec, McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { levelTemplates, planSession } from '@centum/learning';
import { inductionModel } from '@centum/physics-models';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';

/**
 * The XII-6 floor (plan 2B Task 5 and Global Constraints). The shared checks in content.test.ts (pack rules, lab
 * integrity, the harness at 300 seeds, misconception ids, ladder tags) run on this chapter because it is staged;
 * these add what is particular to electromagnetic induction: the scope row (eddy currents, LR circuits and the generator
 * never reach a CBSE level; motional emf is CBSE by rulings-2-phy12-06 R2-01), the direction conventions, and the lab's
 * stand-in readouts.
 */
const { pack, templates, marker } = chapter;
const CH = 'phy12-06';
const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const build = (id: string, seed: number) => buildQuestion(templates.find((t) => t.id === `${CH}.${id}`)!, seed).question;
const concept = (id: string) => pack.concepts.find((c) => c.id === id)!;

/** Concepts outside the CBSE 2026-27 lines for this chapter (content-plan §3.2 row 6; the generator is CBSE Ch 7). */
const NOT_CBSE = ['eddy-currents', 'lr-circuits', 'ac-generator'];

describe('phy12-06 module', () => {
  it('exports its chunk marker', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-06');
  });
});

describe('phy12-06 generators', () => {
  it('has every planned template, each with a unique id, at least 20 in all', () => {
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(20);
    for (const name of [
      'flux-tilt',
      'flux-linkage',
      'emf-field-change',
      'emf-current',
      'emf-rotate',
      'emf-graph',
      'loop-in-solenoid',
      'induced-charge',
      'lenz-magnet',
      'lenz-loop',
      'motional-emf',
      'rod-force',
      'rod-polarity',
      'rotating-rod',
      'loop-exit',
      'mutual-emf',
      'mutual-flux',
      'mutual-solenoids',
      'coaxial-coils',
      'self-emf',
      'self-find-l',
      'solenoid-l',
      'l-scaling',
      'back-emf-sense',
      'inductor-energy',
      'energy-current',
      'solenoid-energy',
      'lr-growth',
      'lr-time-constant',
      'generator-peak',
      'generator-instant',
    ]) {
      expect(names, name).toContain(name);
    }
  });

  it('covers easy, medium and complex, with at least 20 CBSE-tagged templates', () => {
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(4);
    expect(templates.filter((t) => t.exams.includes('cbse12')).length).toBeGreaterThanOrEqual(20);
  });

  it('eddy currents, LR circuits and the generator never carry cbse12, and are entrance stage; motional emf is CBSE', () => {
    for (const t of templates.filter((x) => NOT_CBSE.includes(x.conceptId))) {
      expect(t.exams, t.id).not.toContain('cbse12');
      expect(t.learningStage, t.id).toBe('entrance');
    }
    for (const t of templates.filter((x) => x.learningStage === 'entrance')) expect(t.exams, t.id).not.toContain('cbse12');
    for (const t of templates.filter((x) => x.conceptId === 'lr-circuits')) expect(t.exams, t.id).toEqual(['jee-adv']);
    const motional = templates.filter((x) => x.conceptId === 'motional-emf');
    expect(motional.length).toBe(5);
    for (const t of motional) expect(t.exams, t.id).toEqual(['cbse12', 'jee-main', 'jee-adv', 'neet']);
  });

  it('every Lenz question states its viewpoint and answers with fixed choices', () => {
    for (const seed of seeds(40)) {
      const magnet = build('lenz-magnet', seed) as McqQuestion;
      expect(magnet.prompt, magnet.prompt).toMatch(/[Ss]een from the side of the magnet/);
      const loop = build('lenz-loop', seed) as McqQuestion;
      expect(loop.prompt, loop.prompt).toMatch(/(into|out of) the page/);
      expect(loop.prompt, loop.prompt).toMatch(/[Aa]s seen on the page/);
      for (const q of [magnet, loop]) expect(q.options.map((o) => o.text).some((t) => /clockwise|No current/.test(t)), q.id).toBe(true);
    }
  });

  it('every motional-emf direction question states the field and the motion', () => {
    for (const seed of seeds(40)) {
      const q = build('rod-polarity', seed);
      expect(q.prompt).toMatch(/(into|out of) the page/);
      expect(q.prompt).toMatch(/to the (right|left)/);
    }
  });

  it('every CBSE item that needs μ₀ states its value', () => {
    for (const name of ['loop-in-solenoid', 'mutual-solenoids', 'coaxial-coils', 'solenoid-l', 'solenoid-energy']) {
      for (const seed of seeds(10)) {
        const q = build(name, seed);
        expect([q.prompt, ...q.conventions].join(' '), q.id).toMatch(/μ₀ = 4π × 10⁻⁷ T m A⁻¹/);
      }
    }
  });

  it('every numeric question names the unit of its answer in its conventions', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric')) {
      for (const seed of seeds(10)) {
        const q = build(t.id.replace(`${CH}.`, ''), seed) as NumericQuestion;
        expect(q.conventions.join(' '), q.id).toContain(q.unit === '1' ? 'significant figures' : ` ${q.unit}`);
      }
    }
  });
});

describe('phy12-06 pack', () => {
  it('has a concept for every CBSE line and every extra, with the scope row’s tags', () => {
    const ids = pack.concepts.map((c) => c.id);
    for (const id of ['induction-experiments', 'magnetic-flux', 'faraday-law', 'lenz-law', 'motional-emf', 'eddy-currents', 'mutual-inductance', 'self-inductance', 'inductor-energy', 'lr-circuits', 'ac-generator']) expect(ids, id).toContain(id);
    for (const id of NOT_CBSE) expect(concept(id).exams, id).not.toContain('cbse12');
    expect(concept('motional-emf').ncertSection).toBe('6.6');
    expect(concept('ac-generator').ncertSection).toBe('6.8');
    expect(concept('ac-generator').oneLiner).toMatch(/XII-7/);
    expect(concept('eddy-currents').ncertSection).toBe('none');
    expect(concept('eddy-currents').exams).toEqual(['jee-main', 'neet']);
    expect(concept('lr-circuits').ncertSection).toBe('none');
    expect(concept('lr-circuits').exams).toEqual(['jee-adv']);
    for (const id of ['induction-experiments', 'magnetic-flux', 'faraday-law', 'lenz-law', 'motional-emf', 'mutual-inductance', 'self-inductance', 'inductor-energy']) expect(concept(id).exams, id).toContain('cbse12');
  });

  it('every concept’s lesson has an exam block', () => {
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('has the inductance storyboards with marks on every step, and at least 18 cards', () => {
    const boards = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'storyboard' ? [b] : [])));
    for (const id of ['sb-mutual-solenoids', 'sb-self-solenoid', 'sb-inductor-energy', 'sb-motional-emf']) {
      const board = boards.find((b) => b.id === id);
      expect(board, id).toBeDefined();
      expect(board!.steps.every((s) => (s.marks ?? 0) > 0), id).toBe(true);
    }
    expect(pack.cards.length).toBeGreaterThanOrEqual(18);
  });

  it('has at least 20 hand-written questions of every board kind, with MCQ answers spread over a–d', () => {
    const hw = pack.handwritten;
    expect(hw.length).toBeGreaterThanOrEqual(20);
    expect(hw.some((q) => q.kind === 'ar')).toBe(true);
    expect(hw.some((q) => q.kind === 'order')).toBe(true);
    for (const marks of [2, 3, 5]) expect(hw.some((q) => q.kind === 'long' && q.marks === marks), `${marks}-mark long answer`).toBe(true);
    expect(hw.some((q) => q.learningStage === 'entrance')).toBe(true);
    const answers = new Set(hw.filter((q): q is McqQuestion => q.kind === 'mcq').map((q) => q.answer));
    expect(answers.size).toBe(4);
    for (const q of hw.filter((x) => NOT_CBSE.includes(x.conceptId))) expect(q.exams, q.id).not.toContain('cbse12');
  });

  it('has the 13-level ladder: Discover first, entrance form optional, a 45 s challenge and a checkpoint at 0.8', () => {
    expect(pack.ladder.map((l) => l.kind)).toEqual(['discover', 'lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'checkpoint']);
    expect(pack.ladder[0]!.labId).toBe(`${CH}.lab.induction`);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')!.timerSeconds).toBe(45);
    expect(pack.ladder.find((l) => l.kind === 'checkpoint')!.passMark).toBe(0.8);
  });

  it('no level but Entrance form can draw an eddy, LR or generator item (Review Focus 2)', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      const handwrittenIds = level.source.handwrittenIds ?? [];
      for (const id of handwrittenIds) expect(NOT_CBSE, `${level.id} → ${id}`).not.toContain(pack.handwritten.find((q) => q.id === id)!.conceptId);
      // A level with enough hand-written questions never falls back to templates (planSession), as in content.test.ts.
      if (handwrittenIds.length >= level.count) continue;
      for (const t of levelTemplates(level, templates)) expect(NOT_CBSE, `${level.id} → ${t.id}`).not.toContain(t.conceptId);
    }
  });

  it('the checkpoint always has a numeric Faraday item, a Lenz direction item and a numeric inductance item', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    for (let i = 0; i < 20; i++) {
      const qs: Question[] = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric' && q.conceptId === 'faraday-law')).toBe(true);
      expect(qs.some((q) => q.conceptId === 'lenz-law')).toBe(true);
      expect(qs.some((q) => q.kind === 'numeric' && (q.conceptId === 'self-inductance' || q.conceptId === 'mutual-inductance'))).toBe(true);
    }
  });

  it('the quick sheet has the mutual-inductance derivation and at least 8 traps', () => {
    expect(pack.quickSheet.derivations.map((d) => d.storyboardId)).toContain('sb-mutual-solenoids');
    expect(pack.quickSheet.traps.length).toBeGreaterThanOrEqual(8);
  });
});

describe('phy12-06 lab', () => {
  const lab = pack.labs.find((l) => l.id === `${CH}.lab.induction`) as LabSpec;

  it('is the Discover lab on the induction model, with the activity floor', () => {
    expect(lab).toBeDefined();
    expect(lab.simulation.model).toBe('induction');
    expect(lab.watch.length).toBeGreaterThanOrEqual(6);
    expect(lab.watch.length).toBeLessThanOrEqual(10);
    expect(lab.activities.observe.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.predict.length).toBe(3);
    expect(lab.activities.experiment).toBeDefined();
    expect(lab.activities.explain.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.challenges.length).toBeGreaterThanOrEqual(2);
  });

  it('marks the pendulum and the generator views as outside CBSE Ch 6', () => {
    const eddy = lab.modes.find((m) => m.layers.includes('pendulum'));
    const generator = lab.modes.find((m) => m.layers.includes('generator'));
    if (eddy) expect(eddy.label, eddy.id).toMatch(/Entrance/);
    if (generator) expect(`${generator.label} ${generator.description}`, generator.id).toMatch(/Ch 7/);
  });

  it('names every stand-in readout instead of showing 0 (Review Focus 4)', () => {
    const rules: [string[], string][] = [
      [['magnetEmf', 'magnetEmfSize', 'magnetEmfMilli', 'coilCurrent', 'fluxRate'], 'moving'],
      [['motionalEmf', 'rodCurrent', 'rodForce', 'pushPower', 'heatPower'], 'rodSense'],
      [['backEmf', 'backEmfSize', 'currentRate', 'secondaryEmf', 'secondaryEmfMilli'], 'changing'],
    ];
    for (const [results, flag] of rules) {
      for (const q of lab.quantities.filter((x) => results.includes(x.result))) {
        const named = (q.unavailable ?? []).some((u) => u.when.type === 'compare' && u.when.quantity === flag && u.when.op === 'eq' && u.when.value === 0);
        expect(named, `${q.id} (${q.result}) needs an unavailable rule on ${flag} = 0`).toBe(true);
      }
    }
  });

  it('the model really does report those stand-ins as 0 (so the rules are needed)', () => {
    const p = { ...inductionModel.defaultParams, rodVelocity: 0, rampRate: 0 };
    const r = inductionModel.derive({ d: 0, rodX: 0.5, current: 2, t: 0 }, p);
    expect([r.moving, r.magnetEmf, r.rodSense, r.motionalEmf, r.changing, r.backEmf, r.secondaryEmf]).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
});
