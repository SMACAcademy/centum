/**
 * The chapter pack model (master prompt §6). Adapted from CA_Foundation src/content/types.ts: subject-neutral,
 * with exam and depth tags (content-plan §3.3), learning stages, rich text with maths, and science question kinds.
 */
import type { LabSpec } from '@centum/lab';
import type { ClassLevel, Difficulty, SubjectId } from '@centum/progress-store';

export type { ClassLevel, Difficulty, LabSpec, SubjectId };

export type ExamTag = 'cbse11' | 'cbse12' | 'jee-main' | 'jee-adv' | 'neet' | 'cuet' | 'other';
export type DepthTag = 'full' | 'qualitative' | 'statement-only' | 'formula-only' | 'derivation-required' | 'phasors-only';
export type LearningStage = 'foundation' | 'practice' | 'board' | 'entrance' | 'challenge';

/** Text with **bold**, $inline maths$, $$display maths$$, $\ce{chemistry}$ and line breaks. */
export type RichText = string;

export interface GraphFigure {
  type: 'graph';
  xLabel: string;
  yLabel: string;
  xUnit: string;
  yUnit: string;
  x: [number, number];
  y: [number, number];
  series: { label: string; points: [number, number][]; style: 'solid' | 'dashed' }[];
  ariaSummary: string;
  gridStep?: [number, number];
}
/**
 * A circuit diagram drawn by the lab renderer from one of its scenes, with fixed values (plan 1C). Only `labels`
 * are printed, so a figure can never show a value the question asks for (harness rule figure-reveals-answer).
 */
export interface CircuitFigure {
  type: 'circuit';
  /** A `dccircuit` scene id, such as `wheatstone`. */
  scene: string;
  params: Record<string, number>;
  /** Element id → printed label, such as `{ r1: '10 Ω' }`. */
  labels: Record<string, string>;
  ariaSummary: string;
}
/**
 * A ray diagram or an interference or diffraction set-up, drawn from one of OPTICS_SCENES (plan 2A Task 2). As with
 * circuits, only `labels` are printed, and a focus, centre, point or dimension is drawn only when it is labelled.
 * For a mirror or lens the image (and the outgoing rays that meet at it) is drawn only when the figure labels
 * `image`, `v` or `hi`, so a "find v" figure shows the object and the element alone (Review Focus 2).
 */
export interface OpticsFigure {
  type: 'optics';
  /** An OPTICS_SCENES id, such as `concave-mirror`. */
  scene: string;
  /** The scene's geometry (see OPTICS_SCENES); lengths in the unit the question uses, angles in degrees. */
  params: Record<string, number>;
  /** Label key → printed label, such as `{ object: 'O', F: 'F', u: '30 cm' }`. */
  labels: Record<string, string>;
  ariaSummary: string;
}
/**
 * Point charges at the places one of CHARGE_SCENES defines (plan 2C Task 2): a line, a triangle, a square or a
 * dipole. As with circuits and optics, only `labels` are printed: charge values, lengths and the point P. A point,
 * a length, a field or force arrow or a dipole moment is drawn only when it is labelled, so a figure never draws
 * the answer it asks for.
 */
export interface ChargeFigure {
  type: 'charges';
  /** A CHARGE_SCENES id, such as `triangle`. */
  scene: string;
  /** The scene's geometry and signs (see CHARGE_SCENES); lengths in the question's unit, angles in degrees. */
  params: Record<string, number>;
  /** Label key → printed label, such as `{ q1: '+2 μC', a: '10 cm' }`. */
  labels: Record<string, string>;
  ariaSummary: string;
}
/**
 * An energy-level diagram drawn from one of LEVEL_SCENES (plan 2D Task 2): horizontal levels, with a level's name
 * (n = 2) and energy (−3.40 eV) printed only when labelled, and a transition arrow drawn only when labelled. The
 * levels' heights come from params and are never printed, so a figure never shows a value it asks for.
 */
export interface LevelsFigure {
  type: 'levels';
  /** A LEVEL_SCENES id: `hydrogen` or `custom`. */
  scene: string;
  /** The levels and transitions (see LEVEL_SCENES). */
  params: Record<string, number>;
  /** Label key → printed label, such as `{ n2: 'n = 2', E2: '−3.40 eV', t1: 'A' }`. */
  labels: Record<string, string>;
  ariaSummary: string;
}
/**
 * A graph drawn from one of CURVE_SCENES (plan 2D Task 2): its shape comes from params (thresholds, slopes,
 * saturation levels, a built-in data table), and it prints no tick numbers: only the labels given, on the axes, at
 * intercepts, on marked points and on the curves. So a figure never shows the value it asks for.
 */
