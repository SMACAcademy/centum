import type { ChapterPack, LabSpec } from '@centum/content-schema';
import { describe, expect, it } from 'vitest';
import { labForConcept } from './labForConcept';

const spec = (id: string) => ({ id, modes: [{ id: 'one' }, { id: 'two' }] }) as unknown as LabSpec;
const pack = {
  labs: [spec('ch.lab.a'), spec('ch.lab.b')],
  lessons: [
    { conceptId: 'plain', blocks: [{ type: 'text', md: 'no lab here' }] },
    { conceptId: 'drift', blocks: [{ type: 'text', md: 'x' }, { type: 'lab', labId: 'ch.lab.b', mode: 'two' }, { type: 'lab', labId: 'ch.lab.a' }] },
    { conceptId: 'gone', blocks: [{ type: 'lab', labId: 'ch.lab.missing' }] },
  ],
} as unknown as ChapterPack;

describe('labForConcept', () => {
  it("gives the first lab block in the concept's lesson, with its mode", () => {
    expect(labForConcept(pack, 'drift')).toEqual({ spec: pack.labs[1], mode: 'two' });
  });
  it('gives nothing for a concept whose lesson has no lab', () => {
    expect(labForConcept(pack, 'plain')).toBeNull();
  });
  it('gives nothing for a concept with no lesson', () => {
    expect(labForConcept(pack, 'nowhere')).toBeNull();
  });
  it('skips a lab block whose lab the chapter does not have', () => {
    expect(labForConcept(pack, 'gone')).toBeNull();
  });
});
