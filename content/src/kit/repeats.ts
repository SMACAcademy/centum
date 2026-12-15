/**
 * The repeat rule the chapter kits' `numeric()` helpers share (rulings-2c follow-up F-07): two wrong values are the
 * same option when they agree to 1 part in 10⁹ of the larger. Relative, never absolute: these chapters' values run
 * from 10⁻³⁷ to 10²⁵, and an absolute floor of 10⁻⁹ made every value below it a repeat of every other, silently
 * dropping named mistakes in F, C, H, J and m (the bug first found in XII-11, rulings-2-phy12-11 R2-06).
 */
export const sameValue = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b));
