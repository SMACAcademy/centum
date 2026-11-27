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
});
