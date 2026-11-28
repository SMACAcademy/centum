import { parseRich, type RichText as Rich } from '@centum/content-schema/lite';
import { Fragment } from 'react';
import { Math } from './Math';

/** Rich text from content: **bold**, $inline maths$, $$display maths$$, $\ce{chemistry}$ and line breaks. */
export function RichText({ text, as: Tag = 'span', className }: { text: Rich; as?: 'p' | 'span' | 'div'; className?: string }) {
  return (
    <Tag className={className}>
      {parseRich(text).map((seg, i) => (
        <Fragment key={i}>
          {seg.t === 'text' && seg.v}
          {seg.t === 'bold' && <strong>{seg.v}</strong>}
          {seg.t === 'br' && <br />}
          {seg.t === 'math' && <Math tex={seg.tex} display={seg.display} />}
        </Fragment>
      ))}
    </Tag>
  );
}
