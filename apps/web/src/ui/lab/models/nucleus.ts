import { nucleusRenderer } from '@centum/lab-render';
import { nucleusModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The nucleus lab: size and density, mass defect and binding energy, the binding-energy curve, decay, and fission and fusion; a lab spec's modes choose the view by their layers. */
export const nucleusLab: LabModule = { model: nucleusModel, renderer: nucleusRenderer, marker: '__labModule:nucleus' };
