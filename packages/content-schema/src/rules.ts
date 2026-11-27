import { handwrittenIdPattern, isChapterId, levelId } from './ids';
import type { PackRules } from './schema';
import type { ChapterPack, Question } from './types';

/** Cross-field rules a shape check cannot express (ported in spirit from CA_Foundation checkRules). */
export function checkRules(pack: ChapterPack, rules: PackRules): string[] {
  const errors: string[] = [];
  const ch = pack.chapter.id;
  const say = (msg: string) => errors.push(msg);

  if (!isChapterId(ch)) say(`chapter id "${ch}" must look like phy12-03`);

  const n = pack.concepts.length;
  if (n < rules.minConcepts || n > rules.maxConcepts) say(`concepts: ${n}, needs ${rules.minConcepts}–${rules.maxConcepts}`);
  const conceptIds = new Set(pack.concepts.map((c) => c.id));
  duplicates(pack.concepts.map((c) => c.id), 'concept', say);
  for (const c of pack.concepts) {
    for (const b of c.buildsOn) {
      if (!b.includes(':') && !conceptIds.has(b)) say(`concept ${c.id}: buildsOn "${b}" is not a concept in this chapter`);
    }
  }

  for (const c of pack.concepts) {
    const lesson = pack.lessons.find((l) => l.conceptId === c.id);
    if (!lesson) {
      say(`concept ${c.id} has no lesson`);
      continue;
    }
    const teaching = lesson.blocks.filter((b) => b.type !== 'check').length;
    if (teaching < rules.minBlocks || teaching > rules.maxBlocks) say(`lesson ${c.id}: ${teaching} blocks, needs ${rules.minBlocks}–${rules.maxBlocks}`);
  }
  for (const l of pack.lessons) if (!conceptIds.has(l.conceptId)) say(`lesson for unknown concept ${l.conceptId}`);

  if (pack.cards.length < rules.minCards) say(`cards: ${pack.cards.length}, needs at least ${rules.minCards}`);
  duplicates(pack.cards.map((c) => c.id), 'card', say);
  for (const c of pack.cards) if (!conceptIds.has(c.conceptId)) say(`card ${c.id}: unknown concept ${c.conceptId}`);

  const hwPattern = handwrittenIdPattern(ch);
  duplicates(pack.handwritten.map((q) => q.id), 'hand-written question', say);
  for (const q of pack.handwritten) {
    if (!hwPattern.test(q.id)) say(`hand-written id "${q.id}" must look like hw:${ch}:01`);
    checkQuestion(q, conceptIds, ch, say);
  }
  for (const l of pack.lessons) for (const b of l.blocks) if (b.type === 'check') checkQuestion(b.question, conceptIds, ch, say);

  if (pack.ladder[0]?.kind !== 'lesson' || pack.ladder[1]?.kind !== 'cards') say('ladder must start with a lesson level and then a cards level');
  const hwIds = new Set(pack.handwritten.map((q) => q.id));
  pack.ladder.forEach((lv, i) => {
    const want = levelId(ch, i + 1);
    if (lv.id !== want) say(`level ${i + 1} has id ${lv.id}, expected ${want}`);
    if (!(lv.passMark > 0 && lv.passMark <= 1)) say(`level ${lv.id}: passMark ${lv.passMark} must be above 0 and at most 1`);
    if (lv.kind !== 'lesson' && lv.kind !== 'cards' && lv.count < 1) say(`level ${lv.id}: count must be at least 1`);
    for (const id of lv.source.handwrittenIds ?? []) if (!hwIds.has(id)) say(`level ${lv.id}: unknown hand-written question ${id}`);
    for (const id of lv.source.conceptIds ?? []) if (!conceptIds.has(id)) say(`level ${lv.id}: unknown concept ${id}`);
  });

  return errors;
}

function checkQuestion(q: Question, conceptIds: Set<string>, chapterId: string, say: (m: string) => void) {
  if (!conceptIds.has(q.conceptId)) say(`question ${q.id}: unknown concept ${q.conceptId}`);
  if (q.chapterId !== chapterId) say(`question ${q.id}: chapterId ${q.chapterId} is not ${chapterId}`);
  if (q.kind === 'order') {
    const items = q.items.map((i) => i.id).sort();
    const answer = [...q.answer].sort();
    if (items.length !== answer.length || items.some((id, i) => id !== answer[i])) say(`question ${q.id}: the answer must be a permutation of the item ids`);
  }
  if (q.kind === 'long') {
    const sum = q.model.reduce((s, step) => s + step.marks, 0);
    if (Math.abs(sum - q.marks) > 1e-9) say(`question ${q.id}: step marks add to ${sum}, but the question is worth ${q.marks} marks`);
  }
}

function duplicates(ids: string[], what: string, say: (m: string) => void) {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) say(`duplicate ${what} id ${id}`);
    seen.add(id);
  }
}
