import type { RichText } from './types';

/** A run inside one line: plain text, bold, maths or a line break. */
export type RichInline = { t: 'text'; v: string } | { t: 'bold'; v: string } | { t: 'math'; tex: string; display: boolean } | { t: 'br' };

/** A segment of rich text: an inline run, or a bulleted list whose items are inline runs. */
export type RichSegment = RichInline | { t: 'list'; items: RichInline[][] };

/**
 * Splits rich text into segments: **bold**, $inline maths$, $$display maths$$, line breaks, plain text, and lists.
 * `\$` is a literal dollar. An opening $ or ** with no closing partner is kept as plain text, so a stray symbol never
 * hides the rest of the sentence. Consecutive lines that start with "- " become one list (plan Phase A, Ruling 9); a
 * list is a block, so the line breaks around it are not kept as breaks. No other markdown is read.
 */
export function parseRich(text: RichText): RichSegment[] {
  const out: RichSegment[] = [];
  let i = 0;
  let from = 0;
  const startsItem = (at: number) => text.startsWith('- ', at);
  while (i <= text.length) {
    // A list starts at the start of the text or of a line.
    if (startsItem(i) && (i === 0 || text[i - 1] === '\n')) {
      // The newline before the list ends the text before it; it is not a break of its own.
      const before = i > from && text[i - 1] === '\n' ? text.slice(from, i - 1) : text.slice(from, i);
      out.push(...parseInline(before));
      const items: RichInline[][] = [];
      while (startsItem(i)) {
        const end = text.indexOf('\n', i);
        const stop = end === -1 ? text.length : end;
        items.push(parseInline(text.slice(i + 2, stop)));
        // The newline that ends an item belongs to the list.
        i = end === -1 ? text.length : end + 1;
      }
      out.push({ t: 'list', items });
      from = i;
      continue;
    }
    const nl = text.indexOf('\n', i);
    if (nl === -1) break;
    i = nl + 1;
  }
  out.push(...parseInline(text.slice(from)));
  return out;
}

/** Inline runs: everything but lists. */
function parseInline(text: string): RichInline[] {
  const out: RichInline[] = [];
  let buf = '';
  const flush = () => {
    if (buf) out.push({ t: 'text', v: buf });
    buf = '';
  };
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '\\' && text[i + 1] === '$') {
      buf += '$';
      i += 2;
    } else if (ch === '\n') {
      flush();
      out.push({ t: 'br' });
      i += 1;
    } else if (text.startsWith('$$', i)) {
      const end = text.indexOf('$$', i + 2);
      if (end === -1) {
        buf += '$$';
        i += 2;
      } else {
        flush();
        out.push({ t: 'math', tex: text.slice(i + 2, end), display: true });
        i = end + 2;
      }
    } else if (ch === '$') {
      const end = findClosingDollar(text, i + 1);
      if (end === -1) {
        buf += '$';
        i += 1;
      } else {
        flush();
        out.push({ t: 'math', tex: text.slice(i + 1, end), display: false });
        i = end + 1;
      }
    } else if (text.startsWith('**', i)) {
      const end = text.indexOf('**', i + 2);
      if (end === -1) {
        buf += '**';
        i += 2;
      } else {
        flush();
        out.push({ t: 'bold', v: text.slice(i + 2, end) });
        i = end + 2;
      }
    } else {
      buf += ch;
      i += 1;
    }
  }
  flush();
  return out;
}

/** The next unescaped single $ on the same line, or -1. */
function findClosingDollar(text: string, from: number): number {
  for (let j = from; j < text.length; j++) {
    if (text[j] === '\n') return -1;
    if (text[j] === '\\') {
      j++;
      continue;
    }
    if (text[j] === '$') return j;
  }
  return -1;
}
