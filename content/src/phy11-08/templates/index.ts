import type { Template } from '@centum/generators';
import { bulkTemplates, energyTemplates, poissonTemplates } from './bulk';
import { curveTemplates, hookeTemplates, strainTemplates, stressTemplates } from './stress';
import { shearTemplates, youngTemplates } from './young';

/**
 * Every XI-8 generator, in the order of the concepts. Elastic behaviour and the applications are qualitative and have
 * hand-written questions only. The entrance ones (natural-length, own-weight, lift-wire and shear-shift) carry no cbse11
 * and sit only in the optional Entrance level.
 */
export const templates: Template[] = [...stressTemplates, ...strainTemplates, ...hookeTemplates, ...curveTemplates, ...youngTemplates, ...shearTemplates, ...bulkTemplates, ...poissonTemplates, ...energyTemplates];
