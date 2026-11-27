import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { RichText } from './RichText';

describe('RichText', () => {
  afterEach(cleanup);

  it('renders $V = IR$ as KaTeX with MathML inside', () => {
    const { container } = render(<RichText text="Ohm: $V = IR$" />);
    expect(container.querySelector('.katex')).not.toBeNull();
    expect(container.querySelector('math')).not.toBeNull();
  });

  it('renders **bold** as strong and keeps plain text', () => {
    const { container } = render(<RichText text="A **steady** speed" />);
    expect(container.querySelector('strong')?.textContent).toBe('steady');
    expect(container.textContent).toContain('A ');
  });

  it('renders chemistry through mhchem', () => {
    const { container } = render(<RichText text={'Water is $\\ce{H2O}$'} />);
    const text = container.querySelector('.katex')?.textContent ?? '';
    expect(text).toContain('H');
    expect(text).toContain('2');
    expect(container.querySelector('.katex-error')).toBeNull();
  });

  it('shows malformed TeX as visible text instead of throwing', () => {
    const { container } = render(<RichText text={'Broken $\\frac{1}$ maths'} />);
    expect(container.textContent).toContain('frac');
  });

  it('puts display maths in a .math-display box that can scroll', () => {
    const { container } = render(<RichText text="$$P = VI$$" />);
    expect(container.querySelector('.math-display .katex-display')).not.toBeNull();
  });

  it('turns line breaks into <br>', () => {
    const { container } = render(<RichText text={'one\ntwo'} />);
    expect(container.querySelectorAll('br')).toHaveLength(1);
  });
});
