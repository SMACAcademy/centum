import type { AnySimulationModel } from '@centum/lab';
import type { AnySimulationRenderer } from '@centum/lab-render';

/** A lab's simulation: the pure model and the canvas renderer that draws it. */
export interface LabModule {
  model: AnySimulationModel;
  renderer: AnySimulationRenderer;
  /** '__labModule:<id>': lets the build find this lab's chunks and hold them to the per-lab budget (scripts/build-sw.mjs). */
  marker: string;
}

/**
 * Lab models by id, each loaded on demand with `import()`, so model and renderer code is a separate chunk that only a
 * lab screen downloads (plan 1C: each lab is lazy-loaded; Home never carries it).
 */
export const LAB_MODELS: Record<string, () => Promise<LabModule>> = {
  dccircuit: () => import('./models/dccircuit').then((m) => m.dccircuitLab),
  rayoptics: () => import('./models/rayoptics').then((m) => m.rayopticsLab),
  waveoptics: () => import('./models/waveoptics').then((m) => m.waveopticsLab),
  lorentz: () => import('./models/lorentz').then((m) => m.lorentzLab),
  magmatter: () => import('./models/magmatter').then((m) => m.magmatterLab),
  induction: () => import('./models/induction').then((m) => m.inductionLab),
  accircuit: () => import('./models/accircuit').then((m) => m.accircuitLab),
  efield: () => import('./models/efield').then((m) => m.efieldLab),
  capacitor: () => import('./models/capacitor').then((m) => m.capacitorLab),
  photoelectric: () => import('./models/photoelectric').then((m) => m.photoelectricLab),
  hydrogen: () => import('./models/hydrogen').then((m) => m.hydrogenLab),
  nucleus: () => import('./models/nucleus').then((m) => m.nucleusLab),
  semiconductor: () => import('./models/semiconductor').then((m) => m.semiconductorLab),
  projectile: () => import('./models/projectile').then((m) => m.projectileLab),
  relmotion: () => import('./models/relmotion').then((m) => m.relmotionLab),
  'vector-2d': () => import('./models/vector').then((m) => m.vectorLab),
  'kinematics-1d': () => import('./models/kinematics').then((m) => m.kinematicsLab),
  'forces-block': () => import('./models/forces').then((m) => m.forcesLab),
  pulleys: () => import('./models/pulleys').then((m) => m.pulleysLab),
  'energy-track': () => import('./models/energy').then((m) => m.energyLab),
  collisions: () => import('./models/collisions').then((m) => m.collisionsLab),
  cmass: () => import('./models/cmass').then((m) => m.cmassLab),
  rotation: () => import('./models/rotation').then((m) => m.rotationLab),
  rolling: () => import('./models/rolling').then((m) => m.rollingLab),
  orbits: () => import('./models/orbits').then((m) => m.orbitsLab),
  orbitfield: () => import('./models/orbitfield').then((m) => m.orbitFieldLab),
  materials: () => import('./models/materials').then((m) => m.materialsLab),
  moduli: () => import('./models/moduli').then((m) => m.moduliLab),
  fluids: () => import('./models/fluids').then((m) => m.fluidsLab),
  flow: () => import('./models/flow').then((m) => m.flowLab),
  thermal: () => import('./models/thermal').then((m) => m.thermalLab),
  heatflow: () => import('./models/heatflow').then((m) => m.heatflowLab),
  gasprocess: () => import('./models/gasprocess').then((m) => m.gasprocessLab),
  heatengine: () => import('./models/heatengine').then((m) => m.heatengineLab),
  gasbox: () => import('./models/gasbox').then((m) => m.gasboxLab),
  molecules: () => import('./models/molecules').then((m) => m.moleculesLab),
  spring: () => import('./models/spring').then((m) => m.springLab),
  pendulum: () => import('./models/pendulum').then((m) => m.pendulumLab),
  wave: () => import('./models/wave').then((m) => m.waveLab),
  sound: () => import('./models/sound').then((m) => m.soundLab),
};