export interface CurveFigure {
  type: 'curve';
  /** A CURVE_SCENES id, such as `stopping-frequency`. */
  scene: string;
  /** The curve's shape (see CURVE_SCENES), in the units the axes are labelled in. */
  params: Record<string, number>;
  /** Label key → printed label, such as `{ x: 'ν (10¹⁴ Hz)', y: 'V₀ (V)', nu0: '5.0' }`. */
  labels: Record<string, string>;
  ariaSummary: string;
}
export type Figure = GraphFigure | CircuitFigure | OpticsFigure | ChargeFigure | LevelsFigure | CurveFigure;

/**
 * The circuit diagrams a question can show, and the element ids each one can label (plan 1C Task 5). Node letters
 * (A, B, …) are always drawn; elements are labelled only when the figure gives a label.
 * - `cell-load`: a cell E with internal resistance r driving a load R.
 * - `two-cells-loop`: one loop with cells E1 and E2 and a resistor R; param `aiding` 1 (default) or 0 (opposing).
 * - `junction`: four wires meeting at O; param `d1`…`d4` is +1 for a current into O, −1 for out (default +1, +1, −1, −1).
 * - `branch`: A —R1— E —R2— B with current I from A to B; param `plusRight` 1 (default) or 0.
 * - `two-loop`: E1 with R1 on the left, R3 in the middle, E2 with R2 on the right (Kirchhoff).
 * - `wheatstone`: the textbook bridge, R2 = AB, R4 = BC, R1 = AD, R3 = DC, galvanometer G from B to D, cell E.
 * - `metre-bridge`: gaps `left` and `right`, 100 cm wire with the balance point `l`, galvanometer G, cell E.
 * - `series`, `parallel`, `mixed` (R1 in series with R2 ∥ R3), each across a cell E.
 *
 * AC and meter scenes (plan 2B Task 3). No params. An AC source is a circle with a sine, an inductor a coil, a
 * capacitor two equal plates, a galvanometer a circle with G. In these scenes a current arrow (`I`, `Ig`, `Is`,
 * `Ip`) and a voltage span (`V` of `galvanometer-series`, `Vs` of `transformer`: a line with end ticks) are
 * drawn only when labelled, so an unlabelled figure shows no reference direction; every element is always drawn.
 * - `ac-r`, `ac-l`, `ac-c`: an AC source `V` (left) across one element (right): a resistor `R`, an inductor `L` or a
 *   capacitor `C`. `I` is the current arrow, along the bottom wire toward the source.
 * - `lcr-series`: the source `V` with `R`, `L` and `C` in series along the top, in that order (the `L` label prints
 *   below the line, `R` and `C` above it); `I` as above.
 * - `transformer`: an AC source `Vp` drives the primary coil; the secondary drives a load resistor `R`; the two
 *   coils are drawn alike on an iron core (the drawing never shows which has more turns). `Np` and `Ns` print under
 *   the primary and secondary coils, `Vs` is a span across the secondary, and `Ip` and `Is` are current arrows
 *   along the top wire of each side, pointing right (from the source to the primary; from the secondary to R).
 * - `galvanometer-shunt`: current `I` enters at node A, splits into the galvanometer `G` (upper branch, current
 *   arrow `Ig`) and the shunt `S` (lower branch, current arrow `Is`), and leaves at node B.
 * - `galvanometer-series`: between nodes A and B, the galvanometer `G` in series with a resistor `R`; `Ig` is the
 *   current arrow above them, and `V` a span from A to B below them (the voltage across the pair).
 *
 * Capacitor scenes (plan 2C Task 2). A capacitor is two equal plates and the battery `E` a cell (long plate +).
 * - `cap-series`: `C1`, `C2` (and `C3`) in series along the top, the battery along the bottom; param `n` 2 or 3
 *   (default 3).
 * - `cap-parallel`: the battery on the left, `C1`, `C2` (and `C3`) side by side across it; param `n` as above.
 * - `cap-mixed`: `C1` in series with `C2` ∥ `C3`, across the battery, with nodes P and Q at the pair's ends.
 * - `cap-battery`: the battery on the left, a switch `S` in the top wire and one capacitor `C` on the right, with
 *   room between its plates. Param `closed` 1 (default) or 0 (open: the battery disconnected). `K` draws and names a
 *   dielectric slab between the plates, and `V` a span across the capacitor; both only when labelled.
 *
 * Diode scenes (plan 2D Task 2). A diode is a triangle pointing from its anode (p side) to a bar at its cathode (n
 * side): conventional current can pass only in the direction it points. A current arrow `I`, a voltage span and the
 * terminal letters are drawn only when labelled.
 * - `diode-forward`: the cell `E` on the left (+ plate at the top), the diode `D` in the top wire pointing away from
 *   the + terminal (forward bias) and the resistor `R` down the right. `I` is the current arrow along the bottom wire
 *   (toward the cell), `VD` a span across the diode.
 * - `diode-reverse`: the same with the diode turned round (pointing toward the + terminal: reverse bias); `I` keeps
 *   the cell's direction.
 * - `half-wave`: an AC source `Vin` across a transformer's primary; the secondary feeds the diode `D` (top wire,
 *   pointing toward the load) and the load `RL` (down the right). `X` (the top of RL, on the diode's cathode) and `Y`
 *   (its bottom) name the output terminals; `Vout` is a span across RL; `I` a current arrow from the diode to X.
 *   Param `reversed` 1 turns the diode round (default 0), which makes X the negative terminal and turns `I` round.
 * - `full-wave`: the centre-tap form the text draws. `Vin` across the primary; the secondary's ends `A` (top) and `B`
 *   (bottom) and its centre tap `CT`; diode `D1` from A and `D2` from B, both pointing toward the common terminal `X`;
 *   the load `RL` from X back to the terminal `Y` on the centre tap; `Vout` a span across RL; `I` a current arrow
 *   through RL from X to Y. Param `reversed` 1 turns both diodes (and `I`) round.
 */
