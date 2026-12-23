import { moduliRenderer } from '@centum/lab-render';
import { moduliModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The elastic moduli lab: a squeezed cube, a sheared block, a wire that thins as it stretches, and the moduli of six materials compared; a lab spec's modes choose the view by their layers. */
export const moduliLab: LabModule = { model: moduliModel, renderer: moduliRenderer, marker: '__labModule:moduli' };
