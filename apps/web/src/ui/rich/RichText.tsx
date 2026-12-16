import { parseRich, type RichSegment, type RichText as Rich } from '@centum/content-schema/lite';
import { Fragment } from 'react';
import { Math } from './Math';
import './rich.css';

type RichInline = Exclude<RichSegment, { t: 'list' }>;

function Inline({ segs }: { segs: RichInline[] }) {
  return segs.map((seg, i) => (
    <Fragment key={i}>
      {seg.t === 'text' && seg.v}
      {seg.t === 'bold' && <strong>{seg.v}</strong>}
      {seg.t === 'br' && <br />}
      {seg.t === 'math' && <Math tex={seg.tex} display={seg.display} />}
    </Fragment>
  ));
}

/**
 * Rich text from content: **bold**, $inline maths$, $$display maths$$, $\ce{chemistry}$, line breaks and "- " lists.
 * A list is a block, so text holding one is drawn in a <div> whatever tag was asked for (a <ul> cannot sit in a <p>).
 */
export function RichText({ text, as = 'span', className }: { text: Rich; as?: 'p' | 'span' | 'div'; className?: string }) {
  const segs = parseRich(text);
  const Tag = segs.some((s) => s.t === 'list') ? 'div' : as;
  return (
    <Tag className={className}>
      {segs.map((seg, i) =>
        seg.t === 'list' ? (
          <ul key={i} className="rich-list">
            {seg.items.map((item, j) => (
              <li key={j}>
                <Inline segs={item} />
              </li>
            ))}
          </ul>
        ) : (
          <Inline key={i} segs={[seg]} />
        ),
      )}
    </Tag>
  );
}
