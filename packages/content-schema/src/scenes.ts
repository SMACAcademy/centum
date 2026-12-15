import {
  CHARGE_SCENES,
  CIRCUIT_SCENES,
  CURVE_SCENES,
  IMAGE_LABELS,
  LEVEL_SCENES,
  OPTICS_SCENES,
  type ChargeFigure,
  type CircuitFigure,
  type CurveFigure,
  type Figure,
  type LevelsFigure,
  type OpticsFigure,
} from './types';

/** A figure drawn from a named scene, which prints only the labels it gives. */
export type SceneFigure = CircuitFigure | OpticsFigure | ChargeFigure | LevelsFigure | CurveFigure;

const SCENE_TABLES: Record<SceneFigure['type'], Record<string, readonly string[]>> = {
  circuit: CIRCUIT_SCENES,
  optics: OPTICS_SCENES,
  charges: CHARGE_SCENES,
  levels: LEVEL_SCENES,
  curve: CURVE_SCENES,
};

export const isSceneFigure = (figure: Figure | undefined): figure is SceneFigure => figure !== undefined && Object.hasOwn(SCENE_TABLES, figure.type);

export interface SceneProblem {
  rule: 'figure-scene' | 'figure-label' | 'figure-params';
  detail: string;
}

/**
 * The scene, label-key and param problems of a scene figure, as messages: an unknown scene, a label key the scene
 * does not have, or (levels and curves) params the drawer cannot draw, such as a labelled transition to a level that
 * is not drawn. One check for hand-written questions (the schema rules) and generated ones (the harness).
 */
export function sceneProblems(figure: SceneFigure): SceneProblem[] {
  const scenes = SCENE_TABLES[figure.type];
  const keys = Object.hasOwn(scenes, figure.scene) ? scenes[figure.scene] : undefined;
  if (!keys) return [{ rule: 'figure-scene', detail: `unknown ${figure.type} scene ${figure.scene}` }];
  const what = figure.type === 'circuit' ? 'element' : 'label';
  const problems: SceneProblem[] = Object.keys(figure.labels)
    .filter((key) => !keys.includes(key))
    .map((key) => ({ rule: 'figure-label' as const, detail: `${figure.type} scene ${figure.scene} has no ${what} ${key}` }));
  const params = figure.type === 'levels' ? levelParamProblems(figure) : figure.type === 'curve' ? curveParamProblems(figure) : [];
  for (const detail of params) problems.push({ rule: 'figure-params', detail: `${figure.type} scene ${figure.scene}: ${detail}` });
  return problems;
}

/** Whether a mirror or lens figure draws its image (it labels the image, its distance or its height). */
export const drawsImage = (figure: OpticsFigure) => IMAGE_LABELS.some((key) => figure.labels[key] !== undefined);

const labelled = (figure: SceneFigure, key: string) => figure.labels[key] !== undefined && figure.labels[key] !== '';

/**
 * The levels a levels figure draws: each with its number (n for `hydrogen`, with 0 for ∞; the index for `custom`), its
 * label-key suffix and the energy that places it (−1/n² for hydrogen, the `y` param for custom), lowest first.
 */
export function levelsOf(figure: LevelsFigure): { number: number; key: string; energy: number }[] {
  const p = figure.params;
  if (figure.scene === 'hydrogen') {
    const count = Math.min(6, Math.max(2, Math.round(p.levels ?? 4)));
    const out = Array.from({ length: count }, (_, i) => ({ number: i + 1, key: String(i + 1), energy: -1 / (i + 1) ** 2 }));
    if ((p.inf ?? 1) !== 0) out.push({ number: 0, key: 'inf', energy: 0 });
    return out;
  }
  const out: { number: number; key: string; energy: number }[] = [];
  for (let k = 1; k <= 6 && p[`y${k}`] !== undefined; k++) out.push({ number: k, key: String(k), energy: p[`y${k}`]! });
  return out.sort((a, b) => a.energy - b.energy);
}

