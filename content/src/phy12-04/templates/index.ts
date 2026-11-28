import type { Template } from '@centum/generators';
import { coilTemplates } from './coil';
import { fieldTemplates } from './fields';
import { forceTemplates } from './force';
import { meterTemplates } from './meters';
import { motionTemplates } from './motion';
import { wireTemplates } from './wires';

/**
 * The XII-4 generators (plan 2B Task 5): forces on charges and currents, fields of currents, parallel currents,
 * coils, the galvanometer, and (Entrance) charge motion in B. Every `verify` re-solves with @centum/em-sim.
 */
export const templates: Template[] = [...forceTemplates, ...fieldTemplates, ...wireTemplates, ...coilTemplates, ...meterTemplates, ...motionTemplates];
