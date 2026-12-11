import { LEVEL_SCENES, levelsOf, sceneProblems, type LevelsFigure } from '@centum/content-schema/lite';
import type { FigureDrawing, FigureLabel, Pt } from './figures';
import type { OpticsPart } from './figures-optics';

/**
 * Energy-level question diagrams (plan 2D Task 2). The levels are always drawn, lowest at the bottom, at heights in
 * proportion to their energies (crowded levels pushed apart, in order, so their labels stay readable); a level's name
 * and energy, and every transition arrow, are drawn only when labelled, so a figure never shows the answer it asks
 * for. The scenes and their params are documented at LEVEL_SCENES in @centum/content-schema. The drawing is plain
 * data; the web app draws it as SVG.
 */
export type LevelPart =
  /** An energy level from a (left) to b (right); the ionisation level n = ∞ is dashed. */
  | { kind: 'level'; a: Pt; b: Pt; dashed: boolean }
  /** A transition from the level at a to the level at b, its head at b. */
  | { kind: 'transition'; a: Pt; b: Pt; label?: FigureLabel }
  | Extract<OpticsPart, { kind: 'text' }>;

const W = 320;
const H = 240;
const LEFT = 76;
const RIGHT = 236;
const BOTTOM = 212;
const TOP = 28;
/** The least gap between two levels, in px. */
const GAP = 16;

export function levelsFigure(figure: LevelsFigure): FigureDrawing {
  if (!Object.hasOwn(LEVEL_SCENES, figure.scene)) throw new Error(`unknown levels scene ${figure.scene}`);
  const problems = sceneProblems(figure).filter((p) => p.rule !== 'figure-label');
  if (problems.length > 0) throw new Error(problems.map((p) => p.detail).join('; '));
  const has = (key: string) => figure.labels[key] !== undefined && figure.labels[key] !== '';
  const text = (key: string, at: Pt, anchor: FigureLabel['anchor']): LevelPart[] => (has(key) ? [{ kind: 'text', label: { text: figure.labels[key]!, at, anchor } }] : []);

  const levels = levelsOf(figure);
  const ys = place(levels.map((l) => l.energy));
  const yOf = new Map(levels.map((l, i) => [l.number, ys[i]!]));
  const parts: LevelPart[] = [];
  levels.forEach((l, i) => {
    const y = ys[i]!;
    parts.push({ kind: 'level', a: [LEFT, y], b: [RIGHT, y], dashed: figure.scene === 'hydrogen' && l.number === 0 });
    parts.push(...text(`n${l.key}`, [LEFT - 6, y], 'end'), ...text(`E${l.key}`, [RIGHT + 6, y], 'start'));
  });

  const shown = [1, 2, 3, 4].filter((t) => has(`t${t}`));
  shown.forEach((t, i) => {
    const x = shown.length === 1 ? (LEFT + RIGHT) / 2 : LEFT + 24 + ((RIGHT - LEFT - 64) * i) / (shown.length - 1);
    const from = yOf.get(figure.params[`t${t}from`]!)!;
    const to = yOf.get(figure.params[`t${t}to`]!)!;
    parts.push({ kind: 'transition', a: [x, from], b: [x, to], label: { text: figure.labels[`t${t}`]!, at: [x + 5, (from + to) / 2], anchor: 'start' } });
  });
  return { width: W, height: H, parts };
}

/**
 * Page heights for levels at the given energies (in order, lowest first): in proportion between BOTTOM and TOP, then
 * pushed apart upward to at least GAP, then back down from TOP if that overran, so the order is always kept.
 */
function place(energies: number[]): number[] {
  const lo = Math.min(...energies);
  const hi = Math.max(...energies);
  const ys = energies.map((e) => BOTTOM - ((e - lo) / (hi - lo)) * (BOTTOM - TOP));
  for (let i = 1; i < ys.length; i++) ys[i] = Math.min(ys[i]!, ys[i - 1]! - GAP);
  if (ys[ys.length - 1]! < TOP) {
    ys[ys.length - 1] = TOP;
    for (let i = ys.length - 2; i >= 1; i--) ys[i] = Math.max(ys[i]!, ys[i + 1]! + GAP);
  }
  return ys;
}
