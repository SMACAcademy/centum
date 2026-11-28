import type { CircuitFigure, McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { levelTemplates, planSession } from '@centum/learning';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';

/**
 * The XII-4 floor and scope (plan 2B Task 5, Global Constraints and Review Focus 1–2, 4). The shared checks in
 * content.test.ts (pack rules, lab integrity, the harness at 300 seeds, misconception ids, CBSE-only levels) run on
 * this chapter because it is staged; these add what is particular to moving charges and magnetism.
 */
const { pack, templates, marker } = chapter;
const CH = 'phy12-04';
const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const build = (id: string, seed: number) => buildQuestion(templates.find((t) => t.id === id)!, seed).question;

/** Entrance only for CBSE: charge motion in B (reprint 4.3). The solenoid is in CBSE, but qualitatively. */
const ENTRANCE_CONCEPTS = ['charge-motion'];
const QUALITATIVE_CONCEPTS = ['solenoid'];
/** Concepts whose items need a direction convention in the prompt (Review Focus 1). */
const DIRECTIONAL = ['lorentz-force', 'force-on-conductor', 'charge-motion'];
const items = (): (Question | (typeof templates)[number])[] => [...templates, ...pack.handwritten];

describe('phy12-04 module', () => {
  it('exports its chunk marker', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-04');
  });
});

describe('phy12-04 generators', () => {
  it('has every planned template, each with a unique id, at least 20 in all', () => {
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(20);
    for (const name of [
      'charge-force',
      'charge-force-direction',
      'crossed-fields',
      'wire-force',
      'wire-force-direction',
      'levitate-wire',
      'element-field',
      'wire-field',
      'wire-field-direction',
      'two-wires-field',
      'loop-centre',
      'loop-axis',
      'loop-axis-distance',
      'parallel-force',
      'three-wires',
      'torque',
      'torque-plane-angle',
      'moment',
      'dipole-far-field',
      'sensitivity',
      'shunt',
      'series-resistance',
      'ammeter-resistance',
      'voltmeter-range',
      'charge-sense',
      'charge-radius',
      'charge-period',
      'helix',
      'radius-from-voltage',
      'solenoid-field',
    ]) {
      expect(names, name).toContain(name);
    }
  });

  it('covers easy, medium and complex', () => {
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(4);
  });

  it('every direction question states its directions with ⊙ or ⊗ and conventional current, and answers from fixed choices', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq' && DIRECTIONAL.includes(x.conceptId))) {
      for (const seed of seeds(30)) {
        const q = build(t.id, seed) as McqQuestion;
        const text = [q.prompt, ...q.conventions].join(' ');
        expect(text, q.id).toMatch(/[⊙⊗]/);
        expect(q.options.length).toBe(4);
      }
    }
  });

  it('every galvanometer figure labels neither the shunt nor the series resistance it asks for', () => {
    for (const name of ['shunt', 'series-resistance']) {
      for (const seed of seeds(30)) {
        const q = build(`${CH}.${name}`, seed);
        if (q.figure?.type !== 'circuit') continue;
        const f = q.figure as CircuitFigure;
        expect(f.labels[name === 'shunt' ? 'S' : 'R'], q.id).toBeUndefined();
      }
    }
  });

  it('every charge-motion numeric prints the charge and mass it uses', () => {
    for (const t of templates.filter((x) => x.conceptId === 'charge-motion' && x.kind === 'numeric')) {
      for (const seed of seeds(20)) {
        const q = build(t.id, seed) as NumericQuestion;
        expect(q.prompt, q.id).toMatch(/10⁻²⁷ kg|10⁻³¹ kg|10\^\{-2[0-9]\}|10\^\{-3[0-9]\}/);
        expect(q.prompt, q.id).toMatch(/10⁻¹⁹ C|10\^\{-19\}/);
      }
    }
  });
});