export const CIRCUIT_SCENES = {
  'cell-load': ['E', 'r', 'R'],
  'two-cells-loop': ['E1', 'E2', 'R'],
  junction: ['I1', 'I2', 'I3', 'I4'],
  branch: ['R1', 'E', 'R2', 'I'],
  'two-loop': ['E1', 'R1', 'E2', 'R2', 'R3'],
  wheatstone: ['R1', 'R2', 'R3', 'R4', 'G', 'E'],
  'metre-bridge': ['left', 'right', 'l', 'G', 'E'],
  series: ['R1', 'R2', 'R3', 'E'],
  parallel: ['R1', 'R2', 'R3', 'E'],
  mixed: ['R1', 'R2', 'R3', 'E'],
  'ac-r': ['V', 'R', 'I'],
  'ac-l': ['V', 'L', 'I'],
  'ac-c': ['V', 'C', 'I'],
  'lcr-series': ['V', 'R', 'L', 'C', 'I'],
  transformer: ['Vp', 'Np', 'Ns', 'Vs', 'Ip', 'Is', 'R'],
  'galvanometer-shunt': ['G', 'S', 'I', 'Ig', 'Is'],
  'galvanometer-series': ['G', 'R', 'V', 'Ig'],
  'cap-series': ['C1', 'C2', 'C3', 'E'],
  'cap-parallel': ['C1', 'C2', 'C3', 'E'],
  'cap-mixed': ['C1', 'C2', 'C3', 'E'],
  'cap-battery': ['C', 'E', 'S', 'K', 'V'],
  'diode-forward': ['E', 'D', 'R', 'I', 'VD'],
  'diode-reverse': ['E', 'D', 'R', 'I', 'VD'],
  'half-wave': ['Vin', 'D', 'RL', 'Vout', 'X', 'Y', 'I'],
  'full-wave': ['Vin', 'A', 'B', 'CT', 'D1', 'D2', 'RL', 'Vout', 'X', 'Y', 'I'],
} as const satisfies Record<string, readonly string[]>;
export type CircuitScene = keyof typeof CIRCUIT_SCENES;

