import type { Template } from '@centum/generators';
import { fringePatternTemplates } from './fringe-pattern';
import { huygensTemplates } from './huygens';
import { polarisationTemplates } from './polarisation';
import { singleSlitTemplates } from './single-slit';
import { superpositionTemplates } from './superposition';
import { ydseTemplates } from './ydse';

/** Every XII-10 generator, in syllabus order (plan 2A Task 4). The polarisation file holds the entrance extras. */
export const templates: Template[] = [
  ...huygensTemplates,
  ...superpositionTemplates,
  ...ydseTemplates,
  ...fringePatternTemplates,
  ...singleSlitTemplates,
  ...polarisationTemplates,
];
