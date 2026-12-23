import { gasprocessRenderer } from '@centum/lab-render';
import { gasprocessModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The gas scenes of XI-11: one process with its P–V diagram, isotherm beside adiabat, two bodies in contact, and slow beside free expansion; a lab spec's modes choose the view by their layers. */
export const gasprocessLab: LabModule = { model: gasprocessModel, renderer: gasprocessRenderer, marker: '__labModule:gasprocess' };
