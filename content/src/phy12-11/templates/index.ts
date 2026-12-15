import type { Template } from '@centum/generators';
import { einsteinTemplates } from './einstein';
import { emissionTemplates } from './emission';
import { entranceTemplates } from './entrance';
import type { GivenId } from './kit';
import { matterTemplates } from './matter';
import { photonTemplates } from './photon';
import { stoppingLineTemplates } from './stopping-line';

/** Every XII-11 generator, in syllabus order (plan 2D Task 4). The entrance file holds the JEE extras. */
export const templates: Template[] = [...emissionTemplates, ...einsteinTemplates, ...stoppingLineTemplates, ...photonTemplates, ...matterTemplates, ...entranceTemplates];

/**
 * The constants each generator's prompt states (modern-authoring: a prompt states each constant it expects the
 * learner to use). chapter.test.ts checks every generated prompt carries these lines word for word.
 */
export const CONSTANTS_USED: Record<string, GivenId[]> = {
  'phy12-11.electron-volt': ['e'],
  'phy12-11.stopping-from-kmax': ['e'],
  'phy12-11.kmax-from-stopping': ['e'],
  'phy12-11.saturation-current': ['h', 'c', 'e'],
  'phy12-11.photocurrent-change': [],
  'phy12-11.frequency-change': ['h', 'c', 'eV'],
  'phy12-11.threshold-frequency': ['h', 'eV'],
  'phy12-11.threshold-wavelength': ['h', 'c', 'eV'],
  'phy12-11.kmax-from-light': ['h', 'c', 'eV'],
  'phy12-11.stopping-potential': ['h', 'eV', 'e'],
  'phy12-11.emission-check': ['h', 'c', 'eV'],
  'phy12-11.max-speed': ['h', 'c', 'eV', 'me'],
  'phy12-11.work-function-from-stopping': ['h', 'c', 'eV'],
  'phy12-11.wavelength-for-stopping': ['h', 'c', 'eV'],
  'phy12-11.threshold-from-speed': ['h', 'me'],
  'phy12-11.planck-from-slope': ['e'],
  'phy12-11.two-readings': ['e'],
  'phy12-11.graph-stopping': ['e'],
  'phy12-11.photon-energy-frequency': ['h'],
  'phy12-11.photon-energy-wavelength': ['h', 'c', 'eV'],
  'phy12-11.photon-momentum': ['h'],
  'phy12-11.photon-rate': ['h', 'c'],
  'phy12-11.photon-wavelength': ['h', 'c', 'eV'],
  'phy12-11.photon-change': [],
  'phy12-11.debroglie-electron': ['h', 'me'],
  'phy12-11.debroglie-object': ['h'],
  'phy12-11.debroglie-speed': ['h', 'me'],
  'phy12-11.debroglie-voltage': ['h', 'me', 'e'],
  'phy12-11.debroglie-kinetic': ['h', 'me', 'eV'],
  'phy12-11.debroglie-ratio': [],
  'phy12-11.debroglie-change': [],
  'phy12-11.photon-electron-energy': ['h', 'c', 'me'],
  'phy12-11.light-force': ['c'],
  'phy12-11.speed-ratio-work-function': [],
};
