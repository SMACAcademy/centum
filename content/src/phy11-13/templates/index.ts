import type { Template } from '@centum/generators';
import { motionTemplates } from './motion';
import { springTemplates } from './spring';
import { swingTemplates } from './swing';

/**
 * Every XI-13 generator, in the order of the concepts. Six carry no cbse11 and sit only in the optional Entrance level: springs in
 * series and a piece of a spring (all three entrance tags), and the two on damped and driven swings and the two on bodies that turn
 * to and fro (JEE Advanced only).
 */
export const templates: Template[] = [...motionTemplates, ...springTemplates, ...swingTemplates];
