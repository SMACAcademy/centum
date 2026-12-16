import { buildQuestion } from '@centum/generators';
import { describe, expect, it } from 'vitest';
import type { ExamItem } from './assemble';
import { numericAsMcq } from './asMcq';
import { goTo, setResponse, startAttempt, toggleMark } from './attempt';
import { JEE_MAIN_PHYSICS } from './patterns';
import { loadAttempt, rebuildPaper, saveAttempt } from './persist';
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
    expect(loadAttempt(text, chapters)).toEqual(a);
  });

  it('keeps a finished attempt finished', () => {
    const a = { ...sat(), finishedAt: T0 + 20_000 };
    expect(loadAttempt(saveAttempt(a), chapters)).toEqual(a);
  });

  it('returns null when a question is gone', () => {
    const text = saveAttempt(sat());
    const fewer = [{ pack: pack('phy12-99', [handwritten[1]!]), templates: [speed, pick] }];
    expect(loadAttempt(text, fewer)).toBeNull();
    expect(loadAttempt(text, [{ pack: pack('phy12-99', handwritten), templates: [{ ...speed, version: 2 }, pick] }])).toBeNull();
  });

  it('returns null for text that is not a saved attempt', () => {
    for (const bad of ['', 'not json', 'null', '[]', '{}', JSON.stringify({ ...JSON.parse(saveAttempt(sat())), endsAt: 'soon' }), JSON.stringify({ ...JSON.parse(saveAttempt(sat())), items: [{ id: 3 }] })]) {
      expect(loadAttempt(bad, chapters)).toBeNull();
    }
  });
});
