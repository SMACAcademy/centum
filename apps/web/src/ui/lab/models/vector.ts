import { vectorRenderer } from '@centum/lab-render';
import { vectorModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The vector lab: a vector and its components, adding a second vector tip to tail or as a parallelogram, turned axes, a slope and a turning position vector; a lab spec's modes choose the view by their layers. */
export const vectorLab: LabModule = { model: vectorModel, renderer: vectorRenderer, marker: '__labModule:vector-2d' };
