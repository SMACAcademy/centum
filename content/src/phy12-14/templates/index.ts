import type { Template } from '@centum/generators';
import { diodeTemplates } from './diode';
import { entranceTemplates } from './entrance';
import { rectifierTemplates } from './rectifier';

/** Every XII-14 generator, in syllabus order (plan 2D Task 4). The entrance file holds the JEE extras. */
export const templates: Template[] = [...diodeTemplates, ...rectifierTemplates, ...entranceTemplates];
