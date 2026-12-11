import { hydrogenRenderer } from '@centum/lab-render';
import { hydrogenModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The Bohr atom lab: the energy levels and a jump between two, the orbits to scale, and the line the photon makes in the spectrum; a lab spec's modes choose the view by their layers. */
export const hydrogenLab: LabModule = { model: hydrogenModel, renderer: hydrogenRenderer, marker: '__labModule:hydrogen' };