/**
 * The optics diagrams a question can show, and the label keys each one takes (plan 2A Task 2). Every key is drawn
 * only when the figure labels it, and prints exactly the text given. The light goes left to right.
 *
 * Mirrors and lenses (`convex-lens`, `concave-lens`, `concave-mirror`, `convex-mirror`). The element sits on the
 * principal axis with the object arrow in front of it.
 * - Params, Cartesian and in the question's length unit:
 *   - `u` is the signed object position (default −30), and u > 0 is a virtual object;
 *   - `f` is the focal length (default ±10), and only its size is used, the element giving the sign;
 *   - `h` is the object height (default 1, used only in proportion);
 *   - `rays: 1` draws the two principal rays from the top of the object up to the element when the image is not
 *     drawn. With the image they are always drawn on to it, and virtual images get dashed extensions.
 * - Labels:
 *   - `object` names the object arrow;
 *   - `image` draws and names the image (dashed when virtual; an image at infinity prints its label at the end of
 *     the parallel rays);
 *   - `u`, `v` and `f` are the distance arrows to the object, the image and F, and `h` and `hi` the height arrows
 *     of the object and the image;
 *   - `v` and `hi` also draw the image, since they describe it.
 * - The points: a lens has `O` (optical centre), `F1` and `2F1` (on the object side, at −|f| and −2|f|), `F2` and
 *   `2F2` (at +|f| and +2|f|). A mirror has `P` (pole), `F` (at f) and `C` (at 2f), with `R` the arrow from P to C.
 *
 * Refraction:
 * - `refraction-slab`: params `i` (degrees, default 40) and `n` (default 1.5). The ray enters the top face, crosses
 *   the slab and leaves the bottom face parallel to its first direction. Labels: the angles `i` (incidence at the
 *   top face), `r` (refraction inside) and `e` (emergence at the bottom face); `n` (printed inside the slab) and
 *   `medium` (printed outside it); `t` (the thickness arrow); `d` (the lateral shift arrow, with the incident ray
 *   extended).
 * - `tir`: params `i` (default 30), `n1` (the denser medium below, default 1.5) and `n2` (above, default 1). The
 *   incident ray meets the boundary from below. Labels: `i`; `C` (a dashed ray at the critical angle, with its arc;
 *   drawn only when n1 > n2); `n1` and `n2` (printed in each medium); `reflected` (draws and names the reflected
 *   ray); `refracted` (draws and names the refracted ray, and only below the critical angle); `r` (the angle of
 *   refraction, with the refracted ray).
 * - `prism`: params `A` (degrees, default 60), `n` (default 1.5) and `i` (default 45). The ray enters the left face
 *   and bends toward the base at each face; past the critical angle at the second face it stops there. Labels: `A`
 *   (the apex angle), `i`, `r1` and `r2` (inside, at the first and second faces), `e`, `delta` (the deviation, with
 *   both rays extended to meet) and `n`.
 *
 * Waves (schematic, not to scale; no params):
 * - `ydse`: source S, two slits S1 and S2, the screen with its fringes, and O on the centre line. Labels: `S`, `S1`,
 *   `S2`, `O`, `P` (a point above O, with the rays from both slits to it), `d` (slit separation), `D` (slits to
 *   screen), `lambda` (printed by the source), `y` (O to P), `theta` (the angle to P at the slits' midpoint),
 *   `beta` (one fringe width) and `screen`.
 * - `single-slit`: a plane wave on a slit, the screen and the intensity pattern. Labels: `a` (slit width), `D`,
 *   `lambda`, `O`, `P` (a point above O), `y`, `theta`, `width` (the central maximum) and `screen`.
 */
export const OPTICS_SCENES = {
  'convex-lens': ['object', 'image', 'O', 'F1', 'F2', '2F1', '2F2', 'u', 'v', 'f', 'h', 'hi'],
  'concave-lens': ['object', 'image', 'O', 'F1', 'F2', '2F1', '2F2', 'u', 'v', 'f', 'h', 'hi'],
  'concave-mirror': ['object', 'image', 'P', 'F', 'C', 'u', 'v', 'f', 'R', 'h', 'hi'],
  'convex-mirror': ['object', 'image', 'P', 'F', 'C', 'u', 'v', 'f', 'R', 'h', 'hi'],
  'refraction-slab': ['i', 'r', 'e', 'n', 'medium', 't', 'd'],
  tir: ['i', 'C', 'n1', 'n2', 'reflected', 'refracted', 'r'],
  prism: ['A', 'i', 'r1', 'r2', 'e', 'delta', 'n'],
  ydse: ['S', 'S1', 'S2', 'O', 'P', 'd', 'D', 'lambda', 'y', 'theta', 'beta', 'screen'],
  'single-slit': ['a', 'D', 'lambda', 'O', 'P', 'y', 'theta', 'width', 'screen'],
} as const satisfies Record<string, readonly string[]>;
export type OpticsScene = keyof typeof OPTICS_SCENES;
/** The mirror and lens scenes, whose image the harness re-traces (figure-reveals-answer). */
export const THIN_ELEMENT_SCENES = ['convex-lens', 'concave-lens', 'concave-mirror', 'convex-mirror'] as const satisfies readonly OpticsScene[];
/**
 * The point-charge diagrams a question can show, and the label keys each one takes (plan 2C Task 2). Every key is
 * drawn only when the figure labels it and prints exactly the text given; the charges themselves are always drawn.
 * Angles are in degrees, anticlockwise from the +x direction (to the right; up the page is 90°).
 *
 * Shared by `line`, `triangle` and `square`:
 * - `q1`, `q2`, … print each charge's value beside it. Params `s1`, `s2`, … draw a sign in the charge: 1 for +, −1
 *   for −, 0 (default) for none, so the sign can be left for the question to give or to ask.
 * - `P` draws and names the point P; `E` draws an arrow at P along param `Eangle` (default 0), for the field there.
 * - `F` draws an arrow on charge number param `on` (default 1) along param `Fangle` (default 0), for a force.
 *
 * The scenes:
 * - `line`: charges along a horizontal line, q1 on the left. Params: `n`, 2 or 3 (default 2; 3 whenever `q3` or
 *   `d23` is labelled); `d12` and `d23`, the gaps (default 1 each, in any one unit, used in proportion); `p`, P's
 *   position along the line measured from q1 to the right (default half of d12; negative is left of q1); `py`, P's
 *   height above the line in the same unit (default 0). `d12` and `d23` label the gap arrows, and `r` the arrow
 *   from charge number param `rFrom` (default 1) to P.
 * - `triangle`: an equilateral triangle, q1 at the top, q2 bottom left, q3 bottom right. `a` labels the base, and P
 *   is the centroid.
 * - `square`: q1 top left, q2 top right, q3 bottom right, q4 bottom left. `a` labels the right-hand side, and P is
 *   the centre.
 * - `dipole`: −q (q1) and +q (q2) a fixed distance apart about the centre O, the axis at param `tilt` (default 0,
 *   so +q is on the right); the signs are always drawn. P is on the axis beyond +q, or with param `equatorial: 1`
 *   on the perpendicular bisector (on the side 90° anticlockwise of the axis). Labels: `q1`, `q2`; `d`, the
 *   separation; `O`; `P`; `r`, O to P; `p`, the dipole moment arrow from −q toward +q; `E`, an arrow at P along
 *   `Eangle`; `E0`, a uniform field to the right (+x) across the figure; `theta`, the angle from E0's direction to
 *   the axis; `F1` and `F2`, the forces of the uniform field on −q (to the left) and on +q (to the right).
 */
