import type { RichText } from './types';

export type RichSegment = { t: 'text'; v: string } | { t: 'bold'; v: string } | { t: 'math'; tex: string; display: boolean } | { t: 'br' };

/**
 * Splits rich text into segments: **bold**, $inline maths$, $$display maths$$, line breaks, plain text. `\$` is a
 * literal dollar. An opening $ or ** with no closing partner is kept as plain text, so a stray symbol never hides
 * the rest of the sentence.
 */
export function parseRich(text: RichText): RichSegment[] {
  const out: RichSegment[] = [];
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
