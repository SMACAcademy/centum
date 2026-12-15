/**
 * The runtime helpers screens need, without the Zod schemas (plan 1D Task 2). The main entry re-exports all of
 * this and adds `chapterPackSchema`, `validatePack` and the rules, which pull in the lab schema; app and package
 * code that runs in the browser imports '@centum/content-schema/lite', so the schemas stay out of the app shell
 * (scripts/build-sw.mjs SHELL_FORBIDS fails the build if they come back).
 */
export * from './types';
export { genId, handwrittenIdPattern, isChapterId, levelId, parseGenId } from './ids';
export { parseRich, type RichSegment } from './rich';
export { BINDING_PEAK_A, BINDING_TABLE, bindingPerNucleon, curveParams, diodeForwardCurrent, drawsImage, isSceneFigure, levelsOf, sceneProblems, type SceneFigure, type SceneProblem } from './scenes';