describe('phy12-04 scope (content-plan §3.2 row 4)', () => {
  it('has a concept for every CBSE line, charge motion Entrance only, the solenoid qualitative, and no cyclotron or toroid', () => {
    const ids = pack.concepts.map((c) => c.id);
    for (const id of ['magnetic-field', 'lorentz-force', 'force-on-conductor', 'biot-savart', 'circular-loop', 'ampere-law', 'solenoid', 'parallel-currents', 'torque-loop', 'magnetic-dipole', 'galvanometer', 'charge-motion']) expect(ids, id).toContain(id);
    expect(pack.concepts.find((c) => c.id === 'charge-motion')!.exams).toEqual(['jee-main', 'jee-adv', 'neet']);
    expect(pack.concepts.find((c) => c.id === 'solenoid')!.depth).toBe('qualitative');
    expect(ids.some((id) => /cyclotron|toroid/.test(id))).toBe(false);
  });

  it('no CBSE item on charge motion in B, and no CBSE numeric on the solenoid', () => {
    for (const t of items()) {
      if (ENTRANCE_CONCEPTS.includes(t.conceptId)) expect(t.exams, t.id).not.toContain('cbse12');
      if (QUALITATIVE_CONCEPTS.includes(t.conceptId) && t.kind === 'numeric') expect(t.exams, t.id).not.toContain('cbse12');
    }
  });

  it('every non-CBSE item is entrance stage, and every entrance-stage item is non-CBSE', () => {
    for (const t of items()) {
      if (!t.exams.includes('cbse12')) expect(t.learningStage, t.id).toBe('entrance');
      if (t.learningStage === 'entrance') expect(t.exams, t.id).not.toContain('cbse12');
    }
  });

  it('no CBSE level can draw a charge-motion item or a solenoid numeric (its whole pool)', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      const hw = (level.source.handwrittenIds ?? []).map((id) => pack.handwritten.find((q) => q.id === id)!);
      // As in content.test.ts: a level whose hand-written list fills it never reaches its templates.
      for (const q of [...hw, ...(hw.length >= level.count ? [] : levelTemplates(level, templates))]) {
        expect(ENTRANCE_CONCEPTS, `${level.id} → ${q.id}`).not.toContain(q.conceptId);
        if (q.kind === 'numeric') expect(QUALITATIVE_CONCEPTS, `${level.id} → ${q.id}`).not.toContain(q.conceptId);
      }
    }
  });
});

