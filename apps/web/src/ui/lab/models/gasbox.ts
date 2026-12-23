import { gasboxRenderer } from '@centum/lab-render';
import { gasboxModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The box of gas of XI-12: pressure from the hits, one gas law at a time, and two gases together; a lab spec's modes choose the view by their layers. */
export const gasboxLab: LabModule = { model: gasboxModel, renderer: gasboxRenderer, marker: '__labModule:gasbox' };
