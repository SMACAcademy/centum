import { materialsRenderer } from '@centum/lab-render';
import { materialsModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The wire lab: a wire under a hanging load beside its graph of load against extension, and the stress–strain curves of five materials; a lab spec's modes choose the view by their layers. */
export const materialsLab: LabModule = { model: materialsModel, renderer: materialsRenderer, marker: '__labModule:materials' };
