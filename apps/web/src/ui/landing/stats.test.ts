import { CHAPTERS, type ChapterEntry } from '@centum/content';
import { SUBJECTS } from '@centum/progress-store';
import { describe, expect, it } from 'vitest';
import { landingStats } from './stats';

describe('landingStats', () => {
  it('counts the live chapters, concepts, labs and question templates of the real registry', async () => {
    const stats = await landingStats();
    const loaded = await Promise.all(CHAPTERS.map((c) => c.load()));
    expect(stats.chapters).toBe(CHAPTERS.length);
    expect(stats.concepts).toBe(loaded.reduce((sum, { pack }) => sum + pack.concepts.length, 0));
    expect(stats.labs).toBe(loaded.reduce((sum, { pack }) => sum + pack.labs.length, 0));
    expect(stats.templates).toBe(loaded.reduce((sum, { templates }) => sum + templates.length, 0));
    expect(stats.questions).toBe(loaded.reduce((sum, { pack }) => sum + pack.handwritten.length, 0));
    const ladders = loaded.map(({ pack }) => pack.ladder.length);
    expect(stats.levels).toEqual({ min: Math.min(...ladders), max: Math.max(...ladders) });
    // Every number on the page is something real: none is zero while Physics is live.
    for (const n of [stats.chapters, stats.concepts, stats.labs, stats.templates]) expect(n).toBeGreaterThan(0);
  }, 30_000); // loads every registered chapter: a cold import, slow when the release check runs beside content:check

  it('splits the counts by subject, with every subject in the table, and names the first and last live chapter', async () => {
    const stats = await landingStats();
    expect(Object.keys(stats.subjects).sort()).toEqual(SUBJECTS.map((s) => s.id).sort());
    // Book order: Class 11 before Class 12, then by number.
    const physics = CHAPTERS.filter((c) => c.subject === 'physics').sort((a, b) => (a.classLevel === b.classLevel ? a.number - b.number : a.classLevel === 'XI' ? -1 : 1));
    expect(stats.subjects.physics.chapters).toBe(physics.length);
    const packs = await Promise.all(physics.map((c) => c.load()));
    expect(stats.subjects.physics.withLabs).toBe(packs.filter(({ pack }) => pack.labs.length > 0).length);
    expect(stats.subjects.physics.first).toBe(physics[0]?.title);
    expect(stats.subjects.physics.last).toBe(physics.at(-1)?.title);
    const total = SUBJECTS.reduce((sum, s) => sum + stats.subjects[s.id].chapters, 0);
    expect(total).toBe(stats.chapters);
  });

  it('counts the live concepts tagged for each exam from the concepts’ own exam tags', async () => {
    const stats = await landingStats();
    const concepts = (await Promise.all(CHAPTERS.map((c) => c.load()))).flatMap(({ pack }) => pack.concepts);
    const tagged = (...tags: string[]) => concepts.filter((c) => c.exams.some((e) => tags.includes(e))).length;
    expect(stats.exams).toEqual({ board: tagged('cbse11', 'cbse12'), jeeMain: tagged('jee-main'), jeeAdv: tagged('jee-adv'), neet: tagged('neet') });
    expect(stats.exams.board).toBeGreaterThan(0);
    for (const n of Object.values(stats.exams)) expect(n).toBeLessThanOrEqual(stats.concepts);
  });

  it('works the numbers out from whatever the registry holds, rather than knowing them', async () => {
    const real = CHAPTERS.filter((c) => c.classLevel === 'XII').slice(0, 2);
    const fake: ChapterEntry[] = [real[0]!, { ...real[1]!, subject: 'chemistry', classLevel: 'XI' } as ChapterEntry];
    const [a, b] = await Promise.all(real.map((c) => c.load()));
    const stats = await landingStats(fake);
    expect(stats.chapters).toBe(2);
    expect(stats.concepts).toBe(a!.pack.concepts.length + b!.pack.concepts.length);
    expect(stats.subjects.physics).toMatchObject({ chapters: 1, concepts: a!.pack.concepts.length, classes: ['XII'] });
    expect(stats.subjects.chemistry).toMatchObject({ chapters: 1, concepts: b!.pack.concepts.length, classes: ['XI'] });
    expect(stats.subjects.biology).toMatchObject({ chapters: 0, concepts: 0, labs: 0, withLabs: 0, classes: [] });
  });
});
