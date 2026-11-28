import { rayOpticsRenderer } from '@centum/lab-render';
import { rayOpticsModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The ray optics lab: mirrors, lenses, a flat boundary, a prism, the sky and the instruments; a lab spec's modes choose the view by their layers. */
export const rayopticsLab: LabModule = { model: rayOpticsModel, renderer: rayOpticsRenderer, marker: '__labModule:rayoptics' };
