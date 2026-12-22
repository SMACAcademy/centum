import { relmotionRenderer } from '@centum/lab-render';
import { relmotionModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The relative- and circular-motion lab: free fall, two cars, a changing push, a river crossing, rain on a walker, a circle and a throw up a slope; a lab spec's modes choose the scene by their layers. */
export const relmotionLab: LabModule = { model: relmotionModel, renderer: relmotionRenderer, marker: '__labModule:relmotion' };
