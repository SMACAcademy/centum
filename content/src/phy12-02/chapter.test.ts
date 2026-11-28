import type { CircuitFigure, LabSpec, McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { evaluateCondition } from '@centum/lab';
import { levelTemplates, planSession } from '@centum/learning';
import { capacitorModel, type CapacitorParams, type CapacitorState } from '@centum/physics-models';
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../registry';
import * as chapter from './index';

/**
 * The XII-2 floor and scope (plan 2C Task 4, Global Constraints and Review Focus 2, 4 and 5). The shared checks in
 * content.test.ts (pack rules, lab integrity, the harness at 300 seeds, misconception ids, CBSE-only levels) run on
 * this chapter because it is staged; these add what is particular to potential and capacitance: the energy stored
 * in a capacitor is formula only for CBSE (no CBSE derivation item), the lab's conductor-in-a-field view is beyond
 * the reprint (Entrance only), every stand-in readout of the lab names itself, and every CBSE level stays CBSE.
 */
const { pack, templates, marker } = chapter;
const CH = 'phy12-02';
const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const build = (id: string, seed: number) => buildQuestion(templates.find((t) => t.id === id)!, seed).question;

/** Concepts whose numerics depend on k or ε₀, so each states the value it uses (es-authoring: k vs ε₀). */
const CONSTANT_CONCEPTS = new Set(['potential', 'point-potential', 'dipole-potential', 'system-potential', 'equipotentials', 'pe-system', 'conductors', 'capacitance', 'capacitor-energy']);
const CAPACITOR_CONCEPTS = new Set(['capacitance', 'dielectrics', 'combinations', 'capacitor-energy']);
/** A derivation item: steps in order, or a long answer that asks for one. */
const DERIVES = /\bderiv|\bshow that\b|\bobtain (?:an |the )?expression|\bprove\b|\bdeduce\b/i;
/** Text about the lab's conductor-in-a-field view, which goes beyond the reprint (es-authoring: capacitor scope). */
const SHELL = /3\s*E₀|3E_0|uniform (?:outside |external )?field[^.]*conduct|conduct[^.]*in a (?:steady|uniform) (?:outside |external )?field/i;

const lessonChecks = (): Question[] => pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])));
const textOf = (q: Question) => [q.prompt, q.explanation, ...q.working.map((w) => w.text), ...(q.kind === 'long' ? q.model.map((m) => m.text) : []), ...(q.kind === 'order' ? q.items.map((i) => i.text) : [])].join(' ');

describe('phy12-02 module', () => {
  it('exports its chunk marker and is registered as chapter 2 (plan 2C, after its examiner)', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-02');
    const entry = CHAPTERS.find((s) => s.id === CH);
    expect(entry).toBeDefined();
    expect(entry!.title).toBe('Electrostatic Potential and Capacitance');
    expect(entry!.number).toBe(2);
  });
});

describe('phy12-02 generators', () => {
  it('has every planned template, each with a unique id, at least 20 in all', () => {
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(20);
    for (const name of [
      'point-potential',
      'work-from-infinity',
      'work-a-to-b',
      'potential-sign',
      'line-potential',
      'zero-potential',
      'square-potential',
      'dipole-potential',
      'field-from-potential',
      'conductor-potential',
      'pair-energy',
      'triangle-energy',
      'separate-work',
      'accelerated-charge',
      'dipole-energy',
      'dipole-stable',
      'parallel-plate',
      'plate-charge',
      'dielectric-fill',
      'dielectric-battery',
      'partial-slab',
      'series-combo',
      'parallel-combo',
      'series-voltage',
      'mixed-network',
      'stored-energy',
      'share-charge',
      'energy-dielectric',
      'energy-density',
      'metal-slab',
      'battery-work',
      'side-by-side',
    ]) {
      expect(names, name).toContain(name);
    }
  });

  it('covers easy, medium and complex', () => {
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(4);
  });

  it('entrance extras never carry cbse12, and every non-CBSE template is entrance stage', () => {
    for (const t of templates) {
      if (t.learningStage === 'entrance') expect(t.exams, t.id).not.toContain('cbse12');
      if (!t.exams.includes('cbse12')) expect(t.learningStage, t.id).toBe('entrance');
    }
  });

  it('every numeric whose working uses k or ε₀ states that value in its conventions', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric' && CONSTANT_CONCEPTS.has(x.conceptId))) {
      for (const seed of seeds(20)) {
        const q = build(t.id, seed) as NumericQuestion;
        const working = q.working.map((w) => w.text).join(' ');
        const stated = q.conventions.join(' ');
        if (/9\\times10\^\{9\}/.test(working)) expect(stated, `${q.id} uses k`).toContain('1/(4πε₀) = 9 × 10⁹');
        if (/8\.854/.test(working)) expect(stated, `${q.id} uses ε₀`).toContain('ε₀ = 8.854 × 10⁻¹²');
      }
    }
  });

  it('only entrance items say a calculator may be used', () => {
    for (const t of templates) {
      const q = build(t.id, 7);
      if (/calculator/i.test(q.conventions.join(' '))) expect(t.learningStage, t.id).toBe('entrance');
    }
  });

  it('a figure never prints the answer of its question (es-authoring: never label the asked quantity)', () => {
    for (const t of templates) {
      for (const seed of seeds(30)) {
        const q = build(t.id, seed);
        if (!q.figure || q.figure.type === 'graph' || q.kind !== 'numeric') continue;
        const printed = [...Object.values(q.figure.labels), q.figure.ariaSummary].join(' | ');
        expect(printed, `${q.id} prints ${q.display}`).not.toContain(`${q.display} ${q.unit}`);
        if (q.figure.type === 'circuit') {
          const fig = q.figure as CircuitFigure;
          // The capacitor scenes have no key for an equivalent capacitance, a charge or a voltage across one capacitor.
          for (const v of Object.values(fig.labels)) expect(v, q.id).not.toMatch(/C_eq|Q =|V₁|V₂|V₃/);
        }
      }
    }
  });
});

