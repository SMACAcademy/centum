import type { Question } from '@centum/content-schema/lite';

/**
 * A question as an exam paper shows it. A numeric question is marked on its value only: a paper never asks for the
 * unit from a list (its `unitChoices` are dropped), as the real papers' numerical-answer sections give the unit. The
 * pool and the rebuild both pass through here, so a saved test reloads, and a result re-marks, the same question.
 */
export function forPaper(q: Question): Question {
  if (q.kind !== 'numeric' || q.unitChoices === undefined) return q;
  const { unitChoices: _unitChoices, ...rest } = q;
  return rest;
}
