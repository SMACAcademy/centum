import type { CommonError, McqQuestion } from '@centum/content-schema';
import { emfFromFlux } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, NAMES, chosen, dipoleFluxThroughDisc, loopCentreField, mcq } from './kit';

/**
 * Lenz's law (concept `lenz-law`): the sense of the induced current, with the viewpoint stated and the answer one of
 * fixed choices. Verify finds the sign of the emf with @centum/em-sim emfFromFlux on a signed flux (a numerical
 * dipole flux for the magnet, B × enclosed area for the loop), the positive way round being anticlockwise as seen
 * by the stated viewer, and the coil's own field (and so its near pole) by Biot–Savart (fieldOfLoop).
 */

type Sense = 'anticlockwise' | 'clockwise';
const other = (s: Sense): Sense => (s === 'anticlockwise' ? 'clockwise' : 'anticlockwise');
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

// ── A bar magnet and a coil ──────────────────────────────────────────────────────────────────────────────────────

const facePole = (s: Sense) => (s === 'anticlockwise' ? 'north' : 'south');
const magnetOption = (s: Sense, pole: 'north' | 'south') => `${cap(s)}; the near face of the coil becomes a ${pole} pole`;
const MAGNET_NONE = 'No current flows, so the near face of the coil has no pole';

const MOVES = [
  { text: 'The magnet is pushed towards the coil.', closer: true },
  { text: 'The magnet is pulled away from the coil.', closer: false },
  { text: 'The magnet is held fixed and the coil is moved towards it.', closer: true },
  { text: 'The magnet is held fixed and the coil is moved away from it.', closer: false },
] as const;

export const lenzMagnet: Template<McqQuestion> = {
  id: `${CHAPTER}.lenz-magnet`,
  chapterId: CHAPTER,
  conceptId: 'lenz-law',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const pole = rng.pick(['north', 'south'] as const);
    const move = rng.pick(MOVES);
    // Approaching, the near face repels (same pole as the one facing it); receding, it attracts (the opposite pole).
    const face = move.closer ? pole : pole === 'north' ? 'south' : 'north';
    const sense: Sense = face === 'north' ? 'anticlockwise' : 'clockwise';
    const errors: CommonError<string>[] = [
      move.closer
        ? { value: magnetOption(other(sense), facePole(other(sense))), mistake: 'Made the current help the change', why: 'The induced current opposes the change: a rising flux is pushed back, so the near face repels the approaching pole.', misconceptionId: 'lenz-aids-change', key: true }
        : { value: magnetOption(other(sense), facePole(other(sense))), mistake: 'Made the coil’s field oppose the magnet’s field', why: 'Lenz’s law opposes the change. The flux is falling, so the induced field acts along the magnet’s field, and the near face attracts the receding pole.', misconceptionId: 'lenz-opposes-field', key: true },
      { value: magnetOption(sense, facePole(other(sense))), mistake: 'Read the face’s pole with the rule reversed', why: 'Seen from a face, an anticlockwise current makes that face a north pole; a clockwise one, a south pole.', misconceptionId: 'face-rule-swapped' },
      { value: MAGNET_NONE, mistake: 'Expected a current only with the magnet inside the coil', why: 'The flux through the coil changes as soon as the distance changes, so a current flows while the motion lasts.', misconceptionId: 'needs-inside' },
    ];
    const who = rng.pick(NAMES);
    return mcq(rng, {
      prompt: `${who} sets a bar magnet on the axis of a closed circular coil, a little way outside it, with its ${pole} pole facing the coil. ${move.text} Seen from the side of the magnet, which way does the induced current flow in the coil, and what does the near face of the coil become?`,
      conventions: ['Current means conventional current.'],
      hints: ['Is the flux through the coil from the magnet rising or falling?', 'The induced current opposes that change: an approaching pole is repelled, a receding one attracted.'],
      working: [
        { title: 'Change', text: `The ${pole} pole gets ${move.closer ? 'closer to' : 'further from'} the coil, so the flux through the coil ${move.closer ? 'rises' : 'falls'}.` },
        { title: 'Lenz', text: `To oppose that, the near face must ${move.closer ? `repel the ${pole} pole: it becomes a ${face} pole` : `attract the ${pole} pole: it becomes a ${face} pole`}.` },
        { title: 'Sense', text: `Seen from that face, a ${face} pole needs a${sense === 'anticlockwise' ? 'n' : ''} ${sense} current.` },
      ],
      explanation: 'Only the relative motion matters: moving the coil towards a fixed magnet gives the same current as moving the magnet towards the coil. Either way work must be done against the opposing force, and it appears as heat in the coil.',
      correct: magnetOption(sense, face),
      errors,
    });
  },
  // Coil in the plane x = 0, the viewer and the magnet on +x. The positive way round is anticlockwise seen from +x,
  // so the area vector is +x; a north pole facing the coil means the magnet's moment points along −x.
  verify: (q) => {
    const pole = q.prompt.includes('north pole facing') ? 'north' : 'south';
    const closer = q.prompt.includes('towards');
    const a = 0.05;
    const d = (t: number) => 0.1 + (closer ? -0.2 : 0.2) * t;
    const flux = (t: number) => (pole === 'north' ? -1 : 1) * dipoleFluxThroughDisc(1, a, d(t));
    const emf = emfFromFlux(flux, 0);
    if (emf === 0) return chosen(q) === MAGNET_NONE;
    const sense: Sense = emf > 0 ? 'anticlockwise' : 'clockwise';
    // The coil's own field at its centre: along +x (out of its near face, towards the magnet) makes that face north.
    const face = loopCentreField(Math.sign(emf), a) > 0 ? 'north' : 'south';
    return chosen(q) === magnetOption(sense, face);
  },
};

