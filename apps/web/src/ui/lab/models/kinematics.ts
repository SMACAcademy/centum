import { kinematicsRenderer } from '@centum/lab-render';
import { kinematicsModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The straight-line lab: a body on a track with ghosts at equal times, its x–t, v–t and a–t graphs drawn as it runs, the tangent and chord on x–t and the areas under v–t and a–t; a lab spec's modes choose the view by their layers and graphs. */
export const kinematicsLab: LabModule = { model: kinematicsModel, renderer: kinematicsRenderer, marker: '__labModule:kinematics-1d' };