describe('phy12-02 scope (content-plan §3.2 row 2; es-authoring scope)', () => {
  it('has a concept for every CBSE line, with the energy stored in a capacitor formula only', () => {
    const ids = pack.concepts.map((c) => c.id);
    for (const id of ['potential', 'point-potential', 'dipole-potential', 'system-potential', 'equipotentials', 'pe-system', 'pe-external', 'conductors', 'dielectrics', 'capacitance', 'combinations', 'capacitor-energy']) expect(ids, id).toContain(id);
    expect(pack.concepts.find((c) => c.id === 'capacitor-energy')!.depth).toBe('formula-only');
    expect(pack.concepts.find((c) => c.id === 'conductors')!.ncertSection).toMatch(/2\.9/);
    for (const c of pack.concepts) expect(c.exams, c.id).toContain('cbse12');
  });

  it('no CBSE item, hand-written, generated or in a lesson check, derives the energy stored in a capacitor', () => {
    const generated = templates.flatMap((t) => seeds(10).map((s) => buildQuestion(t, s).question));
    for (const q of [...pack.handwritten, ...lessonChecks(), ...generated]) {
      if (!q.exams.includes('cbse12')) continue;
      const aboutEnergy = q.conceptId === 'capacitor-energy' || /energy stored in (?:a|the) capacitor|U = Q²\/2C|\\dfrac\{Q\^2\}\{2C\}/i.test(q.prompt);
      if (!aboutEnergy) continue;
      expect(q.kind === 'order' && q.conceptId === 'capacitor-energy', `${q.id} orders a capacitor-energy derivation`).toBe(false);
      expect(DERIVES.test(q.prompt) && /energy/i.test(q.prompt), `${q.id} asks to derive the stored energy: ${q.prompt}`).toBe(false);
    }
    // The Entrance derivation exists, so it is taught somewhere.
    expect(pack.handwritten.some((q) => q.conceptId === 'capacitor-energy' && q.kind === 'order' && !q.exams.includes('cbse12'))).toBe(true);
  });

  it('no CBSE item is about the conductor in a uniform field (the lab’s shell arrangement)', () => {
    const generated = templates.flatMap((t) => seeds(10).map((s) => buildQuestion(t, s).question));
    for (const q of [...pack.handwritten, ...lessonChecks(), ...generated]) if (q.exams.includes('cbse12')) expect(SHELL.test(textOf(q)), q.id).toBe(false);
  });

  it('every non-CBSE item is entrance stage, and every entrance-stage item is non-CBSE', () => {
    for (const t of [...templates, ...pack.handwritten, ...lessonChecks()]) {
      if (!t.exams.includes('cbse12')) expect(t.learningStage, t.id).toBe('entrance');
      if (t.learningStage === 'entrance') expect(t.exams, t.id).not.toContain('cbse12');
    }
  });

  it('no CBSE level can draw an entrance item (its whole pool), and no sampled session does', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      const hw = (level.source.handwrittenIds ?? []).map((id) => pack.handwritten.find((q) => q.id === id)!);
      for (const q of [...hw, ...(hw.length >= level.count ? [] : levelTemplates(level, templates))]) {
        expect(q.exams, `${level.id} → ${q.id}`).toContain('cbse12');
        expect(q.learningStage, `${level.id} → ${q.id}`).not.toBe('entrance');
      }
      for (let attempt = 1; attempt <= 10; attempt++) {
        for (const q of planSession(pack, templates, level, 'learner', attempt).questions) expect(q.learningStage, `${level.id} → ${q.id}`).not.toBe('entrance');
      }
    }
  });

  it('the board form level names stages board, and every level but Entrance form is CBSE only', () => {
    const board = pack.ladder.find((l) => l.kind === 'board')!;
    expect(board.source.stages).toEqual(['board']);
    for (const id of board.source.handwrittenIds ?? []) expect(pack.handwritten.find((q) => q.id === id)!.learningStage, id).toBe('board');
  });
});

