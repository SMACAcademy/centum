import { lorentzRenderer } from '@centum/lab-render';
import { lorentzModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The moving-charges lab: a charge's orbit and helix, the velocity selector, the cyclotron, forces and torques on currents, the galvanometer and the fields of currents; a lab spec's modes choose the view by their layers. */
export const lorentzLab: LabModule = { model: lorentzModel, renderer: lorentzRenderer, marker: '__labModule:lorentz' };
