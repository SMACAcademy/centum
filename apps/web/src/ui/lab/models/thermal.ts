import { thermalRenderer } from '@centum/lab-render';
import { thermalModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The heating scenes of XI-10: the heating curve of a substance, and a hot solid dropped into water; a lab spec's modes choose the view by their layers. */
export const thermalLab: LabModule = { model: thermalModel, renderer: thermalRenderer, marker: '__labModule:thermal' };
