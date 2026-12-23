import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LabSymbol, RaisedText } from './LabSymbol';

afterEach(cleanup);
const html = (text: string) => render(<LabSymbol text={text} />).container.innerHTML;

describe('LabSymbol: a symbol from a lab spec, with its subscripts lowered (23 Dec: x_cm showed its underscore)', () => {
  it('lowers what follows an underscore', () => {
    expect(html('x_cm')).toBe('x<sub>cm</sub>');
    expect(html('v_rain,p')).toBe('v<sub>rain,p</sub>');
  });

  it('lowers each subscript of a longer symbol and keeps the rest on the line', () => {
    expect(html('T_b − T_t')).toBe('T<sub>b</sub> − T<sub>t</sub>');
    expect(html('p_x′')).toBe('p<sub>x</sub>′');
    expect(html('x_min t')).toBe('x<sub>min</sub> t');
  });

  it('leaves a symbol without an underscore as it is', () => {
    expect(html('√(5gr)')).toBe('√(5gr)');
    expect(html('v₀')).toBe('v₀');
  });
});

describe('RaisedText: the powers in a reading (23 Dec: 10²⁵ showed its digits in two sizes)', () => {
  it('sets each power apart, so that one font draws all of it, and keeps the text', () => {
    const { container } = render(<RaisedText text="7.00 × 10⁹ s⁻¹" />);
    expect([...container.querySelectorAll('.lab-raised')].map((e) => e.textContent)).toEqual(['⁹', '⁻¹']);
    expect(container.textContent).toBe('7.00 × 10⁹ s⁻¹');
  });

  it('leaves a reading without a power as it is', () => {
    expect(render(<RaisedText text="68.1 nm" />).container.innerHTML).toBe('68.1 nm');
  });
});