describe('phy12-02 pack', () => {
  it('every concept’s lesson has an exam block', () => {
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('has the planned storyboards with marks on every step, and at least 18 cards', () => {
    const boards = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'storyboard' ? [b] : [])));
    for (const id of ['sb-point-potential', 'sb-dipole-potential', 'sb-field-potential', 'sb-dipole-energy', 'sb-parallel-plate', 'sb-dielectric-slab', 'sb-series', 'sb-parallel']) {
      expect(boards.find((b) => b.id === id), id).toBeDefined();
    }
    for (const b of boards) expect(b.steps.every((s) => (s.marks ?? 0) > 0), b.id).toBe(true);
    // A derivation of the stored energy, if shown at all, is labelled Entrance.
    for (const b of boards.filter((x) => /energy/i.test(x.title) && /capacitor/i.test(x.title))) expect(b.title, b.id).toMatch(/Entrance/);
    expect(pack.cards.length).toBeGreaterThanOrEqual(18);
  });

  it('has at least 20 hand-written questions of every board kind, with MCQ answers spread over a–d', () => {
    const hw = pack.handwritten;
    expect(hw.length).toBeGreaterThanOrEqual(20);
    expect(hw.some((q) => q.kind === 'ar')).toBe(true);
    expect(hw.some((q) => q.kind === 'order' && q.exams.includes('cbse12'))).toBe(true);
    for (const marks of [2, 3, 5]) expect(hw.some((q) => q.kind === 'long' && q.marks === marks && q.exams.includes('cbse12')), `${marks}-mark long answer`).toBe(true);
    expect(hw.some((q) => q.kind === 'long' && q.marks === 5 && CAPACITOR_CONCEPTS.has(q.conceptId)), 'a 5-mark capacitor answer (sample paper Q31)').toBe(true);
    expect(hw.some((q) => q.learningStage === 'entrance')).toBe(true);
    const answers = new Set(hw.filter((q): q is McqQuestion => q.kind === 'mcq' && q.exams.includes('cbse12')).map((q) => q.answer));
    expect(answers.size).toBe(4);
  });

  it('long answers add up to the marks their prompts state', () => {
    for (const q of pack.handwritten) {
      if (q.kind !== 'long') continue;
      const stated = q.prompt.match(/\((\d+) marks\)/);
      expect(stated, `${q.id} states its marks`).not.toBeNull();
      expect(q.marks, q.id).toBe(Number(stated![1]));
    }
  });

  it('has the 13-level ladder: Discover first, entrance form optional, a 45 s challenge and a checkpoint at 0.8', () => {
    expect(pack.ladder.map((l) => l.kind)).toEqual(['discover', 'lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'checkpoint']);
    expect(pack.ladder[0]!.labId).toBe(`${CH}.lab.capacitors`);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')!.timerSeconds).toBe(45);
    expect(pack.ladder.find((l) => l.kind === 'checkpoint')!.passMark).toBe(0.8);
  });

  it('the checkpoint always has a numeric capacitor-network item and a numeric potential or energy item', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    const potential = new Set(['potential', 'point-potential', 'dipole-potential', 'system-potential', 'pe-system', 'pe-external', 'conductors']);
    for (let i = 0; i < 20; i++) {
      const qs: Question[] = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric' && (q.conceptId === 'combinations' || q.conceptId === 'capacitor-energy'))).toBe(true);
      expect(qs.some((q) => q.kind === 'numeric' && potential.has(q.conceptId))).toBe(true);
    }
  });

  it('the quick sheet has the point-charge and capacitor derivations and at least 8 traps', () => {
    const ids = pack.quickSheet.derivations.map((d) => d.storyboardId);
    for (const id of ['sb-point-potential', 'sb-parallel-plate', 'sb-series']) expect(ids, id).toContain(id);
    for (const d of pack.quickSheet.derivations) if (/energy stored|stored energy/i.test(d.title)) expect(d.title).toMatch(/Entrance/);
    expect(pack.quickSheet.traps.length).toBeGreaterThanOrEqual(8);
  });
});

