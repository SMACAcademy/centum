import type { Template } from '@centum/generators';
import { capacitorTemplates } from './capacitors';
import { energyTemplates } from './energy';
import { potentialTemplates } from './potential';

/** Every XII-2 generator, in syllabus order (plan 2C Task 4). */
export const templates: Template[] = [...potentialTemplates, ...energyTemplates, ...capacitorTemplates] as Template[];
