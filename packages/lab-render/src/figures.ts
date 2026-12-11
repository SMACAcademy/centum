import { CIRCUIT_SCENES, type CircuitFigure } from '@centum/content-schema/lite';
import type { ChargePart } from './figures-charges';
import type { CurvePart } from './figures-curve';
import type { LevelPart } from './figures-levels';
import type { OpticsPart } from './figures-optics';

export { chargeFigure, type ChargePart } from './figures-charges';
export { curveFigure, type CurvePart } from './figures-curve';
export { levelsFigure, type LevelPart } from './figures-levels';
export { opticsFigure, type OpticsPart } from './figures-optics';

/**
 * Question diagrams (plan 1C Task 5). Unlike the lab renderer, which prints live values, a question figure prints
 * only the labels the question gives and the node letters, so it can never show the value being asked for
 * (Review Focus 3). The drawing is plain data on a fixed grid; the web app draws it as SVG.
 */
export type Pt = readonly [number, number];

export interface FigureLabel {
  text: string;
  at: Pt;
  anchor: 'start' | 'middle' | 'end';
}

/** A part of a circuit diagram. */
export type CircuitPart =
  | { kind: 'wire'; points: readonly Pt[] }
  | { kind: 'resistor'; a: Pt; b: Pt; label?: FigureLabel }
  /** The long plate (+) is at `a` when plusAtA. */
  | { kind: 'cell'; a: Pt; b: Pt; plusAtA: boolean; label?: FigureLabel }
  /** A meter: a circle with its letter, such as G for a galvanometer. */
  | { kind: 'meter'; a: Pt; b: Pt; symbol: string; label?: FigureLabel }
  | { kind: 'arrow'; a: Pt; b: Pt; label?: FigureLabel }
  | { kind: 'node'; at: Pt; name: string }
  /** An AC source: a circle with one cycle of a sine wave in it. */
  | { kind: 'ac-source'; a: Pt; b: Pt; label?: FigureLabel }
  /** An inductor or a transformer winding: `loops` humps along a → b, bulging to the left of a → b (side 1) or the right (−1). */
  | { kind: 'inductor'; a: Pt; b: Pt; loops: number; side: 1 | -1; label?: FigureLabel }
  /**
   * A capacitor: two equal plates across the middle of the segment, `gap` apart (default 8) and each 2 × `plate`
   * long (default 12).
   */
  | { kind: 'capacitor'; a: Pt; b: Pt; gap?: number; plate?: number; label?: FigureLabel }
  /** A switch (key) from a to b: the blade lies along a → b when closed and is lifted clear of b when open. */
  | { kind: 'switch'; a: Pt; b: Pt; closed: boolean; label?: FigureLabel }
  /** A dielectric slab: the rectangle with opposite corners a and b. */
  | { kind: 'dielectric'; a: Pt; b: Pt; label?: FigureLabel }
  /** A transformer's iron core: two parallel lines along a → b. */
  | { kind: 'core'; a: Pt; b: Pt }
  /** A voltage across two points: a line from a to b with a tick at each end. */
  | { kind: 'span'; a: Pt; b: Pt; label?: FigureLabel }
  /** A junction diode: a triangle pointing from its anode at a toward a bar at its cathode at b. */
  | { kind: 'diode'; a: Pt; b: Pt; label?: FigureLabel }
  /** A named terminal: a small open circle on a wire, drawn only when labelled. */
  | { kind: 'terminal'; at: Pt; label: FigureLabel };

/**
 * A part of a question diagram: a circuit part, an optics part (figures-optics.ts), a charge part
 * (figures-charges.ts), an energy-level part (figures-levels.ts) or a graph part (figures-curve.ts).
 */
export type FigurePart = CircuitPart | OpticsPart | ChargePart | LevelPart | CurvePart;

export interface FigureDrawing {
  width: number;
  height: number;
  parts: FigurePart[];
}

/** Every text the drawing prints: element labels, node letters and free text. */
export function figureTexts(d: FigureDrawing): string[] {
  return d.parts.flatMap((p) => [...('label' in p && p.label ? [p.label.text] : []), ...(p.kind === 'node' ? [p.name] : [])]);
}

