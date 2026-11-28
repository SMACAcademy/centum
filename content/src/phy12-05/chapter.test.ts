import type { McqQuestion, Question } from '@centum/content-schema';
import { buildQuestion, visibleStrings } from '@centum/generators';
import { levelTemplates, planSession } from '@centum/learning';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';
import { readNumbers } from './templates/kit';

/**
 * The XII-5 floor (plan 2B Task 5 and Global Constraints). The shared checks in content.test.ts (pack rules, lab
 * integrity, the harness at 300 seeds, misconception ids, ladder tags) run on this chapter because it is staged;
 * these add what is particular to magnetism and matter: the CBSE depth limits, the NCERT-only section 5.4, and the
 * topics the 2026-27 reprint does not have (the Earth's field, hysteresis).
 */
const { pack, templates, marker } = chapter;
const CH = 'phy12-05';
const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const build = (id: string, seed: number) => buildQuestion(templates.find((t) => t.id === id)!, seed).question;
const generated = (n: number): Question[] => templates.flatMap((t) => seeds(n).map((s) => build(t.id, s)));
const checks = (): Question[] => pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])));

/** CBSE lines marked "qualitative only" (the bar magnet as a solenoid, the dipole's field, the torque on it), and the
 * temperature effect, which the reprint describes without a formula. No CBSE-tagged numeric item may test them. */
const QUALITATIVE = new Set(['bar-magnet', 'equivalent-solenoid', 'dipole-field', 'dipole-in-field', 'temperature']);

/** Section 5.4 beyond magnetisation itself: H, susceptibility and permeability are NCERT only (content-plan row 5). */
const NCERT_ONLY = 'intensity-susceptibility';

/** Out of the 2026-27 reprint: the Earth's field and hysteresis (the lab's earth, loop and compare layers). */
const ABSENT = /hysteresis|retentivity|coercivity|declination|angle of dip|\bdip circle|magnetic meridian|horizontal component|earth[’']s (magnetic )?field|earth[’']s magnetism/i;

/** The lab model's illustrative data (its χ values, Curie temperatures and needle), never quoted in a question. */
const MODEL_DATA = [1.66e-5, 9.8e-6, 2.6e-5, 2.3e-5, 2.1e-6, 631, 1043, 7.5e-6];

describe('phy12-05 module', () => {
  it('exports its chunk marker', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-05');
  });
});

describe('phy12-05 generators', () => {
  it('has every planned template, each with a unique id, at least 12 in all', () => {
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(12);
    for (const name of [
      'field-lines',
      'bar-magnet',
      'solenoid-equivalent',
      'dipole-direction',
      'torque-orientation',
      'gauss-closed',
      'gauss-surface',
      'gauss-tilted',
      'material-class',
      'material-behaviour',
      'materials-identify',
      'magnetisation',
      'magnetisation-atoms',
      'temperature-effect',
      'axial-field',
      'equatorial-field',
      'dipole-compare',
      'magnet-torque',
      'magnet-work',
      'solenoid-torque',
      'bhm',
      'curie-law',
    ]) {
      expect(names, name).toContain(name);
    }
  });

  it('covers easy, medium and complex', () => {
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(4);
  });

  it('entrance items never carry cbse12, and nothing carries jee-adv (no magnetism of matter in its list)', () => {
    for (const t of templates.filter((x) => x.learningStage === 'entrance')) expect(t.exams, t.id).not.toContain('cbse12');
    for (const t of templates) expect(t.exams, t.id).not.toContain('jee-adv');
    for (const q of pack.handwritten.filter((x) => x.learningStage === 'entrance')) expect(q.exams, q.id).not.toContain('cbse12');
  });

  it('no CBSE-tagged numeric item tests a qualitative-only line (Review Focus 2)', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric' && QUALITATIVE.has(x.conceptId))) expect(t.exams, t.id).not.toContain('cbse12');
    for (const q of [...pack.handwritten, ...checks()].filter((x) => x.kind === 'numeric' && QUALITATIVE.has(x.conceptId))) expect(q.exams, q.id).not.toContain('cbse12');
  });

  it('H, susceptibility and permeability items are tagged by the exams that test them, never cbse12', () => {
    for (const t of templates.filter((x) => x.conceptId === NCERT_ONLY)) expect(t.exams, t.id).not.toContain('cbse12');
    for (const q of [...pack.handwritten, ...checks()].filter((x) => x.conceptId === NCERT_ONLY)) expect(q.exams, q.id).not.toContain('cbse12');
    // A CBSE item may not lean on χ or μr either.
    const cbse = [...generated(30), ...pack.handwritten, ...checks()].filter((q) => q.exams.includes('cbse12'));
    for (const q of cbse) expect(visibleStrings(q).join(' '), q.id).not.toMatch(/χ|\\chi|susceptib|relative permeability|μ_r|\\mu_r/);
  });

  it('no item is about the Earth’s field or hysteresis, which the 2026-27 reprint does not have', () => {
    for (const q of [...generated(30), ...pack.handwritten, ...checks()]) expect(visibleStrings(q).join(' '), q.id).not.toMatch(ABSENT);
  });

  it('no item quotes the lab’s illustrative χ values, Curie temperatures or needle as data', () => {
    // The data a question gives are in its prompt and conventions (an answer may happen to be, say, 7.5 µT).
    for (const q of [...generated(60), ...pack.handwritten, ...checks()]) {
      const numbers = readNumbers([q.prompt, ...q.conventions, ...(q.kind === 'mcq' ? q.options.map((o) => o.text) : [])].join(' '));
      for (const value of MODEL_DATA) expect(numbers.some((x) => Math.abs(Math.abs(x) - value) <= 1e-9 * value), `${q.id} quotes ${value}`).toBe(false);
    }
  });

  it('every dipole and torque numeric states μ₀/4π, and every direction MCQ answers with a fixed direction', () => {
    for (const name of ['axial-field', 'equatorial-field', 'dipole-compare']) {
      for (const seed of seeds(20)) {
        const q = build(`${CH}.${name}`, seed);
        expect([q.prompt, ...q.conventions].join(' '), q.id).toMatch(/short (bar )?magnet/);
      }
    }
    for (const name of ['axial-field', 'equatorial-field']) {
      for (const seed of seeds(20)) {
        const q = build(`${CH}.${name}`, seed);
        expect([q.prompt, ...q.conventions].join(' '), q.id).toMatch(/μ₀\/4π|\\mu_0\/4\\pi|\\dfrac\{\\mu_0\}\{4\\pi\}/);
      }
    }
    for (const seed of seeds(30)) {
      const q = build(`${CH}.dipole-direction`, seed) as McqQuestion;
      expect(q.options.map((o) => o.text).sort()).toEqual(['East', 'North', 'South', 'West']);
    }
  });

  it('every flux question with a sign says which way is positive', () => {
    for (const seed of seeds(30)) {
      const q = build(`${CH}.gauss-tilted`, seed);
      expect([q.prompt, ...q.conventions].join(' '), q.id).toMatch(/outward flux (as )?positive|out of the closed surface (as )?positive/i);
    }
  });
});

