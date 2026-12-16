import type { McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { evaluateCondition, type Condition } from '@centum/lab';
import { checkLab } from '@centum/lab/spec';
import { levelTemplates, planSession } from '@centum/learning';
import { semiconductorModel, type SemiconductorParams, type SemiconductorState } from '@centum/physics-models';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';

/**
 * XII-14 Semiconductor Electronics (plan 2D Task 4): the chapter's own floor, depth, units and lab checks, on top of
 * the generic checks every staged chapter gets in content.test.ts (pack rules, labs, harness at 300 seeds,
 * misconception ids, ladders, buildsOn links).
 */
const { pack, templates, marker } = chapter;
const CH = 'phy12-14';
const ENTRANCE_CONCEPTS = ['rectifier-values'];
const OFF_SYLLABUS = /zener|light[- ]emitting|photo-?diode|solar cell|photovoltaic|transistor|logic gate|\b(AND|OR|NOT|NAND|NOR) gates?\b|truth table|optoelectronic/i;
/** Case-sensitive: the abbreviations, without catching “led” or “nor” in ordinary prose. */
const OFF_SYLLABUS_ABBREVIATIONS = /\bLEDs?\b|\bNAND\b|\bNOR\b/;
const BEYOND_DEPTH = /shockley|diode equation|e\^\{\s*(qV|eV|V)\s*\/|exp\s*\(\s*(qV|eV)|depletion[- ](layer )?width formula|\\sqrt\{\s*\\dfrac\{2\\varepsilon|\\sqrt\{\s*2\\varepsilon/i;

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

describe('phy12-14 floor (plan 2D Global Constraints)', () => {
  it('is marked for the offline pack builder', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-14');
  });

  it('has every planned generator, each with a unique id, at least 20, across easy, medium and complex', () => {
    const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
    expect(new Set(names).size).toBe(names.length);
    for (const name of [
      'series-ideal',
      'series-knee',
      'resistor-voltage',
      'reverse-series',
      'reverse-diode-voltage',
      'limiting-resistor',
      'forward-drop',
      'dynamic-resistance',
      'two-diodes-series',
      'opposed-diodes',
      'parallel-branches',
      'bias-from-potentials',
      'half-wave-frequency',
      'full-wave-frequency',
      'pulse-interval',
      'half-wave-peak',
      'centre-tap-peak',
      'conducting-diode',
      'half-wave-reversed',
      'output-polarity',
      'pulses-in-time',
      'breakdown-rating',
      'half-wave-load-current',
      'centre-tap-load-current',
      'average-output',
      'centre-tap-piv',
    ]) {
      expect(names, name).toContain(name);
    }
    expect(templates.length).toBeGreaterThanOrEqual(20);
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d && t.exams.includes('cbse12')).length, d).toBeGreaterThanOrEqual(3);
  });

  it('has at least 18 cards, 20 hand-written questions and an exam block for every concept', () => {
    expect(pack.cards.length).toBeGreaterThanOrEqual(18);
    expect(pack.handwritten.length).toBeGreaterThanOrEqual(20);
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('hand-written questions include assertion–reason, a rectifier worked in order, a case study and 2-, 3- and 5-mark answers with marks per point', () => {
    const kinds = new Set(pack.handwritten.map((q) => q.kind));
    for (const k of ['ar', 'order', 'long', 'mcq'] as const) expect(kinds.has(k), k).toBe(true);
    const longs = pack.handwritten.filter((q) => q.kind === 'long');
    const longMarks = new Set(longs.map((q) => q.marks));
    for (const m of [2, 3, 5]) expect(longMarks.has(m), `${m}-mark`).toBe(true);
    for (const q of longs) if (q.kind === 'long') for (const p of q.model) expect(p.marks, `${q.id}: ${p.text}`).toBeGreaterThan(0);
    // The working in order: which diode conducts in each half-cycle, and the output (half-wave and centre-tap).
    const orders = pack.handwritten.filter((q) => q.kind === 'order' && q.exams.includes('cbse12'));
    expect(orders.map((q) => q.conceptId)).toEqual(expect.arrayContaining(['half-wave', 'full-wave']));
    for (const q of orders.filter((x) => x.conceptId === 'full-wave')) expect(q.prompt, q.id).toMatch(/D₁|D1/);
    // A case study in the style of the sample paper's Q29: a passage and four 1-mark parts.
    const cases = longs.filter((q) => /^Case study/.test(q.prompt));
    expect(cases.length).toBeGreaterThanOrEqual(1);
    for (const q of cases) {
      expect(q.marks, q.id).toBe(4);
      if (q.kind === 'long') expect(q.model.map((p) => p.marks), q.id).toEqual([1, 1, 1, 1]);
      expect(q.exams, q.id).toContain('cbse12');
    }
    expect(pack.handwritten.some((q) => q.learningStage === 'entrance')).toBe(true);
  });

  it('spreads hand-written MCQ answers over all four positions', () => {
    const answers = pack.handwritten.flatMap((q) => (q.kind === 'mcq' ? [q.answer] : []));
    for (const a of ['a', 'b', 'c', 'd']) expect(answers, a).toContain(a);
  });

  it('has the two rectifier storyboards with marks on every step', () => {
    for (const id of ['sb-half-wave', 'sb-full-wave']) {
      const story = pack.lessons.flatMap((l) => l.blocks).find((b) => b.type === 'storyboard' && b.id === id);
      expect(story, id).toBeDefined();
      if (story?.type === 'storyboard') for (const s of story.steps) expect(s.marks, s.md).toBeGreaterThan(0);
    }
  });

  it('links only to its own concepts or to registered chapters XII-1 to XII-10', () => {
    const own = new Set(pack.concepts.map((c) => c.id));
    for (const c of pack.concepts) {
      for (const link of c.buildsOn) {
        if (link.includes(':')) expect(link, c.id).toMatch(/^phy12-(0[1-9]|10):/);
        else expect(own.has(link), `${c.id} → ${link}`).toBe(true);
      }
    }
  });
});

describe('phy12-14 generators check through @centum/modern-sim (Review Focus 5)', () => {
  const questions = sample(20);

  it('every verify rejects a wrong answer: a numeric answer 5% off, or another MCQ option', () => {
    for (const t of templates) {
      const q = questions.find((x) => x.templateId === t.id);
      expect(q, t.id).toBeDefined();
      if (!q) continue;
      expect(t.verify(q as never), `${t.id} accepts its own answer`).toBe(true);
      if (q.kind === 'numeric') {
        const off = { ...q, answer: q.answer * 1.05, exact: (q.exact ?? q.answer) * 1.05 };
        expect(t.verify(off as never), `${t.id} rejects a wrong number`).toBe(false);
      } else if (q.kind === 'mcq') {
        for (const o of q.options.filter((x) => x.id !== q.answer)) {
          expect(t.verify({ ...q, answer: o.id } as never), `${t.id} rejects option ${o.id}`).toBe(false);
        }
      }
    }
  });

  it('every generator file imports its checks from @centum/modern-sim', () => {
    for (const file of ['diode', 'rectifier', 'entrance']) {
      const source = readFileSync(fileURLToPath(new URL(`./templates/${file}.ts`, import.meta.url)), 'utf8');
      expect(source, file).toMatch(/from '@centum\/modern-sim'/);
    }
  });
});

describe('phy12-14: every prompt states its units and its diode model (modern-authoring, Review Focus 1)', () => {
  const questions = sample();

  it('every numeric prompt names the unit of its answer (or asks how many)', () => {
    for (const q of questions.filter((x): x is NumericQuestion => x.kind === 'numeric')) {
      if (q.unit === '1') expect(q.prompt, q.id).toMatch(/How many/);
      else expect(q.prompt, q.id).toContain(`in ${q.unit}`);
    }
  });

  it('every generated item on a diode or rectifier says how the diode is to be treated', () => {
    for (const q of questions) {
      const states = /ideal|constant forward voltage|straight line/.test(q.prompt);
      const qualitative = q.kind === 'mcq' && /half-cycle|frequency|pulses|polarity|potential of/.test(q.prompt);
      expect(states || qualitative, q.id).toBe(true);
    }
  });

  it('every number a prompt gives carries its unit (V, mA, Ω, Hz, s), unless it is a turns ratio or a count', () => {
    for (const q of questions) {
      for (const m of q.prompt.matchAll(/(?<![\w.:₀-₉])(\d+(?:\.\d+)?)(?![\d.])(\s*)(\S*)/g)) {
        const unit = m[3]!.replace(/[.,;)?]+$/, '');
        if (['V', 'mA', 'A', 'Ω', 'kΩ', 'Hz', 's', 'ms'].includes(unit)) continue;
        if (/^:\d/.test(m[3]!) || /^(turns|pulses|times|diodes?|of)$/.test(unit)) continue;
        expect.fail(`${q.id}: "${m[0].trim()}" in “${q.prompt}” has no unit`);
      }
    }
  });

  it('currents are conventional currents, stated in the conventions of every numeric current item', () => {
    for (const q of questions.filter((x): x is NumericQuestion => x.kind === 'numeric' && (x.unit === 'mA' || x.unit === 'A'))) {
      expect(q.conventions.join(' '), q.id).toMatch(/conventional current/);
    }
  });
});

describe('phy12-14 depth (modern-authoring, CBSE depth)', () => {
  const everything = () => JSON.stringify(pack) + JSON.stringify(sample(10));

  it('no Zener, LED, photodiode, solar cell, transistor or logic-gate content anywhere: pack, lab or generated questions', () => {
    const text = everything();
    expect(OFF_SYLLABUS.exec(text)?.[0] ?? null).toBeNull();
    expect(OFF_SYLLABUS_ABBREVIATIONS.exec(text)?.[0] ?? null).toBeNull();
  });

  it('no Shockley equation and no depletion-width formula', () => {
    const hit = BEYOND_DEPTH.exec(everything());
    expect(hit?.[0] ?? null).toBeNull();
  });

  it('energy bands are qualitative only: the concept says so, and no generator or calculation item is on them', () => {
    const bands = pack.concepts.find((c) => c.id === 'energy-bands')!;
    expect(bands.depth).toBe('qualitative');
    for (const t of templates) expect(['energy-bands', 'classification'], t.id).not.toContain(t.conceptId);
    for (const q of pack.handwritten.filter((x) => x.conceptId === 'energy-bands')) {
      expect(q.kind, q.id).not.toBe('numeric');
      expect(q.prompt, q.id).not.toMatch(/\b(Calculate|calculate|Find the value|work out)\b/);
    }
  });

  it('the rectifier values are Entrance only, for JEE Main', () => {
    const c = pack.concepts.find((x) => x.id === 'rectifier-values')!;
    expect(c.exams).toEqual(['jee-main']);
  });

  it('nothing in the chapter claims JEE Advanced, whose syllabus has no semiconductor devices (Phase B examiner, rulings-b-3)', () => {
    const tagged: string[] = [];
    const check = (where: string, exams: readonly string[] | undefined) => exams?.includes('jee-adv') && tagged.push(where);
    check('chapter', pack.chapter.exams);
    for (const c of pack.concepts) check(c.id, c.exams);
    for (const q of pack.handwritten) check(q.id, q.exams);
    for (const t of templates) check(t.id, t.exams);
    for (const l of pack.lessons) for (const b of l.blocks) if (b.type === 'check') check(`${l.conceptId} check`, b.question.exams);
    for (const line of pack.syllabus) check(line.line, line.exams);
    expect(tagged).toEqual([]);
  });

  it('the half-wave breakdown rating is CBSE (rulings-2-phy12-14 R2-06); the average output and the centre-tap PIV are Entrance; the chapter map and hand-written header say so', () => {
    const tagOf = (name: string) => templates.find((t) => t.id === `${CH}.${name}`)!;
    expect(tagOf('breakdown-rating')).toMatchObject({ conceptId: 'half-wave', learningStage: 'board', exams: ['cbse12', 'jee-main', 'neet'] });
    for (const name of ['average-output', 'centre-tap-piv']) expect(tagOf(name), name).toMatchObject({ conceptId: 'rectifier-values', learningStage: 'entrance', exams: ['jee-main'] });
    const map = readFileSync(fileURLToPath(new URL('../../../docs/chapters/physics-12-14.md', import.meta.url)), 'utf8');
    const header = readFileSync(fileURLToPath(new URL('./handwritten.ts', import.meta.url)), 'utf8').split('*/')[0]!;
    for (const [name, text] of [['chapter map', map], ['hand-written header', header]] as const) {
      // Paragraphs (or table rows) that call peak inverse voltage Entrance must say it is the centre-tap one, so none
      // makes the half-wave breakdown rating Entrance.
      const blocks = text.split(/\n(?=\s*(?:-|\||\*\s*$|\d+\.))/);
      for (const block of blocks.filter((b) => /peak inverse voltage|PIV/.test(b) && /Entrance|entrance/.test(b))) expect(block, name).toMatch(/centre-tap/);
      expect(text, name).toMatch(/breakdown[- ]rating[^]*?CBSE|CBSE[^]*?breakdown[- ]rating/);
    }
    expect(map).toMatch(/`breakdown-rating`/);
  });

  it('learner-facing texts that put peak inverse voltage under Entrance name the centre-tap one (final review, after R2-06)', () => {
    const concept = chapter.pack.concepts.find((c) => c.id === 'rectifier-values')!;
    const syllabus = chapter.pack.syllabus.filter((s) => /peak inverse voltage|PIV/.test(s.line));
    for (const [name, text] of [['concept title', concept.title], ['concept summary', concept.oneLiner], ...syllabus.map((s) => ['syllabus line', s.line] as const)] as const) {
      if (/peak inverse voltage|PIV/.test(text)) expect(text, name).toMatch(/centre-tap/);
    }
    expect(concept.oneLiner).toMatch(/half-wave[^.]*CBSE|CBSE[^.]*half-wave/);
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

  it('the checkpoint passes at 80% and always has a diode-circuit numeric and a rectifier item', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    expect(checkpoint.passMark).toBe(0.8);
    for (let i = 0; i < 20; i++) {
      const qs = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric' && q.conceptId === 'diode-circuits')).toBe(true);
      expect(qs.some((q) => q.conceptId === 'half-wave' || q.conceptId === 'full-wave')).toBe(true);
    }
  });

  it('covers every concept in the syllabus lines and marks the entrance extras', () => {
    const covered = new Set(pack.syllabus.flatMap((s) => s.covers));
    for (const c of pack.concepts) expect(covered.has(c.id), c.id).toBe(true);
    for (const s of pack.syllabus.filter((x) => /Entrance/.test(x.line))) expect(s.exams, s.line).not.toContain('cbse12');
  });
});

describe('phy12-14 lab phy12-14.lab.semiconductor (Discover)', () => {
  const lab = pack.labs.find((l) => l.id === `${CH}.lab.semiconductor`)!;
  const base = { ...semiconductorModel.defaultParams, ...(lab?.simulation.params ?? {}) } as SemiconductorParams;
  const results = (set: Partial<SemiconductorState>, params: Partial<SemiconductorParams> = {}) => {
    const p = { ...base, ...params };
    return semiconductorModel.derive({ ...semiconductorModel.initialize(p), ...set }, p) as unknown as Record<string, number>;
  };
  const shown = (condition: Condition | undefined, r: Record<string, number>, mode: string) => condition === undefined || evaluateCondition(condition, { results: r, mode });
  const FLAG_OF: Record<string, string> = { bandGap: 'bandsOverlap', freeCarriers: 'fewCarriers', effBarrier: 'barrierGone', depletion: 'barrierGone', current: 'overload', currentMicro: 'overload' };
  const flaggedState: Record<string, Record<string, number>> = {
    bandsOverlap: results({}, { solid: 'metal' }),
    fewCarriers: results({}, { solid: 'diamond' }),
    barrierGone: results({ bias: 0.75 }, { device: 'silicon' }),
    overload: results({ bias: 0.6 }, { device: 'germanium' }),
  };
  const clear = results({ bias: 0.5 }, { solid: 'silicon', device: 'silicon' });

  it('is the discover level on the semiconductor model, and passes checkLab', () => {
    expect(lab).toBeDefined();
    expect(lab.simulation.model).toBe('semiconductor');
    expect(pack.ladder[0]).toMatchObject({ kind: 'discover', labId: `${CH}.lab.semiconductor` });
    expect(checkLab(lab, semiconductorModel)).toEqual([]);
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

  it('uses only the bands, lattice, junction, curve, rectifier and labels layers, and none of the other devices’ controls or readouts', () => {
    const allowed = ['bands', 'lattice', 'junction', 'curve', 'rectifier', 'labels'];
    for (const id of [...lab.visualization.layers.map((l) => l.id), ...lab.modes.flatMap((m) => m.layers)]) expect(allowed, id).toContain(id);
    const keys = lab.variables.map((v) => v.binding.key);
    for (const banned of ['vin', 'gap', 'light', 'vi', 'a', 'b', 'beta', 'gate']) expect(keys, banned).not.toContain(banned);
    const device = lab.variables.find((v) => v.binding.key === 'device');
    if (device?.control.type === 'choice') expect(device.control.options.map((o) => o.value)).toEqual(['silicon', 'germanium']);
    const outputs = lab.quantities.map((q) => q.result);
    for (const banned of ['vout', 'seriesCurrent', 'loadCurrent', 'zenerCurrent', 'regulating', 'zenerPower', 'wavelength', 'ledColour', 'gapTimesWavelength', 'photoCurrent', 'shortCircuit', 'openVoltage', 'maxPower', 'efficiency', 'noLight', 'baseCurrent', 'collectorCurrent', 'emitterCurrent', 'vce', 'region', 'voltageGain', 'powerGain', 'notActive', 'alpha', 'y', 'nands', 'breakdown', 'brokenDown']) {
      expect(outputs, banned).not.toContain(banned);
    }
    for (const w of lab.watch) for (const [k, v] of Object.entries(w.set)) if (k === 'device') expect(['silicon', 'germanium']).toContain(v);
  });

  it('every flagged readout has an unavailable rule that fires when its flag is set and not when it is clear', () => {
    for (const [flag, r] of Object.entries(flaggedState)) expect(r[flag], flag).toBe(1);
    for (const flag of Object.keys(flaggedState)) expect(clear[flag], `${flag} clear`).toBe(0);
    for (const [id, flag] of Object.entries(FLAG_OF)) {
      const q = lab.quantities.find((x) => x.result === id);
      if (!q) continue;
      expect((q.unavailable ?? []).some((u) => evaluateCondition(u.when, { results: flaggedState[flag]! })), `${id} unavailable`).toBe(true);
      expect((q.unavailable ?? []).some((u) => evaluateCondition(u.when, { results: clear })), `${id} shown when clear`).toBe(false);
    }
    for (const id of ['bandGap', 'effBarrier', 'current']) expect(lab.quantities.some((q) => q.result === id), id).toBe(true);
  });

  it('no Explain card shows a flagged readout while its flag is set, in any mode', () => {
    for (const card of lab.activities.explain) {
      const used = [...card.body.matchAll(/\{\{(\w+)\}\}/g)].map((m) => lab.quantities.find((q) => q.id === m[1])?.result ?? m[1]!);
      const flags = [...new Set(used.flatMap((u) => (FLAG_OF[u] ? [FLAG_OF[u]] : [])))];
      for (const flag of flags) {
        for (const mode of lab.modes.map((m) => m.id)) expect(shown(card.when, flaggedState[flag]!, mode), `${card.id} in ${mode} with ${flag}`).toBe(false);
      }
    }
  });

  it('teaches only CBSE concepts', () => {
    for (const c of lab.conceptIds) expect(ENTRANCE_CONCEPTS, c).not.toContain(c);
  });

  it('every hand-written MCQ is well formed', () => {
    for (const q of pack.handwritten.filter((x): x is McqQuestion => x.kind === 'mcq')) expect(q.options.map((o) => o.id)).toContain(q.answer);
  });
});