function levelParamProblems(figure: LevelsFigure): string[] {
  const out: string[] = [];
  const p = figure.params;
  if (figure.scene === 'hydrogen') {
    const levels = p.levels ?? 4;
    if (!Number.isInteger(levels) || levels < 2 || levels > 6) out.push(`param levels must be a whole number from 2 to 6 (got ${levels})`);
    if (p.inf !== undefined && p.inf !== 0 && p.inf !== 1) out.push(`param inf must be 0 or 1 (got ${p.inf})`);
  } else {
    let count = 0;
    while (count < 6 && p[`y${count + 1}`] !== undefined) count++;
    const stray = [2, 3, 4, 5, 6].find((k) => k > count + 1 && p[`y${k}`] !== undefined);
    if (stray !== undefined) out.push(`param y${count + 1} is missing: the levels are y1, y2, … with none left out`);
    else if (count < 2) out.push('a custom diagram needs at least params y1 and y2');
    const ys = Array.from({ length: count }, (_, i) => p[`y${i + 1}`]!);
    if (new Set(ys).size !== ys.length) out.push('the levels y1, y2, … must all be different');
  }
  const drawn = levelsOf(figure);
  const numbers = new Set(drawn.map((l) => l.number));
  for (let k = 1; k <= 6; k++) {
    if ((labelled(figure, `n${k}`) || labelled(figure, `E${k}`)) && !numbers.has(k)) out.push(`level ${k} is not drawn, so n${k} and E${k} cannot be labelled`);
  }
  if ((labelled(figure, 'ninf') || labelled(figure, 'Einf')) && !numbers.has(0)) out.push('the ∞ level is not drawn (param inf is 0)');
  for (let t = 1; t <= 4; t++) {
    if (!labelled(figure, `t${t}`)) continue;
    const from = p[`t${t}from`];
    const to = p[`t${t}to`];
    if (from === undefined || to === undefined) {
      out.push(`t${t} is labelled, so it needs params t${t}from and t${t}to`);
      continue;
    }
    for (const n of [from, to]) if (!numbers.has(n)) out.push(`t${t} names level ${n}, which is not drawn`);
    if (from === to) out.push(`t${t} starts and ends on the same level`);
  }
  return out;
}

/** The binding-energy curve's peak, which the `peak` label marks. */
export const BINDING_PEAK_A = 56;

/**
 * Binding energy per nucleon (MeV) against mass number for a run of stable nuclides, from standard mass tables,
 * rounded: ²H, ³He, ⁴He, ⁶Li, ⁷Li, ⁹Be, ¹¹B, ¹²C, ¹⁴N, ¹⁶O, ¹⁹F, ²⁰Ne, ²⁴Mg, ²⁸Si, ³²S, ⁴⁰Ca, ⁴⁸Ti, ⁵²Cr, ⁵⁶Fe, then
 * representative heavier nuclides to ²³⁸U. The largest value is at A = 56 (BINDING_PEAK_A). The `binding-energy`
 * curve is drawn through these points, so a question that states a value on it takes the value from here
 * (bindingPerNucleon).
 */
export const BINDING_TABLE: readonly (readonly [number, number])[] = [
  [2, 1.11],
  [3, 2.57],
  [4, 7.07],
  [6, 5.33],
  [7, 5.61],
  [9, 6.46],
  [11, 6.93],
  [12, 7.68],
  [14, 7.48],
  [16, 7.98],
  [19, 7.78],
  [20, 8.03],
  [24, 8.26],
  [28, 8.45],
  [32, 8.49],
  [40, 8.55],
  [48, 8.72],
  [52, 8.776],
  [56, 8.79],
  [64, 8.74],
  [80, 8.71],
  [100, 8.6],
  [120, 8.5],
  [140, 8.38],
  [160, 8.21],
  [180, 8.04],
  [200, 7.91],
  [208, 7.87],
  [220, 7.71],
  [238, 7.57],
];

/** The drawn binding-energy curve's value (MeV per nucleon) at mass number A: BINDING_TABLE joined by straight lines. */
export function bindingPerNucleon(A: number): number {
  for (let i = 1; i < BINDING_TABLE.length; i++) {
    const [x1, y1] = BINDING_TABLE[i]!;
    const [x0, y0] = BINDING_TABLE[i - 1]!;
    if (A <= x1) return y0 + ((y1 - y0) * (A - x0)) / (x1 - x0);
  }
  return BINDING_TABLE.at(-1)![1];
}

/**
 * The `diode-iv` scene's forward curve: the current at forward voltage V (0 to Vmax) for its params (Vk, Vmax, Imax,
 * as curveParams fills them in). A smooth knee of width 0.03 Vmax (a softplus) that is a straight line of slope
 * Imax/(Vmax − Vk) past it, with I(Vmax) = Imax. The drawer and the questions that mark points on it share it.
 */
