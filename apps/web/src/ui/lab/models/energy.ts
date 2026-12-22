import { energyRenderer } from '@centum/lab-render';
import { energyModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The energy-on-a-slope lab: a block sent up a slope or let go on it, with bars for its kinetic and potential energy, the heat friction makes and the total, and the work of every force written beside it; a lab spec's modes choose the view by their layers. */
export const energyLab: LabModule = { model: energyModel, renderer: energyRenderer, marker: '__labModule:energy-track' };
