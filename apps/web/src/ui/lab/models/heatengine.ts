import { heatengineRenderer } from '@centum/lab-render';
import { heatengineModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The cycles of XI-11: a rectangle on the P–V diagram, the Carnot engine and the Carnot refrigerator; a lab spec's modes choose the view by their layers. */
export const heatengineLab: LabModule = { model: heatengineModel, renderer: heatengineRenderer, marker: '__labModule:heatengine' };
