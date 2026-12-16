// Ported from Lumen apps/web/lib/format.ts@2f04f77. Centum: a quantity with a unit shows its unit symbol.
import { evaluateCondition, type LabSpec, type Quantity, type RangeControl, type Results, type Variable } from '@centum/lab';
import { type AngleUnit, type UnitId, UNITS, convert, formatAngle, formatNumber, formatSignificant } from '@centum/units';

/** Unit a range control is displayed in, given the angle preference. */
export function displayUnitFor(unit: UnitId, angleUnit: AngleUnit): UnitId {
  const dimension = UNITS[unit].dimension;
  if (dimension === 'angle') return angleUnit === 'deg' ? 'deg' : 'rad';
  if (dimension === 'angular-velocity') return angleUnit === 'deg' ? 'deg/s' : 'rad/s';
  return unit;
}

export function toDisplay(value: number, control: RangeControl, angleUnit: AngleUnit): number {
  return convert(value, control.unit, displayUnitFor(control.unit, angleUnit));
}

export function fromDisplay(value: number, control: RangeControl, angleUnit: AngleUnit): number {
  return convert(value, displayUnitFor(control.unit, angleUnit), control.unit);
}

/** Decimal places that make sense for a control's step in the display unit. */
export function displayDigits(control: RangeControl, angleUnit: AngleUnit): number {
  const step = toDisplay(control.step, control, angleUnit);
  if (step >= 1) return 0;
  return Math.min(4, Math.max(1, Math.ceil(-Math.log10(step) - 1e-9)));
}

/** True when a state-bound angle control spans a full turn, so its last value is its first again (360° ≡ 0°). */
export function spansFullTurn(control: RangeControl): boolean {
  if (UNITS[control.unit].dimension !== 'angle') return false;
  return convert(control.max - control.min, control.unit, 'rad') >= 2 * Math.PI - 1e-9;
}

export function formatControlValue(value: number, control: RangeControl, angleUnit: AngleUnit): string {
  const unit = displayUnitFor(control.unit, angleUnit);
  // formatAngle takes radians; the control stores its value in its own unit (often degrees).
  if (UNITS[unit].dimension === 'angle') return formatAngle(convert(value, control.unit, 'rad'), angleUnit === 'deg' ? 'deg' : 'rad');
  const shown = formatNumber(toDisplay(value, control, angleUnit), displayDigits(control, angleUnit));
  return `${shown} ${UNITS[unit].symbol}`.trim();
}

/** A raw number in a quantity's format, without its unit. */
export function formatQuantityNumber(quantity: Quantity, raw: number, angleUnit: AngleUnit): string {
  const format = quantity.format;
  switch (format.kind) {
    case 'number':
      return formatNumber(raw, format.digits);
    case 'angle':
      return formatAngle(raw, angleUnit);
    case 'integer':
      return formatNumber(raw, 0);
    case 'sig':
      return formatSignificant(raw, format.figures);
    case 'label':
      return format.labels[String(raw)] ?? String(raw);
  }
}

/** A number in a quantity's format, with its unit symbol when it has one. */
export function formatQuantityValue(quantity: Quantity, raw: number, angleUnit: AngleUnit): string {
  const text = formatQuantityNumber(quantity, raw, angleUnit);
  const unit = quantity.unit && quantity.format.kind !== 'angle' && quantity.format.kind !== 'label' ? UNITS[quantity.unit].symbol : '';
  return unit ? `${text} ${unit}` : text;
}

export function formatQuantity(quantity: Quantity, results: Results, angleUnit: AngleUnit): string {
  // A stand-in value (an image at infinity, a ray that never emerges) is shown as the lab spec says, never as a number.
  const unavailable = quantity.unavailable?.find((u) => evaluateCondition(u.when, { results }));
  if (unavailable) return unavailable.text;
  const raw = results[quantity.result];
  if (typeof raw !== 'number') return String(raw ?? '—');
  return formatQuantityValue(quantity, raw, angleUnit);
}

/** A variable's current value as text (a range control with its unit, a choice by its label). */
export function formatVariable(variable: Variable, value: number | string | boolean | undefined, angleUnit: AngleUnit): string {
  if (value === undefined) return '—';
  if (variable.control.type === 'range') return typeof value === 'number' ? formatControlValue(value, variable.control, angleUnit) : String(value);
  return variable.control.options.find((o) => o.value === value)?.label ?? String(value);
}

/** Numeric value of a quantity (for tables and comparisons). */
export function quantityValue(quantity: Quantity, results: Results): number {
  const raw = results[quantity.result];
  return typeof raw === 'number' ? raw : Number.NaN;
}

/** Render "sin θ" with a power as "sin²θ"; plain symbols get a trailing superscript. */
export function splitSymbolForPower(symbol: string): { head: string; tail: string } {
  const space = symbol.indexOf(' ');
  if (space === -1) return { head: symbol, tail: '' };
  return { head: symbol.slice(0, space), tail: symbol.slice(space + 1) };
}

export function superscript(n: number): string {
  const map: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '-': '⁻' };
  return String(n)
    .split('')
    .map((c) => map[c] ?? c)
    .join('');
}

/** The spec's variable or quantity with this id, for labels. */
export function symbolOf(spec: LabSpec, id: string): string {
  return spec.quantities.find((q) => q.id === id)?.symbol ?? spec.variables.find((v) => v.id === id)?.symbol ?? id;
}

/**
 * Fills `{{quantityId}}` in an Explain card's text with the live value (plan 2B). Authors sometimes write the unit after
 * the placeholder ("u = {{objectDistance}} cm") and sometimes rely on the value carrying it ("u = {{objectDistance}}"):
 * when the text right after a placeholder is the quantity's own unit, the formatted value (which has the unit) takes
 * its place, so a unit is never shown twice; an unavailable value ("at infinity") takes it too.
 */
export function fillQuantities(body: string, quantities: ReadonlyMap<string, Quantity>, results: Results, angleUnit: AngleUnit): string {
  const placeholder = /\{\{(\w+)\}\}/g;
  let out = '';
  let from = 0;
  for (let m = placeholder.exec(body); m; m = placeholder.exec(body)) {
    const q = quantities.get(m[1]!);
    out += body.slice(from, m.index);
    from = placeholder.lastIndex;
    if (!q) {
      out += m[0];
      continue;
    }
    out += formatQuantity(q, results, angleUnit);
    // A unit written right after the placeholder (units may hold spaces, as "N m" does): the value already has it.
    const unit = q.unit && q.format.kind !== 'angle' && q.format.kind !== 'label' ? UNITS[q.unit].symbol : '';
    for (const written of unit ? [` ${unit}`, unit] : []) {
      const after = body.charAt(from + written.length);
      if (body.startsWith(written, from) && !/[\p{L}\p{N}]/u.test(after)) {
        from += written.length;
        placeholder.lastIndex = from;
        break;
      }
    }
  }
  return out + body.slice(from);
}
