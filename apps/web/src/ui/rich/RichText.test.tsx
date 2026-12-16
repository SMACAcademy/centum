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

  it('renders consecutive "- " lines as one list of two items', () => {
    const { container } = render(<RichText as="div" text={'Two kinds:\n- like charges **repel**;\n- unlike charges attract.'} />);
    expect(container.querySelectorAll('ul')).toHaveLength(1);
    const items = container.querySelectorAll('ul > li');
    expect(items).toHaveLength(2);
    expect(items[0]?.querySelector('strong')?.textContent).toBe('repel');
    expect(container.textContent).not.toContain('- ');
  });

  it('keeps a "-" in the middle of a line as text', () => {
    const { container } = render(<RichText text={'charge - q'} />);
    expect(container.querySelector('ul')).toBeNull();
    expect(container.textContent).toBe('charge - q');
  });

  it('puts a list in a block container even when asked for a paragraph (a <ul> cannot sit in a <p>)', () => {
    const { container } = render(<RichText as="p" text={'- one\n- two'} />);
    expect(container.querySelector('ul')).not.toBeNull();
    expect(container.querySelector('p ul, span ul')).toBeNull();
  });
});
