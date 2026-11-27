import type { Template } from '@centum/generators';
import { cellTemplates } from './cell';
import { combinationTemplates } from './combination';
import { currentTemplates } from './current';
import { driftTemplates } from './drift';
import { kirchhoffTemplates } from './kirchhoff';
import { ohmTemplates } from './ohm';
import { powerTemplates } from './power';
import { temperatureTemplates } from './temperature';
import { wheatstoneTemplates } from './wheatstone';

/** Every XII-3 generator, in syllabus order (plan 1C Task 10). */
export const templates: Template[] = [
  ...currentTemplates,
  ...ohmTemplates,
  ...driftTemplates,
  ...temperatureTemplates,
  ...powerTemplates,
  ...cellTemplates,
  ...combinationTemplates,
  ...kirchhoffTemplates,
  ...wheatstoneTemplates,
];
