import type { Template } from '@centum/generators';
import { bernoulliTemplates, flowTemplates, useTemplates } from './flow';
import { buoyancyTemplates, pascalTemplates, pressureTemplates } from './statics';
import { capillaryTemplates, dropTemplates, tensionTemplates } from './surface';
import { criticalTemplates, stokesTemplates, viscosityTemplates } from './viscous';

/**
 * Every XI-9 generator, in the order of the concepts. The two on buoyancy carry jee-adv alone; the entrance forms
 * (jet-range, venturi, plate-slope, drop-split, bubble-ratio and level-difference) carry no cbse11. These eight sit only
 * in the optional Entrance level.
 */
export const templates: Template[] = [
  ...pressureTemplates,
  ...pascalTemplates,
  ...buoyancyTemplates,
  ...flowTemplates,
  ...bernoulliTemplates,
  ...useTemplates,
  ...viscosityTemplates,
  ...stokesTemplates,
  ...criticalTemplates,
  ...tensionTemplates,
  ...dropTemplates,
  ...capillaryTemplates,
];