type Labeller = (id: string, at: Pt, anchor?: FigureLabel['anchor']) => FigureLabel | undefined;

const W = 320;
const H = 220;

export function circuitFigure(figure: CircuitFigure): FigureDrawing {
  const build = SCENES[figure.scene];
  if (!build || !(figure.scene in CIRCUIT_SCENES)) throw new Error(`unknown circuit scene ${figure.scene}`);
  const label: Labeller = (id, at, anchor = 'middle') => {
    const text = figure.labels[id];
    return text ? { text, at, anchor } : undefined;
  };
  const param = (key: string, fallback: number) => figure.params[key] ?? fallback;
  return { width: W, height: H, parts: build(label, param) };
}

type Builder = (label: Labeller, param: (key: string, fallback: number) => number) => FigurePart[];

const left = (x: number, y: number): Pt => [x - 12, y];
const right = (x: number, y: number): Pt => [x + 12, y];

/** An arrow or span that is drawn only when it is labelled (the AC and meter scenes): no reference without a name. */
const ifLabelled = (kind: 'arrow' | 'span', label: FigureLabel | undefined, a: Pt, b: Pt): FigurePart[] => (label ? [{ kind, a, b, label }] : []);

/**
 * A source V at x = 80 driving `parts`, which run from the top-left corner (80, 50) round to (rx, 150); the bottom
 * wire closes the loop, and the current arrow I runs along under it toward the source.
 */
const acLoop = (label: Labeller, rx: number, parts: FigurePart[]): FigurePart[] => {
  const mid = (80 + rx) / 2;
  return [
    { kind: 'wire', points: [[80, 170], [80, 140]] },
    { kind: 'ac-source', a: [80, 140], b: [80, 80], label: label('V', [60, 110], 'end') },
    { kind: 'wire', points: [[80, 80], [80, 50]] },
    ...parts,
    { kind: 'wire', points: [[rx, 150], [rx, 170], [80, 170]] },
    ...ifLabelled('arrow', label('I', [mid, 202]), [mid + 30, 186], [mid - 30, 186]),
  ];
};

/** One element down the right side of an AC loop (ac-r, ac-l, ac-c), labelled to its right. */
const acOne = (label: Labeller, element: FigurePart): FigurePart[] => acLoop(label, 240, [{ kind: 'wire', points: [[80, 50], [240, 50], [240, 70]] }, element]);
const DOWN: [Pt, Pt] = [[240, 70], [240, 150]];
const BESIDE: Pt = [258, 110];

/** A diode from anode to cathode, or turned round when `reversed`. */
const diode = (anode: Pt, cathode: Pt, reversed: boolean, label?: FigureLabel): FigurePart => ({ kind: 'diode', a: reversed ? cathode : anode, b: reversed ? anode : cathode, label });
/** A terminal drawn only when labelled. */
const terminal = (label: FigureLabel | undefined, at: Pt): FigurePart[] => (label ? [{ kind: 'terminal', at, label }] : []);
/** An arrow from a to b, or b to a when `reversed`, drawn only when labelled. */
const current = (label: FigureLabel | undefined, a: Pt, b: Pt, reversed: boolean) => ifLabelled('arrow', label, reversed ? b : a, reversed ? a : b);

/** A cell (+ plate at the top) driving a diode in the top wire and a resistor down the right (diode-forward, diode-reverse). */
const diodeLoop = (label: Labeller, forward: boolean): FigurePart[] => [
  { kind: 'wire', points: [[60, 170], [60, 130]] },
  { kind: 'cell', a: [60, 130], b: [60, 90], plusAtA: false, label: label('E', left(60, 110), 'end') },
  { kind: 'wire', points: [[60, 90], [60, 50], [130, 50]] },
  diode([130, 50], [190, 50], !forward, label('D', [160, 76])),
  { kind: 'wire', points: [[190, 50], [260, 50], [260, 70]] },
  { kind: 'resistor', a: [260, 70], b: [260, 150], label: label('R', right(260, 110), 'start') },
  { kind: 'wire', points: [[260, 150], [260, 170], [60, 170]] },
  // The cell drives current clockwise: back along the bottom wire toward it.
  ...ifLabelled('arrow', label('I', [160, 200]), [190, 186], [130, 186]),
  ...ifLabelled('span', label('VD', [160, 18]), [130, 32], [190, 32]),
];

