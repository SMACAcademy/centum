import type { Template } from '@centum/generators';
import { circleTemplates } from './circle';
import { collisionTemplates } from './collisions';
import { energyTemplates } from './energy';
import { workTemplates } from './work';

/**
 * Every XI-5 generator, in syllabus order. The entrance-form ones (chain-pull, spring-friction, string-slack) carry no
 * cbse11 and sit only in the optional Entrance form level.
 */
export const templates: Template[] = [...workTemplates, ...energyTemplates, ...collisionTemplates, ...circleTemplates];
