import { waveRenderer } from '@centum/lab-render';
import { waveModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** Waves of XI-14: a travelling wave, the speed on a string and in air, reflection, and two waves added; a lab spec's modes choose the view by their layers. */
export const waveLab: LabModule = { model: waveModel, renderer: waveRenderer, marker: '__labModule:wave' };
