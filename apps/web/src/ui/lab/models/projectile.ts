import { projectileRenderer } from '@centum/lab-render';
import { projectileModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The projectile lab: the flight with ghosts at equal times, the velocity and its components, and range and height against the launch angle; a lab spec's modes choose the view by their layers. */
export const projectileLab: LabModule = { model: projectileModel, renderer: projectileRenderer, marker: '__labModule:projectile' };
