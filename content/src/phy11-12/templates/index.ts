import type { Template } from '@centum/generators';
import { capacityTemplates, equipartitionTemplates, freedomTemplates, pathTemplates } from './energy';
import { lawTemplates, mixtureTemplates, molecularTemplates, stateTemplates } from './gas';
import { pressureTemplates, speedTemplates, temperatureTemplates } from './kinetic';

/**
 * Every XI-12 generator, in the order of the concepts. Three carry no cbse11 and sit only in the optional Entrance level: two
 * joined vessels and the heat capacity of a mixture (all three entrance tags), and the vibrating molecule (JEE Main and NEET).
 */
export const templates: Template[] = [
  ...molecularTemplates,
  ...lawTemplates,
  ...stateTemplates,
  ...mixtureTemplates,
  ...pressureTemplates,
  ...temperatureTemplates,
  ...speedTemplates,
  ...freedomTemplates,
  ...equipartitionTemplates,
  ...capacityTemplates,
  ...pathTemplates,
];
