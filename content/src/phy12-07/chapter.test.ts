import type { CircuitFigure, LabSpec, McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { evaluateCondition } from '@centum/lab';
import { planSession } from '@centum/learning';
import { acCircuitModel, type AcParams, type AcState } from '@centum/physics-models';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';

/**
 * The XII-7 floor (plan 2B Task 5 and Global Constraints). The shared checks in content.test.ts (pack rules, lab
 * integrity, the harness at 300 seeds, misconception ids, ladder tags) run on this chapter because it is staged;
 * these add what is particular to alternating current: rms against peak, phasors only for CBSE, LC oscillations and
 * the sharpness of resonance kept out of every CBSE level, and a lab that never shows a stand-in value as physics.
 */
const { pack, templates, marker } = chapter;
const CH = 'phy12-07';
const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const build = (id: string, seed: number) => buildQuestion(templates.find((t) => t.id === id)!, seed).question;

/** Concepts outside the CBSE 2026-27 text: LC oscillations (JEE Advanced) and Q and bandwidth (Entrance). */
const ENTRANCE_CONCEPTS = new Set(['lc-oscillations', 'sharpness']);
/** Concepts whose numbers are AC values, so every numeric question says whether they are rms or peak (Review Focus 3). */
const AC_VALUES = new Set(['alternating', 'rms', 'inductor', 'capacitor', 'lcr-series', 'resonance', 'ac-power', 'wattless', 'generator', 'transformer']);

describe('phy12-07 module', () => {
  it('exports its chunk marker', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-07');
  });
});

describe('phy12-07 generators', () => {
  it('has every planned template, each with a unique id, at least 20 in all', () => {
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(20);
    for (const name of [
      'rms-peak',
      'ac-equation',
      'rms-heating',
      'generator-peak',
      'generator-instant',
      'phase-single',
      'inductive-reactance',
      'inductor-current',
      'capacitive-reactance',
      'capacitor-current',
      'frequency-change',
      'lcr-impedance',
      'lcr-current',
      'lcr-phase',
      'element-voltages',
      'voltmeter-supply',
      'power-factor',
      'average-power',
      'wattless-current',
      'resonant-frequency',
      'resonance-voltage',
      'tuning',
      'resonance-side',
      'transformer-voltage',
      'transformer-current',
      'transmission-loss',
      'quality-factor',
      'bandwidth',
      'lc-current',
    ]) {
      expect(names, name).toContain(name);
    }
  });

  it('covers easy, medium and complex', () => {
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(4);
  });

  it('entrance extras never carry cbse12, and LC oscillations are JEE Advanced only', () => {
    for (const t of templates.filter((x) => x.learningStage === 'entrance' || ENTRANCE_CONCEPTS.has(x.conceptId))) {
      expect(t.exams, t.id).not.toContain('cbse12');
      expect(t.learningStage, t.id).toBe('entrance');
    }
    for (const t of templates.filter((x) => x.conceptId === 'lc-oscillations')) expect(t.exams, t.id).toEqual(['jee-adv']);
  });

  it('every AC numeric question whose answer is a voltage, current or power says whether its values are rms or peak', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric' && AC_VALUES.has(x.conceptId))) {
      for (const seed of seeds(30)) {
        const q = build(t.id, seed) as NumericQuestion;
        if (!['V', 'kV', 'A', 'mA', 'W', 'kW'].includes(q.unit)) continue;
        expect([q.prompt, ...q.conventions].join(' '), `${q.id}: ${q.prompt}`).toMatch(/\brms\b|\bpeak\b/);
      }
    }
  });

  it('only entrance items say a calculator may be used', () => {
    for (const t of templates) {
      const q = build(t.id, 7);
      if (/calculator/i.test(q.conventions.join(' '))) expect(t.learningStage, t.id).toBe('entrance');
    }
  });

  it('a circuit figure never labels the current it asks for', () => {
    for (const t of templates) {
      for (const seed of seeds(30)) {
        const q = build(t.id, seed);
        if (q.figure?.type !== 'circuit') continue;
        const fig = q.figure as CircuitFigure;
        if (/\bcurrent\b/.test(q.prompt) && q.kind === 'numeric' && (q as NumericQuestion).unit === 'A') {
          for (const key of ['I', 'Ip', 'Is']) expect(fig.labels[key], `${q.id} labels ${key}`).toBeUndefined();
        }
      }
    }
  });
});

