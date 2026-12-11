import { semiconductorRenderer } from '@centum/lab-render';
import { semiconductorModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The semiconductor lab: energy bands, doping, the p–n junction, the diode's I–V curve and rectifiers (and further views a lab spec may leave out); a lab spec's modes choose the view by their layers. */
export const semiconductorLab: LabModule = { model: semiconductorModel, renderer: semiconductorRenderer, marker: '__labModule:semiconductor' };
