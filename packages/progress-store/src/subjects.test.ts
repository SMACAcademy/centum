import { describe, expect, it } from 'vitest';
import { exportBackup, validateBackup } from './backup';
import { openStore } from './index';
import { SUBJECTS, SUBJECT_IDS, chapterIdPattern, subjectByCode, subjectById } from './subjects';

/** ADR 0006: one subject table; everything else reads from it. */
describe('subject table', () => {
  it('keeps ids and codes unique, with three-letter lowercase codes', () => {
    expect(new Set(SUBJECTS.map((s) => s.id)).size).toBe(SUBJECTS.length);
    expect(new Set(SUBJECTS.map((s) => s.code)).size).toBe(SUBJECTS.length);
    for (const s of SUBJECTS) expect(s.code).toMatch(/^[a-z]{3}$/);
  });

  it('lists Physics first, then Maths and Chemistry, then Biology (owner order)', () => {
    expect(SUBJECTS.map((s) => s.id)).toEqual(['physics', 'maths', 'chemistry', 'biology']);
    expect(SUBJECT_IDS).toEqual(SUBJECTS.map((s) => s.id));
  });

  it('looks subjects up by id and by code', () => {
    expect(subjectById('physics').code).toBe('phy');
    expect(subjectByCode('mat')?.id).toBe('maths');
    expect(subjectByCode('csc')).toBeUndefined();
  });

  it('builds the chapter-id pattern from the codes', () => {
    const re = chapterIdPattern();
    for (const s of SUBJECTS) {
      expect(re.test(`${s.code}12-03`)).toBe(true);
      expect(re.test(`${s.code}11-14`)).toBe(true);
    }
    expect(re.test('xyz12-03')).toBe(false);
    expect(re.test('phy13-03')).toBe(false);
  });

  it('round-trips a backup learner of every subject in the table', async () => {
    for (const s of SUBJECTS) {
      const store = await openStore({ forceMemory: true });
      await store.createLearner({ nickname: 'A', classLevel: 'XII', subject: s.id, target: 'board', dailyGoalXp: 50, avatar: 0 });
      const result = await validateBackup(JSON.parse(JSON.stringify(await exportBackup(store))));
      expect(result.ok, s.id).toBe(true);
    }
  });
});
