import { springRenderer } from '@centum/lab-render';
import { springModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The block on a spring of XI-13: its motion, the circle behind it, its energy, and two springs together; a lab spec's modes choose the view by their layers. */
export const springLab: LabModule = { model: springModel, renderer: springRenderer, marker: '__labModule:spring' };
