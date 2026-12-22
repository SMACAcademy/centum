import { rotationRenderer } from '@centum/lab-render';
import { rotationModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The rotation lab: a body on an axle, turned by a force at a distance and an angle, with its torque, moment of inertia and angular acceleration, and bars comparing five shapes. */
export const rotationLab: LabModule = { model: rotationModel, renderer: rotationRenderer, marker: '__labModule:rotation' };