describe('phy12-07 pack', () => {
  it('has a concept for every CBSE line and both extras, with LCR at phasors-only depth', () => {
    const ids = pack.concepts.map((c) => c.id);
    for (const id of ['alternating', 'rms', 'inductor', 'capacitor', 'lcr-series', 'resonance', 'ac-power', 'wattless', 'generator', 'transformer', 'sharpness', 'lc-oscillations']) expect(ids, id).toContain(id);
    const get = (id: string) => pack.concepts.find((c) => c.id === id)!;
    expect(get('lcr-series').depth).toBe('phasors-only');
    expect(get('generator').ncertSection).toMatch(/6\.8/);
    expect(get('lc-oscillations').exams).toEqual(['jee-adv']);
    for (const id of ENTRANCE_CONCEPTS) expect(get(id).exams, id).not.toContain('cbse12');
  });

  it('every concept’s lesson has an exam block', () => {
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('has the impedance and generator storyboards with marks on every step, and at least 18 cards', () => {
    const boards = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'storyboard' ? [b] : [])));
    for (const id of ['sb-lcr-impedance', 'sb-generator-emf']) {
      const board = boards.find((b) => b.id === id);
      expect(board, id).toBeDefined();
      expect(board!.steps.every((s) => (s.marks ?? 0) > 0), id).toBe(true);
    }
    expect(pack.cards.length).toBeGreaterThanOrEqual(18);
  });

  it('no CBSE item, hand-written or in a lesson check, is about LC oscillations or the sharpness of resonance', () => {
    const checks = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])));
    for (const q of [...pack.handwritten, ...checks]) {
      if (ENTRANCE_CONCEPTS.has(q.conceptId)) {
        expect(q.exams, q.id).not.toContain('cbse12');
        expect(q.learningStage, q.id).toBe('entrance');
      }
    }
  });

  it('has at least 20 hand-written questions of every board kind, with a 5-mark answer and MCQ answers spread over a–d', () => {
    const hw = pack.handwritten;
    expect(hw.length).toBeGreaterThanOrEqual(20);
    expect(hw.some((q) => q.kind === 'ar')).toBe(true);
    expect(hw.some((q) => q.kind === 'order')).toBe(true);
    for (const marks of [2, 3, 5]) expect(hw.some((q) => q.kind === 'long' && q.marks === marks), `${marks}-mark long answer`).toBe(true);
    expect(hw.some((q) => q.learningStage === 'entrance')).toBe(true);
    const answers = new Set(hw.filter((q): q is McqQuestion => q.kind === 'mcq').map((q) => q.answer));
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
    expect(pack.ladder[0]!.labId).toBe(`${CH}.lab.lcr`);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')!.timerSeconds).toBe(45);
    expect(pack.ladder.find((l) => l.kind === 'checkpoint')!.passMark).toBe(0.8);
  });

  it('no level but Entrance form ever draws an entrance concept or item', () => {
    const entranceOnly = (q: Question) => !q.exams.includes('cbse12') || ENTRANCE_CONCEPTS.has(q.conceptId) || q.learningStage === 'entrance';
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      for (let attempt = 1; attempt <= 20; attempt++) {
        for (const q of planSession(pack, templates, level, 'learner', attempt).questions) expect(entranceOnly(q), `${level.id} → ${q.id}`).toBe(false);
      }
    }
  });

  it('the checkpoint always has a numeric LCR item and a transfer item (a transformer or a generator)', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    const transfer = new Set(['transformer', 'generator']);
    for (let i = 0; i < 20; i++) {
      const qs: Question[] = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric' && (q.conceptId === 'lcr-series' || q.conceptId === 'resonance'))).toBe(true);
      expect(qs.some((q) => transfer.has(q.conceptId))).toBe(true);
    }
  });

  it('the quick sheet has the impedance derivation and at least 8 traps', () => {
    expect(pack.quickSheet.derivations.map((d) => d.storyboardId)).toContain('sb-lcr-impedance');
    expect(pack.quickSheet.traps.length).toBeGreaterThanOrEqual(8);
  });
});

// ── The Discover lab, run on the accircuit model ─────────────────────────────────────────────────────────────────
const lab = pack.labs.find((l) => l.id === `${CH}.lab.lcr`) as LabSpec;
const BASE: AcParams = { ...acCircuitModel.defaultParams, ...(lab?.simulation.params as Partial<AcParams>) };
const STATE_KEYS = new Set(acCircuitModel.stateVariables as readonly string[]);

/** The model's results after applying `set` (by variable id; each binding has the same key here) on top of `from`. */
function at(set: Record<string, unknown>, from: { state: AcState; params: AcParams } = { state: acCircuitModel.initialize(BASE), params: BASE }) {
  let state = from.state;
  const params = { ...from.params };
  for (const [k, v] of Object.entries(set)) if (!STATE_KEYS.has(k)) (params as Record<string, unknown>)[k] = v;
  for (const [k, v] of Object.entries(set)) if (STATE_KEYS.has(k)) state = acCircuitModel.setVariable(state, k, v as number, params);
  return { state, params, r: acCircuitModel.derive(state, params) as unknown as Record<string, number> };
}
const unavailableShown = (id: string, r: Record<string, number>) => {
  const q = lab.quantities.find((x) => x.id === id)!;
  return (q.unavailable ?? []).some((u) => evaluateCondition(u.when, { results: r }));
};

