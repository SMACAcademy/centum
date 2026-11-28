import { CIRCUIT_SCENES, parseRich, type Question } from '@centum/content-schema/lite';
import { isRoundingBoundary, parseNumber } from '@centum/units';
import { SeedRejectedError, buildQuestion, type Template } from './api';
import { HARNESS_DEFAULTS, type HarnessOptions } from './config';

/**
 * Runs every template over many seeds and reports every broken rule (master prompt §6.5). The rules are CA
 * Foundation's (ported from src/generators/harness.ts) plus science rules: option gap, equivalent options, answer
 * position balance, exact-5 rounding boundaries, units, misconception ids and figure summaries.
 */
export interface HarnessIssue {
  templateId: string;
  seed: number;
  rule: string;
  detail: string;
}

const LEAK = /\bundefined\b|\bNaN\b|\[object /;
const PRONOUN = /\b(he|she|him|his|hers|her|himself|herself)\b/i;

export function runHarness(templates: Template[], options: Partial<HarnessOptions> = {}): { issues: HarnessIssue[]; rejectRate: Record<string, number> } {
  const opts = { ...HARNESS_DEFAULTS, ...options };
  const issues: HarnessIssue[] = [];
  const rejectRate: Record<string, number> = {};

  for (const t of templates) {
    let built = 0;
    let rejected = 0;
    const positions: number[] = [];
    const add = (seed: number, rule: string, detail: string) => issues.push({ templateId: t.id, seed, rule, detail });

    for (let seed = 1; seed <= opts.seeds; seed++) {
      let q: Question;
      try {
        const result = buildQuestion(t, seed);
        q = result.question;
        rejected += result.rejected;
        built += 1;
      } catch (error) {
        if (error instanceof SeedRejectedError) {
          rejected += error.attempts;
          add(seed, 'seed-rejected', error.message);
        } else add(seed, 'build-error', String(error));
        continue;
      }

      try {
        if (!t.verify(q as never)) add(seed, 'verify', 'verify disagrees with the answer');
      } catch (error) {
        add(seed, 'verify', `verify threw: ${String(error)}`);
      }
      if (JSON.stringify(buildQuestion(t, seed).question) !== JSON.stringify(q)) add(seed, 'stable-id', 'the same seed built a different question');

      for (const issue of checkQuestion(q, opts)) add(seed, issue.rule, issue.detail);
      const position = answerPosition(q);
      if (position !== null) positions.push(position);
    }

    const rate = rejected / Math.max(1, built + rejected);
    rejectRate[t.id] = rate;
    if (rate > opts.maxRejectRate) add(0, 'reject-rate', `${(rate * 100).toFixed(1)}% of attempts rejected (limit ${opts.maxRejectRate * 100}%)`);

    if (positions.length >= opts.minPositionSamples) {
      const [low, high] = opts.answerPositionShare;
      for (let p = 0; p < 4; p++) {
        const share = positions.filter((x) => x === p).length / positions.length;
        if (share < low || share > high) add(0, 'answer-position', `answer in position ${p + 1} for ${(share * 100).toFixed(0)}% of seeds`);
      }
    }
  }
  return { issues, rejectRate };
}

/**
 * The per-question rules (text, shape, options, display), for one question. Generated questions get them through
 * runHarness; hand-written and lesson-check questions are checked with this directly (content:check, content tests).
 */
export function checkQuestion(q: Question, options: Partial<HarnessOptions> = {}): HarnessIssue[] {
  const opts = { ...HARNESS_DEFAULTS, ...options };
  const issues: HarnessIssue[] = [];
  const add = (rule: string, detail: string) => issues.push({ templateId: q.templateId ?? q.id, seed: 0, rule, detail });
  checkText(q, opts.denylist, opts.maxPromptChars, add);
  checkShape(q, add);
  checkOptions(q, opts.minOptionGap, add);
  if (q.kind === 'numeric') checkDisplay(q, add);
  checkCircuitScene(q, add);
  if (q.kind === 'numeric' && q.figure?.type === 'circuit') checkFigureReveals(q, add);
  return issues;
}

/**
 * A circuit figure must name a scene the renderer draws, with labels only on that scene's elements (backlog 1C). The
 * schema checks this for hand-written questions; generated ones are only built at run time, so the harness checks it.
 */
function checkCircuitScene(q: Question, add: (rule: string, detail: string) => void) {
  if (q.figure?.type !== 'circuit') return;
  const ids: readonly string[] | undefined = (CIRCUIT_SCENES as Record<string, readonly string[]>)[q.figure.scene];
  if (!ids) return add('figure-scene', `unknown circuit scene ${q.figure.scene}`);
  for (const key of Object.keys(q.figure.labels)) if (!ids.includes(key)) add('figure-label', `circuit scene ${q.figure.scene} has no element ${key}`);
}

const unitKey = (u: string) => u.replace(/\s+/g, '').replace(/ohm/gi, 'Ω').replace(/Ω/g, 'Ω').toLowerCase();

/**
 * A circuit figure prints only its labels (plan 1C Review Focus 3). None may read as the answer: a label whose number
 * is within tolerance of the answer counts when it has the answer's unit or no unit at all.
 */
function checkFigureReveals(q: Extract<Question, { kind: 'numeric' }>, add: (rule: string, detail: string) => void) {
  if (q.figure?.type !== 'circuit') return;
  const tol = Math.max((q.tolerance?.rel ?? 0.01) * Math.abs(q.answer), q.tolerance?.abs ?? 0);
  for (const [element, label] of Object.entries(q.figure.labels)) {
    const value = parseNumber(label.slice(label.lastIndexOf('=') + 1).trim());
    if (!value || Math.abs(value.value - q.answer) > Math.max(tol, 1e-12)) continue;
    if (value.unitText === '' || unitKey(value.unitText) === unitKey(q.unit)) add('figure-reveals-answer', `label ${element} "${label}" shows the answer`);
  }
}

/** The shown answer must read back as the stored answer, or tolerances and feedback go wrong (review C1). */
function checkDisplay(q: Extract<Question, { kind: 'numeric' }>, add: (rule: string, detail: string) => void) {
  const shown = parseNumber(q.display);
  if (!shown) return add('display-parses', `display "${q.display}" cannot be read as a number`);
  const tol = Math.max((q.tolerance?.rel ?? 0.01) * Math.abs(q.answer), q.tolerance?.abs ?? 0, shown.lastPlace);
  if (Math.abs(shown.value - q.answer) > tol) add('display-parses', `display "${q.display}" reads as ${shown.value}, not the answer ${q.answer}`);
}

/** Every string a learner can see. */
export function visibleStrings(q: Question): string[] {
  const out = [q.prompt, q.explanation, ...q.conventions, ...q.hints, ...q.working.flatMap((w) => [w.title, w.text])];
  if (q.kind === 'mcq') out.push(...q.options.map((o) => o.text), ...q.errors.flatMap((e) => [e.mistake, e.why]));
  if (q.kind === 'ar') out.push(q.assertion, q.reason, ...q.errors.flatMap((e) => [e.mistake, e.why]));
  if (q.kind === 'numeric') out.push(q.display, ...q.errors.flatMap((e) => [e.mistake, e.why]));
  if (q.kind === 'order') out.push(...q.items.map((i) => i.text), ...q.errors.flatMap((e) => [e.mistake, e.why]));
  if (q.kind === 'long') out.push(...q.model.map((m) => m.text));
  if (q.figure?.type === 'graph') out.push(q.figure.xLabel, q.figure.yLabel, q.figure.ariaSummary, ...q.figure.series.map((s) => s.label));
  if (q.figure?.type === 'circuit') out.push(q.figure.ariaSummary, ...Object.values(q.figure.labels));
  return out;
}

function checkText(q: Question, denylist: string[], maxPrompt: number, add: (rule: string, detail: string) => void) {
  for (const s of visibleStrings(q)) {
    // Prose rules skip $…$ maths: TeX legitimately has nested braces and spacing; leaks are checked everywhere.
    // Maths stands in as a neutral symbol, so "Write $v = d/t$." is not read as "Write  ." (a false double space).
    const prose = parseRich(s)
      .map((seg) => (seg.t === 'text' || seg.t === 'bold' ? seg.v : seg.t === 'br' ? '\n' : '§'))
      .join('');
    if (LEAK.test(s)) add('text:leak', s);
    if (prose.includes('{{') || prose.includes('}}')) add('text:placeholder', s);
    if (/\bTODO\b/.test(s)) add('text:todo', s);
    if (/ {2}/.test(prose)) add('text:double-space', s);
    if (s !== s.trim()) add('text:edge-space', s);
    if (PRONOUN.test(s)) add('text:pronoun', s);
    for (const term of denylist) if (term && s.toLowerCase().includes(term.toLowerCase())) add('text:denylist', `contains a denylisted term`);
  }
  if (!q.prompt.trim()) add('text:empty', 'empty prompt');
  if (q.prompt.length > maxPrompt) add('size', `prompt is ${q.prompt.length} characters`);
}

function checkShape(q: Question, add: (rule: string, detail: string) => void) {
  if (q.hints.length < 1 || q.hints.length > 3 || q.hints.some((h) => !h.trim())) add('hints', `${q.hints.length} hints; needs 1–3`);
  if (q.working.length < 1) add('working', 'no working steps');
  if (!(q.marks > 0)) add('marks-positive', `marks ${q.marks}`);
  if (q.figure && !q.figure.ariaSummary.trim()) add('figure-aria', 'figure has no summary for screen readers');
  if ('errors' in q && q.errors.some((e) => !e.misconceptionId.trim())) add('misconception-missing', 'an error has no misconceptionId');
  if (q.kind === 'numeric') {
    if (!q.unit.trim()) add('unit-missing', "numeric answer has no unit (use '1' when dimensionless)");
    if (q.conventions.length === 0) add('conventions-stated', 'a numeric question must state its conventions');
    if (q.sigFigs !== undefined && q.exact !== undefined && isRoundingBoundary(q.exact, q.sigFigs)) {
      add('rounding-boundary', `${q.exact} to ${q.sigFigs} significant figures ends on an exact 5`);
    }
  }
  if (q.kind === 'mcq') {
    const ids = q.options.map((o) => o.id);
    if (!ids.includes(q.answer)) add('answer-present', `answer ${q.answer} is not an option`);
    const keys = q.errors.filter((e) => e.key === true);
    if (keys.length === 0 || keys.some((k) => !ids.includes(k.value))) add('key-mistake-shown', 'the key mistake is not among the options');
  }
}

function checkOptions(q: Question, minGap: number, add: (rule: string, detail: string) => void) {
  if (q.kind !== 'mcq') return;
  const texts = q.options.map((o) => o.text.trim().toLowerCase().replace(/\s+/g, ' '));
  if (new Set(texts).size !== texts.length || new Set(q.options.map((o) => o.id)).size !== q.options.length) add('options-distinct', texts.join(' | '));
  const values = q.options.map((o) => optionValue(o.text));
  if (values.some((v) => v === null)) return;
  const nums = values as number[];
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      const a = nums[i]!;
      const b = nums[j]!;
      const scale = Math.max(Math.abs(a), Math.abs(b));
      const gap = scale === 0 ? 0 : Math.abs(a - b) / scale;
      if (gap < 1e-12 && texts[i] !== texts[j]) add('option-equivalent', `"${q.options[i]!.text}" and "${q.options[j]!.text}" are the same value`);
      else if (gap > 0 && gap < minGap) add('option-gap', `"${q.options[i]!.text}" and "${q.options[j]!.text}" are within ${(minGap * 100).toFixed(0)}%`);
    }
  }
}

/** A number shown as an option, including a fraction a/b; null when the option is not a single number. */
function optionValue(text: string): number | null {
  const fraction = /^\s*(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*(.*)$/.exec(text);
  if (fraction) {
    const den = Number(fraction[2]);
    return den === 0 ? null : Number(fraction[1]) / den;
  }
  return parseNumber(text)?.value ?? null;
}

function answerPosition(q: Question): number | null {
  if (q.kind === 'mcq') {
    const i = q.options.findIndex((o) => o.id === q.answer);
    return i >= 0 ? i : null;
  }
  return null;
}
