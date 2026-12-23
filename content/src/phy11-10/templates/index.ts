import type { Template } from '@centum/generators';
import { liquidTemplates, solidTemplates, stressTemplates } from './expansion';
import { capacityTemplates, latentTemplates, mixtureTemplates } from './heat';
import { gasTemplates, temperatureTemplates } from './temperature';
import { conductionTemplates, coolingTemplates, radiationTemplates } from './transfer';

/**
 * Every XI-10 generator, in the order of the concepts; convection has none, since the chapter treats it in words. The four on
 * radiation and the two on Newton's law of cooling carry jee-adv alone; the entrance forms (constant-gap, clock-loss,
 * constant-space and equivalent-conductivity) carry no cbse11. These ten sit only in the optional Entrance level.
 */
export const templates: Template[] = [
  ...temperatureTemplates,
  ...gasTemplates,
  ...solidTemplates,
  ...liquidTemplates,
  ...stressTemplates,
  ...capacityTemplates,
  ...mixtureTemplates,
  ...latentTemplates,
  ...conductionTemplates,
  ...radiationTemplates,
  ...coolingTemplates,
];
