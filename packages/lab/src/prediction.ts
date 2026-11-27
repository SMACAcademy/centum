// Ported from Lumen science-engine@2f04f77 (prediction.ts).
/**
 * Reusable prediction framework. A prediction asks what happens to a model
 * output when a variable changes; the answer is *measured* by running the
 * model, never hard-coded in content.
 */

import { PREDICTION_TOLERANCE, ZERO } from "./config";
import type { Params, Results, SimulationModel } from "./model";

export type PredictionOutcome = "increase" | "decrease" | "same";

export interface PredictionSetup {
  /** State variable or parameter key that changes. */
  variable: string;
  /** Whether `variable` is model state (default) or a parameter. */
  target?: "state" | "param";
  /** Starting value in the variable's internal unit. */
  from: number;
  /** Final value in the variable's internal unit. */
  to: number;
  /** Model output being predicted. */
  quantity: string;
  /** Absolute change below which the outcome is "same"; default is relative (classifyChange). */
  tolerance?: number;
}

export interface PredictionMeasurement {
  before: number;
  after: number;
  outcome: PredictionOutcome;
}

/**
 * Centum: with no explicit tolerance, a change counts as "same" when it is within PREDICTION_TOLERANCE of the
 * larger value (or below ZERO), so floating-point noise never turns "same" into "increase" (plan 1C Review Focus 2).
 * An explicit tolerance is absolute, as in Lumen.
 */
export function classifyChange(before: number, after: number, tolerance?: number): PredictionOutcome {
  const delta = after - before;
  const limit = tolerance ?? Math.max(ZERO, PREDICTION_TOLERANCE * Math.max(Math.abs(before), Math.abs(after)));
  if (Math.abs(delta) <= limit) return "same";
  return delta > 0 ? "increase" : "decrease";
}

export function measurePrediction<S, P extends Params, R extends Results>(
  model: SimulationModel<S, P, R>,
  params: P,
  setup: PredictionSetup,
  /** Everything except the predicted variable is held at this state (defaults to a fresh one). */
  baseState?: S,
): PredictionMeasurement {
  const base = baseState ?? model.initialize(params);
  const read = (value: number): number => {
    const result =
      setup.target === "param"
        ? model.derive(base, { ...params, [setup.variable]: value })[setup.quantity]
        : model.derive(model.setVariable(base, setup.variable, value, params), params)[setup.quantity];
    if (typeof result !== "number") {
      throw new Error(`Output "${setup.quantity}" of model "${model.id}" is not numeric`);
    }
    return result;
  };
  const before = read(setup.from);
  const after = read(setup.to);
  return { before, after, outcome: classifyChange(before, after, setup.tolerance) };
}
