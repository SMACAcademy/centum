import type { EventPayloads } from '@centum/progress-store';
import type { Analysis } from './analyse';
import type { Attempt } from './attempt';
import type { ExamPattern } from './patterns';

/**
 * The events a finished test writes (Phase B, the binding interfaces): one `exam_result`, plus an `attempt` for each
 * answered question so Mistakes and mastery see test answers. Attempts carry sessionId = examId and levelId
 * `exam:<patternId>`, so they make no level progress and no open session. Exams give no XP (Ruling 2). The app adds
 * learnerId and the time, and writes them in one appendEvents call, once per examId.
 */
export type ExamEvent = { type: 'exam_result'; payload: EventPayloads['exam_result'] } | { type: 'attempt'; payload: EventPayloads['attempt'] };

export function eventsForExam(pattern: ExamPattern, a: Attempt, analysis: Analysis): ExamEvent[] {
  if (a.finishedAt === null) throw new Error(`exam ${a.id} is not finished`);
  const result: ExamEvent = {
    type: 'exam_result',
    payload: {
      examId: a.id,
      patternId: pattern.id,
      title: pattern.title,
      startedAt: a.startedAt,
      finishedAt: a.finishedAt,
      score: analysis.score,
      maxScore: analysis.maxScore,
      budgetMs: analysis.budgetMs,
      rows: analysis.rows.map((r) => ({
        questionId: r.question.id,
        templateId: r.question.templateId,
        chapterId: r.question.chapterId,
        conceptId: r.question.conceptId,
        section: r.section,
        status: r.status,
        marks: r.marks,
        timeMs: r.timeMs,
        response: r.response,
      })),
    },
  };
  const attempts: ExamEvent[] = analysis.rows.flatMap((r) => {
    if (r.status === 'unanswered' || r.result === null) return [];
    const marked: EventPayloads['attempt']['result'] = { correct: r.result.correct, score: r.result.score, maxScore: r.result.maxScore };
    if (r.result.feedback) marked.mistakeId = r.result.feedback.misconceptionId;
    return [
      {
        type: 'attempt' as const,
        payload: {
          sessionId: a.id,
          levelId: `exam:${pattern.id}`,
          chapterId: r.question.chapterId,
          questionId: r.question.id,
          templateId: r.question.templateId,
          conceptId: r.question.conceptId,
          kind: r.question.kind,
          difficulty: r.question.difficulty,
          response: r.response,
          result: marked,
          hintsUsed: 0,
          ms: r.timeMs,
        },
      },
    ];
  });
  return [result, ...attempts];
}
