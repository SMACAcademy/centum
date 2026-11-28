import { CHARGE_SCENES, CIRCUIT_SCENES, IMAGE_LABELS, OPTICS_SCENES, type ChargeFigure, type CircuitFigure, type Figure, type OpticsFigure } from './types';

/** A figure drawn from a named scene, which prints only the labels it gives. */
export type SceneFigure = CircuitFigure | OpticsFigure | ChargeFigure;

export const isSceneFigure = (figure: Figure | undefined): figure is SceneFigure => figure?.type === 'circuit' || figure?.type === 'optics' || figure?.type === 'charges';

const SCENE_TABLES: Record<SceneFigure['type'], Record<string, readonly string[]>> = { circuit: CIRCUIT_SCENES, optics: OPTICS_SCENES, charges: CHARGE_SCENES };

/**
 * The scene and label-key problems of a scene figure, as messages: an unknown scene, or a label key the scene does
 * not have. One check for hand-written questions (the schema rules) and generated ones (the harness).
 */
export function sceneProblems(figure: SceneFigure): { rule: 'figure-scene' | 'figure-label'; detail: string }[] {
  const scenes = SCENE_TABLES[figure.type];
  const keys = Object.hasOwn(scenes, figure.scene) ? scenes[figure.scene] : undefined;
  if (!keys) return [{ rule: 'figure-scene', detail: `unknown ${figure.type} scene ${figure.scene}` }];
  const what = figure.type === 'circuit' ? 'element' : 'label';
  return Object.keys(figure.labels)
    .filter((key) => !keys.includes(key))
    .map((key) => ({ rule: 'figure-label' as const, detail: `${figure.type} scene ${figure.scene} has no ${what} ${key}` }));
}

/** Whether a mirror or lens figure draws its image (it labels the image, its distance or its height). */
export const drawsImage = (figure: OpticsFigure) => IMAGE_LABELS.some((key) => figure.labels[key] !== undefined);