export function diodeForwardCurrent(p: Record<string, number>, V: number): number {
  const { Vk, Vmax, Imax } = p as { Vk: number; Vmax: number; Imax: number };
  const s = 0.03 * Vmax;
  const soft = (x: number) => s * Math.log1p(Math.exp((x - Vk) / s));
  return (Imax * soft(V)) / soft(Vmax);
}

/** A curve figure's params with the scene's defaults filled in (see CURVE_SCENES); the drawer and the checks share them. */
export function curveParams(figure: CurveFigure): Record<string, number> {
  const p = figure.params;
  switch (figure.scene) {
    case 'stopping-frequency': {
      const nu0 = p.nu0 ?? 5;
      return { ...p, nu0, slope: p.slope ?? 0.4, xMax: p.xMax ?? 2.2 * Math.max(nu0, p.nu0b ?? 0) };
    }
    case 'photocurrent-intensity': {
      const V0 = p.V0 ?? 2;
      return { ...p, V0, Isat1: p.Isat1 ?? 1, Isat2: p.Isat2 ?? 0.6, Vmax: p.Vmax ?? 1.5 * V0 };
    }
    case 'photocurrent-frequency': {
      const V01 = p.V01 ?? 1.2;
      const V02 = p.V02 ?? 2.4;
      return { ...p, V01, V02, Isat: p.Isat ?? 1, Vmax: p.Vmax ?? 1.5 * Math.max(V01, V02) };
    }
    case 'binding-energy':
      return { ...p, xMax: p.xMax ?? 240 };
    case 'nuclear-potential':
      return { ...p, r0: p.r0 ?? 0.8, depth: p.depth ?? 100, xMax: p.xMax ?? 3 };
    case 'diode-iv':
      return { ...p, Vk: p.Vk ?? 0.7, Vmax: p.Vmax ?? 1.2, Imax: p.Imax ?? 20 };
    default:
      return { ...p };
  }
}

function curveParamProblems(figure: CurveFigure): string[] {
  const out: string[] = [];
  const p = curveParams(figure);
  const positive = (...keys: string[]) => {
    for (const k of keys) if (p[k] !== undefined && !(p[k]! > 0)) out.push(`param ${k} must be positive (got ${p[k]})`);
  };
  const needs = (label: string, param: string) => {
    if (labelled(figure, label) && figure.params[param] === undefined) out.push(`${label} is labelled, so it needs param ${param}`);
  };
  switch (figure.scene) {
    case 'stopping-frequency':
      positive('nu0', 'nu0b', 'slope', 'xMax');
      needs('nu0b', 'nu0b');
      needs('curve2', 'nu0b');
      if (!(p.xMax! > Math.max(p.nu0!, p.nu0b ?? 0))) out.push(`param xMax (${p.xMax}) must be beyond every threshold`);
      break;
    case 'photocurrent-intensity':
      positive('V0', 'Isat1', 'Isat2', 'Vmax');
      break;
    case 'photocurrent-frequency':
      positive('V01', 'V02', 'Isat', 'Vmax');
      if (p.V01 === p.V02) out.push('params V01 and V02 must differ (two frequencies have two stopping potentials)');
      break;
    case 'binding-energy':
      if (!(p.xMax! >= 80 && p.xMax! <= 260)) out.push(`param xMax must be from 80 to 260 (got ${p.xMax})`);
      needs('p1', 'A1');
      needs('p2', 'A2');
      for (const k of ['A1', 'A2']) if (p[k] !== undefined && !(p[k]! >= 2 && p[k]! <= Math.min(p.xMax!, 238))) out.push(`param ${k} must be a mass number from 2 to ${Math.min(p.xMax!, 238)} (got ${p[k]})`);
      break;
    case 'nuclear-potential':
      positive('r0', 'depth', 'xMax');
      if (p.r0! > 0 && !(p.xMax! > 2 * p.r0!)) out.push(`param xMax (${p.xMax}) must be more than twice r0`);
      break;
    case 'diode-iv':
      positive('Imax', 'Vmax');
      if (!(p.Vk! >= 0)) out.push(`param Vk must be zero or more (got ${p.Vk})`);
      if (!(p.Vmax! > p.Vk!)) out.push(`param Vmax (${p.Vmax}) must be more than the knee Vk (${p.Vk})`);
      needs('p1', 'V1');
      needs('p2', 'V2');
      for (const k of ['V1', 'V2']) if (p[k] !== undefined && !(p[k]! > 0 && p[k]! <= p.Vmax!)) out.push(`param ${k} must be a forward voltage up to Vmax (got ${p[k]})`);
      break;
  }
  return out;
}
