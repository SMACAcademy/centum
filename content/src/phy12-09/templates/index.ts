import type { Template } from '@centum/generators';
import { microscopeTemplates, telescopeTemplates } from './instruments';
import { lensMakerTemplates, powerTemplates } from './lensmaker';
import { lensTemplates, surfaceTemplates } from './lenses';
import { mirrorTemplates } from './mirrors';
import { prismTemplates } from './prism';
import { refractionTemplates, tirTemplates } from './refraction';
import { systemTemplates } from './systems';

/** Every XII-9 generator, in syllabus order (plan 2A Task 4). */
export const templates: Template[] = [
  ...mirrorTemplates,
  ...refractionTemplates,
  ...tirTemplates,
  ...surfaceTemplates,
  ...lensTemplates,
  ...lensMakerTemplates,
  ...powerTemplates,
  ...prismTemplates,
  ...microscopeTemplates,
  ...telescopeTemplates,
  ...systemTemplates,
];
