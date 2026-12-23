import { orbitFieldRenderer } from '@centum/lab-render';
import { orbitFieldModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The Earth's gravity lab: g with height and depth, g with latitude, the field and force between two bodies, a weighing machine in free fall and the energy of an orbit; a lab spec's modes choose the view by their layers. */
export const orbitFieldLab: LabModule = { model: orbitFieldModel, renderer: orbitFieldRenderer, marker: '__labModule:orbitfield' };
