import { checkQuestion, runHarness } from '@centum/generators';
import { isUnlocked, planSession } from '@centum/learning';
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../registry';

/**
 * XII-8 Electromagnetic Waves (plan 2A Task 4): the Phase 2 floor for this chapter (≥ 18 cards, ≥ 10 generators over
 * easy, medium and complex, ≥ 14 hand-written questions, the displacement-current storyboard) and its ladder, which
 * has no Discover level because the chapter has no lab.
 */
const load = () => import('./index');

describe('phy12-08 is registered (examined in plan 2A)', () => {
  it('is in CHAPTERS with its book number and title', () => {
    const entry = CHAPTERS.find((s) => s.id === 'phy12-08');
    expect(entry).toMatchObject({ subject: 'physics', classLevel: 'XII', number: 8, title: 'Electromagnetic Waves' });
  });

  it('exports the chapter-module marker the build looks for', async () => {
    expect((await load()).marker).toBe('__chapterModule:physics:phy12-08');
  });
});

describe('phy12-08 generators', () => {
  it('has every planned template, at least 10, each with a unique id', async () => {
    const { templates } = await load();
    const names = templates.map((t) => t.id.replace('phy12-08.', ''));
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(10);
    for (const name of [
      'wavelength-from-frequency',
      'frequency-from-wavelength',
      'source-frequency',
      'b-from-e',
      'e-from-b',
      'band-from-wavelength',
      'band-from-frequency',
      'band-use',
      'spectrum-order',
      'e-b-direction',
      'field-vector',
      'wave-equation',
      'wave-equation-band',
      'medium-speed',
      'radar-echo',
      'tuning-band',
      'id-field-rate',
      'id-capacitor',
      'b-between-plates',
      'c-from-constants',
      'energy-density',
      'intensity',
    ]) {
      expect(names, name).toContain(name);
    }
  });

  it('covers easy, medium and complex, and every template passes the harness at 300 seeds', async () => {
    const { templates } = await load();
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.some((t) => t.difficulty === d), d).toBe(true);
    expect(runHarness(templates, { seeds: 300 }).issues).toEqual([]);
  });

  it('entrance extras never carry cbse12, and templates of an entrance-only concept are entrance templates', async () => {
    const { pack, templates } = await load();
    const entranceOnly = new Set(pack.concepts.filter((c) => !c.exams.includes('cbse12')).map((c) => c.id));
    expect(entranceOnly.size).toBeGreaterThan(0);
    for (const t of templates) {
      if (t.learningStage === 'entrance' || entranceOnly.has(t.conceptId)) {
        expect(t.exams, t.id).not.toContain('cbse12');
        expect(t.learningStage, t.id).toBe('entrance');
      } else expect(t.exams, t.id).toContain('cbse12');
    }
  });
});

describe('phy12-08 pack', () => {
  it('meets the floor: cards, hand-written questions, an exam block in every lesson', async () => {
    const { pack } = await load();
    expect(pack.cards.length).toBeGreaterThanOrEqual(18);
    expect(pack.handwritten.length).toBeGreaterThanOrEqual(14);
    expect(pack.labs).toEqual([]);
    for (const c of pack.concepts) {
      const lesson = pack.lessons.find((l) => l.conceptId === c.id);
      expect(lesson?.blocks.some((b) => b.type === 'exam'), c.id).toBe(true);
    }
  });

  it('teaches the displacement current with a storyboard that carries marks on every step', async () => {
    const { pack } = await load();
    const boards = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'storyboard' ? [{ conceptId: l.conceptId, b }] : [])));
    const sb = boards.find((x) => x.b.id === 'sb-displacement-current');
    expect(sb?.conceptId).toBe('displacement-current');
    expect(sb!.b.steps.length).toBeGreaterThanOrEqual(4);
    for (const step of sb!.b.steps) expect(step.marks, step.md).toBeGreaterThan(0);
    expect(pack.quickSheet.derivations.map((d) => d.storyboardId)).toContain('sb-displacement-current');
  });

  it('keeps the CBSE depth: displacement current is the basic idea and transverse nature is qualitative', async () => {
    const { pack } = await load();
    const byId = new Map(pack.concepts.map((c) => [c.id, c]));
    expect(byId.get('displacement-current')).toMatchObject({ depth: 'qualitative' });
    expect(byId.get('displacement-current')!.exams).toContain('cbse12');
    expect(byId.get('em-wave-nature')).toMatchObject({ depth: 'qualitative' });
    for (const id of ['displacement-current-calc', 'em-energy']) expect(byId.get(id)!.exams, id).not.toContain('cbse12');
  });

  it('has assertion–reason, ordering, and 2- and 3-mark board answers, with MCQ answers spread over a–d', async () => {
    const { pack } = await load();
    const hw = pack.handwritten;
    expect(hw.some((q) => q.kind === 'ar')).toBe(true);
    expect(hw.filter((q) => q.kind === 'order').length).toBeGreaterThanOrEqual(2);
    expect(hw.some((q) => q.kind === 'long' && q.marks === 2)).toBe(true);
    expect(hw.some((q) => q.kind === 'long' && q.marks === 3)).toBe(true);
    expect(hw.some((q) => !q.exams.includes('cbse12'))).toBe(true);
    const answers = new Set(hw.flatMap((q) => (q.kind === 'mcq' ? [q.answer] : [])));
    expect([...answers].sort()).toEqual(['a', 'b', 'c', 'd']);
  });

  it('hand-written and lesson-check questions pass the question rules', async () => {
    const { pack } = await load();
    const questions = [...pack.handwritten, ...pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])))];
    expect(questions.flatMap((q) => checkQuestion(q))).toEqual([]);
  });
});

describe('phy12-08 ladder', () => {
  it('is the standard ladder without a Discover level: lesson first, entrance optional, 45 s challenge, checkpoint at 0.8', async () => {
    const { pack } = await load();
    expect(pack.ladder.map((l) => l.kind)).toEqual(['lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'checkpoint']);
    expect(pack.ladder.find((l) => l.kind === 'entrance')!.optional).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')!.timerSeconds).toBe(45);
    expect(pack.ladder.find((l) => l.kind === 'checkpoint')!.passMark).toBe(0.8);
  });

  it('opens the lesson and the cards for a new learner, and nothing after them', async () => {
    const { pack } = await load();
    const open = pack.ladder.map((l) => isUnlocked(pack.ladder, l.id, {}, false));
    expect(open.slice(0, 2)).toEqual([true, true]);
    expect(open.slice(2).some(Boolean)).toBe(false);
  });

  it('every ladder template id and hand-written id resolves', async () => {
    const { pack, templates } = await load();
    const templateIds = new Set(templates.map((t) => t.id));
    const hwIds = new Set(pack.handwritten.map((q) => q.id));
    for (const level of pack.ladder) {
      for (const id of level.source.templateIds ?? []) expect(templateIds.has(id), `${level.id} → ${id}`).toBe(true);
      for (const id of level.source.handwrittenIds ?? []) expect(hwIds.has(id), `${level.id} → ${id}`).toBe(true);
    }
  });

  it('the checkpoint always includes a numeric item and a spectrum item', async () => {
    const { pack, templates } = await load();
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    for (let i = 0; i < 20; i++) {
      const qs = planSession(pack, templates, checkpoint, `learner-${i}`, 1).questions;
      expect(qs.some((q) => q.kind === 'numeric')).toBe(true);
      expect(qs.some((q) => q.conceptId === 'em-spectrum' || q.conceptId === 'spectrum-uses')).toBe(true);
    }
  });
});
