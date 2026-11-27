import type { MissTag, StoredEvent } from '@centum/progress-store';

/**
 * The Mistakes notebook (master prompt §7.5), ported from CA_Foundation src/learning/mistakes.ts. A wrong answer
 * opens a mistake; it clears only when the same question is answered right in a later session.
 */
export interface Mistake {
  questionId: string;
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
  chapterId: string;
  conceptId: string;
  response: unknown;
  result: Mistake['result'];
}

export function deriveMistakes(events: StoredEvent[]): { mistakes: Mistake[]; corrected: number } {
  const byQuestion = new Map<string, Mistake>();
  let corrected = 0;
  for (const e of events) {
    if (e.type === 'attempt') {
      const a = e.payload as unknown as AttemptPayload;
      const open = byQuestion.get(a.questionId);
      if (!a.result.correct) {
        if (open?.open) Object.assign(open, { lastAt: e.at, sessionId: a.sessionId, response: a.response, result: a.result });
        else byQuestion.set(a.questionId, { questionId: a.questionId, chapterId: a.chapterId, conceptId: a.conceptId, firstAt: e.at, lastAt: e.at, sessionId: a.sessionId, response: a.response, result: a.result, open: true });
      } else if (open?.open && a.sessionId !== open.sessionId) {
        open.open = false;
        open.lastAt = e.at;
        corrected += 1;
      }
    } else if (e.type === 'mistake_tagged') {
      const t = e.payload as { questionId: string; tag: MissTag };
      const m = byQuestion.get(t.questionId);
      if (m?.open) m.tag = t.tag;
    }
  }
  return { mistakes: [...byQuestion.values()], corrected };
}

/** True when a correct answer to this question in this session would clear an open mistake. */
export function fixesMistake(mistakes: Mistake[], questionId: string, sessionId: string): boolean {
  return mistakes.some((m) => m.open && m.questionId === questionId && m.sessionId !== sessionId);
}
