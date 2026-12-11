import { photoelectricRenderer } from '@centum/lab-render';
import { photoelectricModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The photoelectric lab: a photocell and its I–V graph, V₀ against ν, light as photons, and electron waves; a lab spec's modes choose the view by their layers. */
export const photoelectricLab: LabModule = { model: photoelectricModel, renderer: photoelectricRenderer, marker: '__labModule:photoelectric' };