// ── A loop in the plane of the page ──────────────────────────────────────────────────────────────────────────────

type Dir = 'into' | 'out of';
const flip = (d: Dir): Dir => (d === 'into' ? 'out of' : 'into');
const loopOption = (s: Sense, own: Dir) => `${cap(s)}; its own field inside the loop points ${own} the page`;
const LOOP_NONE = 'No current flows';

const EVENTS = [
  { id: 'rising', text: 'The field is increasing steadily while the loop is held still.', rises: true },
  { id: 'falling', text: 'The field is decreasing steadily while the loop is held still.', rises: false },
  { id: 'entering', text: 'The loop, partly inside the region of field, is pushed further into it at a steady speed.', rises: true },
  { id: 'leaving', text: 'The loop, partly inside the region of field, is pulled out of it at a steady speed.', rises: false },
] as const;

export const lenzLoop: Template<McqQuestion> = {
  id: `${CHAPTER}.lenz-loop`,
  chapterId: CHAPTER,
  conceptId: 'lenz-law',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const field = rng.pick(['into', 'out of'] as const);
    const event = rng.pick(EVENTS);
    // A rising flux is opposed by an induced field against the applied one; a falling flux by one along it.
    const own: Dir = event.rises ? flip(field) : field;
    // Seen from the front, an anticlockwise current makes a field out of the page inside the loop.
    const sense: Sense = own === 'out of' ? 'anticlockwise' : 'clockwise';
    const moving = event.id === 'entering' || event.id === 'leaving';
    const errors: CommonError<string>[] = [
      event.rises
        ? { value: loopOption(other(sense), flip(own)), mistake: 'Made the current help the change', why: 'The induced field opposes the rise of flux, so it points against the applied field.', misconceptionId: 'lenz-aids-change', key: true }
        : { value: loopOption(other(sense), flip(own)), mistake: 'Made the induced field oppose the applied field', why: 'The flux is falling, so the induced field points along the applied field to keep it up.', misconceptionId: 'lenz-opposes-field', key: true },
      { value: loopOption(sense, flip(own)), mistake: 'Took the field of the current with the grip rule reversed', why: 'Seen from the front, an anticlockwise current makes a field out of the page inside the loop; a clockwise one, into it.', misconceptionId: 'grip-rule-swapped' },
      moving
        ? { value: LOOP_NONE, mistake: 'Thought a uniform steady field cannot induce a current', why: 'As the loop crosses the edge of the field, the area inside the field changes, so the flux changes.', misconceptionId: 'uniform-no-induction' }
        : { value: LOOP_NONE, mistake: 'Expected a current only if something moves', why: 'A changing field changes the flux through a still loop, and that is enough.', misconceptionId: 'no-current-without-motion' },
    ];
    return mcq(rng, {
      prompt: `A square wire loop lies in the plane of the page, in a uniform magnetic field directed ${field} the page (${field === 'into' ? '⊗' : '⊙'}). ${event.text} As seen on the page, which way does the induced current flow in the loop, and which way does its own field point inside the loop?`,
      conventions: ['Current means conventional current.'],
      hints: [`Is the flux ${field} the page through the loop rising or falling?`, 'The induced field opposes the change; then use the right-hand grip rule for the sense of the current.'],
      working: [
        { title: 'Change', text: `The flux ${field} the page through the loop ${event.rises ? 'rises' : 'falls'}${moving ? ', because the area inside the field changes' : ''}.` },
        { title: 'Lenz', text: `The induced field inside the loop points ${own} the page, to ${event.rises ? 'oppose the rise' : 'make up the loss'}.` },
        { title: 'Sense', text: `A field ${own} the page inside the loop needs a${sense === 'anticlockwise' ? 'n' : ''} ${sense} current, as seen on the page.` },
      ],
      explanation: 'Lenz’s law fixes the induced field against the change of flux, not against the field itself: a falling flux is propped up, a rising one pushed back.',
      correct: loopOption(sense, own),
      errors,
    });
  },
  // The loop in the x–y plane, the viewer on +z. The positive way round is anticlockwise seen from +z (area vector
  // +z); a field out of the page is +z. The flux is B_z × (area inside the field).
  verify: (q) => {
    const field = q.prompt.includes('directed into the page') ? -1 : 1;
    const s = 0.1;
    const flux = q.prompt.includes('increasing')
      ? (t: number) => field * (0.2 + 0.5 * t) * s * s
      : q.prompt.includes('decreasing')
        ? (t: number) => field * (0.2 - 0.5 * t) * s * s
        : q.prompt.includes('further into')
          ? (t: number) => field * 0.2 * s * (s / 2 + 0.3 * t)
          : (t: number) => field * 0.2 * s * (s / 2 - 0.3 * t);
    const emf = emfFromFlux(flux, 0);
    if (emf === 0) return chosen(q) === LOOP_NONE;
    const sense: Sense = emf > 0 ? 'anticlockwise' : 'clockwise';
    // fieldOfLoop: a positive current, anticlockwise seen from the viewer, gives a field towards the viewer.
    const own: Dir = loopCentreField(Math.sign(emf), s / 2) > 0 ? 'out of' : 'into';
    return chosen(q) === loopOption(sense, own);
  },
};

export const lenzTemplates = [lenzMagnet, lenzLoop] as Template[];
