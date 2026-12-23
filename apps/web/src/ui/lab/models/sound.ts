import { soundRenderer } from '@centum/lab-render';
import { soundModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** Sound of XI-14: standing waves, the resonance tube, beats, and the Doppler effect; a lab spec's modes choose the view by their layers. */
export const soundLab: LabModule = { model: soundModel, renderer: soundRenderer, marker: '__labModule:sound' };
