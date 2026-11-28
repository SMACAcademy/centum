import { capacitorRenderer } from '@centum/lab-render';
import { capacitorModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The potential and capacitance lab: potentials, equipotentials and work for point charges and a conductor, the parallel-plate capacitor with a dielectric and the battery on or off, and capacitors in series, in parallel, mixed and sharing charge; a lab spec's modes choose the view by their layers. */
export const capacitorLab: LabModule = { model: capacitorModel, renderer: capacitorRenderer, marker: '__labModule:capacitor' };
