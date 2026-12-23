import { Fragment } from 'react';

/** An underscore and the letters, digits or commas it lowers: x_cm, v_rain,p. A prime or a space ends the subscript. */
const SUBSCRIPT = /_([\p{L}\p{N}]+(?:,[\p{L}\p{N}]+)*)/u;

/** A symbol from a lab spec, with what follows each underscore written as a subscript. */
export function LabSymbol({ text }: { text: string }) {
  // split() with one group: plain text at even places, subscripts at odd ones.
  return <>{text.split(SUBSCRIPT).map((part, i) => (i % 2 === 1 ? <sub key={i}>{part}</sub> : <Fragment key={i}>{part}</Fragment>))}</>;
}