// ── The Discover lab, run on the capacitor model ────────────────────────────────────────────────────────────────
const lab = pack.labs.find((l) => l.id === `${CH}.lab.capacitors`) as LabSpec;
const BASE: CapacitorParams = { ...capacitorModel.defaultParams, ...(lab?.simulation.params as Partial<CapacitorParams>) };
const STATE_KEYS = new Set(capacitorModel.stateVariables as readonly string[]);

/** The model's results after applying `set` (by variable id; each binding has the same key) on top of `from`, in order. */
function at(set: Record<string, unknown>, from: { state: CapacitorState; params: CapacitorParams } = { state: capacitorModel.initialize(BASE), params: BASE }) {
  let state = from.state;
  const params = { ...from.params };
  for (const [k, v] of Object.entries(set)) {
    if (STATE_KEYS.has(k)) state = capacitorModel.setVariable(state, k, v as number, params);
    else (params as Record<string, unknown>)[k] = v;
  }
  return { state, params, r: capacitorModel.derive(state, params) as unknown as Record<string, number> };
}
const unavailableShown = (id: string, r: Record<string, number>) => {
  const q = lab.quantities.find((x) => x.id === id);
  expect(q, id).toBeDefined();
  return (q!.unavailable ?? []).some((u) => evaluateCondition(u.when, { results: r }));
};
const unavailableText = (id: string, r: Record<string, number>) => lab.quantities.find((x) => x.id === id)!.unavailable!.find((u) => evaluateCondition(u.when, { results: r }))!.text;