describe('phy12-07 lab', () => {
  it('is the Discover lab on accircuit, with the activity floor', () => {
    expect(lab).toBeDefined();
    expect(lab.simulation.model).toBe('accircuit');
    expect(lab.watch.length).toBeGreaterThanOrEqual(6);
    expect(lab.watch.length).toBeLessThanOrEqual(10);
    expect(lab.activities.observe.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.predict.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.explain.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.challenges.length).toBeGreaterThanOrEqual(2);
  });

  it('sets the circuit it wants (the model defaults to L) and leaves the XII-8 views out', () => {
    expect(lab.simulation.params.circuit).toBeDefined();
    const layers = lab.visualization.layers.map((l) => l.id);
    for (const id of ['wave', 'spectrum', 'capacitor']) expect(layers, id).not.toContain(id);
    for (const id of ['circuit', 'phasors', 'traces', 'power', 'resonance', 'transformer', 'lc']) expect(layers, id).toContain(id);
    const lcModes = lab.modes.filter((m) => m.layers.includes('lc'));
    expect(lcModes.length).toBe(1);
    expect(lcModes[0]!.label).toMatch(/Entrance/);
  });

  it('names every stand-in value instead of showing it as a measured 0', () => {
    // An element the circuit does not have: R alone (0), L alone (1), C alone (2).
    const R = at({ circuit: 'R' }).r;
    const L = at({ circuit: 'L' }).r;
    const C = at({ circuit: 'C' }).r;
    const LCR = at({ circuit: 'LCR' }).r;
    for (const id of ['inductorVoltage', 'capacitorVoltage', 'inductiveReactance', 'capacitiveReactance', 'resonantFrequency', 'quality', 'bandwidth']) expect(unavailableShown(id, R), `${id} for R alone`).toBe(true);
    for (const id of ['resistorVoltage', 'capacitorVoltage', 'capacitiveReactance', 'resonantFrequency', 'quality', 'bandwidth']) expect(unavailableShown(id, L), `${id} for L alone`).toBe(true);
    for (const id of ['resistorVoltage', 'inductorVoltage', 'inductiveReactance', 'resonantFrequency', 'quality', 'bandwidth']) expect(unavailableShown(id, C), `${id} for C alone`).toBe(true);
    for (const id of ['resistorVoltage', 'inductorVoltage', 'capacitorVoltage', 'inductiveReactance', 'capacitiveReactance', 'resonantFrequency', 'quality', 'bandwidth']) expect(unavailableShown(id, LCR), `${id} in LCR`).toBe(false);
    expect(unavailableShown('inductiveReactance', L)).toBe(false);
    expect(unavailableShown('capacitiveReactance', C)).toBe(false);
    // The line loss is capped at 100 %: a 1 : 1 transformer at 10 V sends 10 kW as 1000 A.
    const overloaded = at({ np: 1000, ns: 1000, vrms: 10 }).r;
    expect(overloaded.lineOverloaded).toBe(1);
    expect(unavailableShown('lineLoss', overloaded)).toBe(true);
    expect(unavailableShown('lineLoss', at({ np: 100, ns: 2000, vrms: 230 }).r)).toBe(false);
  });

  it('Predict explanations give the numbers the model shows', () => {
    const run = (id: string) => {
      const p = lab.activities.predict.find((x) => x.id === id)!;
      const given = at(p.given as Record<string, unknown>);
      return [at({ [p.variable]: p.from }, given).r[p.quantity]!, at({ [p.variable]: p.to }, given).r[p.quantity]!];
    };
    const [l1, l2] = run('inductor-frequency');
    expect(l1).toBeCloseTo(7.0, 1);
    expect(l2).toBeCloseTo(3.5, 1);
    const [c1, c2] = run('capacitor-frequency');
    expect(c1).toBeCloseTo(0.69, 2);
    expect(c2).toBeCloseTo(1.38, 2);
    const [r1, r2] = run('towards-resonance');
    expect(r1).toBeCloseTo(2.4, 1);
    expect(r2).toBeCloseTo(23, 0);
  });

  it('every Watch step says what the model shows', () => {
    let s = at({});
    const steps = lab.watch.map((w) => (s = at(w.set as Record<string, unknown>, s)).r);
    expect(steps[0]!.circuit).toBe(0);
    expect(steps[0]!.vpeak).toBeCloseTo(311, 0);
    expect(steps[0]!.irms).toBeCloseTo(2.2, 9);
    expect(steps[1]!.circuit).toBe(1);
    expect(steps[1]!.lagLead).toBe(1);
    expect(steps[2]!.circuit).toBe(2);
    expect(steps[2]!.lagLead).toBe(-1);
    expect(steps[3]!.circuit).toBe(3);
    expect(steps[3]!.power).toBeGreaterThan(0);
    const resonant = steps.find((r) => r.atResonance === 1);
    expect(resonant, 'a Watch step reaches resonance').toBeDefined();
    const transformer = steps.find((r) => r.stepUp === 1);
    expect(transformer, 'a Watch step shows a step-up transformer').toBeDefined();
  });
});
