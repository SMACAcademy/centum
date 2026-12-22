import { collisionsRenderer } from '@centum/lab-render';
import { collisionModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The collisions lab: two carts on a smooth track meeting head-on or one catching the other, with momentum and kinetic energy drawn before and after; the coefficient of restitution decides how elastic the collision is. */
export const collisionsLab: LabModule = { model: collisionModel, renderer: collisionsRenderer, marker: '__labModule:collisions' };
