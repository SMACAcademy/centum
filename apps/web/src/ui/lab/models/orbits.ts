import { orbitsRenderer } from '@centum/lab-render';
import { orbitsModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The orbits lab: a satellite thrown sideways, which falls back, circles, flies an ellipse or escapes, and an ellipse with Kepler's three laws; a lab spec's modes choose the view by their layers. */
export const orbitsLab: LabModule = { model: orbitsModel, renderer: orbitsRenderer, marker: '__labModule:orbits' };
