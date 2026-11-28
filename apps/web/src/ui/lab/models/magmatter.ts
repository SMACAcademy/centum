import { magMatterRenderer } from '@centum/lab-render';
import { magMatterModel } from '@centum/physics-models';
import type { LabModule } from '../registry';

/** The magnetism-and-matter lab: the bar magnet as a dipole, a magnet in a uniform field, the Earth's field, magnetic materials and hysteresis; a lab spec's modes choose the view by their layers. */
export const magmatterLab: LabModule = { model: magMatterModel, renderer: magMatterRenderer, marker: '__labModule:magmatter' };