describe('phy12-04 pack', () => {
  it('every concept’s lesson has an exam block', () => {
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('has the loop-axis storyboard (and every storyboard) with marks on every step, and at least 18 cards', () => {
    const boards = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'storyboard' ? [b] : [])));
    expect(boards.find((b) => b.id === 'sb-loop-axis')).toBeDefined();
    for (const b of boards) expect(b.steps.every((s) => (s.marks ?? 0) > 0), b.id).toBe(true);
    expect(pack.cards.length).toBeGreaterThanOrEqual(18);
  });

  it('has at least 20 hand-written questions of every board kind, with MCQ answers spread over a–d', () => {
    const hw = pack.handwritten;
    expect(hw.length).toBeGreaterThanOrEqual(20);
    expect(hw.some((q) => q.kind === 'ar')).toBe(true);
    expect(hw.some((q) => q.kind === 'order')).toBe(true);
    for (const marks of [2, 3, 5]) expect(hw.some((q) => q.kind === 'long' && q.marks === marks), `${marks}-mark long answer`).toBe(true);
    expect(hw.some((q) => q.learningStage === 'entrance')).toBe(true);
    const answers = new Set(hw.filter((q): q is McqQuestion => q.kind === 'mcq' && q.exams.includes('cbse12')).map((q) => q.answer));
    expect(answers.size).toBe(4);
  });

  it('has the Discover lab on the lorentz model with the activity floor, and no cyclotron or toroid', () => {
    const lab = pack.labs.find((l) => l.id === `${CH}.lab.lorentz`);
    expect(lab).toBeDefined();
    expect(lab!.simulation.model).toBe('lorentz');
    expect(lab!.watch.length).toBeGreaterThanOrEqual(6);
    expect(lab!.watch.length).toBeLessThanOrEqual(10);
    expect(lab!.activities.observe.length).toBeGreaterThanOrEqual(3);
    expect(lab!.activities.predict.length).toBeGreaterThanOrEqual(3);
    expect(lab!.activities.explain.length).toBeGreaterThanOrEqual(3);
    expect(lab!.activities.challenges.length).toBeGreaterThanOrEqual(2);
    expect(lab!.modes.flatMap((m) => m.layers)).not.toContain('cyclotron');
    expect(lab!.visualization.layers.map((l) => l.id)).not.toContain('cyclotron');
    const source = lab!.variables.find((v) => v.id === 'source')!;
    expect(source.control.type === 'choice' && source.control.options.map((o) => o.value)).not.toContain('toroid');
    for (const v of lab!.variables) expect(['ion', 'cycField', 'deeRadius', 'gapVoltage'], v.id).not.toContain(v.binding.key);
  });

  it('the lab’s CBSE activities centre on forces, torque and the galvanometer; orbit and helix are Entrance-labelled', () => {
    const lab = pack.labs[0]!;
    for (const m of lab.modes.filter((x) => x.layers.includes('orbit') || x.layers.includes('helix'))) expect(m.label, m.id).toMatch(/Entrance/);
    const entranceModes = new Set(lab.modes.filter((x) => x.layers.includes('orbit') || x.layers.includes('helix')).map((x) => x.id));
    for (const p of lab.activities.predict) if (p.mode && entranceModes.has(p.mode)) expect(p.question, p.id).toMatch(/Entrance/);
    for (const c of lab.activities.challenges) if (c.mode && entranceModes.has(c.mode)) expect(c.title, c.id).toMatch(/Entrance/);
    const cbsePredicts = lab.activities.predict.filter((p) => !p.mode || !entranceModes.has(p.mode));
    expect(cbsePredicts.length).toBeGreaterThanOrEqual(3);
    expect(['wire', 'parallel', 'torque', 'galvanometer', 'charge'].every((m) => lab.modes.some((x) => x.id === m))).toBe(true);
  });

  it('every stand-in readout of the lab names its condition (em-authoring: lorentz stand-ins)', () => {
    const lab = pack.labs[0]!;
    const rule = (result: string) => lab.quantities.find((q) => q.result === result)?.unavailable ?? [];
    const reads = (result: string, output: string) => rule(result).some((u) => JSON.stringify(u.when).includes(`"${output}"`));
    for (const r of ['lineIntegral', 'enclosed', 'centreField', 'turnsPerMetre']) if (lab.quantities.some((q) => q.result === r)) expect(reads(r, 'source'), r).toBe(true);
    for (const r of ['period', 'frequency', 'radius', 'pitch']) if (lab.quantities.some((q) => q.result === r)) expect(reads(r, 'sense'), r).toBe(true);
    if (lab.quantities.some((q) => q.result === 'deflection')) expect(reads('deflection', 'offScale')).toBe(true);
  });

  it('has the 13-level ladder: Discover first, entrance form optional, a 45 s challenge and a checkpoint at 0.8', () => {
    expect(pack.ladder.map((l) => l.kind)).toEqual(['discover', 'lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'checkpoint']);
    expect(pack.ladder[0]!.labId).toBe(`${CH}.lab.lorentz`);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')!.timerSeconds).toBe(45);
    expect(pack.ladder.find((l) => l.kind === 'checkpoint')!.passMark).toBe(0.8);
  });

  it('the checkpoint always has a numeric field item and a transfer item (meters or three wires)', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    const fields = new Set(['ampere-law', 'circular-loop', 'biot-savart']);
    const transfer = new Set([`${CH}.voltmeter-range`, `${CH}.ammeter-resistance`, `${CH}.three-wires`, `${CH}.loop-axis-distance`]);
    for (let i = 0; i < 20; i++) {
      const qs: Question[] = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric' && fields.has(q.conceptId))).toBe(true);
      expect(qs.some((q) => q.templateId !== null && transfer.has(q.templateId))).toBe(true);
    }
  });

  it('the quick sheet has the loop-axis derivation and at least 8 traps', () => {
    expect(pack.quickSheet.derivations.map((d) => d.storyboardId)).toContain('sb-loop-axis');
    expect(pack.quickSheet.traps.length).toBeGreaterThanOrEqual(8);
  });
});
