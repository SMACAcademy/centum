import { dcCircuitRenderer } from '@centum/lab-render';
import { dcCircuitModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The current-electricity lab: every circuit at once; a lab spec's modes choose which layers are drawn. */
export const dccircuitLab: LabModule = { model: dcCircuitModel, renderer: dcCircuitRenderer, marker: '__labModule:dccircuit' };
