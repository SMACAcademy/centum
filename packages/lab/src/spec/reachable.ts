/**
 * Whole-lab checks that run the model (plan 1C Task 2): every challenge is reachable, every prediction's measured
 * outcome is one of its options. The search is ported from Lumen game-engine@2f04f77 (integrity.ts, isReachable),
 * adapted from level steps to lab challenges.
 */
import { type Condition, evaluateCondition } from "../conditions";
import type { AnySimulationModel, ParamValue } from "../model";
import { measurePrediction } from "../prediction";
import { checkLabReferences } from "./integrity";
import { applyGivenValues, type Given, predictionSetup } from "./prediction";
import { LabSpecSchema, type LabSpec, type Challenge } from "./schema";

/** Condition kinds that depend on history or UI, so cannot be checked by searching states. */
function isStatic(condition: Condition): boolean {
  switch (condition.type) {
    case "compare":
    case "compareQuantities":
      return true;
    case "all":
    case "any":
      return condition.conditions.every(isStatic);
    case "not":
      return isStatic(condition.condition);
    default:
      return false;
  }
}

export function labParams(spec: LabSpec, model: AnySimulationModel): Record<string, ParamValue> {
  return { ...(model.defaultParams as Record<string, ParamValue>), ...spec.simulation.params };
}

/** Params and state after `given` is applied to a fresh simulation. */
export function labStart(spec: LabSpec, model: AnySimulationModel, given?: Given) {
  const params = labParams(spec, model);
  return applyGivenValues(spec, given, model, params, model.initialize(params));
}

/** Grid points per variable, by how many variables move (keeps the search under ~30 000 states). */
const GRID = [0, 720, 60, 24, 12] as const;

/** Searches the challenge's controls (or every range control, at most 4) for a state meeting the goal. */
export function isReachable(spec: LabSpec, model: AnySimulationModel, challenge: Challenge): boolean {
  if (!isStatic(challenge.goal)) return true;
  const start = labStart(spec, model, challenge.given);
  const ids = challenge.controls ?? spec.variables.filter((v) => v.control.type === "range").map((v) => v.id);
  const movable = spec.variables.filter((v) => ids.includes(v.id) && v.control.type === "range").slice(0, 4);
  if (movable.length === 0) return evaluateCondition(challenge.goal, { results: model.derive(start.state, start.params) });
  const steps = GRID[movable.length]!;
  const grids = movable.map((v) => {
    const c = v.control.type === "range" ? v.control : null;
    if (!c) return [];
    const settable = Math.round((c.max - c.min) / c.step);
    if (settable <= steps) return Array.from({ length: settable + 1 }, (_, i) => Math.min(c.max, c.min + c.step * i));
    return Array.from({ length: steps + 1 }, (_, i) => c.min + ((c.max - c.min) * i) / steps);
  });
  const search = (index: number, params: Record<string, ParamValue>, state: unknown): boolean => {
    if (index === movable.length) return evaluateCondition(challenge.goal, { results: model.derive(state, params) });
    const v = movable[index]!;
    for (const value of grids[index]!) {
      const found =
        v.binding.kind === "param"
          ? search(index + 1, { ...params, [v.binding.key]: value }, state)
          : search(index + 1, params, model.setVariable(state, v.binding.key, value, params));
      if (found) return true;
    }
    return false;
  };
  return search(0, start.params, start.state);
}

/**
 * Every problem with a lab, as plain messages: the shape (Zod), the references (Lumen's checks), then the checks
 * that run the model. Empty means the lab is sound.
 */
export function checkLab(input: unknown, model: AnySimulationModel): string[] {
  const parsed = LabSpecSchema.safeParse(input);
  if (!parsed.success) return parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
  const spec = parsed.data;
  const errors = checkLabReferences(spec, model).map((i) => `${i.path}: ${i.message}`);
  if (errors.length > 0) return errors;
  for (const p of spec.activities.predict) {
    const start = labStart(spec, model, p.given);
    const measured = measurePrediction(model, start.params, predictionSetup(spec, p), start.state).outcome;
    if (!p.options.includes(measured)) errors.push(`predict ${p.id}: the model gives "${measured}", which is not an option`);
  }
  for (const c of spec.activities.challenges) {
    if (!isReachable(spec, model, c)) errors.push(`challenge ${c.id}: no setting of its controls reaches the goal`);
  }
  return errors;
}