export const CHARGE_SCENES = {
  line: ['q1', 'q2', 'q3', 'd12', 'd23', 'P', 'r', 'E', 'F'],
  triangle: ['q1', 'q2', 'q3', 'a', 'P', 'E', 'F'],
  square: ['q1', 'q2', 'q3', 'q4', 'a', 'P', 'E', 'F'],
  dipole: ['q1', 'q2', 'd', 'O', 'P', 'r', 'p', 'E', 'E0', 'theta', 'F1', 'F2'],
} as const satisfies Record<string, readonly string[]>;
export type ChargeScene = keyof typeof CHARGE_SCENES;

/**
 * The energy-level diagrams a question can show, and the label keys each one takes (plan 2D Task 2). The levels are
 * always drawn as horizontal lines, lowest at the bottom; everything printed is a label. Heights follow the energies
 * in proportion, except that crowded levels are pushed apart so their labels stay readable (the order is kept).
 *
 * Shared label keys:
 * - `n1` … `n6` print a level's name at its left end (such as `n = 2`); `E1` … `E6` print its energy at its right end
 *   (such as `−3.40 eV`).
 * - `t1` … `t4` each draw a transition arrow from level param `tKfrom` to level param `tKto` (head at `tKto`: down for
 *   emission, up for absorption), labelled beside it (such as `A` or `λ₁`); arrows sit side by side, t1 leftmost. An
 *   unlabelled transition is not drawn, and a labelled one must name two different levels that are drawn (harness
 *   and schema rule figure-params).
 *
 * The scenes:
 * - `hydrogen`: a hydrogen-like atom's levels n = 1, 2, …, at heights in proportion to −1/n². Params: `levels`, the
 *   number of levels (2 to 6, default 4); `inf`, 1 (default) to draw the ionisation level n = ∞ at E = 0 as a dashed
 *   line, 0 for none. Level numbers in `tKfrom`/`tKto` are n, with 0 for ∞. Extra labels `ninf` and `Einf` name and
 *   give the energy of the ∞ level.
 * - `custom`: any levels, at the heights params `y1`, `y2`, … give (an energy in any one unit, used only to place
 *   them; 2 to 6 of them, numbered from 1 with none missing, all different). Level numbers in `tKfrom`/`tKto` are
 *   those indices.
 */
export const LEVEL_SCENES = {
  hydrogen: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'ninf', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'Einf', 't1', 't2', 't3', 't4'],
  custom: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6', 't1', 't2', 't3', 't4'],
} as const satisfies Record<string, readonly string[]>;
export type LevelScene = keyof typeof LEVEL_SCENES;

