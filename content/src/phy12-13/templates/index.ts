import type { Template } from '@centum/generators';
import { bindingEntrance, bindingTemplates } from './binding';
import type { GivenId } from './kit';
import { massEnergyTemplates } from './mass-energy';
import { reactionEntrance, reactionTemplates } from './reactions';
import { sizeTemplates } from './size';

/** Every XII-13 generator, in syllabus order (plan 2D Task 4); the entrance extras come last. */
export const templates: Template[] = [...sizeTemplates, ...massEnergyTemplates, ...bindingTemplates, ...reactionTemplates, ...bindingEntrance, ...reactionEntrance];

/**
 * The constants each generator's prompt states (modern-authoring: a prompt states each constant it expects the
 * learner to use). chapter.test.ts checks every generated prompt carries these lines word for word.
 */
export const CONSTANTS_USED: Record<string, GivenId[]> = {
  'phy12-13.radius-from-a': ['R0'],
  'phy12-13.radius-ratio': ['R0'],
  'phy12-13.mass-number-from-radius': ['R0'],
  'phy12-13.nuclear-density': ['R0', 'u'],
  'phy12-13.size-change': ['R0'],
  'phy12-13.mass-energy-joules': ['c'],
  'phy12-13.mass-from-power': ['c'],
  'phy12-13.defect-to-mev': ['uMeV'],
  'phy12-13.mass-defect': ['mH', 'mn'],
  'phy12-13.binding-energy': ['mH', 'mn', 'uMeV'],
  'phy12-13.binding-per-nucleon': ['mH', 'mn', 'uMeV'],
  'phy12-13.binding-nuclear-mass': ['mp', 'mn', 'uMeV'],
  'phy12-13.binding-joules': ['u', 'c'],
  'phy12-13.most-stable': [],
  'phy12-13.q-value': ['mn', 'uMeV'],
  'phy12-13.q-sign': ['mn', 'uMeV'],
  'phy12-13.fission-q': ['mn', 'uMeV'],
  'phy12-13.fission-estimate': [],
  'phy12-13.fusion-estimate': [],
  'phy12-13.releases-energy': [],
  'phy12-13.fuel-energy': ['NA', 'MeV'],
  'phy12-13.neutron-separation': ['mn', 'uMeV'],
  'phy12-13.decay-product': [],
};
