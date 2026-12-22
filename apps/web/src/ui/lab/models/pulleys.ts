import { pulleysRenderer } from '@centum/lab-render';
import { pulleysModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The connected-bodies lab: strings and pulleys (Atwood machine, block on a table, movable pulley), a scale in a lift, a bob in an accelerating car, a banked curve and a conical pendulum; a lab spec's modes choose the scene by their layers. */
export const pulleysLab: LabModule = { model: pulleysModel, renderer: pulleysRenderer, marker: '__labModule:pulleys' };
