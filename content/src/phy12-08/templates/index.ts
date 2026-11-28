import type { Template } from '@centum/generators';
import { displacementTemplates } from './displacement';
import { energyTemplates } from './energy';
import { fieldTemplates } from './fields';
import { sourceTemplates } from './sources';
import { spectrumTemplates } from './spectrum';
import { speedTemplates } from './speed';

/** Every XII-8 generator, in syllabus order (plan 2A Task 4). */
export const templates: Template[] = [...displacementTemplates, ...sourceTemplates, ...fieldTemplates, ...speedTemplates, ...spectrumTemplates, ...energyTemplates];
