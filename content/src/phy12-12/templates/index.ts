import type { Template } from '@centum/generators';
import { energyTemplates } from './energy';
import { entranceTemplates } from './entrance';
import type { GivenId } from './kit';
import { levelTemplates } from './levels';
import { orbitTemplates } from './orbits';
import { rutherfordTemplates } from './rutherford';

/** Every XII-12 generator, in syllabus order (plan 2D Task 4). The entrance file holds the JEE and NEET extras. */
export const templates: Template[] = [...rutherfordTemplates, ...orbitTemplates, ...energyTemplates, ...levelTemplates, ...entranceTemplates];

/**
 * The constants and stated values each generator's prompt gives (modern-authoring: a prompt states each constant it
 * expects the learner to use, and a question built on −13.6/n² eV states it). chapter.test.ts checks every generated
 * prompt carries these lines word for word. `hydrogenic-ion` states its values inside its two forms' own sentences.
 */
export const CONSTANTS_USED: Record<string, GivenId[]> = {
  'phy12-12.closest-approach': ['k', 'e', 'MeV'],
  'phy12-12.closest-approach-change': [],
  'phy12-12.alpha-energy': ['k', 'e', 'MeV'],
  'phy12-12.orbit-radius': ['r1'],
  'phy12-12.orbit-number': ['r1'],
  'phy12-12.orbit-speed': ['v1'],
  'phy12-12.angular-momentum': ['h'],
  'phy12-12.radius-from-constants': ['h', 'me', 'e', 'eps0'],
  'phy12-12.speed-from-constants': ['h', 'e', 'eps0'],
  'phy12-12.bohr-change': [],
  'phy12-12.orbit-debroglie': ['r1'],
  'phy12-12.level-energy': ['En'],
  'phy12-12.kinetic-potential': [],
  'phy12-12.ionisation-energy': ['En'],
  'phy12-12.energy-from-constants': ['h', 'me', 'e', 'eps0'],
  'phy12-12.level-from-energy': ['En'],
  'phy12-12.excitation-energy': ['En'],
  'phy12-12.emitted-photon-energy': ['En', 'eV'],
  'phy12-12.transition-frequency': ['h', 'eV'],
  'phy12-12.line-count': [],
  'phy12-12.electron-impact': ['En'],
  'phy12-12.series-wavelength': ['R'],
  'phy12-12.series-limit': ['R'],
  'phy12-12.hydrogenic-ion': [],
  'phy12-12.series-region': [],
};