/**
 * The graphs a question can show, and the label keys each one takes (plan 2D Task 2). The axes are always drawn
 * (with arrowheads, crossing at the origin); the curves are drawn from params and a built-in table, with no tick
 * numbers. Everything printed is a label: `x` and `y` title the axes (at their arrowheads), `O` names the origin, and
 * a marked point, intercept, guide line or slope triangle is drawn only when its key is labelled. Params are in the
 * units the axes are labelled in; only their ratios matter for the drawing.
 *
 * - `stopping-frequency`: the stopping potential V₀ against frequency ν, a straight line rising from the threshold
 *   ν₀ on the ν axis with slope h/e. Params: `nu0` (default 5), `slope` (default 0.4 V per unit of ν), `nu0b` (a
 *   second metal's threshold: draws a second line with the same slope, as every metal has), `xMax` (the end of the ν
 *   axis, default 2.2 times the larger threshold). Labels: `nu0`, `nu0b` mark the thresholds on the ν axis; `curve1`,
 *   `curve2` name the lines at their upper ends; `slope` draws a slope triangle on the first line; `intercept`
 *   extends the first line (dashed) back to the V₀ axis, below the origin, and marks where it meets it (−φ₀/e).
 * - `photocurrent-intensity`: photocurrent against collector potential for two intensities at one frequency: the
 *   same stopping potential, different saturation currents. Params: `V0` (the size of the stopping potential, default
 *   2), `Isat1` (default 1), `Isat2` (default 0.6), `Vmax` (the end of the potential axis, default 1.5 × V0).
 *   Labels: `V0` marks −V₀ on the potential axis; `Isat1`, `Isat2` mark the saturation levels on the current axis
 *   (printed left of the current axis); `curve1`, `curve2` name the curves (for the intensities, such as `I₁ > I₂`).
 * - `photocurrent-frequency`: the same for two frequencies at one intensity: one saturation current, different
 *   stopping potentials. Params: `V01` (default 1.2), `V02` (default 2.4), `Isat` (default 1), `Vmax` (default 1.5 ×
 *   the larger). Labels: `V01`, `V02` mark −V₀₁ and −V₀₂; `Isat`; `curve1`, `curve2`.
 * - `binding-energy`: binding energy per nucleon against mass number A, from a built-in table of nuclides (rising
 *   steeply from ²H, the light peaks of ⁴He, ¹²C and ¹⁶O above the trend, a broad maximum at A = 56, a slow fall to
 *   ²³⁸U). Params: `xMax` (default 240); `A1`, `A2` (mass numbers of points to mark on the curve). Labels: `peak` marks
 *   the maximum at A = 56; `p1`, `p2` mark the points at `A1`, `A2` (each needs its param); `fusion` and `fission`
 *   name the light and heavy regions.
 * - `nuclear-potential`: the potential energy of a pair of nucleons against their separation r: a steep repulsive
 *   core, a minimum at r₀, then an attractive well that dies away within a few r₀. Params: `r0` (default 0.8, in fm),
 *   `depth` (default 100, in MeV), `xMax` (default 3). Labels: `r0` marks r₀ on the r axis (dashed guide down to the
 *   minimum); `depth` marks the minimum's energy on the U axis (dashed guide across); `repulsive` and `attractive`
 *   name the regions r < r₀ and r > r₀.
 * - `diode-iv`: a junction diode's I–V curve. Forward (right): almost no current until near the knee, then a steep
 *   rise. Reverse (left, on its own compressed scale, as the text draws it): a small, nearly constant reverse
 *   saturation current, drawn just below the axis; no breakdown. Params: `Vk` (default 0.7), `Vmax` (the end of the
 *   forward axis, default 1.2 and more than Vk), `Imax` (the forward current at Vmax, default 20); `V1`, `V2` (forward
 *   voltages of points to mark). Labels: `Vk` marks the knee on the V axis, with the straight part of the curve
 *   extended (dashed) down to it; `Is` names the reverse saturation current beside its branch; `forward`, `reverse`
 *   name the two regions; `p1`, `p2` mark the points at `V1`, `V2` (each needs its param).
 */
export const CURVE_SCENES = {
  'stopping-frequency': ['x', 'y', 'O', 'nu0', 'nu0b', 'curve1', 'curve2', 'slope', 'intercept'],
  'photocurrent-intensity': ['x', 'y', 'O', 'V0', 'Isat1', 'Isat2', 'curve1', 'curve2'],
  'photocurrent-frequency': ['x', 'y', 'O', 'V01', 'V02', 'Isat', 'curve1', 'curve2'],
  'binding-energy': ['x', 'y', 'O', 'peak', 'p1', 'p2', 'fusion', 'fission'],
  'nuclear-potential': ['x', 'y', 'O', 'r0', 'depth', 'repulsive', 'attractive'],
  'diode-iv': ['x', 'y', 'O', 'Vk', 'Is', 'forward', 'reverse', 'p1', 'p2'],
} as const satisfies Record<string, readonly string[]>;
export type CurveScene = keyof typeof CURVE_SCENES;

/** The label keys that make a mirror or lens figure draw the image. */
export const IMAGE_LABELS = ['image', 'v', 'hi'] as const;

export interface CommonError<V> {
  value: V;
  mistake: string;
  why: string;
  misconceptionId: string;
  key?: true;
}

export type QuestionKind = 'mcq' | 'ar' | 'numeric' | 'order' | 'long' | 'integer' | 'statements' | 'match' | 'multi';
export type OptionId = 'a' | 'b' | 'c' | 'd';
export type ArOption = 'A' | 'B' | 'C' | 'D';
/** A Statement I / Statement II answer, read through STATEMENT_OPTIONS. */
export type StatementsOption = 'A' | 'B' | 'C' | 'D';

