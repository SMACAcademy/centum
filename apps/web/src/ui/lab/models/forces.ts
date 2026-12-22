import { forcesRenderer } from '@centum/lab-render';
import { forcesModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The block-on-a-surface lab: a block pushed along a surface that tilts, with its free-body diagram (weight and its two parts, normal force, push, friction) drawn on it to one scale; a lab spec's modes choose the view by their layers. */
export const forcesLab: LabModule = { model: forcesModel, renderer: forcesRenderer, marker: '__labModule:forces-block' };
