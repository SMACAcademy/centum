import type { Template } from '@centum/generators';
import { energyTemplates } from './energy';
import { extraTemplates } from './extras';
import { faradayTemplates } from './faraday';
import { fluxTemplates } from './flux';
import { inductanceTemplates } from './inductance';
import { lenzTemplates } from './lenz';
import { motionalTemplates } from './motional';

/** Every XII-6 generator, in syllabus order (plan 2B Task 5). */
export const templates: Template[] = [...fluxTemplates, ...faradayTemplates, ...lenzTemplates, ...motionalTemplates, ...inductanceTemplates, ...energyTemplates, ...extraTemplates];
