import type { Template } from '@centum/generators';
import { basicsTemplates } from './basics';
import { entranceTemplates } from './entrance';
import { lcrTemplates } from './lcr';
import { powerTemplates } from './power';
import { reactanceTemplates } from './reactance';
import { resonanceTemplates } from './resonance';
import { transformerTemplates } from './transformer';

/** Every XII-7 generator, in syllabus order (plan 2B Task 5). */
export const templates: Template[] = [
  ...basicsTemplates,
  ...reactanceTemplates,
  ...lcrTemplates,
  ...resonanceTemplates,
  ...powerTemplates,
  ...transformerTemplates,
  ...entranceTemplates,
];
