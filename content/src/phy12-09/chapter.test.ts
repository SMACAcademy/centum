import { drawsImage, type McqQuestion, type OpticsFigure, type Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { planSession } from '@centum/learning';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';

/**
 * The XII-9 floor (plan 2A Task 4 and Global Constraints). The shared checks in content.test.ts (pack rules, lab
 * integrity, the harness at 300 seeds, misconception ids, ladder tags) run on this chapter because it is staged;
 * these add what is particular to ray optics.
 */
const { pack, templates, marker } = chapter;
const CH = 'phy12-09';
const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const build = (id: string, seed: number) => buildQuestion(templates.find((t) => t.id === id)!, seed).question;

/** Concepts whose questions put a mirror or a lens in a sign-dependent setting (Review Focus 1). */
const SIGNED = new Set(['mirror-equation', 'spherical-surface', 'thin-lens', 'lens-maker', 'power-combination', 'lens-systems']);

describe('phy12-09 module', () => {
  it('exports its chunk marker', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-09');
  });
});

describe('phy12-09 generators', () => {
  it('has every planned template, each with a unique id, at least 20 in all', () => {
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(20);
    for (const name of [
      'mirror-focal',
      'mirror-nature',
      'mirror-image',
      'mirror-height',
      'mirror-object',
      'light-speed',
      'apparent-depth',
      'slab-shift',
      'critical-index',
      'tir-check',
      'light-circle',
      'surface-image',
      'lens-nature',
      'lens-focal-uv',
      'lens-image',
      'lens-height',
      'lens-maker-f',
      'lens-maker-n',
      'lens-in-liquid',
      'lens-power',
      'contact-pair',
      'contact-image',
      'prism-deviation',
      'thin-prism',
      'prism-index',
      'magnifier',
      'microscope',
      'microscope-object',
      'telescope',
      'telescope-image',
      'telescope-near',
      'two-lens',
      'displacement',
    ]) {
      expect(names, name).toContain(name);
    }
  });

  it('covers easy, medium and complex', () => {
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(4);
  });

  it('entrance extras never carry cbse12, and instrument items never carry jee-adv (content-plan §3.2 row 9)', () => {
    for (const t of templates.filter((x) => x.learningStage === 'entrance')) expect(t.exams, t.id).not.toContain('cbse12');
    for (const t of templates.filter((x) => x.conceptId === 'microscope' || x.conceptId === 'telescope')) expect(t.exams, t.id).not.toContain('jee-adv');
  });

  it('every mirror and lens question states the Cartesian sign convention', () => {
    for (const t of templates.filter((x) => SIGNED.has(x.conceptId))) {
      for (const seed of seeds(30)) {
        const q = build(t.id, seed);
        const text = [q.prompt, ...q.conventions].join(' ');
        expect(text, `${q.id}: ${q.prompt}`).toMatch(/Cartesian sign convention/);
      }
    }
  });

  it('no mirror or lens figure in a numeric question draws the image (Review Focus 2)', () => {
    for (const t of templates) {
      for (const seed of seeds(30)) {
        const q = build(t.id, seed);
        if (q.figure?.type !== 'optics' || q.kind !== 'numeric') continue;
        expect(drawsImage(q.figure as OpticsFigure), q.id).toBe(false);
      }
    }
  });

  it('a find-v question labels neither image, v nor hi', () => {
    for (const name of ['mirror-image', 'lens-image', 'contact-image']) {
      for (const seed of seeds(30)) {
        const q = build(`${CH}.${name}`, seed);
        if (q.figure?.type !== 'optics') continue;
        for (const key of ['image', 'v', 'hi']) expect(q.figure.labels[key], `${q.id} labels ${key}`).toBeUndefined();
      }
    }
  });
});

describe('phy12-09 pack', () => {
  it('has a concept for every exam row, with instruments outside JEE Advanced', () => {
    const ids = pack.concepts.map((c) => c.id);
    for (const id of ['mirrors', 'mirror-equation', 'refraction', 'tir', 'spherical-surface', 'thin-lens', 'lens-maker', 'power-combination', 'prism', 'microscope', 'telescope', 'lens-systems']) expect(ids, id).toContain(id);
    for (const id of ['microscope', 'telescope']) expect(pack.concepts.find((c) => c.id === id)!.exams).not.toContain('jee-adv');
    expect(pack.concepts.find((c) => c.id === 'lens-systems')!.exams).not.toContain('cbse12');
  });

  it('every concept’s lesson has an exam block', () => {
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('has the lens maker storyboard with marks on every step, and at least 18 cards', () => {
    const boards = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'storyboard' ? [b] : [])));
    const lensMaker = boards.find((b) => b.id === 'sb-lens-maker');
    expect(lensMaker).toBeDefined();
    expect(lensMaker!.steps.every((s) => (s.marks ?? 0) > 0)).toBe(true);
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
  });

  it('has the Discover lab with the activity floor', () => {
    const lab = pack.labs.find((l) => l.id === `${CH}.lab.mirrors-lenses`);
    expect(lab).toBeDefined();
    expect(lab!.simulation.model).toBe('rayoptics');
    expect(lab!.watch.length).toBeGreaterThanOrEqual(6);
    expect(lab!.watch.length).toBeLessThanOrEqual(10);
    expect(lab!.activities.observe.length).toBeGreaterThanOrEqual(3);
    expect(lab!.activities.predict.length).toBeGreaterThanOrEqual(3);
    expect(lab!.activities.explain.length).toBeGreaterThanOrEqual(3);
    expect(lab!.activities.challenges.length).toBeGreaterThanOrEqual(2);
  });

  it('has the 13-level ladder: Discover first, entrance form optional, a 45 s challenge and a checkpoint at 0.8', () => {
    expect(pack.ladder.map((l) => l.kind)).toEqual(['discover', 'lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'checkpoint']);
    expect(pack.ladder[0]!.labId).toBe(`${CH}.lab.mirrors-lenses`);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')!.timerSeconds).toBe(45);
    expect(pack.ladder.find((l) => l.kind === 'checkpoint')!.passMark).toBe(0.8);
  });

  it('the checkpoint always has a numeric mirror or lens item and a transfer item (an instrument or a lens pair)', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    const transfer = new Set([`${CH}.contact-image`, `${CH}.microscope-object`, `${CH}.telescope-image`, `${CH}.mirror-object`]);
    for (let i = 0; i < 20; i++) {
      const qs: Question[] = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric' && SIGNED.has(q.conceptId))).toBe(true);
      expect(qs.some((q) => q.templateId !== null && transfer.has(q.templateId))).toBe(true);
    }
  });

  it('the quick sheet has the lens maker derivation and at least 8 traps', () => {
    expect(pack.quickSheet.derivations.map((d) => d.storyboardId)).toContain('sb-lens-maker');
    expect(pack.quickSheet.traps.length).toBeGreaterThanOrEqual(8);
  });
});
