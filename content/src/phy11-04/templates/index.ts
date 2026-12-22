import type { Template } from '@centum/generators';
import { circularTemplates } from './circular';
import { forceTemplates } from './forces';
import { lawTemplates } from './laws';
import { systemTemplates } from './systems';

/** Every XI-4 generator, in syllabus order. The pseudo-force templates (in systems) are the JEE Advanced extras. */
export const templates: Template[] = [...lawTemplates, ...forceTemplates, ...circularTemplates, ...systemTemplates];
