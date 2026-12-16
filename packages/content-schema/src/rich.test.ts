import { describe, expect, it } from 'vitest';
import { parseRich } from './rich';

describe('parseRich', () => {
  it('splits bold, inline maths, display maths and line breaks in order', () => {
    expect(parseRich('**Ohm** $V = IR$\n$$P = VI$$')).toEqual([
      { t: 'bold', v: 'Ohm' },
      { t: 'text', v: ' ' },
      { t: 'math', tex: 'V = IR', display: false },
      { t: 'br' },
      { t: 'math', tex: 'P = VI', display: true },
    ]);
  });

  it('keeps a literal dollar written as \\$ as text', () => {
    expect(parseRich('costs \\$5 each')).toEqual([{ t: 'text', v: 'costs $5 each' }]);
  });

  it('treats an unclosed $ as text', () => {
    expect(parseRich('price $5 and more')).toEqual([{ t: 'text', v: 'price $5 and more' }]);
  });

  it('keeps chemistry for mhchem inside maths', () => {
    expect(parseRich('$\\ce{H2O}$')).toEqual([{ t: 'math', tex: '\\ce{H2O}', display: false }]);
  });

  it('returns nothing for an empty string', () => {
    expect(parseRich('')).toEqual([]);
  });

  it('turns consecutive "- " lines into one list of two items', () => {
    expect(parseRich('Two kinds:\n- like charges **repel**;\n- unlike charges $q_1q_2 < 0$ attract.')).toEqual([
      { t: 'text', v: 'Two kinds:' },
      {
        t: 'list',
        items: [
          [{ t: 'text', v: 'like charges ' }, { t: 'bold', v: 'repel' }, { t: 'text', v: ';' }],
          [{ t: 'text', v: 'unlike charges ' }, { t: 'math', tex: 'q_1q_2 < 0', display: false }, { t: 'text', v: ' attract.' }],
        ],
      },
    ]);
  });

  it('keeps a "-" in the middle of a line as text', () => {
    expect(parseRich('charge - q\nx-y')).toEqual([{ t: 'text', v: 'charge - q' }, { t: 'br' }, { t: 'text', v: 'x-y' }]);
  });

  it('ends a list at the first line without "- ", keeping a blank line as a break', () => {
    expect(parseRich('- a\n- b\n\nAfter')).toEqual([{ t: 'list', items: [[{ t: 'text', v: 'a' }], [{ t: 'text', v: 'b' }]] }, { t: 'br' }, { t: 'text', v: 'After' }]);
    expect(parseRich('- a\nAfter')).toEqual([{ t: 'list', items: [[{ t: 'text', v: 'a' }]] }, { t: 'text', v: 'After' }]);
  });
});
