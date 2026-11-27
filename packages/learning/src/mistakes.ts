import type { MissTag, StoredEvent } from '@centum/progress-store';

/**
 * The Mistakes notebook (master prompt §7.5), ported from CA_Foundation src/learning/mistakes.ts. A wrong answer
 * opens a mistake. It clears only on a right answer in a later session: for a generated question, to any question
 * of the same template (a similar seed, any version, review I2); for a hand-written question, to that question.
 */
export interface Mistake {
  /** The template id of a generated question, or the question id of a hand-written one. */
  key: string;
  questionId: string;
  templateId: string | null;
  chapterId: string;
  conceptId: string;
  firstAt: number;
  lastAt: number;
  /** The session of the latest wrong answer. */
  sessionId: string;
  response: unknown;
  result: { correct: boolean; score: number; maxScore: number; mistakeId?: string };
  tag?: MissTag;
  open: boolean;
}

interface AttemptPayload {
  sessionId: string;
  questionId: string;
  templateId: string | null;
  chapterId: string;
  conceptId: string;
  response: unknown;
  result: Mistake['result'];
}

export function mistakeKey(a: { questionId: string; templateId: string | null }): string {
  return a.templateId ?? a.questionId;
}

export function deriveMistakes(events: StoredEvent[]): { mistakes: Mistake[]; corrected: number } {
  const byKey = new Map<string, Mistake>();
  let corrected = 0;
  for (const e of events) {
    if (e.type === 'attempt') {
      const a = e.payload as unknown as AttemptPayload;
      const key = mistakeKey(a);
      const open = byKey.get(key);
      if (!a.result.correct) {
        if (open?.open) Object.assign(open, { questionId: a.questionId, lastAt: e.at, sessionId: a.sessionId, response: a.response, result: a.result });
        else
          byKey.set(key, {
            key,
            questionId: a.questionId,
            templateId: a.templateId ?? null,
            chapterId: a.chapterId,
            conceptId: a.conceptId,
            firstAt: e.at,
            lastAt: e.at,
            sessionId: a.sessionId,
            response: a.response,
            result: a.result,
            open: true,
          });
      } else if (open?.open && a.sessionId !== open.sessionId) {
        open.open = false;
        open.lastAt = e.at;
        corrected += 1;
      }
    } else if (e.type === 'mistake_tagged') {
      const t = e.payload as { questionId: string; tag: MissTag };
      const m = [...byKey.values()].find((x) => x.open && x.questionId === t.questionId);
      if (m) m.tag = t.tag;
    } else if (e.type === 'mistake_dismissed') {
      const m = byKey.get(String((e.payload as { key?: unknown }).key));
      if (m?.open) m.open = false;
    }
  }
  return { mistakes: [...byKey.values()], corrected };
}

/** True when a right answer to this question in this session would clear an open mistake. */
export function fixesMistake(mistakes: Mistake[], q: { questionId: string; templateId: string | null }, sessionId: string): boolean {
  const key = mistakeKey(q);
  return mistakes.some((m) => m.open && m.key === key && m.sessionId !== sessionId);
}
