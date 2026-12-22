import { rollingRenderer } from '@centum/lab-render';
import { rollingModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The rolling and equilibrium lab: a see-saw, moments of inertia about parallel and perpendicular axes, a race of rolling bodies down a slope and the velocities on a rolling wheel; a lab spec's modes choose the view by their layers. */
export const rollingLab: LabModule = { model: rollingModel, renderer: rollingRenderer, marker: '__labModule:rolling' };
