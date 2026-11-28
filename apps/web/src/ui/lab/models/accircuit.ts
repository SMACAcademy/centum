import { acCircuitRenderer } from '@centum/lab-render';
import { acCircuitModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The alternating-current lab: R, L, C and series LCR with phasors, resonance and power, the transformer, LC oscillations, displacement current and electromagnetic waves; a lab spec's modes choose the view by their layers. */
export const accircuitLab: LabModule = { model: acCircuitModel, renderer: acCircuitRenderer, marker: '__labModule:accircuit' };