describe('phy12-05 pack', () => {
  it('has a concept for every CBSE line and the extras, with 5.4 outside CBSE', () => {
    const ids = pack.concepts.map((c) => c.id);
    for (const id of ['bar-magnet', 'field-lines', 'equivalent-solenoid', 'dipole-field', 'dipole-in-field', 'gauss-magnetism', 'magnetisation', NCERT_ONLY, 'materials', 'ferromagnetism', 'temperature']) expect(ids, id).toContain(id);
    expect(pack.concepts.find((c) => c.id === NCERT_ONLY)!.exams).not.toContain('cbse12');
    expect(pack.concepts.find((c) => c.id === 'gauss-magnetism')!.exams).toContain('cbse12');
    for (const id of ['equivalent-solenoid', 'dipole-field', 'dipole-in-field']) expect(pack.concepts.find((c) => c.id === id)!.depth, id).toBe('qualitative');
    for (const c of pack.concepts) expect(c.exams, c.id).not.toContain('jee-adv');
  });

  it('every concept’s lesson has an exam block', () => {
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('has the equivalent-solenoid and Gauss storyboards with marks on every step, and at least 18 cards', () => {
    const boards = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'storyboard' ? [b] : [])));
    for (const id of ['sb-equivalent-solenoid', 'sb-gauss-magnetism']) {
      const board = boards.find((b) => b.id === id);
      expect(board, id).toBeDefined();
      expect(board!.steps.every((s) => (s.marks ?? 0) > 0), id).toBe(true);
    }
    expect(pack.cards.length).toBeGreaterThanOrEqual(18);
  });

  it('has at least 16 hand-written questions of every board kind, with MCQ answers spread over a–d', () => {
    const hw = pack.handwritten;
    expect(hw.length).toBeGreaterThanOrEqual(16);
    expect(hw.some((q) => q.kind === 'ar')).toBe(true);
    expect(hw.some((q) => q.kind === 'order')).toBe(true);
    for (const marks of [2, 3, 5]) expect(hw.some((q) => q.kind === 'long' && q.marks === marks), `${marks}-mark long answer`).toBe(true);
    expect(hw.some((q) => q.learningStage === 'entrance')).toBe(true);
    const answers = new Set(hw.filter((q): q is McqQuestion => q.kind === 'mcq').map((q) => q.answer));
    expect(answers.size).toBe(4);
    const arAnswers = new Set(hw.flatMap((q) => (q.kind === 'ar' ? [q.answer] : [])));
    expect(arAnswers.size).toBe(4);
  });

  it('has the Discover lab on magmatter with the activity floor, and only the dipole, gauss, torque and material layers', () => {
    const lab = pack.labs.find((l) => l.id === `${CH}.lab.magnets`);
    expect(lab).toBeDefined();
    expect(lab!.simulation.model).toBe('magmatter');
    expect(lab!.watch.length).toBeGreaterThanOrEqual(6);
    expect(lab!.watch.length).toBeLessThanOrEqual(10);
    expect(lab!.activities.observe.length).toBeGreaterThanOrEqual(3);
    expect(lab!.activities.predict.length).toBeGreaterThanOrEqual(3);
    expect(lab!.activities.explain.length).toBeGreaterThanOrEqual(3);
    expect(lab!.activities.challenges.length).toBeGreaterThanOrEqual(2);
    expect(lab!.visualization.layers.map((l) => l.id).sort()).toEqual(['dipole', 'gauss', 'labels', 'material', 'torque']);
    // The Earth and hysteresis outputs are never read, and the needle's period (not in the reprint) is not shown.
    const earthAndLoop = new Set(['place', 'total', 'dip', 'declination', 'bH', 'bV', 'tilt', 'apparentDip', 'compass', 'core', 'cycle', 'hLoop', 'bLoop', 'falling', 'retentivity', 'coercivity', 'saturation', 'maxField', 'loss', 'period']);
    for (const q of lab!.quantities) expect(earthAndLoop.has(q.result), q.id).toBe(false);
    for (const v of lab!.variables) expect(['place', 'tilt', 'core', 'cycle'], v.id).not.toContain(v.binding.key);
    // The torque view has no labels layer: its caption prints the needle's period.
    expect(lab!.modes.find((m) => m.layers.includes('torque'))!.layers).not.toContain('labels');
  });

  it('names the lab’s stand-in readouts instead of showing them (Review Focus 4)', () => {
    const lab = pack.labs.find((l) => l.id === `${CH}.lab.magnets`)!;
    const curie = lab.quantities.find((q) => q.result === 'curieTemp')!;
    expect(JSON.stringify(curie.unavailable)).toContain('"quantity":"hasCurie"');
    for (const result of ['chi', 'muR']) {
      const q = lab.quantities.find((x) => x.result === result)!;
      expect(JSON.stringify(q.unavailable), result).toContain('"quantity":"current"');
    }
  });

  it('has the 13-level ladder: Discover first, entrance form optional, a 45 s challenge and a checkpoint at 0.8', () => {
    expect(pack.ladder.map((l) => l.kind)).toEqual(['discover', 'lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'checkpoint']);
    expect(pack.ladder[0]!.labId).toBe(`${CH}.lab.magnets`);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')!.timerSeconds).toBe(45);
    expect(pack.ladder.find((l) => l.kind === 'checkpoint')!.passMark).toBe(0.8);
  });

  it('every level except Entrance form draws only cbse12 items, from its whole pool', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      const handwritten = (level.source.handwrittenIds ?? []).map((id) => pack.handwritten.find((q) => q.id === id)!);
      for (const q of handwritten) expect(q.exams, `${level.id} → ${q.id}`).toContain('cbse12');
      if (handwritten.length >= level.count) continue;
      for (const t of levelTemplates(level, templates)) expect(t.exams, `${level.id} → ${t.id}`).toContain('cbse12');
    }
    const entrance = pack.ladder.find((l) => l.kind === 'entrance')!;
    for (const t of levelTemplates(entrance, templates)) expect(t.exams, t.id).not.toContain('cbse12');
  });

  it('the checkpoint always has a numeric item and a materials item', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    for (let i = 0; i < 20; i++) {
      const qs: Question[] = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric')).toBe(true);
      expect(qs.some((q) => ['materials', 'ferromagnetism', 'temperature'].includes(q.conceptId))).toBe(true);
    }
  });

  it('the quick sheet has both derivations and at least 8 traps', () => {
    const ids = pack.quickSheet.derivations.map((d) => d.storyboardId);
    expect(ids).toContain('sb-gauss-magnetism');
    expect(ids).toContain('sb-equivalent-solenoid');
    expect(pack.quickSheet.traps.length).toBeGreaterThanOrEqual(8);
  });

  it('lists the NCERT-only section and the entrance extras in the syllabus, outside CBSE', () => {
    const extras = pack.syllabus.filter((s) => !s.exams.includes('cbse12'));
    expect(extras.some((s) => s.covers.includes(NCERT_ONLY))).toBe(true);
    expect(extras.some((s) => s.covers.includes('dipole-field'))).toBe(true);
    expect(pack.syllabus.some((s) => /gauss/i.test(s.line) && s.exams.includes('cbse12'))).toBe(true);
  });
});
