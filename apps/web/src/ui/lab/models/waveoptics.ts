import { waveOpticsRenderer } from '@centum/lab-render';
import { waveOpticsModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The wave optics lab: Huygens, the double and single slit, resolving power, polaroids, Brewster and thin films; a lab spec's modes choose the picture by their layers. */
export const waveopticsLab: LabModule = { model: waveOpticsModel, renderer: waveOpticsRenderer, marker: '__labModule:waveoptics' };
