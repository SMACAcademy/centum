import type { ChargeFigure, LabSpec, McqQuestion, Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { evaluateCondition } from '@centum/lab';
import { planSession } from '@centum/learning';
import { efieldModel, type EfieldParams, type EfieldResults, type EfieldState } from '@centum/physics-models';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';
import { EPS0_NOTE, K_NOTE } from './templates/kit';

/**
 * The XII-1 floor (plan 2C Task 4 and Global Constraints). The shared checks in content.test.ts (pack rules, lab
 * integrity, the harness at 300 seeds, misconception ids, ladder tags) run on this chapter because it is staged;
 * these add what is particular to charges and fields: Gauss's theorem kept to its statement and the three
 * applications for CBSE, quantisation and additivity taught but never a CBSE item of their own, the plates view
 * kept out of every CBSE item, the constant (k or ε₀) stated wherever an answer needs one, charge signs drawn from
 * params, and a lab that never shows a stand-in value as physics.
 */
const { pack, templates, marker } = chapter;
const CH = 'phy12-01';
const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const build = (id: string, seed: number) => buildQuestion(templates.find((t) => t.id === id)!, seed).question;
const generated = () => templates.flatMap((t) => seeds(30).map((s) => buildQuestion(t, s).question));
const checks = () => pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])));

/** Concepts outside the CBSE 2026-27 text: quantisation and additivity (NCERT only) and the Entrance extras. */
const ENTRANCE_CONCEPTS = new Set(['quantisation', 'beyond']);
/** Templates whose answer needs a Coulomb constant, so each states k or ε₀ (es-authoring: the two differ by 0.13%). */
const NEEDS_CONSTANT = [
  'coulomb-force',
  'coulomb-distance',
  'line-force',
  'triangle-force',
  'point-field',
  'midpoint-field',
  'square-field',
  'dipole-far-field',
  'dipole-exact',
  'gauss-flux',
  'cube-face-flux',
  'line-field',
  'sheet-charge',
  'shell-field',
  'wire-density',
  'ring-axis',
];
/** Gauss items beyond the statement and the three applications (Review Focus 2). */
const GAUSS_BEYOND = /solid sphere|charged (solid|insulating|non-conducting) sphere|volume charge density|\bslab\b|thick shell|\bring\b|two (parallel )?sheets|non-uniform(ly)? charged/i;
/** The plates view: sideways deflection of a charge fired across a field, which the 2026-27 text does not have. */
const PLATES = /deflect|between (the |two )?(parallel )?plates|fired (across|between)|parabol/i;

const text = (q: Question) => {
  const parts = [q.prompt, q.explanation, ...q.working.map((w) => w.text)];
  if (q.kind === 'mcq') parts.push(...q.options.map((o) => o.text));
  if (q.kind === 'ar') parts.push(q.assertion, q.reason);
  if (q.kind === 'order') parts.push(...q.items.map((i) => i.text));
  if (q.kind === 'long') parts.push(...q.model.map((m) => m.text));
  return parts.join(' ');
};

describe('phy12-01 module', () => {
  it('exports its chunk marker', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-01');
  });
});

