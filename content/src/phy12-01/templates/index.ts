import type { Template } from '@centum/generators';
import { chargeTemplates } from './charges';
import { dipoleTemplates } from './dipole';
import { entranceTemplates } from './entrance';
import { fieldTemplates } from './fields';
import { gaussTemplates } from './gauss';

/** Every XII-1 generator, in syllabus order (plan 2C Task 4). */
export const templates: Template[] = [...chargeTemplates, ...fieldTemplates, ...dipoleTemplates, ...gaussTemplates, ...entranceTemplates] as Template[];
