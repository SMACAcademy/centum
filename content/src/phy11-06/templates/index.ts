import type { Template } from '@centum/generators';
import { comTemplates } from './com';
import { entranceTemplates } from './entrance';
import { rigidTemplates } from './rigid';
import { conservationTemplates, torqueTemplates } from './torque';

/**
 * Every XI-6 generator, in the order of the concepts. The entrance ones (cm-hole, burst-range, child-jump, axis-parallel,
 * sheet-axis, and the JEE Advanced roll-ke and roll-speed) carry no cbse11 and sit only in the optional Entrance level.
 */
export const templates: Template[] = [...comTemplates, ...torqueTemplates, ...rigidTemplates, ...conservationTemplates, ...entranceTemplates];
