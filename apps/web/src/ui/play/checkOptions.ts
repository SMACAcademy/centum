import type { McqQuestion } from '@centum/content-schema/lite';
import { makeRng } from '@centum/generators';

/**
 * A quick check with its options in an order drawn from its id, relettered a to d. Authors write the right answer
 * first, and the options were shown as written: in 17 of 18 chapters every check had its answer at A (found 23 Dec).
 * The same check always gives the same order. No question's text may name an option by its letter.
 */
export function spreadOptions(q: McqQuestion): McqQuestion {
  const letters = q.options.map((o) => o.id);
  const drawn = makeRng(`${q.id}~options`).shuffle(q.options);
  const letterOf = new Map(drawn.map((o, i) => [o.id, letters[i]!]));
  return {
    ...q,
    options: drawn.map((o, i) => ({ ...o, id: letters[i]! })),
    answer: letterOf.get(q.answer)!,
    errors: q.errors.map((e) => ({ ...e, value: letterOf.get(e.value)! })),
  };
}
