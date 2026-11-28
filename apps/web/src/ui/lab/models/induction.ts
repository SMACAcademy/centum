import { inductionRenderer } from '@centum/lab-render';
import { inductionModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The induction lab: flux, a magnet and a coil, a rod on rails, eddy currents, self and mutual inductance and the AC generator; a lab spec's modes choose the view by their layers. */
export const inductionLab: LabModule = { model: inductionModel, renderer: inductionRenderer, marker: '__labModule:induction' };
