import { CIRCUIT_SCENES, type CircuitFigure } from '@centum/content-schema/lite';
import type { OpticsPart } from './figures-optics';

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
  | { kind: 'node'; at: Pt; name: string };

/** A part of a question diagram: a circuit part or an optics part (figures-optics.ts). */
export type FigurePart = CircuitPart | OpticsPart;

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
};
