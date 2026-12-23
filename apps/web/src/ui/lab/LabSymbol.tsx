import { Fragment } from 'react';

/** An underscore and the letters, digits or commas it lowers: x_cm, v_rain,p. A prime or a space ends the subscript. */
const SUBSCRIPT = /_([\p{L}\p{N}]+(?:,[\p{L}\p{N}]+)*)/u;

/** A symbol from a lab spec, with what follows each underscore written as a subscript. */
export function LabSymbol({ text }: { text: string }) {
  // split() with one group: plain text at even places, subscripts at odd ones.
  return <>{text.split(SUBSCRIPT).map((part, i) => (i % 2 === 1 ? <sub key={i}>{part}</sub> : <Fragment key={i}>{part}</Fragment>))}</>;
}

/** A power of ten or of a unit: 10²⁵, s⁻¹. */
const RAISED = /([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/;

/**
 * A reading in which every power is drawn in one font. The app's number font has only ¹, ² and ³, so the browser took the
 * other raised digits from another font and 10²⁵ came out in two sizes. The text itself stays as it is, for screen readers.
 */
export function RaisedText({ text }: { text: string }) {
  return <>{text.split(RAISED).map((part, i) => (i % 2 === 1 ? <span key={i} className="lab-raised">{part}</span> : <Fragment key={i}>{part}</Fragment>))}</>;
}
