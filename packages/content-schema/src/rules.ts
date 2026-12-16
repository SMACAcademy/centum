import { handwrittenIdPattern, isChapterId, levelId } from './ids';
import type { PackRules } from './schema';
import { isSceneFigure, sceneProblems } from './scenes';
import type { ChapterPack, MatchQuestion, Question } from './types';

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

  // A case study is one passage: every question that names its id carries the same title, text and figure.
  const cases = new Map<string, string>();
  for (const q of [...pack.handwritten, ...pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])))]) {
    if (!q.case) continue;
    const seen = cases.get(q.case.id);
    const now = JSON.stringify([q.case.title, q.case.text, q.case.figure ?? null]);
    if (seen === undefined) cases.set(q.case.id, now);
    else if (seen !== now) say(`question ${q.id}: case ${q.case.id} is used with a different title, text or figure in this chapter`);
  }

  // Plan 1C: an optional discover level may come first, then the lesson and cards levels.
  const reading = pack.ladder[0]?.kind === 'discover' ? pack.ladder.slice(1) : pack.ladder;
  if (reading[0]?.kind !== 'lesson' || reading[1]?.kind !== 'cards') say('ladder must start with a lesson level and then a cards level (after an optional discover level)');
  if (pack.ladder.slice(1).some((l) => l.kind === 'discover')) say('a discover level may only be the first level');

  const labIds = new Set(pack.labs.map((l) => l.id));
  duplicates(pack.labs.map((l) => l.id), 'lab', say);
  for (const lab of pack.labs) {
    if (!lab.id.startsWith(`${ch}.lab.`)) say(`lab ${lab.id} must start with ${ch}.lab.`);
    for (const c of lab.conceptIds) if (!conceptIds.has(c)) say(`lab ${lab.id}: unknown concept ${c}`);
  }
  const storyIds: string[] = [];
  for (const l of pack.lessons) {
    for (const b of l.blocks) {
      if (b.type === 'lab' && !labIds.has(b.labId)) say(`lesson ${l.conceptId}: unknown lab ${b.labId}`);
      if (b.type === 'storyboard') storyIds.push(b.id);
    }
  }
  duplicates(storyIds, 'storyboard', say);
  for (const d of pack.quickSheet.derivations) if (!storyIds.includes(d.storyboardId)) say(`quick sheet: unknown storyboard ${d.storyboardId}`);
  duplicates(pack.quickSheet.formulas.map((f) => f.id), 'formula', say);
  const hwIds = new Set(pack.handwritten.map((q) => q.id));
  pack.ladder.forEach((lv, i) => {
    const want = levelId(ch, i + 1);
    if (lv.id !== want) say(`level ${i + 1} has id ${lv.id}, expected ${want}`);
    if (!(lv.passMark > 0 && lv.passMark <= 1)) say(`level ${lv.id}: passMark ${lv.passMark} must be above 0 and at most 1`);
    if (lv.kind !== 'discover' && lv.kind !== 'lesson' && lv.kind !== 'cards' && lv.count < 1) say(`level ${lv.id}: count must be at least 1`);
    for (const id of lv.source.handwrittenIds ?? []) if (!hwIds.has(id)) say(`level ${lv.id}: unknown hand-written question ${id}`);
    for (const id of lv.source.conceptIds ?? []) if (!conceptIds.has(id)) say(`level ${lv.id}: unknown concept ${id}`);
    if (lv.kind === 'discover' && !lv.labId) say(`level ${lv.id}: a discover level needs a labId`);
    if (lv.labId && !labIds.has(lv.labId)) say(`level ${lv.id}: unknown lab ${lv.labId}`);
  });

  const coverable = new Set([...conceptIds, ...pack.ladder.map((l) => l.id), ...labIds, ...storyIds]);
  for (const s of pack.syllabus) {
    for (const id of s.covers) if (!coverable.has(id)) say(`syllabus "${s.line}": covers unknown id ${id}`);
  }

  return errors;
}

function checkQuestion(q: Question, conceptIds: Set<string>, chapterId: string, say: (m: string) => void) {
  if (!conceptIds.has(q.conceptId)) say(`question ${q.id}: unknown concept ${q.conceptId}`);
  if (q.chapterId !== chapterId) say(`question ${q.id}: chapterId ${q.chapterId} is not ${chapterId}`);
  if (isSceneFigure(q.figure)) for (const problem of sceneProblems(q.figure)) say(`question ${q.id}: ${problem.detail}`);
  if (isSceneFigure(q.case?.figure)) for (const problem of sceneProblems(q.case.figure)) say(`question ${q.id}, case ${q.case.id}: ${problem.detail}`);
  if (q.kind === 'match') checkMatch(q, say);
  if (q.kind === 'multi') {
    const ids = q.options.map((o) => o.id);
    if (new Set(ids).size !== ids.length) say(`question ${q.id}: repeated option id`);
    for (const id of q.answer) if (!ids.includes(id)) say(`question ${q.id}: answer ${id} is not an option`);
    if (new Set(q.answer).size !== q.answer.length) say(`question ${q.id}: the answer has a repeated option id`);
  }
  if (q.kind === 'order') {
    const items = q.items.map((i) => i.id).sort();
    const answer = [...q.answer].sort();
    if (items.length !== answer.length || items.some((id, i) => id !== answer[i])) say(`question ${q.id}: the answer must be a permutation of the item ids`);
  }
  if (q.kind === 'long') {
    const sum = q.model.reduce((s, step) => s + step.marks, 0);
    if (Math.abs(sum - q.marks) > 1e-9) say(`question ${q.id}: step marks add to ${sum}, but the question is worth ${q.marks} marks`);
    q.model.forEach((step, i) => {
      if (isSceneFigure(step.figure)) for (const problem of sceneProblems(step.figure)) say(`question ${q.id}, model point ${i + 1}: ${problem.detail}`);
    });
  }
}

/** Each option pairs every List I item with a different List II item, no two options alike, and the answer is one. */
function checkMatch(q: MatchQuestion, say: (m: string) => void) {
  const one = q.listI.map((i) => i.id);
  const two = q.listII.map((i) => i.id);
  if (new Set(one).size !== one.length) say(`question ${q.id}: repeated id in list I`);
  if (new Set(two).size !== two.length) say(`question ${q.id}: repeated id in list II`);
  const ids = q.options.map((o) => o.id);
  if (new Set(ids).size !== ids.length) say(`question ${q.id}: repeated option id`);
  if (!ids.includes(q.answer)) say(`question ${q.id}: answer ${q.answer} is not an option`);
  const seen = new Map<string, string>();
  for (const o of q.options) {
    const keys = Object.keys(o.pairs).sort();
    const values = Object.values(o.pairs).sort();
    const onto = keys.length === one.length && [...one].sort().every((id, i) => id === keys[i]) && [...two].sort().every((id, i) => id === values[i]);
    if (!onto) say(`question ${q.id}: option ${o.id} must pair list I one-to-one with list II`);
    const key = JSON.stringify(one.map((id) => o.pairs[id] ?? null));
    const twin = seen.get(key);
    if (twin) say(`question ${q.id}: options ${twin} and ${o.id} have the same pairs`);
    else seen.set(key, o.id);
  }
}

function duplicates(ids: string[], what: string, say: (m: string) => void) {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) say(`duplicate ${what} id ${id}`);
    seen.add(id);
  }
}
