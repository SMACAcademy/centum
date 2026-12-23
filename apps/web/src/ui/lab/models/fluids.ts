import { fluidsRenderer } from '@centum/lab-render';
import { fluidsModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The tank lab of XI-9: pressure at a depth, and a block that floats or sinks; a lab spec's modes choose the view by their layers. */
export const fluidsLab: LabModule = { model: fluidsModel, renderer: fluidsRenderer, marker: '__labModule:fluids' };
