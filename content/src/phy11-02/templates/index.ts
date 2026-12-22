import type { Template } from '@centum/generators';
import { motionTemplates } from './motion';
import { relativeTemplates } from './relative';
import { uniformTemplates } from './uniform';

/** Every XI-2 generator, in syllabus order. The relative-velocity templates are the entrance extras. */
export const templates: Template[] = [...motionTemplates, ...uniformTemplates, ...relativeTemplates];
