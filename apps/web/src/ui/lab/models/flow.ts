import { flowRenderer } from '@centum/lab-render';
import { flowModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The fluid scenes of XI-9: a hydraulic lift, a Venturi tube, a leaking tank, a dragged plate, a falling ball, dye in a pipe, drops and bubbles, and capillary tubes; a lab spec's modes choose the view by their layers. */
export const flowLab: LabModule = { model: flowModel, renderer: flowRenderer, marker: '__labModule:flow' };
