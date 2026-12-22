import type { Template } from '@centum/generators';
import { circularTemplates, relativeTemplates } from './circular';
import { motionTemplates } from './motion';
import { projectileTemplates } from './projectile';
import { vectorTemplates } from './vectors';

/** Every XI-3 generator, in syllabus order. The relative-velocity templates are the entrance extras. */
export const templates: Template[] = [...vectorTemplates, ...motionTemplates, ...projectileTemplates, ...circularTemplates, ...relativeTemplates];