describe('phy12-01 generators', () => {
  it('has every planned template, each with a unique id, at least 20 in all', () => {
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(20);
    for (const name of [
      'coulomb-force',
      'coulomb-scale',
      'coulomb-distance',
      'line-force',
      'force-direction',
      'balance-point',
      'triangle-force',
      'point-field',
      'field-force',
      'midpoint-field',
      'null-point',
      'square-field',
      'dipole-moment',
      'dipole-far-field',
      'dipole-exact',
      'dipole-field-direction',
      'dipole-torque',
      'torque-angle',
      'torque-direction',
      'plane-flux',
      'gauss-flux',
      'cube-face-flux',
      'line-field',
      'sheet-charge',
      'shell-field',
      'wire-density',
      'electron-count',
      'ring-axis',
      'plate-deflection',
    ]) {
      expect(names, name).toContain(name);
    }
  });

  it('covers easy, medium and complex', () => {
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(4);
  });

  it('entrance extras never carry cbse12, and quantisation, the ring and the plates are Entrance only', () => {
    for (const t of templates.filter((x) => x.learningStage === 'entrance' || ENTRANCE_CONCEPTS.has(x.conceptId))) {
      expect(t.exams, t.id).not.toContain('cbse12');
      expect(t.learningStage, t.id).toBe('entrance');
    }
    for (const name of ['electron-count', 'ring-axis', 'plate-deflection']) expect(templates.find((t) => t.id === `${CH}.${name}`)!.exams, name).not.toContain('cbse12');
  });

  it('every question that needs a Coulomb constant states k or ε₀, and never both', () => {
    for (const name of NEEDS_CONSTANT) {
      for (const seed of seeds(20)) {
        const q = build(`${CH}.${name}`, seed);
        const k = q.conventions.includes(K_NOTE);
        const e = q.conventions.includes(EPS0_NOTE);
        expect(k !== e, `${q.id}: ${q.conventions.join(' | ')}`).toBe(true);
      }
    }
  });

  it('only entrance items say a calculator may be used', () => {
    for (const t of templates) {
      const q = build(t.id, 7);
      if (/calculator/i.test(q.conventions.join(' '))) expect(t.learningStage, t.id).toBe('entrance');
    }
  });

  it('a charge figure draws every labelled charge’s sign from params and never labels an arrow with a number', () => {
    let figures = 0;
    for (const q of generated()) {
      if (q.figure?.type !== 'charges') continue;
      figures += 1;
      const fig = q.figure as ChargeFigure;
      if (fig.scene !== 'dipole') {
        for (const key of ['q1', 'q2', 'q3', 'q4']) {
          if (fig.labels[key] === undefined) continue;
          expect([1, -1], `${q.id}: sign of ${key}`).toContain(fig.params[`s${key.slice(1)}`]);
          expect(fig.labels[key], `${q.id}: ${key} label carries no sign`).not.toMatch(/^[+−-]/);
        }
      }
      for (const key of ['E', 'F', 'F1', 'F2', 'p', 'E0']) if (fig.labels[key] !== undefined) expect(fig.labels[key], `${q.id} labels ${key}`).not.toMatch(/\d/);
    }
    expect(figures).toBeGreaterThan(0);
  });

  it('a direction question’s answer is one of its fixed choices', () => {
    for (const name of ['force-direction', 'dipole-field-direction', 'torque-direction']) {
      const texts = new Set<string>();
      for (const seed of seeds(60)) {
        const q = build(`${CH}.${name}`, seed) as McqQuestion;
        texts.add(q.options.find((o) => o.id === q.answer)!.text);
      }
      expect(texts.size, name).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('phy12-01 pack', () => {
  it('has a concept for every CBSE line and the extras, with Gauss’s law at statement depth', () => {
    const ids = pack.concepts.map((c) => c.id);
    for (const id of ['charge', 'quantisation', 'coulomb', 'superposition', 'field', 'flux', 'dipole', 'dipole-torque', 'continuous', 'gauss-law', 'gauss-applications', 'beyond']) expect(ids, id).toContain(id);
    const get = (id: string) => pack.concepts.find((c) => c.id === id)!;
    expect(get('gauss-law').depth).toBe('statement-only');
    expect(get('gauss-applications').depth).toBe('derivation-required');
    expect(get('quantisation').ncertSection).toMatch(/1\.4/);
    for (const id of ENTRANCE_CONCEPTS) expect(get(id).exams, id).not.toContain('cbse12');
  });

  it('every concept’s lesson has an exam block', () => {
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('has the dipole, torque and Gauss storyboards with marks on every step, and at least 18 cards', () => {
    const boards = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'storyboard' ? [b] : [])));
    for (const id of ['sb-dipole-axial', 'sb-dipole-equatorial', 'sb-dipole-torque', 'sb-gauss-line', 'sb-gauss-sheet', 'sb-gauss-shell']) {
      const board = boards.find((b) => b.id === id);
      expect(board, id).toBeDefined();
      expect(board!.steps.every((s) => (s.marks ?? 0) > 0), id).toBe(true);
    }
    expect(pack.cards.length).toBeGreaterThanOrEqual(18);
  });

  it('no CBSE item is about quantisation, the plates or a Gauss application beyond the three', () => {
    const all = [...pack.handwritten, ...checks(), ...generated()];
    for (const q of all) {
      if (ENTRANCE_CONCEPTS.has(q.conceptId)) {
        expect(q.exams, q.id).not.toContain('cbse12');
        expect(q.learningStage, q.id).toBe('entrance');
      }
      if (!q.exams.includes('cbse12')) continue;
      expect(text(q), `${q.id} plates`).not.toMatch(PLATES);
      expect(text(q), `${q.id} Gauss beyond the three`).not.toMatch(GAUSS_BEYOND);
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

  it('has the 13-level ladder: Discover first, entrance form optional, board form by stage, a 45 s challenge and a checkpoint at 0.8', () => {
    expect(pack.ladder.map((l) => l.kind)).toEqual(['discover', 'lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'checkpoint']);
    expect(pack.ladder[0]!.labId).toBe(`${CH}.lab.fields`);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'board')!.source.stages).toEqual(['board']);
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

  it('the checkpoint always has a superposition item, a dipole item and a Gauss application', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    for (let i = 0; i < 20; i++) {
      const qs: Question[] = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.conceptId === 'superposition' || (q.conceptId === 'field' && q.figure?.type === 'charges'))).toBe(true);
      expect(qs.some((q) => q.conceptId === 'dipole' || q.conceptId === 'dipole-torque')).toBe(true);
      expect(qs.some((q) => q.conceptId === 'gauss-applications')).toBe(true);
    }
  });

  it('the quick sheet has the dipole and Gauss derivations and at least 8 traps', () => {
    const ids = pack.quickSheet.derivations.map((d) => d.storyboardId);
    for (const id of ['sb-dipole-axial', 'sb-dipole-torque', 'sb-gauss-line', 'sb-gauss-sheet', 'sb-gauss-shell']) expect(ids, id).toContain(id);
    expect(pack.quickSheet.traps.length).toBeGreaterThanOrEqual(8);
  });
});

// ── The Discover lab, run on the efield model ────────────────────────────────────────────────────────────────────
const lab = pack.labs.find((l) => l.id === `${CH}.lab.fields`) as LabSpec;
const BASE: EfieldParams = { ...efieldModel.defaultParams, ...(lab?.simulation.params as Partial<EfieldParams>) };
const STATE_KEYS = new Set(efieldModel.stateVariables as readonly string[]);
type Run = { state: EfieldState; params: EfieldParams; r: Record<string, number> };

/** The model's results after applying `set` (by variable id; each binding has the same key here) on top of `from`. */
function at(set: Record<string, unknown>, from: Run | null = null): Run {
  let state = from?.state ?? efieldModel.initialize(BASE);
  const params = { ...(from?.params ?? BASE) };
  for (const [k, v] of Object.entries(set)) if (!STATE_KEYS.has(k)) (params as Record<string, unknown>)[k] = v;
  for (const [k, v] of Object.entries(set)) if (STATE_KEYS.has(k)) state = efieldModel.setVariable(state, k, v as number, params);
  return { state, params, r: efieldModel.derive(state, params) as unknown as Record<string, number> };
}
const unavailableShown = (id: string, r: Record<string, number>) => {
  const q = lab.quantities.find((x) => x.id === id)!;
  return (q.unavailable ?? []).some((u) => evaluateCondition(u.when, { results: r }));
};

describe('phy12-01 lab', () => {
  it('is the Discover lab on efield, with the activity floor', () => {
    expect(lab).toBeDefined();
    expect(lab.simulation.model).toBe('efield');
    expect(lab.watch.length).toBeGreaterThanOrEqual(6);
    expect(lab.watch.length).toBeLessThanOrEqual(10);
    expect(lab.activities.observe.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.predict.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.explain.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.challenges.length).toBeGreaterThanOrEqual(2);
  });

  it('keeps the plates view in one mode labelled Entrance, and no CBSE activity uses it', () => {
    const plates = lab.modes.filter((m) => m.layers.includes('plates'));
    expect(plates.length).toBe(1);
    expect(plates[0]!.label).toMatch(/Entrance/);
    const id = plates[0]!.id;
    expect(lab.watch.some((w) => w.mode === id)).toBe(false);
    expect(lab.activities.predict.some((p) => p.mode === id)).toBe(false);
    expect(lab.activities.challenges.some((c) => c.mode === id)).toBe(false);
    for (const q of lab.quantities.filter((x) => x.highlight === 'plates')) expect(q.name, q.id).toMatch(/\(Entrance\)/);
    for (const mode of lab.modes.filter((m) => m.id !== id)) expect(mode.equations, mode.id).not.toContain('deflection');
  });

  it('names every stand-in value instead of showing it as a measured 0', () => {
    // Equal charges, P at their midpoint: no field and no force, so no direction.
    const cancel = at({ q1: 2, q2: 2, q3: 1, sep: 10, px: 0, py: 0 }).r;
    expect(cancel.noField).toBe(1);
    expect(cancel.noNetForce).toBe(1);
    for (const id of ['fieldAngle', 'netAngle']) expect(unavailableShown(id, cancel), id).toBe(true);
    // q₃ uncharged: no force on it, though there is a field.
    const unchargedProbe = at({ q1: 2, q2: -3, q3: 0, px: 0, py: 8 }).r;
    expect(unavailableShown('netAngle', unchargedProbe)).toBe(true);
    expect(unavailableShown('fieldAngle', unchargedProbe)).toBe(false);
    // P on top of q₁: the model holds the distance at 1 cm.
    const close = at({ q1: 2, q2: -3, sep: 10, px: -5, py: 0 }).r;
    expect(close.tooClose).toBe(1);
    for (const id of ['field', 'fieldAngle', 'netForce', 'netAngle']) expect(unavailableShown(id, close), id).toBe(true);
    // Not a dipole: no pair moment, and no comparison of E with p.
    const notDipole = at({ q1: 2, q2: -3 }).r;
    expect(notDipole.isDipole).toBe(0);
    for (const id of ['pairMoment', 'fieldAlongP']) expect(unavailableShown(id, notDipole), id).toBe(true);
    const isDipole = at({ q1: -1, q2: 1, sep: 2, px: 0, py: 10 }).r;
    expect(isDipole.isDipole).toBe(1);
    for (const id of ['pairMoment', 'fieldAlongP', 'field', 'fieldAngle']) expect(unavailableShown(id, isDipole), id).toBe(false);
    // The plates: where it hits only when it hits, the exit angle only when it gets out.
    const through = at({ fieldE: 1000, speed: 30000 }).r;
    const hits = at({ fieldE: 100000, speed: 1000 }).r;
    expect([through.hitsPlate, hits.hitsPlate]).toEqual([0, 1]);
    expect(unavailableShown('hitX', through)).toBe(true);
    expect(unavailableShown('hitX', hits)).toBe(false);
    expect(unavailableShown('exitAngle', hits)).toBe(true);
    expect(unavailableShown('exitAngle', through)).toBe(false);
    // Real zeros stay numbers: the field inside the shell and the net force on a dipole.
    const inside = at({ source: 'shell', amount: 2, dist: 5 }).r;
    expect(inside.appField).toBe(0);
    expect(unavailableShown('appField', inside)).toBe(false);
    expect(lab.quantities.find((q) => q.id === 'dipoleNetForce')!.unavailable ?? []).toEqual([]);
  });

  it('every Watch step says what the model shows', () => {
    let s: Run | null = null;
    const steps = lab.watch.map((w) => (s = at(w.set as Record<string, unknown>, s)).r);
    const [coulomb, superpose, equatorial, axial, torque, flux, gauss, line, shellIn, shellOut] = steps as unknown as EfieldResults[];
    expect(coulomb!.force12).toBeCloseTo(5.4, 9);
    expect(coulomb!.interaction).toBe(-1);
    expect(superpose!.netForce).toBeCloseTo(0.636, 3);
    expect(superpose!.netAngle).toBeCloseTo(90, 6);
    expect(equatorial!.field / 1e5).toBeCloseTo(1.77, 2);
    expect(equatorial!.fieldAlongP).toBeCloseTo(-1, 6);
    expect(axial!.field / 1e5).toBeCloseTo(3.67, 2);
    expect(axial!.fieldAlongP).toBeCloseTo(1, 6);
    expect(torque!.torque).toBeCloseTo(5e-4, 12);
    expect(torque!.dipoleNetForce).toBe(0);
    expect(flux!.flux).toBeCloseTo(250, 6);
    expect(gauss!.gaussFlux / 1e5).toBeCloseTo(2.26, 2);
    expect(gauss!.enclosedCount).toBe(1);
    expect(line!.appField / 1e5).toBeCloseTo(1.80, 2);
    expect(shellIn!.appField).toBe(0);
    expect(shellIn!.insideShell).toBe(1);
    expect(shellOut!.appField).toBeCloseTo(4.5e5, 3);
  });

  it('Predict explanations give the numbers the model shows', () => {
    const run = (id: string) => {
      const p = lab.activities.predict.find((x) => x.id === id)!;
      const given = at(p.given as Record<string, unknown>);
      return [at({ [p.variable]: p.from }, given).r[p.quantity]!, at({ [p.variable]: p.to }, given).r[p.quantity]!] as [number, number];
    };
    const [f1, f2] = run('twice-as-far');
    expect([f1, f2].map((v) => Number(v.toFixed(2)))).toEqual([5.4, 1.35]);
    const [g1, g2] = run('bigger-sphere');
    expect(g1 / 1e5).toBeCloseTo(2.26, 2);
    expect(g2).toBeCloseTo(g1, 6);
    const [s1, s2] = run('sheet-distance');
    expect(s1 / 1e4).toBeCloseTo(5.65, 2);
    expect(s2).toBeCloseTo(s1, 6);
    const [t1, t2] = run('turn-dipole');
    expect([t1, t2]).toEqual([expect.closeTo(5e-4, 12), expect.closeTo(1e-3, 12)]);
  });

  it('every observe, challenge and Explain card can be reached', () => {
    const holds = (c: Parameters<typeof evaluateCondition>[0], r: Record<string, number>, mode?: string) => evaluateCondition(c, { results: r, ...(mode ? { mode } : {}) });
    const observe = (id: string) => lab.activities.observe.find((o) => o.id === id)!.condition;
    expect(holds(observe('attract'), at({ q1: 2, q2: -3 }).r)).toBe(true);
    expect(holds(observe('no-field'), at({ q1: 2, q2: 2, sep: 10, px: 0, py: 0 }).r)).toBe(true);
    expect(holds(observe('biggest-twist'), at({ theta: 90 }).r)).toBe(true);
    expect(holds(observe('zero-flux'), at({ q1: 2, q2: -2, q3: 0, sep: 10, gaussR: 12 }).r)).toBe(true);
    expect(holds(observe('inside-shell'), at({ source: 'shell', dist: 5 }).r)).toBe(true);
    const challenge = (id: string) => lab.activities.challenges.find((c) => c.id === id)!;
    const balance = challenge('balance');
    expect(holds(balance.goal, at({ ...(balance.given as Record<string, unknown>), px: -5, py: 0 }).r)).toBe(true);
    const half = challenge('half-flux');
    expect(holds(half.goal, at({ ...(half.given as Record<string, unknown>), tilt: 60 }).r)).toBe(true);
    const shell = challenge('shell-distance');
    expect(holds(shell.goal, at({ ...(shell.given as Record<string, unknown>), dist: 20 }).r)).toBe(true);
    for (const card of lab.activities.explain) expect(card.body, card.id).toMatch(/\{\{\w+\}\}/);
  });
});
