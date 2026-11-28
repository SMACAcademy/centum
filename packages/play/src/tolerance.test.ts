import { describe, expect, it } from 'vitest';
import type { NumericQuestion } from '@centum/content-schema';
import { markNumeric } from './marking';

/** A 2-s.f. answer (exact 1.875e8) accepts a correct 3-s.f. entry, 1.88e8: one unit in the last digit shown covers it (Plan 2A check of the XII-8 author's report). */
describe('numeric tolerance against the exact value', () => {
  const q = { id: 'x', kind: 'numeric', prompt: 'p', answer: 1.9e8, exact: 1.875e8, display: '1.9 × 10^8', unit: 'm/s', sigFigs: 2, errors: [], marks: 1, hints: [], working: [], explanation: 'e', conceptId: 'c', difficulty: 'easy', exams: ['cbse12'] } as unknown as NumericQuestion;
  it.each(['1.88e8', '1.88 × 10^8', '1.875e8', '1.9e8'])('accepts %s', (text) => {
    expect(markNumeric(q, { kind: 'numeric', text }).correct).toBe(true);
  });
});
