import { planSession } from '@centum/learning';
import { describe, expect, it } from 'vitest';
import * as chapter from './index';

/**
 * XII-10 Wave Optics (plan 2A Task 4): the chapter's own floor and scope checks, on top of the generic checks every
 * staged chapter gets in content.test.ts (pack rules, labs, harness at 300 seeds, misconception ids, ladders).
 */
const { pack, templates, marker } = chapter;
const ENTRANCE_CONCEPTS = ['polarisation', 'brewster'];

describe('phy12-10 floor (plan 2A Global Constraints)', () => {
  it('is marked for the offline pack builder', () => {
    expect(marker).toBe('__chapterModule:physics:phy12-10');
  });

  it('has every planned generator, each with a unique id, at least 20, across easy, medium and complex', () => {
    const names = templates.map((t) => t.id.replace('phy12-10.', ''));
    expect(new Set(names).size).toBe(names.length);
    for (const name of [
      'speed-in-medium',
      'wavelength-in-medium',
      'frequency-in-medium',
      'huygens-construction',
      'path-phase',
      'bright-or-dark',
      'intensity-at-point',
      'intensity-at-height',
      'intensity-cases',
      'unequal-slits',
      'fringe-width',
      'nth-bright',
      'nth-dark',
      'wavelength-from-fringes',
      'angular-fringe-width',
      'fringe-separation',
      'fringe-change',
      'fringe-in-medium',
      'coinciding-fringes',
      'sheet-shift',
      'slit-minimum-angle',
      'minimum-on-screen',
      'central-width',
      'central-width-change',
      'malus',
      'three-polaroids',
      'brewster-angle',
      'brewster-speed',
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

  it('hand-written questions include assertion–reason, ordered derivation steps and 2-, 3- and 5-mark long answers', () => {
    const kinds = new Set(pack.handwritten.map((q) => q.kind));
    for (const k of ['ar', 'order', 'long', 'mcq'] as const) expect(kinds.has(k), k).toBe(true);
    const longMarks = new Set(pack.handwritten.filter((q) => q.kind === 'long').map((q) => q.marks));
    for (const m of [2, 3, 5]) expect(longMarks.has(m), `${m}-mark`).toBe(true);
    expect(pack.handwritten.some((q) => q.learningStage === 'entrance')).toBe(true);
  });

  it('spreads hand-written MCQ answers over all four positions', () => {
    const answers = pack.handwritten.flatMap((q) => (q.kind === 'mcq' ? [q.answer] : []));
    for (const a of ['a', 'b', 'c', 'd']) expect(answers, a).toContain(a);
  });

  it('has the sb-ydse storyboard with marks on every step', () => {
    const story = pack.lessons.flatMap((l) => l.blocks).find((b) => b.type === 'storyboard' && b.id === 'sb-ydse');
    expect(story).toBeDefined();
    if (story?.type === 'storyboard') for (const s of story.steps) expect(s.marks, s.md).toBeGreaterThan(0);
  });
});

describe('phy12-10 lab phy12-10.lab.ydse (Discover)', () => {
  const lab = pack.labs.find((l) => l.id === 'phy12-10.lab.ydse')!;

  it('is the discover level on the waveoptics model', () => {
    expect(lab).toBeDefined();
    expect(lab.simulation.model).toBe('waveoptics');
    expect(pack.ladder[0]).toMatchObject({ kind: 'discover', labId: 'phy12-10.lab.ydse' });
  });

  it('has 6–10 Watch steps and the activity floor', () => {
    expect(lab.watch.length).toBeGreaterThanOrEqual(6);
    expect(lab.watch.length).toBeLessThanOrEqual(10);
    expect(lab.activities.observe.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.predict.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.explain.length).toBeGreaterThanOrEqual(3);
    expect(lab.activities.challenges.length).toBeGreaterThanOrEqual(2);
  });

  it('teaches only CBSE concepts and shows no polarisation, Brewster, resolving or thin-film view', () => {
    for (const c of lab.conceptIds) expect(ENTRANCE_CONCEPTS, c).not.toContain(c);
    const layers = lab.modes.flatMap((m) => m.layers);
    for (const banned of ['polarise', 'brewster', 'rayleigh', 'thinfilm']) expect(layers, banned).not.toContain(banned);
  });
});

describe('phy12-10 scope (content-plan §3.2 row 10)', () => {
  it('polarisation and Brewster are Entrance only; Brewster for JEE Main and NEET', () => {
    for (const id of ENTRANCE_CONCEPTS) {
      const c = pack.concepts.find((x) => x.id === id)!;
      expect(c, id).toBeDefined();
      expect(c.exams, id).not.toContain('cbse12');
    }
    expect(pack.concepts.find((c) => c.id === 'polarisation')!.exams).toEqual(['jee-main', 'jee-adv', 'neet']);
    expect(pack.concepts.find((c) => c.id === 'brewster')!.exams).toEqual(['jee-main', 'neet']);
  });

  it('YDSE is final expression only for CBSE and the central maximum is qualitative', () => {
    expect(pack.concepts.find((c) => c.id === 'ydse')!.depth).toBe('formula-only');
    expect(pack.concepts.find((c) => c.id === 'central-maximum')!.depth).toBe('qualitative');
    // A YDSE derivation item demanded in board form would break "no derivation": every one is entrance form.
    for (const q of pack.handwritten.filter((x) => x.conceptId === 'ydse' && (x.kind === 'order' || (x.kind === 'long' && /derive/i.test(x.prompt))))) {
      expect(q.exams, q.id).not.toContain('cbse12');
    }
    expect(templates.find((t) => t.id === 'phy12-10.central-width')!.exams).not.toContain('cbse12');
  });

  it('every item on an entrance concept, and every non-CBSE item, is entrance stage', () => {
    const items = [...templates, ...pack.handwritten];
    for (const t of items) {
      if (ENTRANCE_CONCEPTS.includes(t.conceptId)) expect(t.exams, t.id).not.toContain('cbse12');
      if (!t.exams.includes('cbse12')) expect(t.learningStage, t.id).toBe('entrance');
    }
  });

  it('the 13-level ladder: entrance optional, a 45 s challenge, and no entrance concept in any CBSE level or the checkpoint', () => {
    expect(pack.ladder.map((l) => l.kind)).toEqual(['discover', 'lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'checkpoint']);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')!.timerSeconds).toBe(45);
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      for (let i = 0; i < 10; i++) {
        for (const q of planSession(pack, templates, level, `learner-${i}`, 1).questions) {
          expect(ENTRANCE_CONCEPTS, `${level.id} → ${q.id}`).not.toContain(q.conceptId);
          expect(q.exams, `${level.id} → ${q.id}`).toContain('cbse12');
        }
      }
    }
  });

  it('the checkpoint passes at 80% and always has a numeric YDSE item', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    expect(checkpoint.passMark).toBe(0.8);
    for (let i = 0; i < 20; i++) {
      const qs = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric' && q.conceptId === 'ydse')).toBe(true);
    }
  });

  it('covers every concept in the syllabus lines and marks the entrance extras', () => {
    const covered = new Set(pack.syllabus.flatMap((s) => s.covers));
    for (const c of pack.concepts) expect(covered.has(c.id), c.id).toBe(true);
    for (const s of pack.syllabus.filter((x) => /Entrance/.test(x.line))) expect(s.exams, s.line).not.toContain('cbse12');
  });
});
