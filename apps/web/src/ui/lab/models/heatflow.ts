import { heatflowRenderer } from '@centum/lab-render';
import { heatflowModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The expansion and heat transfer scenes of XI-10: three scales, a bar and a bimetallic strip, water near 4 °C, a rod, two slabs, a breeze, a glowing body and a cooling can; a lab spec's modes choose the view by their layers. */
export const heatflowLab: LabModule = { model: heatflowModel, renderer: heatflowRenderer, marker: '__labModule:heatflow' };
