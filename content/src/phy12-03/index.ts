import type { ChapterPack, LevelSpec } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { cards } from './cards';
import { CH, chapter, concepts } from './concepts';
import { labs } from './lab';
import { lessons } from './lessons';
import { quickSheet } from './quick-sheet';
import { syllabus } from './syllabus';

/** XII-3 Current Electricity (plan 1C Tasks 9–11). Staged until its examiner signs it off. */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: a real cell', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.cell` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
];

export const pack: ChapterPack = {
  chapter,
  concepts,
  lessons,
  cards,
  handwritten: [],
  ladder,
  glossary: [
    { term: 'Drift velocity', definition: 'The small average velocity of free electrons along a conductor when a field acts on them.' },
    { term: 'Relaxation time', definition: 'The average time between successive collisions of a free electron, $\\tau$.' },
    { term: 'Mobility', definition: 'Drift speed per unit field, $\\mu = v_d/E$.' },
    { term: 'Emf', definition: 'The potential difference between a cell’s terminals when no current flows.' },
    { term: 'Internal resistance', definition: 'The resistance of the inside of a cell, $r$.' },
    { term: 'Ohmic', definition: 'Obeying $V = IR$ with a constant $R$.' },
    { term: 'Galvanometer', definition: 'A sensitive meter that detects small currents and their direction.' },
  ],
  labs,
  quickSheet,
  syllabus,
};

export const templates: Template[] = [];
