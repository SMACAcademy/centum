import type { Template } from '@centum/generators';
import { satelliteEnergyTemplates } from './energy';
import { fieldTemplates, forceTemplates } from './force';
import { keplerTemplates, satelliteTemplates } from './orbit';
import { escapeTemplates, potentialTemplates } from './potential';

/**
 * Every XI-7 generator, in the order of the concepts. The entrance ones (density-g, depth-height, rise-height and the
 * JEE Advanced synchronous) carry no cbse11 and sit only in the optional Entrance level.
 */
export const templates: Template[] = [...keplerTemplates, ...forceTemplates, ...fieldTemplates, ...potentialTemplates, ...escapeTemplates, ...satelliteTemplates, ...satelliteEnergyTemplates];
