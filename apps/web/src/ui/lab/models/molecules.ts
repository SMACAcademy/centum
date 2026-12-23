import { moleculesRenderer } from '@centum/lab-render';
import { moleculesModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The single molecules of XI-12: their speeds, their degrees of freedom and their free path; a lab spec's modes choose the view by their layers. */
export const moleculesLab: LabModule = { model: moleculesModel, renderer: moleculesRenderer, marker: '__labModule:molecules' };
