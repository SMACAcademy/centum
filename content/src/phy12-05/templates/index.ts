import type { Template } from '@centum/generators';
import { dipoleTemplates } from './dipole';
import { lineTemplates } from './lines';
import { matterTemplates } from './matter';

/** Every XII-5 generator, in syllabus order (plan 2B Task 5). */
export const templates: Template[] = [...lineTemplates, ...dipoleTemplates, ...matterTemplates];