/** An AC source Vin across a transformer's primary, with the iron core from y0 to y1 (half-wave, full-wave). */
const primary = (label: Labeller, y0: number, y1: number): FigurePart[] => [
  { kind: 'wire', points: [[30, 170], [30, 140]] },
  { kind: 'ac-source', a: [30, 140], b: [30, 80], label: label('Vin', [34, 196]) },
  { kind: 'wire', points: [[30, 80], [30, 50], [80, 50], [80, 70]] },
  { kind: 'inductor', a: [80, 70], b: [80, 150], loops: 4, side: -1 },
  { kind: 'wire', points: [[80, 150], [80, 170], [30, 170]] },
  { kind: 'core', a: [100, y0], b: [100, y1] },
];

const SCENES: Record<string, Builder> = {
  'cell-load': (label) => [
    { kind: 'wire', points: [[60, 160], [60, 150]] },
    { kind: 'cell', a: [60, 150], b: [60, 120], plusAtA: false, label: label('E', left(60, 139), 'end') },
    { kind: 'wire', points: [[60, 120], [60, 110]] },
    { kind: 'resistor', a: [60, 110], b: [60, 60], label: label('r', left(60, 89), 'end') },
    { kind: 'wire', points: [[60, 60], [60, 40], [260, 40], [260, 60]] },
    { kind: 'resistor', a: [260, 60], b: [260, 140], label: label('R', right(260, 104), 'start') },
    { kind: 'wire', points: [[260, 140], [260, 160], [60, 160]] },
  ],

  'two-cells-loop': (label, param) => {
    const aiding = param('aiding', 1) !== 0;
    return [
      { kind: 'wire', points: [[60, 160], [60, 125]] },
      { kind: 'cell', a: [60, 125], b: [60, 95], plusAtA: false, label: label('E1', left(60, 114), 'end') },
      { kind: 'wire', points: [[60, 95], [60, 40], [130, 40]] },
      { kind: 'resistor', a: [130, 40], b: [190, 40], label: label('R', [160, 26]) },
      { kind: 'wire', points: [[190, 40], [260, 40], [260, 95]] },
      // Going round clockwise, an aiding second cell has its + plate at the bottom.
      { kind: 'cell', a: [260, 95], b: [260, 125], plusAtA: !aiding, label: label('E2', right(260, 114), 'start') },
      { kind: 'wire', points: [[260, 125], [260, 160], [60, 160]] },
    ];
  },

  junction: (label, param) => {
    const O: Pt = [160, 100];
    const ends: [string, Pt, Pt, FigureLabel['anchor']][] = [
      ['I1', [50, 100], [50, 86], 'start'],
      ['I2', [160, 24], [172, 36], 'start'],
      ['I3', [270, 100], [270, 86], 'end'],
      ['I4', [160, 176], [172, 168], 'start'],
    ];
    const defaults = [1, 1, -1, -1];
    const parts: FigurePart[] = [{ kind: 'node', at: O, name: 'O' }];
    ends.forEach(([id, end, at, anchor], i) => {
      parts.push({ kind: 'wire', points: [end, O] });
      const into = param(`d${i + 1}`, defaults[i]!) >= 0;
      const mid: Pt = [(end[0] * 2 + O[0]) / 3, (end[1] * 2 + O[1]) / 3];
      const toward: Pt = [(end[0] + O[0] * 2) / 3, (end[1] + O[1] * 2) / 3];
      parts.push({ kind: 'arrow', a: into ? mid : toward, b: into ? toward : mid, label: label(id, at, anchor) });
    });
    return parts;
  },

  branch: (label, param) => {
    const plusRight = param('plusRight', 1) !== 0;
    return [
      { kind: 'node', at: [30, 100], name: 'A' },
      { kind: 'wire', points: [[30, 100], [60, 100]] },
      { kind: 'resistor', a: [60, 100], b: [120, 100], label: label('R1', [90, 84]) },
      { kind: 'wire', points: [[120, 100], [150, 100]] },
      { kind: 'cell', a: [150, 100], b: [170, 100], plusAtA: !plusRight, label: label('E', [160, 80]) },
      { kind: 'wire', points: [[170, 100], [200, 100]] },
      { kind: 'resistor', a: [200, 100], b: [260, 100], label: label('R2', [230, 84]) },
      { kind: 'wire', points: [[260, 100], [290, 100]] },
      { kind: 'node', at: [290, 100], name: 'B' },
      { kind: 'arrow', a: [60, 140], b: [120, 140], label: label('I', [90, 160]) },
    ];
  },

  'two-loop': (label) => [
    { kind: 'node', at: [160, 40], name: 'A' },
    { kind: 'node', at: [160, 160], name: 'B' },
    { kind: 'wire', points: [[160, 40], [50, 40], [50, 60]] },
    { kind: 'resistor', a: [50, 60], b: [50, 100], label: label('R1', left(50, 80), 'end') },
    { kind: 'wire', points: [[50, 100], [50, 115]] },
    { kind: 'cell', a: [50, 145], b: [50, 115], plusAtA: false, label: label('E1', left(50, 134), 'end') },
    { kind: 'wire', points: [[50, 145], [50, 160], [160, 160]] },
    { kind: 'wire', points: [[160, 40], [160, 70]] },
    { kind: 'resistor', a: [160, 70], b: [160, 130], label: label('R3', right(160, 100), 'start') },
    { kind: 'wire', points: [[160, 130], [160, 160]] },
    { kind: 'wire', points: [[160, 40], [270, 40], [270, 60]] },
    { kind: 'resistor', a: [270, 60], b: [270, 100], label: label('R2', right(270, 80), 'start') },
    { kind: 'wire', points: [[270, 100], [270, 115]] },
    { kind: 'cell', a: [270, 145], b: [270, 115], plusAtA: false, label: label('E2', right(270, 134), 'start') },
    { kind: 'wire', points: [[270, 145], [270, 160], [160, 160]] },
  ],

  wheatstone: (label) => {
    const A: Pt = [60, 100];
    const B: Pt = [160, 40];
    const C: Pt = [260, 100];
    const D: Pt = [160, 160];
    return [
      { kind: 'resistor', a: A, b: B, label: label('R2', [98, 56], 'end') },
      { kind: 'resistor', a: B, b: C, label: label('R4', [222, 56], 'start') },
      { kind: 'resistor', a: A, b: D, label: label('R1', [98, 152], 'end') },
      { kind: 'resistor', a: D, b: C, label: label('R3', [222, 152], 'start') },
      { kind: 'wire', points: [B, [160, 82]] },
      { kind: 'meter', a: [160, 82], b: [160, 118], symbol: 'G', label: label('G', right(166, 100), 'start') },
      { kind: 'wire', points: [[160, 118], D] },
      { kind: 'wire', points: [A, [30, 100], [30, 195], [140, 195]] },
      { kind: 'cell', a: [140, 195], b: [180, 195], plusAtA: true, label: label('E', [160, 215]) },
      { kind: 'wire', points: [[180, 195], [290, 195], [290, 100], C] },
      { kind: 'node', at: A, name: 'A' },
      { kind: 'node', at: B, name: 'B' },
      { kind: 'node', at: C, name: 'C' },
      { kind: 'node', at: D, name: 'D' },
    ];
  },

  'metre-bridge': (label, param) => {
    const l = Math.min(95, Math.max(5, param('l', 40)));
    const jx = 30 + (260 * l) / 100;
    return [
      { kind: 'wire', points: [[30, 140], [30, 50], [45, 50]] },
      { kind: 'resistor', a: [45, 50], b: [115, 50], label: label('left', [80, 34]) },
      { kind: 'wire', points: [[115, 50], [205, 50]] },
      { kind: 'resistor', a: [205, 50], b: [275, 50], label: label('right', [240, 34]) },
      { kind: 'wire', points: [[275, 50], [290, 50], [290, 140]] },
      { kind: 'wire', points: [[30, 140], [290, 140]] },
      { kind: 'node', at: [30, 140], name: 'A' },
      { kind: 'node', at: [160, 50], name: 'B' },
      { kind: 'node', at: [290, 140], name: 'C' },
      { kind: 'wire', points: [[160, 50], [160, 66]] },
      { kind: 'meter', a: [160, 66], b: [160, 98], symbol: 'G', label: label('G', right(166, 82), 'start') },
      { kind: 'wire', points: [[160, 98], [jx, 140]] },
      { kind: 'node', at: [jx, 140], name: 'J' },
      { kind: 'arrow', a: [30, 160], b: [jx, 160], label: label('l', [(30 + jx) / 2, 176]) },
      { kind: 'wire', points: [[30, 140], [30, 195], [140, 195]] },
      { kind: 'cell', a: [140, 195], b: [180, 195], plusAtA: true, label: label('E', [160, 215]) },
      { kind: 'wire', points: [[180, 195], [290, 195], [290, 140]] },
    ];
  },

  series: (label, param) => {
    const n = param('n', 3) === 2 ? 2 : 3;
    const xs = n === 2 ? [[70, 140], [180, 250]] : [[50, 105], [133, 188], [216, 271]];
    const parts: FigurePart[] = [{ kind: 'wire', points: [[30, 160], [30, 40], [xs[0]![0]!, 40]] }];
    xs.forEach(([a, b], i) => {
      parts.push({ kind: 'resistor', a: [a!, 40], b: [b!, 40], label: label(`R${i + 1}`, [(a! + b!) / 2, 24]) });
      const next = xs[i + 1];
      parts.push({ kind: 'wire', points: next ? [[b!, 40], [next[0]!, 40]] : [[b!, 40], [290, 40], [290, 160], [180, 160]] });
    });
    parts.push({ kind: 'cell', a: [140, 160], b: [180, 160], plusAtA: true, label: label('E', [160, 182]) });
    parts.push({ kind: 'wire', points: [[140, 160], [30, 160]] });
    return parts;
  },

  parallel: (label, param) => {
    const n = param('n', 3) === 2 ? 2 : 3;
    const xs = n === 2 ? [140, 230] : [120, 190, 260];
    const parts: FigurePart[] = [
      { kind: 'wire', points: [[40, 160], [40, 115]] },
      { kind: 'cell', a: [40, 115], b: [40, 85], plusAtA: false, label: label('E', left(40, 100), 'end') },
      { kind: 'wire', points: [[40, 85], [40, 40], [xs[xs.length - 1]!, 40]] },
      { kind: 'wire', points: [[40, 160], [xs[xs.length - 1]!, 160]] },
    ];
    xs.forEach((x, i) => {
      parts.push({ kind: 'wire', points: [[x, 40], [x, 70]] });
      parts.push({ kind: 'resistor', a: [x, 70], b: [x, 130], label: label(`R${i + 1}`, right(x, 100), 'start') });
      parts.push({ kind: 'wire', points: [[x, 130], [x, 160]] });
    });
    return parts;
  },

  mixed: (label) => [
    { kind: 'wire', points: [[40, 160], [40, 115]] },
    { kind: 'cell', a: [40, 115], b: [40, 85], plusAtA: false, label: label('E', left(40, 100), 'end') },
    { kind: 'wire', points: [[40, 85], [40, 40], [70, 40]] },
    { kind: 'resistor', a: [70, 40], b: [140, 40], label: label('R1', [105, 24]) },
    { kind: 'wire', points: [[140, 40], [260, 40]] },
    { kind: 'node', at: [180, 40], name: 'P' },
    ...[180, 260].flatMap((x, i): FigurePart[] => [
      { kind: 'wire', points: [[x, 40], [x, 70]] },
      { kind: 'resistor', a: [x, 70], b: [x, 130], label: label(i === 0 ? 'R2' : 'R3', right(x, 100), 'start') },
      { kind: 'wire', points: [[x, 130], [x, 160]] },
    ]),
    { kind: 'node', at: [180, 160], name: 'Q' },
    { kind: 'wire', points: [[40, 160], [260, 160]] },
  ],

  // AC and meter scenes (plan 2B Task 3): current arrows and spans only when labelled.
  'ac-r': (label) => acOne(label, { kind: 'resistor', a: DOWN[0], b: DOWN[1], label: label('R', BESIDE, 'start') }),
  'ac-l': (label) => acOne(label, { kind: 'inductor', a: DOWN[0], b: DOWN[1], loops: 4, side: -1, label: label('L', BESIDE, 'start') }),
  'ac-c': (label) => acOne(label, { kind: 'capacitor', a: DOWN[0], b: DOWN[1], label: label('C', BESIDE, 'start') }),

  'lcr-series': (label) =>
    acLoop(label, 280, [
      { kind: 'wire', points: [[80, 50], [92, 50]] },
      { kind: 'resistor', a: [92, 50], b: [142, 50], label: label('R', [117, 30]) },
      { kind: 'wire', points: [[142, 50], [155, 50]] },
      { kind: 'inductor', a: [155, 50], b: [205, 50], loops: 4, side: -1, label: label('L', [180, 72]) },
      { kind: 'wire', points: [[205, 50], [227, 50]] },
      { kind: 'capacitor', a: [227, 50], b: [253, 50], label: label('C', [240, 30]) },
      { kind: 'wire', points: [[253, 50], [280, 50], [280, 150]] },
    ]),

  transformer: (label) => [
    { kind: 'wire', points: [[60, 170], [60, 140]] },
    { kind: 'ac-source', a: [60, 140], b: [60, 80], label: label('Vp', [40, 110], 'end') },
    { kind: 'wire', points: [[60, 80], [60, 50], [130, 50], [130, 70]] },
    { kind: 'inductor', a: [130, 70], b: [130, 150], loops: 4, side: -1, label: label('Np', [124, 192], 'end') },
    { kind: 'wire', points: [[130, 150], [130, 170], [60, 170]] },
    { kind: 'core', a: [155, 55], b: [155, 165] },
    { kind: 'inductor', a: [180, 70], b: [180, 150], loops: 4, side: 1, label: label('Ns', [186, 192], 'start') },
    { kind: 'wire', points: [[180, 70], [180, 50], [260, 50], [260, 70]] },
    { kind: 'resistor', a: [260, 70], b: [260, 150], label: label('R', [272, 110], 'start') },
    { kind: 'wire', points: [[260, 150], [260, 170], [180, 170], [180, 150]] },
    ...ifLabelled('span', label('Vs', [202, 110], 'start'), [196, 74], [196, 146]),
    ...ifLabelled('arrow', label('Ip', [95, 20]), [75, 34], [115, 34]),
    ...ifLabelled('arrow', label('Is', [220, 20]), [195, 34], [245, 34]),
  ],

  'galvanometer-shunt': (label) => [
    { kind: 'wire', points: [[16, 100], [80, 100]] },
    { kind: 'wire', points: [[80, 100], [80, 60], [140, 60]] },
    { kind: 'meter', a: [140, 60], b: [200, 60], symbol: 'G', label: label('G', [170, 88]) },
    { kind: 'wire', points: [[200, 60], [260, 60], [260, 100]] },
    { kind: 'wire', points: [[80, 100], [80, 140], [140, 140]] },
    { kind: 'resistor', a: [140, 140], b: [200, 140], label: label('S', [170, 122]) },
    { kind: 'wire', points: [[200, 140], [260, 140], [260, 100]] },
    { kind: 'wire', points: [[260, 100], [304, 100]] },
    { kind: 'node', at: [80, 100], name: 'A' },
    { kind: 'node', at: [260, 100], name: 'B' },
    ...ifLabelled('arrow', label('I', [42, 72]), [24, 86], [60, 86]),
    ...ifLabelled('arrow', label('Ig', [170, 26]), [150, 40], [190, 40]),
    ...ifLabelled('arrow', label('Is', [170, 174]), [150, 158], [190, 158]),
  ],

  // Capacitor scenes (plan 2C Task 2): capacitor labels sit clear of the plates.
  'cap-series': (label, param) => {
    const n = param('n', 3) === 2 ? 2 : 3;
    const xs = n === 2 ? [[90, 120], [200, 230]] : [[60, 90], [145, 175], [230, 260]];
    const parts: FigurePart[] = [{ kind: 'wire', points: [[30, 160], [30, 40], [xs[0]![0]!, 40]] }];
    xs.forEach(([a, b], i) => {
      parts.push({ kind: 'capacitor', a: [a!, 40], b: [b!, 40], label: label(`C${i + 1}`, [(a! + b!) / 2, 18]) });
      const next = xs[i + 1];
      parts.push({ kind: 'wire', points: next ? [[b!, 40], [next[0]!, 40]] : [[b!, 40], [290, 40], [290, 160], [180, 160]] });
    });
    parts.push({ kind: 'cell', a: [140, 160], b: [180, 160], plusAtA: true, label: label('E', [160, 182]) });
    parts.push({ kind: 'wire', points: [[140, 160], [30, 160]] });
    return parts;
  },

  'cap-parallel': (label, param) => {
    const n = param('n', 3) === 2 ? 2 : 3;
    const xs = n === 2 ? [140, 230] : [120, 190, 260];
    const parts: FigurePart[] = [
      { kind: 'wire', points: [[40, 160], [40, 115]] },
      { kind: 'cell', a: [40, 115], b: [40, 85], plusAtA: false, label: label('E', left(40, 100), 'end') },
      { kind: 'wire', points: [[40, 85], [40, 40], [xs[xs.length - 1]!, 40]] },
      { kind: 'wire', points: [[40, 160], [xs[xs.length - 1]!, 160]] },
    ];
    xs.forEach((x, i) => {
      parts.push({ kind: 'wire', points: [[x, 40], [x, 70]] });
      parts.push({ kind: 'capacitor', a: [x, 70], b: [x, 130], label: label(`C${i + 1}`, [x + 18, 100], 'start') });
      parts.push({ kind: 'wire', points: [[x, 130], [x, 160]] });
    });
    return parts;
  },

  'cap-mixed': (label) => [
    { kind: 'wire', points: [[40, 160], [40, 115]] },
    { kind: 'cell', a: [40, 115], b: [40, 85], plusAtA: false, label: label('E', left(40, 100), 'end') },
    { kind: 'wire', points: [[40, 85], [40, 40], [90, 40]] },
    { kind: 'capacitor', a: [90, 40], b: [130, 40], label: label('C1', [110, 18]) },
    { kind: 'wire', points: [[130, 40], [260, 40]] },
    { kind: 'node', at: [180, 40], name: 'P' },
    ...[180, 260].flatMap((x, i): FigurePart[] => [
      { kind: 'wire', points: [[x, 40], [x, 70]] },
      { kind: 'capacitor', a: [x, 70], b: [x, 130], label: label(i === 0 ? 'C2' : 'C3', [x + 18, 100], 'start') },
      { kind: 'wire', points: [[x, 130], [x, 160]] },
    ]),
    { kind: 'node', at: [180, 160], name: 'Q' },
    { kind: 'wire', points: [[40, 160], [260, 160]] },
  ],

  'cap-battery': (label, param) => {
    const K = label('K', [240, 110]);
    return [
      { kind: 'wire', points: [[50, 170], [50, 125]] },
      { kind: 'cell', a: [50, 125], b: [50, 95], plusAtA: false, label: label('E', left(50, 110), 'end') },
      { kind: 'wire', points: [[50, 95], [50, 50], [110, 50]] },
      { kind: 'switch', a: [110, 50], b: [160, 50], closed: param('closed', 1) !== 0, label: label('S', [135, 24]) },
      { kind: 'wire', points: [[160, 50], [240, 50], [240, 70]] },
      { kind: 'capacitor', a: [240, 70], b: [240, 150], gap: 40, plate: 30, label: label('C', [280, 110], 'start') },
      ...(K ? [{ kind: 'dielectric' as const, a: [214, 94] as Pt, b: [266, 126] as Pt, label: K }] : []),
      ...ifLabelled('span', label('V', [194, 110], 'end'), [202, 90], [202, 130]),
      { kind: 'wire', points: [[240, 150], [240, 170], [50, 170]] },
    ];
  },

  'galvanometer-series': (label) => [
    { kind: 'wire', points: [[40, 100], [80, 100]] },
    { kind: 'meter', a: [80, 100], b: [130, 100], symbol: 'G', label: label('G', [105, 128]) },
    { kind: 'wire', points: [[130, 100], [170, 100]] },
    { kind: 'resistor', a: [170, 100], b: [240, 100], label: label('R', [205, 124]) },
    { kind: 'wire', points: [[240, 100], [280, 100]] },
    { kind: 'node', at: [40, 100], name: 'A' },
    { kind: 'node', at: [280, 100], name: 'B' },
    ...ifLabelled('arrow', label('Ig', [160, 58]), [130, 72], [190, 72]),
    ...ifLabelled('span', label('V', [160, 166]), [40, 150], [280, 150]),
  ],

  // Diode scenes (plan 2D Task 2): a diode points from anode to cathode; arrows, spans and terminals only when labelled.
  'diode-forward': (label) => diodeLoop(label, true),
  'diode-reverse': (label) => diodeLoop(label, false),

  'half-wave': (label, param) => {
    const reversed = param('reversed', 0) !== 0;
    return [
      ...primary(label, 40, 180),
      { kind: 'inductor', a: [120, 70], b: [120, 150], loops: 4, side: 1 },
      { kind: 'wire', points: [[120, 70], [120, 50], [150, 50]] },
      diode([150, 50], [200, 50], reversed, label('D', [175, 74])),
      { kind: 'wire', points: [[200, 50], [250, 50], [250, 70]] },
      { kind: 'resistor', a: [250, 70], b: [250, 150], label: label('RL', [262, 110], 'start') },
      { kind: 'wire', points: [[250, 150], [250, 170], [120, 170], [120, 150]] },
      ...terminal(label('X', [258, 38], 'start'), [250, 50]),
      ...terminal(label('Y', [258, 184], 'start'), [250, 170]),
      ...ifLabelled('span', label('Vout', [220, 110], 'end'), [228, 76], [228, 144]),
      ...current(label('I', [225, 24]), [208, 36], [242, 36], reversed),
    ];
  },

  'full-wave': (label, param) => {
    const reversed = param('reversed', 0) !== 0;
    return [
      ...primary(label, 20, 200),
      // The secondary in two halves, A (top) to the centre tap and the centre tap to B (bottom).
      { kind: 'inductor', a: [120, 30], b: [120, 104], loops: 4, side: 1 },
      { kind: 'wire', points: [[120, 104], [120, 116]] },
      { kind: 'inductor', a: [120, 116], b: [120, 190], loops: 4, side: 1 },
      { kind: 'wire', points: [[120, 30], [150, 30]] },
      diode([150, 30], [200, 30], reversed, label('D1', [175, 12])),
      { kind: 'wire', points: [[200, 30], [270, 30], [270, 190], [200, 190]] },
      diode([150, 190], [200, 190], reversed, label('D2', [175, 210])),
      { kind: 'wire', points: [[150, 190], [120, 190]] },
      // The load from X (on the diodes' common side) back to Y on the centre tap.
      { kind: 'wire', points: [[270, 110], [245, 110]] },
      { kind: 'resistor', a: [245, 110], b: [185, 110], label: label('RL', [215, 94]) },
      { kind: 'wire', points: [[185, 110], [120, 110]] },
      ...terminal(label('A', [128, 16], 'start'), [120, 30]),
      ...terminal(label('B', [128, 206], 'start'), [120, 190]),
      ...terminal(label('CT', [128, 124], 'start'), [120, 110]),
      ...terminal(label('X', [278, 110], 'start'), [270, 110]),
      ...terminal(label('Y', [165, 96]), [165, 110]),
      ...ifLabelled('span', label('Vout', [215, 140]), [185, 126], [245, 126]),
      ...current(label('I', [215, 166]), [240, 154], [190, 154], reversed),
    ];
  },
};