/**
 * A passage (and its figure) that several questions share (Phase B W2). Every question of one case carries the same
 * `case`, with the same id, title, text and figure (rule: one text per case id in a chapter); the screen shows it in a
 * box above the prompt, titled "Case study: <title>".
 */
export interface CaseStudy {
  id: string;
  title: string;
  text: RichText;
  figure?: Figure;
}

export interface QuestionBase {
  id: string;
  templateId: string | null;
  chapterId: string;
  conceptId: string;
  kind: QuestionKind;
  difficulty: Difficulty;
  learningStage: LearningStage;
  exams: ExamTag[];
  marks: number;
  prompt: RichText;
  figure?: Figure;
  /** The case study this question belongs to, shown above the prompt. */
  case?: CaseStudy;
  conventions: string[];
  hints: string[];
  working: { title: string; text: RichText }[];
  explanation: RichText;
}

export interface McqQuestion extends QuestionBase {
  kind: 'mcq';
  options: { id: OptionId; text: RichText }[];
  answer: OptionId;
  errors: CommonError<OptionId>[];
}

export interface ArQuestion extends QuestionBase {
  kind: 'ar';
  assertion: RichText;
  reason: RichText;
  answer: ArOption;
  errors: CommonError<ArOption>[];
}

export interface NumericQuestion extends QuestionBase {
  kind: 'numeric';
  answer: number;
  /** The unrounded value, so the harness can refuse an exact-5 rounding boundary (house rules §4). */
  exact?: number;
  display: string;
  /** SI symbol shown with the answer; '1' for a dimensionless quantity. */
  unit: string;
  unitChoices?: string[];
  sigFigs?: number;
  tolerance?: { rel?: number; abs?: number };
  errors: CommonError<number>[];
}

export interface OrderQuestion extends QuestionBase {
  kind: 'order';
  items: { id: string; text: RichText }[];
  /** Item ids in the right order. */
  answer: string[];
  /** Each value is the id of an item commonly put out of place. */
  errors: CommonError<string>[];
}

export interface LongQuestion extends QuestionBase {
  kind: 'long';
  /**
   * The model answer, point by point. A point may carry the figure it asks the learner to draw (a sketch the
   * question wants drawn), shown with the point once the model answer is revealed, never with the prompt.
   */
  model: { text: RichText; marks: number; figure?: Figure }[];
}

/** A whole-number answer typed in a box (the JEE Main integer type). The unit is shown beside the box. */
export interface IntegerQuestion extends QuestionBase {
  kind: 'integer';
  /** An integer. */
  answer: number;
  /** SI symbol shown with the answer; '1' for a dimensionless quantity. */
  unit: string;
  errors: CommonError<number>[];
}

/** Two statements, judged true or false together, answered with the four fixed STATEMENT_OPTIONS. */
export interface StatementsQuestion extends QuestionBase {
  kind: 'statements';
  statements: [RichText, RichText];
  answer: StatementsOption;
  errors: CommonError<StatementsOption>[];
}

/**
 * Match List I with List II: four items in each list, and four options, each a full pairing (List I id → List II
 * id). The screen labels List I A–D and List II 1–4 by position, so an option reads "A–3, B–1, C–4, D–2".
 */
export interface MatchQuestion extends QuestionBase {
  kind: 'match';
  listI: { id: string; text: RichText }[];
  listII: { id: string; text: RichText }[];
  options: { id: OptionId; pairs: Record<string, string> }[];
  answer: OptionId;
  errors: CommonError<OptionId>[];
}

/** One or more of four options are correct. `answer` lists every correct option, each once. */
export interface MultiQuestion extends QuestionBase {
  kind: 'multi';
  options: { id: OptionId; text: RichText }[];
  answer: OptionId[];
  /** Each value is an option commonly chosen when it is wrong, or commonly left out when it is right. */
  errors: CommonError<OptionId>[];
}

export type Question = McqQuestion | ArQuestion | NumericQuestion | OrderQuestion | LongQuestion | IntegerQuestion | StatementsQuestion | MatchQuestion | MultiQuestion;

export type Response =
  | { kind: 'mcq'; option: OptionId }
  | { kind: 'ar'; option: ArOption }
  | { kind: 'numeric'; text: string; unit?: string }
  | { kind: 'order'; ids: string[] }
  | { kind: 'long'; ticked: number[] }
  | { kind: 'integer'; text: string }
  | { kind: 'statements'; option: StatementsOption }
  | { kind: 'match'; option: OptionId }
  | { kind: 'multi'; options: OptionId[] }
  | { kind: 'timeout' }
  | { kind: 'skip' };

