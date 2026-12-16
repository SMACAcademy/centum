import { parseRich, type Card, type ChapterPack, type OptionId, type RichSegment, type RichText } from '@centum/content-schema/lite';
import { makeRng } from '@centum/generators';
import type { EventPayloads } from '@centum/progress-store';

/**
 * The formula drill (plan Phase B W4 Task 4): 60 seconds, from a chapter's formula cards. Each card's front is the
 * prompt; its options are its back and three other formula backs from the chapter, fixed by the seed. Every formula is
 * asked once; the drill ends when the time is up or every formula has been answered.
 */

export const DRILL_MS = 60_000;

/** A drill's pattern id is `drill:<chapterId>` (the binding interfaces). */
export const DRILL_PREFIX = 'drill:';

/** A drill needs the right formula and three others from the same chapter. */
export const MIN_DRILL_FORMULAS = 4;

const OPTION_IDS: readonly OptionId[] = ['a', 'b', 'c', 'd'];

/** A chapter's formula cards, each back once (two cards with the same formula would make two right options). */
export function formulaCards(pack: Pick<ChapterPack, 'cards'>): Card[] {
  const seen = new Set<string>();
  return pack.cards.filter((c) => {
    if (c.kind !== 'formula' || seen.has(c.back.trim())) return false;
    seen.add(c.back.trim());
    return true;
  });
}

/** TeX commands read as words; any other letter command is read by its name (\lambda as "lambda"). */
const TEX_WORDS: Record<string, string> = {
  times: 'times',
  cdot: 'times',
  approx: 'approximately',
  propto: 'proportional to',
  le: 'less than or equal to',
  leq: 'less than or equal to',
  ge: 'greater than or equal to',
  geq: 'greater than or equal to',
  ne: 'not equal to',
  neq: 'not equal to',
  infty: 'infinity',
  to: 'to',
  left: '',
  right: '',
  quad: '',
  qquad: '',
};
const TEX_FRACTIONS = new Set(['frac', 'dfrac', 'tfrac']);
const TEX_TEXT = new Set(['text', 'mathrm', 'mathbf', 'mathit', 'operatorname', 'ce']);

/** The argument starting at `i`: a {group} with its braces matched, or one character or command. */
function texArg(tex: string, i: number): [string, number] {
  while (tex[i] === ' ') i++;
  if (tex[i] === '{') {
    let depth = 0;
    for (let j = i; j < tex.length; j++) {
      if (tex[j] === '{') depth++;
      else if (tex[j] === '}' && --depth === 0) return [tex.slice(i + 1, j), j + 1];
    }
    return [tex.slice(i + 1), tex.length];
  }
  const command = /^\\[a-zA-Z]+/.exec(tex.slice(i));
  if (command) return [command[0], i + command[0].length];
  return [tex[i] ?? '', i + 1];
}

/** TeX read as plain words: "\dfrac{d}{t}" as "d over t", "v_1" as "v sub 1", "c^2" as "c to the power 2". */
function speakTex(tex: string): string {
  let out = '';
  let i = 0;
  while (i < tex.length) {
    const c = tex[i]!;
    if (c === '\\') {
      const name = /^\\([a-zA-Z]+|.)/.exec(tex.slice(i))?.[1] ?? '';
      i += name.length + 1;
      if (TEX_FRACTIONS.has(name)) {
        const [top, j] = texArg(tex, i);
        const [bottom, k] = texArg(tex, j);
        out += ` ${speakTex(top)} over ${speakTex(bottom)} `;
        i = k;
      } else if (TEX_TEXT.has(name)) {
        const [text, j] = texArg(tex, i);
        out += ` ${text} `;
        i = j;
      } else if (name === 'sqrt') {
        const [inner, j] = texArg(tex, i);
        out += ` square root of ${speakTex(inner)} `;
        i = j;
      } else if (name in TEX_WORDS) out += ` ${TEX_WORDS[name]} `;
      else out += /^[a-zA-Z]+$/.test(name) ? ` ${name} ` : ' ';
    } else if (c === '_' || c === '^') {
      const [arg, j] = texArg(tex, i + 1);
      out += c === '_' ? ` sub ${speakTex(arg)} ` : ` to the power ${speakTex(arg)} `;
      i = j;
    } else {
      if (c !== '{' && c !== '}') out += c;
      i++;
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Rich text as plain words, for a control whose only content is maths: KaTeX's MathML gives a button no accessible
 * name, so a formula option is labelled with this instead.
 */
export function spokenText(text: RichText): string {
  const inline = (segs: Exclude<RichSegment, { t: 'list' }>[]): string =>
    segs.map((s) => (s.t === 'math' ? ` ${speakTex(s.tex)} ` : s.t === 'br' ? ' ' : s.v)).join('');
  return parseRich(text)
    .map((s) => (s.t === 'list' ? s.items.map(inline).join('; ') : inline([s])))
    .join('')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .trim();
}

export interface DrillQuestion {
  card: Card;
  options: { id: OptionId; cardId: string; text: RichText }[];
  answer: OptionId;
}

/** Every formula once, in an order and with options fixed by the seed; none with fewer than four formulas. */
export function drillQuestions(cards: Card[], seed: number): DrillQuestion[] {
  if (cards.length < MIN_DRILL_FORMULAS) return [];
  return makeRng(`drill:${seed}`)
    .shuffle(cards)
    .map((card) => {
      const rng = makeRng(`drill:${seed}:${card.id}`);
      const others = rng.shuffle(cards.filter((c) => c.id !== card.id)).slice(0, OPTION_IDS.length - 1);
      const options = rng.shuffle([card, ...others]).map((c, i) => ({ id: OPTION_IDS[i]!, cardId: c.id, text: c.back }));
      return { card, options, answer: options.find((o) => o.cardId === card.id)!.id };
    });
}

export interface DrillAnswer {
  cardId: string;
  /** The card whose formula was picked. */
  chosen: string;
  timeMs: number;
}

/**
 * The one event a drill writes: an `exam_result` with patternId `drill:<chapterId>`, one mark a formula, and no
 * attempts (the binding interfaces). Formulas the time ran out on are unanswered.
 */
export function drillEvent(
  chapter: { id: string; title: string },
  questions: DrillQuestion[],
  answers: DrillAnswer[],
  startedAt: number,
  finishedAt: number,
): { type: 'exam_result'; payload: EventPayloads['exam_result'] } {
  const patternId = `${DRILL_PREFIX}${chapter.id}`;
  const rows = questions.map((q): EventPayloads['exam_result']['rows'][number] => {
    const a = answers.find((x) => x.cardId === q.card.id);
    const status = !a ? 'unanswered' : a.chosen === q.card.id ? 'correct' : 'wrong';
    return {
      questionId: q.card.id,
      templateId: null,
      chapterId: chapter.id,
      conceptId: q.card.conceptId,
      section: 'Formula drill',
      status,
      marks: status === 'correct' ? 1 : 0,
      timeMs: a?.timeMs ?? 0,
      response: a ? { kind: 'drill', cardId: a.chosen } : null,
    };
  });
  return {
    type: 'exam_result',
    payload: {
      examId: `exam:${patternId}:${startedAt}`,
      patternId,
      title: `Formula drill: ${chapter.title}`,
      startedAt,
      finishedAt,
      score: rows.filter((r) => r.status === 'correct').length,
      maxScore: rows.length,
      budgetMs: rows.length ? Math.round(DRILL_MS / rows.length) : 0,
      rows,
    },
  };
}
