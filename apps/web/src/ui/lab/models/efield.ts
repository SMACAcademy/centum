import { efieldRenderer } from '@centum/lab-render';
import { efieldModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The electric-field lab: Coulomb forces and superposition, field lines and the field at a point, a dipole in a uniform field, flux and Gauss's law, the line, sheet and shell, and a charge fired between plates; a lab spec's modes choose the view by their layers. */
export const efieldLab: LabModule = { model: efieldModel, renderer: efieldRenderer, marker: '__labModule:efield' };
