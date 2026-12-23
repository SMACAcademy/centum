import { THIN_ELEMENT_SCENES, drawsImage, isSceneFigure, parseRich, sceneProblems, type OpticsFigure, type Question, type SceneFigure } from '@centum/content-schema/lite';
import { traceThinElement, type ThinImage, type ThinKind } from '@centum/optics-sim';
import { UNITS, isRoundingBoundary, parseNumber, plainUnit } from '@centum/units';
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
/**
 * The chemical symbol He in prose, written as a nuclide or an ion: a mass number before it (⁴He), or a charge or a
 * hyphenated mass number after it (He²⁺, He-4). Case-sensitive, so the pronoun “He” at the start of a sentence stays.
 */
const HELIUM_SYMBOL = /(?<=[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉])He\b|\bHe(?=-\d|[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉⁺⁻])/g;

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
  if (isSceneFigure(q.figure)) {
    // A circuit, optics, charge, levels or curve figure must name a scene the drawer has, with labels only on that
    // scene's keys (backlog 1C), and (levels and curves, plan 2D) params the drawer can draw (figure-params). The
    // schema checks this for hand-written questions; generated ones are only built at run time.
    const problems = sceneProblems(q.figure);
    for (const p of problems) add(p.rule, p.detail);
    if (q.kind === 'numeric') checkFigureReveals(q, q.figure, add);
    if (q.figure.type === 'optics' && !problems.some((p) => p.rule === 'figure-scene')) checkThinElementFigure(q, q.figure, add);
  }
  // A case study's figure is drawn above the prompt for every question of the case: the same scene rules apply.
  if (isSceneFigure(q.case?.figure)) for (const p of sceneProblems(q.case.figure)) add(p.rule, `case ${q.case.id}: ${p.detail}`);
  return issues;
}

/**
 * A mirror or lens figure (plan 2A Review Focus 2). Its geometry must trace (u and f given, f with the element's
 * sign, the object off the element: figure-params), and when it draws the image, the image must not be the answer:
 * the harness re-traces the drawn image with @centum/optics-sim and refuses a numeric answer, or the correct MCQ
 * option, equal in size to its distance v, its magnification m or its height. The figure's lengths are in the
 * question's unit, so they are compared as they stand.
 */
