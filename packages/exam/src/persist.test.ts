import { buildQuestion } from '@centum/generators';
import { describe, expect, it } from 'vitest';
import type { ExamItem } from './assemble';
import { numericAsMcq } from './asMcq';
import { goTo, setResponse, startAttempt, toggleMark } from './attempt';
import { JEE_MAIN_PHYSICS } from './patterns';
import { loadAttempt, questionChapterId, rebuildPaper, saveAttempt } from './persist';
import { mcq, mcqTemplate, numeric, numericTemplate, pack } from './test-fixtures';

const speed = numericTemplate('phy12-99.speed');
const pick = mcqTemplate('phy12-99.pick');
const handwritten = [mcq('hw:phy12-99:01'), numeric({ id: 'hw:phy12-99:02' })];
const chapters = [{ pack: pack('phy12-99', handwritten), templates: [speed, pick] }];

const genNumeric = buildQuestion(speed, 7).question;
const genTwin = numericAsMcq(genNumeric as never)!;
const hwTwin = numericAsMcq(handwritten[1] as never)!;
const genMcq = buildQuestion(pick, 3).question;

const items: ExamItem[] = [
  { question: handwritten[0]!, section: 'Section A' },
  { question: genTwin, section: 'Section A' },
  { question: hwTwin, section: 'Section A' },
  { question: genMcq, section: 'Section A' },
  { question: genNumeric, section: 'Section B' },
];
const T0 = 2_000_000;

function sat() {
  let a = startAttempt(JEE_MAIN_PHYSICS, items, T0);
  a = setResponse(a, genTwin.id, { kind: 'mcq', option: 'c' });
  a = toggleMark(a, genTwin.id);
  a = goTo(a, 4, T0 + 12_000);
  return setResponse(a, genNumeric.id, { kind: 'numeric', text: '17' });
}

describe('rebuildPaper', () => {
  it('rebuilds hand-written, generated and ~mcq questions from their ids, in order', () => {
    expect(rebuildPaper(chapters, items.map((i) => i.question.id))).toEqual(items.map((i) => i.question));
  });

  it('leaves out ids it cannot rebuild: a removed question, an unknown template, a changed version, a twin no longer offered', () => {
    const ids = ['hw:phy12-99:77', 'gen:phy12-99.gone:1:3', 'gen:phy12-99.speed:2:7', 'hw:phy12-99:01~mcq', genMcq.id];
    expect(rebuildPaper(chapters, ids).map((q) => q.id)).toEqual([genMcq.id]);
  });

  it('finds questions across chapters', () => {
    const other = { pack: pack('phy12-03', [mcq('hw:phy12-03:01', { chapterId: 'phy12-03' })]), templates: [] };
    expect(rebuildPaper([...chapters, other], ['hw:phy12-03:01', 'hw:phy12-99:01']).map((q) => q.id)).toEqual(['hw:phy12-03:01', 'hw:phy12-99:01']);
  });
});

describe('saveAttempt and loadAttempt', () => {
  it('save then load gives an equal attempt', () => {
    const a = sat();
    const text = saveAttempt(a);
    expect(text).not.toContain(genNumeric.prompt);
    expect(loadAttempt(text, chapters)).toEqual({ ok: true, attempt: a, removed: 0, savedAt: expect.any(Number) });
  });

  it('keeps the time of the save, for resuming without charging the time away', () => {
    const a = sat();
    expect(loadAttempt(saveAttempt(a, T0 + 30_000), chapters)).toMatchObject({ ok: true, savedAt: T0 + 30_000 });
    // A test saved before this was kept has no save time.
    const { savedAt: _s, ...older } = JSON.parse(saveAttempt(a)) as Record<string, unknown>;
    expect(loadAttempt(JSON.stringify(older), chapters)).toMatchObject({ ok: true, savedAt: null });
  });

  it('keeps a finished attempt finished', () => {
    const a = { ...sat(), finishedAt: T0 + 20_000 };
    expect(loadAttempt(saveAttempt(a), chapters)).toEqual({ ok: true, attempt: a, removed: 0, savedAt: expect.any(Number) });
  });

  it('when content changed, keeps every question that rebuilds with its answer and leaves out the rest, saying how many', () => {
    const a = sat();
    const text = saveAttempt(a);
    // The hand-written MCQ is gone, and the numeric template's version moved on (its question and twin are gone).
    const changed = [{ pack: pack('phy12-99', [handwritten[1]!]), templates: [{ ...speed, version: 2 }, pick] }];
    const got = loadAttempt(text, changed);
    expect(got.ok).toBe(true);
    if (!got.ok) return;
    expect(got.removed).toBe(3);
    expect(got.attempt.items.map((i) => i.question.id)).toEqual([hwTwin.id, genMcq.id]);
    expect(got.attempt.items.map((i) => i.section)).toEqual(['Section A', 'Section A']);
    // Answers, marks, visits and times of the questions kept stay; those of the questions left out go.
    expect(got.attempt.responses).toEqual({});
    expect(got.attempt.marked).toEqual([]);
    expect(got.attempt.visited).toEqual([]);
    expect(got.attempt.timeMs).toEqual({});
    // The question shown was left out: the paper resumes on the last question kept before it.
    expect(got.attempt.current).toBe(1);
    expect(got.attempt).toMatchObject({ id: a.id, startedAt: a.startedAt, endsAt: a.endsAt, finishedAt: null });

    const keepsAnswer = loadAttempt(text, [{ pack: pack('phy12-99', handwritten), templates: [speed] }]);
    expect(keepsAnswer.ok && keepsAnswer.attempt.items.map((i) => i.question.id)).toEqual([handwritten[0]!.id, genTwin.id, hwTwin.id, genNumeric.id]);
    expect(keepsAnswer.ok && keepsAnswer.removed).toBe(1);
    expect(keepsAnswer.ok && keepsAnswer.attempt.responses).toEqual(a.responses);
    expect(keepsAnswer.ok && keepsAnswer.attempt.marked).toEqual(a.marked);
    expect(keepsAnswer.ok && keepsAnswer.attempt.current).toBe(3);
  });

  it('a question whose chapter could not be loaded is not dropped: the load is reported, and the test kept', () => {
    const text = saveAttempt(sat());
    expect(loadAttempt(text, [], ['phy12-99'])).toEqual({ ok: false, reason: 'unavailable' });
    // Another chapter failing does not stop this test.
    expect(loadAttempt(text, chapters, ['phy12-03']).ok).toBe(true);
  });

  it('says the text is not a saved attempt when it is not', () => {
    for (const bad of ['', 'not json', 'null', '[]', '{}', JSON.stringify({ ...JSON.parse(saveAttempt(sat())), endsAt: 'soon' }), JSON.stringify({ ...JSON.parse(saveAttempt(sat())), items: [{ id: 3 }] })]) {
      expect(loadAttempt(bad, chapters)).toEqual({ ok: false, reason: 'invalid' });
    }
  });
});

describe('questionChapterId', () => {
  it('reads the chapter from a hand-written, generated or twin id', () => {
    expect(questionChapterId('hw:phy12-03:07')).toBe('phy12-03');
    expect(questionChapterId('gen:phy12-03.terminal-voltage:2:99')).toBe('phy12-03');
    expect(questionChapterId('gen:phy12-03.terminal-voltage:2:99~mcq')).toBe('phy12-03');
    expect(questionChapterId('hw:phy12-99:02~mcq')).toBe('phy12-99');
    expect(questionChapterId('nonsense')).toBeNull();
  });
});