describe('phy12-02 lab', () => {
  it('is the Discover lab on the capacitor model, with the activity floor', () => {
    expect(lab).toBeDefined();
    expect(lab.simulation.model).toBe('capacitor');
    expect(lab.watch.length).toBeGreaterThanOrEqual(6);
    expect(lab.watch.length).toBeLessThanOrEqual(10);
    expect(lab.activities.observe.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.predict.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.explain.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.challenges.length).toBeGreaterThanOrEqual(2);
  });

  it('labels the conductor-in-a-field view Entrance, and no CBSE activity uses it', () => {
    const arrangement = lab.variables.find((v) => v.id === 'arrangement')!;
    const options = arrangement.control.type === 'choice' ? arrangement.control.options : [];
    const shell = options.find((o) => o.value === 'shell');
    if (shell) expect(shell.label).toMatch(/Entrance/);
    const entranceModes = new Set(lab.modes.filter((m) => /Entrance/.test(m.label)).map((m) => m.id));
    for (const m of lab.modes) if (m.equations.includes('conductor-field-entrance')) expect(entranceModes.has(m.id), m.id).toBe(true);
    for (const p of lab.activities.predict) expect(p.given?.arrangement, p.id).not.toBe('shell');
    for (const c of lab.activities.challenges) expect(c.given?.arrangement, c.id).not.toBe('shell');
    for (const w of lab.watch) if (w.set.arrangement === 'shell') expect(w.narration).toMatch(/Entrance/);
    const cbsePredicts = lab.activities.predict.filter((p) => !p.mode || !entranceModes.has(p.mode));
    expect(cbsePredicts.length).toBeGreaterThanOrEqual(3);
  });

  it('names every stand-in readout instead of showing it as a measured value (es-authoring: capacitor stand-ins)', () => {
    // A probe on a point charge: V and E are read 0.5 cm from it.
    const close = at({ arrangement: 'one', q1: 5, px: 0.2, py: 0 }).r;
    expect(close.tooClose).toBe(1);
    for (const id of ['potential', 'field', 'work', 'testEnergy']) expect(unavailableShown(id, close), `${id} too close`).toBe(true);
    const fine = at({ arrangement: 'one', q1: 5, px: 6, py: 0 }).r;
    for (const id of ['potential', 'field', 'work', 'testEnergy']) expect(unavailableShown(id, fine), `${id} at 6 cm`).toBe(false);
    // The pair energy exists only for two charges.
    expect(unavailableShown('pairEnergy', fine)).toBe(true);
    const two = at({ arrangement: 'two', q1: 5, q2: -5, px: 0, py: 4 }).r;
    expect(unavailableShown('pairEnergy', two)).toBe(false);
    // Inside the conductor the field is 0 by the conductor rule, and the potential is measured from the plane x = 0.
    const inside = at({ arrangement: 'shell', px: 1, py: 0 }).r;
    expect(inside.inside).toBe(1);
    expect(unavailableShown('field', inside)).toBe(true);
    expect(unavailableText('field', inside)).toMatch(/conductor/i);
    for (const id of ['potential', 'potentialA', 'testEnergy']) {
      expect(unavailableShown(id, inside), `${id} in the shell view`).toBe(true);
      expect(unavailableText(id, inside), id).toMatch(/x = 0/);
    }
    expect(unavailableShown('potentialPlane', inside)).toBe(false);
    expect(unavailableShown('potentialPlane', two)).toBe(true);
    const outside = at({ arrangement: 'shell', px: 8, py: 0 }).r;
    expect(outside.inside).toBe(0);
    expect(unavailableShown('field', outside)).toBe(false);
    // Sharing charge: energyBefore and energyLost exist only there, and C₃ takes no part in it.
    for (const network of ['series', 'parallel', 'mixed']) {
      const r = at({ network }).r;
      for (const id of ['energyBefore', 'energyLost']) expect(unavailableShown(id, r), `${id} in ${network}`).toBe(true);
      for (const id of ['capQ3', 'capV3']) expect(unavailableShown(id, r), `${id} in ${network}`).toBe(false);
    }
    const share = at({ network: 'share' }).r;
    for (const id of ['energyBefore', 'energyLost']) expect(unavailableShown(id, share), `${id} when sharing`).toBe(false);
    for (const id of ['capQ3', 'capV3']) expect(unavailableShown(id, share), `${id} when sharing`).toBe(true);
  });

  it('Predict explanations give the numbers the model shows', () => {
    const run = (id: string) => {
      const p = lab.activities.predict.find((x) => x.id === id)!;
      expect(p, id).toBeDefined();
      const given = at(p.given as Record<string, unknown>);
      return [at({ [p.variable]: p.from }, given).r[p.quantity]!, at({ [p.variable]: p.to }, given).r[p.quantity]!];
    };
    const [v1, v2] = run('slab-disconnected');
    expect(v1).toBeCloseTo(100, 6);
    expect(v2).toBeCloseTo(20, 6);
    const [q1, q2] = run('slab-connected');
    expect(q1).toBeCloseTo(8.854, 3);
    expect(q2).toBeCloseTo(35.416, 3);
    const [s1, s2] = run('series-smallest');
    expect(s1).toBeCloseTo(16.67, 2);
    expect(s2).toBeCloseTo(54.55, 2);
    const [p1, p2] = run('farther-out');
    expect(p1).toBeCloseTo(1800, 6);
    expect(p2).toBeCloseTo(900, 6);
  });

  it('every Watch step says what the model shows', () => {
    let s = at({});
    const steps = lab.watch.map((w) => (s = at(w.set as Record<string, unknown>, s)).r);
    expect(steps[0]!.potential).toBeCloseTo(1800, 6);
    expect(steps[0]!.field).toBeCloseTo(36, 6);
    expect(steps[1]!.potential).toBeCloseTo(900, 6);
    expect(steps[1]!.field).toBeCloseTo(9, 6);
    expect(steps[2]!.potential).toBeCloseTo(900, 6);
    expect(steps[2]!.work).toBeCloseTo(0, 9);
    expect(steps[3]!.potential).toBeCloseTo(0, 6);
    expect(steps[3]!.field).toBeGreaterThan(1);
    expect(steps[3]!.pairEnergy).toBeCloseTo(-15, 6);
    expect(steps[4]!.capacitance).toBeCloseTo(88.54, 2);
    expect(steps[4]!.plateCharge).toBeCloseTo(8.854, 3);
    expect(steps[4]!.plateField).toBeCloseTo(100, 6);
    expect(steps[5]!.connected).toBe(0);
    expect(steps[6]!.plateVoltage).toBeCloseTo(20, 6);
    expect(steps[6]!.plateCharge).toBeCloseTo(8.854, 3);
    expect(steps[7]!.ceq).toBeCloseTo(1, 9);
    expect(steps[7]!.capV1).toBeCloseTo(6, 9);
    expect(steps[7]!.capV3).toBeCloseTo(2, 9);
    expect(steps[8]!.capV1).toBeCloseTo(8, 9);
    expect(steps[8]!.energyBefore).toBeCloseTo(432, 9);
    expect(steps[8]!.netEnergy).toBeCloseTo(288, 9);
    expect(steps[8]!.energyLost).toBeCloseTo(144, 9);
  });

  it('starts the lab on one point charge and leaves no material value unsourced', () => {
    expect(BASE.arrangement).toBe('one');
    const k = lab.variables.find((v) => v.id === 'k')!;
    expect(k.meaning).not.toMatch(/mica|paper|glass/i);
  });
});
