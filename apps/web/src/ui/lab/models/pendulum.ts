import { pendulumRenderer } from '@centum/lab-render';
import { pendulumModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The pendulum of XI-13: its swing, finding g with it, damping, resonance, and SHM in turning; a lab spec's modes choose the view by their layers. */
export const pendulumLab: LabModule = { model: pendulumModel, renderer: pendulumRenderer, marker: '__labModule:pendulum' };