function checkThinElementFigure(q: Question, figure: OpticsFigure, add: (rule: string, detail: string) => void) {
  const kind = figure.scene as ThinKind;
  if (!(THIN_ELEMENT_SCENES as readonly string[]).includes(kind)) return;
  const { u, f, h } = figure.params;
  if (u === undefined || f === undefined) return add('figure-params', `a ${kind} figure needs params u and f`);
  let image: ThinImage;
  try {
    image = traceThinElement({ kind, f, u, h: h ?? 1 });
  } catch (error) {
    return add('figure-params', `the ${kind} figure cannot be traced: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!drawsImage(figure)) return;
  const answer = q.kind === 'numeric' ? q.answer : q.kind === 'mcq' ? (optionValue(q.options.find((o) => o.id === q.answer)?.text ?? '')?.value ?? null) : null;
  if (answer === null) return;
  const tol = Math.max((q.kind === 'numeric' ? (q.tolerance?.rel ?? 0.01) : 0.01) * Math.abs(answer), q.kind === 'numeric' ? (q.tolerance?.abs ?? 0) : 0, 1e-12);
  const drawn: [string, number][] = [
    ['image distance v', image.v],
    ['magnification m', image.m],
    ['image height', image.hi],
  ];
  for (const [what, value] of drawn) {
    if (Number.isFinite(value) && Math.abs(Math.abs(value) - Math.abs(answer)) <= tol) return add('figure-reveals-answer', `the figure draws the image, and its ${what} (${value}) is the answer`);
  }
}

/** One spelling per unit symbol: no spaces, ohm and the ohm sign as Ω, micro (µ, μ or a leading u) as µ. */
const unitKey = (u: string) =>
  u
    .replace(/\s+/g, '')
    .replace(/ohms?/gi, 'Ω')
    .replace(/Ω/g, 'Ω')
    .replace(/μ/g, 'µ')
    .replace(/^u(?=.)/, 'µ');

const PREFIXES: Record<string, number> = { '': 1, k: 1e3, M: 1e6, m: 1e-3, c: 1e-2, 'µ': 1e-6, n: 1e-9, p: 1e-12 };

/** Each way to read a unit as an SI prefix and the unit it scales (the whole unit with no prefix comes first). */
function prefixSplits(unit: string): [number, string][] {
  const out: [number, string][] = [[1, unit]];
  for (const [p, f] of Object.entries(PREFIXES)) if (p && unit.length > p.length && unit.startsWith(p)) out.push([f, unit.slice(p.length)]);
  return out;
}

/** Every unit symbol the registry knows, with the ohm, ampere and volt family used by circuit labels. */
const KNOWN_UNITS = new Set([...Object.values(UNITS).flatMap((u) => [u.symbol, u.id]), 'Ω', 'A', 'V', 'W', 'S', 'C', 'F', 'H', 'T', '%', '°'].filter(Boolean).map(unitKey));
const isKnownUnit = (unit: string) => prefixSplits(unit).some(([, base]) => KNOWN_UNITS.has(base));

/**
 * The factors that turn a number in `shown` into the answer's unit: 1 for the same unit, 1000 for km/s against m/s,
 * 0.001 for A against mA. Empty when the two are unrelated.
 */
function unitFactors(shown: string, answer: string): number[] {
  const factors: number[] = [];
  for (const [fs, bs] of prefixSplits(shown)) for (const [fa, ba] of prefixSplits(answer)) if (bs !== '' && bs === ba) factors.push(fs / fa);
  return factors;
}

/**
 * A number in visible text: not part of a name (R1, E₂), not the 3 of 10³ or the 000 of 1,000. The look-behinds keep
 * a match from starting inside a word, a number or an exponent.
 */
const NUMBER_START = /(?<![\p{L}\p{N}_.^×·*])(?<!\d,)(?<![×·*]\s)[+\-−]?\.?\d/gu;

/** Every number in a text, with the unit written after it ('' when none). */
function numbersIn(text: string): { value: number; unit: string }[] {
  const out: { value: number; unit: string }[] = [];
  for (const m of text.matchAll(NUMBER_START)) {
    // The number's own clause (a list goes on after ", "); parseNumber reads all that follows as the unit, so a
    // superscript later in the clause could spoil it: then fewer and fewer words are tried.
    const clause = text.slice(m.index).split(/[,;](?=\s)|;/)[0]!;
    const words = clause.split(/\s+/);
    let read = parseNumber(clause);
    for (let n = Math.min(words.length, 6); !read && n > 0; n--) read = parseNumber(words.slice(0, n).join(' '));
    if (!read) continue;
    const unit = /^[^\s,;:()]*/.exec(read.unitText)![0].replace(/[.]+$/, '');
    out.push({ value: read.value, unit });
  }
  return out;
}

/**
 * A circuit, optics, charge, levels or curve figure prints its labels and is announced by its summary (plan 1C Review
 * Focus 3, plan 2A Review Focus 2, plans 2C and 2D Task 2). Neither may show the answer: every number in every label and in the
 * summary is checked, read in the answer's unit when its unit is the answer's with any SI prefix (500 mA against
 * 0.5 A), and as it stands when no unit follows it (nothing, or a word that is not a unit). A number in an unrelated
 * unit is a given value, not the answer. Sizes are compared, so a signed answer does not hide behind its sign.
 */
function checkFigureReveals(q: Extract<Question, { kind: 'numeric' }>, figure: SceneFigure, add: (rule: string, detail: string) => void) {
  const tol = Math.max((q.tolerance?.rel ?? 0.01) * Math.abs(q.answer), q.tolerance?.abs ?? 0, 1e-12);
  const answerUnit = q.unit === '1' ? '' : unitKey(q.unit);
  const texts: [string, string][] = [...Object.entries(figure.labels).map(([element, label]): [string, string] => [`label ${element}`, label]), ['the summary', figure.ariaSummary]];
  for (const [where, text] of texts) {
    for (const { value, unit } of numbersIn(text)) {
      const key = unitKey(unit);
      const factors = key === '' || !isKnownUnit(key) ? [1] : unitFactors(key, answerUnit);
      if (factors.some((f) => Math.abs(Math.abs(value * f) - Math.abs(q.answer)) <= tol)) {
        add('figure-reveals-answer', `${where} "${text}" shows the answer`);
        break;
      }
    }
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
  if (q.kind === 'integer') out.push(...q.errors.flatMap((e) => [e.mistake, e.why]));
  if (q.kind === 'statements') out.push(...q.statements, ...q.errors.flatMap((e) => [e.mistake, e.why]));
  if (q.kind === 'match') out.push(...q.listI.map((i) => i.text), ...q.listII.map((i) => i.text), ...q.errors.flatMap((e) => [e.mistake, e.why]));
  if (q.kind === 'multi') out.push(...q.options.map((o) => o.text), ...q.errors.flatMap((e) => [e.mistake, e.why]));
  if (q.case) out.push(q.case.title, q.case.text);
  for (const figure of [q.figure, q.case?.figure]) {
    if (figure?.type === 'graph') out.push(figure.xLabel, figure.yLabel, figure.ariaSummary, ...figure.series.map((s) => s.label));
    if (isSceneFigure(figure)) out.push(figure.ariaSummary, ...Object.values(figure.labels));
  }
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
    // Pronouns are prose: maths (where \text{He} is helium) is skipped, and so is helium's symbol written as a nuclide.
    if (PRONOUN.test(prose.replace(HELIUM_SYMBOL, '§'))) add('text:pronoun', s);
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
  if (q.case?.figure && !q.case.figure.ariaSummary.trim()) add('figure-aria', `case ${q.case.id}: figure has no summary for screen readers`);
  if ('errors' in q && q.errors.some((e) => !e.misconceptionId.trim())) add('misconception-missing', 'an error has no misconceptionId');
  if (q.kind === 'integer' && !q.unit.trim()) add('unit-missing', "integer answer has no unit (use '1' when dimensionless)");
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

/** No two texts alike, after case and spacing: the same choice twice cannot be told apart. */
function distinctTexts(texts: string[], add: (rule: string, detail: string) => void) {
  const norm = texts.map((t) => t.trim().toLowerCase().replace(/\s+/g, ' '));
  if (new Set(norm).size !== norm.length) add('options-distinct', norm.join(' | '));
}

function checkOptions(q: Question, minGap: number, add: (rule: string, detail: string) => void) {
  if (q.kind === 'multi') return distinctTexts(q.options.map((o) => o.text), add);
  if (q.kind === 'match') {
    distinctTexts(q.listI.map((i) => i.text), add);
    return distinctTexts(q.listII.map((i) => i.text), add);
  }
  if (q.kind !== 'mcq') return;
  const texts = q.options.map((o) => o.text.trim().toLowerCase().replace(/\s+/g, ' '));
  if (new Set(texts).size !== texts.length || new Set(q.options.map((o) => o.id)).size !== q.options.length) add('options-distinct', texts.join(' | '));
  const values = q.options.map((o) => optionValue(o.text));
  if (values.some((v) => v === null)) return;
  const nums = values as { value: number; unit: string }[];
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      // Two units are two quantities (4 C/m and 4 C/m²): only the same unit, or a missing one, makes numbers comparable.
      if (nums[i]!.unit !== nums[j]!.unit && nums[i]!.unit && nums[j]!.unit) continue;
      const a = nums[i]!.value;
      const b = nums[j]!.value;
      const scale = Math.max(Math.abs(a), Math.abs(b));
      const gap = scale === 0 ? 0 : Math.abs(a - b) / scale;
      if (gap < 1e-12 && texts[i] !== texts[j]) add('option-equivalent', `"${q.options[i]!.text}" and "${q.options[j]!.text}" are the same value`);
      else if (gap > 0 && gap < minGap) add('option-gap', `"${q.options[i]!.text}" and "${q.options[j]!.text}" are within ${(minGap * 100).toFixed(0)}%`);
    }
  }
}

/** A number shown as an option, including a fraction a/b, with its unit; null when the option is not a single number. */
function optionValue(text: string): { value: number; unit: string } | null {
  const fraction = /^\s*(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*(.*)$/.exec(text);
  if (fraction) {
    const den = Number(fraction[2]);
    return den === 0 ? null : { value: Number(fraction[1]) / den, unit: plainUnit(fraction[3] ?? '') };
  }
  const parsed = parseNumber(text);
  return parsed && { value: parsed.value, unit: plainUnit(parsed.unitText) };
}

function answerPosition(q: Question): number | null {
  if (q.kind === 'mcq') {
    const i = q.options.findIndex((o) => o.id === q.answer);
    return i >= 0 ? i : null;
  }
  return null;
}
