import type { Template } from '@centum/generators';
import { beatTemplates, dopplerTemplates } from './heard';
import { kindTemplates, lengthTemplates, progressiveTemplates, soundTemplates, stringTemplates } from './running';
import { pipeTemplates, reflectionTemplates, standingTemplates, stringHarmonicTemplates, superpositionTemplates } from './standing';

/**
 * Every XI-14 generator, in the order of the concepts. Four carry no cbse11 and sit only in the optional Entrance level: the two
 * loudspeakers (all three entrance tags) and the three on the Doppler effect (JEE Advanced alone).
 */
export const templates: Template[] = [
  ...kindTemplates,
  ...progressiveTemplates,
  ...lengthTemplates,
  ...stringTemplates,
  ...soundTemplates,
  ...superpositionTemplates,
  ...reflectionTemplates,
  ...standingTemplates,
  ...stringHarmonicTemplates,
  ...pipeTemplates,
  ...beatTemplates,
  ...dopplerTemplates,
];
