import type { Template } from '@centum/generators';
import { carnotTemplates, cycleTemplates, engineTemplates, reversibleTemplates, secondLawTemplates } from './cycles';
import { energyTemplates, equilibriumTemplates, firstLawTemplates, workTemplates } from './energy';
import { adiabaticTemplates, capacityTemplates, isothermalTemplates } from './processes';

/**
 * Every XI-11 generator, in the order of the concepts. Ten carry no cbse11 and sit only in the optional Entrance level: the
 * two on heat at a constant pressure or volume (all three entrance tags), and the bulk modulus of a gas, engines,
 * refrigerators and the Carnot engine (jee-adv alone).
 */
export const templates: Template[] = [
  ...equilibriumTemplates,
  ...energyTemplates,
  ...firstLawTemplates,
  ...workTemplates,
  ...isothermalTemplates,
  ...adiabaticTemplates,
  ...capacityTemplates,
  ...cycleTemplates,
  ...secondLawTemplates,
  ...reversibleTemplates,
  ...engineTemplates,
  ...carnotTemplates,
];