export interface MarkResult {
  correct: boolean;
  score: number;
  maxScore: number;
  /** The answer could not be read as a number; it is not counted as an attempt. */
  unreadable?: true;
  /** What to ask the learner instead, when the answer was not complete enough to mark (for example, no unit chosen). */
  ask?: string;
  feedback?: { mistake: string; why: string; misconceptionId: string };
}

export interface Concept {
  id: string;
  title: string;
  oneLiner: string;
  /** Concept ids in this chapter, or `<chapterId>:<conceptId>` in another. */
  buildsOn: string[];
  exams: ExamTag[];
  depth: DepthTag;
  ncertSection: string;
  misconceptions: { id: string; text: string }[];
}

export type LessonBlock =
  | { type: 'text'; md: RichText }
  /** A worked example; its optional figure is drawn with it, so text that says "in the figure" sits beside it. */
  | { type: 'example'; title: string; md: RichText; figure?: Figure }
  | { type: 'steps'; title: string; steps: { title: string; md: RichText }[] }
  | { type: 'table'; caption?: string; head: string[]; rows: string[][] }
  | { type: 'figure'; figure: Figure }
  | { type: 'lab'; labId: string; mode?: string }
  | { type: 'storyboard'; id: string; title: string; steps: StoryStep[] }
  | { type: 'check'; question: Question }
  | { type: 'why'; md: RichText }
  | { type: 'exam'; md: RichText };

export interface Card {
  id: string;
  conceptId: string;
  kind: 'formula' | 'law' | 'definition' | 'rule' | 'exception' | 'mnemonic';
  front: RichText;
  back: RichText;
  example: RichText;
  usualMistake: RichText;
}

/** One step of a derivation storyboard: what is written, what changed, and the marks it earns. */
export interface StoryStep {
  md: RichText;
  changed: string[];
  marks?: number;
}

export type LevelKind =
  | 'discover'
  | 'lesson'
  | 'cards'
  | 'recognition'
  | 'easy'
  | 'guided'
  | 'medium'
  | 'complex'
  | 'board'
  | 'entrance'
  | 'mixed'
  | 'challenge'
  | 'lookback'
  | 'checkpoint';

export interface LevelSpec {
  id: string;
  kind: LevelKind;
  title: string;
  count: number;
  passMark: number;
  source: {
    templateIds?: string[];
    difficulty?: Difficulty[];
    kinds?: QuestionKind[];
    conceptIds?: string[];
    handwrittenIds?: string[];
    stages?: LearningStage[];
  };
  hintsOpen?: boolean;
  timerSeconds?: number;
  /** Required for a `discover` level: the lab it opens. */
  labId?: string;
  /** An optional level (such as entrance form) never blocks the levels after it. */
  optional?: true;
}

/** The chapter's one-page revision sheet (master prompt §7.6). */
export interface QuickSheet {
  formulas: { id: string; name: string; tex: string; symbols: RichText; validity: RichText; why: RichText }[];
  derivations: { title: string; storyboardId: string }[];
  diagrams: { title: string; labels: string[] }[];
  traps: RichText[];
}

/** One syllabus line and the pack items (concept, level, lab or storyboard ids) that cover it (master prompt §5.3). */
export interface SyllabusLine {
  line: string;
  exams: ExamTag[];
  covers: string[];
}

export interface ChapterPack {
  chapter: {
    id: string;
    subject: SubjectId;
    classLevel: ClassLevel;
    number: number;
    title: string;
    summary: string;
    unitTitle: string;
    exams: ExamTag[];
  };
  concepts: Concept[];
  lessons: { conceptId: string; blocks: LessonBlock[] }[];
  cards: Card[];
  handwritten: Question[];
  ladder: LevelSpec[];
  glossary: { term: string; definition: RichText }[];
  labs: LabSpec[];
  quickSheet: QuickSheet;
  syllabus: SyllabusLine[];
}

/** The four fixed assertion–reason options (CBSE 2026-27 sample paper key; docs/research/cbse-physics.md §5.3). */
export const AR_OPTIONS: Record<ArOption, string> = {
  A: 'Both A and R are true, and R is the correct explanation of A.',
  B: 'Both A and R are true, but R is not the correct explanation of A.',
  C: 'A is true, but R is false.',
  D: 'Both A and R are false.',
};

/** The four fixed Statement I / Statement II options (Phase B W2): A both true, B both false, C only I, D only II. */
export const STATEMENT_OPTIONS: Record<StatementsOption, string> = {
  A: 'Both Statement I and Statement II are true.',
  B: 'Both Statement I and Statement II are false.',
  C: 'Statement I is true, but Statement II is false.',
  D: 'Statement I is false, but Statement II is true.',
};
