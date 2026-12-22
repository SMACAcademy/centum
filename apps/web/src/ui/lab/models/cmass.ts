import { cmassRenderer } from '@centum/lab-render';
import { cmassModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The centre-of-mass and energy scenes: two masses on a rod, a shell bursting in flight, two pucks meeting off-centre, a block on a spring and a ball in a vertical circle, all on one clock; a lab spec's modes choose the scene by their layers. */
export const cmassLab: LabModule = { model: cmassModel, renderer: cmassRenderer, marker: '__labModule:cmass' };
