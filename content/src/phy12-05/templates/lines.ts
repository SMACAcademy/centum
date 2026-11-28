import type { CommonError, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fieldOfLoop } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, NAMES, agrees, answerText, curvedFlux, mcq, n, numeric, readNumbers, show } from './kit';

/**
 * The bar magnet, its field lines, the equivalent solenoid and Gauss's law (concepts `bar-magnet`, `field-lines`,
 * `equivalent-solenoid`, `gauss-magnetism`). The first three are qualitative for CBSE, so these are MCQs. Gauss's
 * law is in CBSE scope; its flux numericals are checked by integrating B·dS over the curved surface numerically.
 */

// ── Field lines ──────────────────────────────────────────────────────────────────────────────────────────────────

const lineThings = {
  magnet: { what: 'a bar magnet', inside: 'the magnet', end: 'pole' },
  solenoid: { what: 'a current-carrying solenoid', inside: 'the solenoid', end: 'end' },
} as const;

function lineStatements(kind: keyof typeof lineThings) {
  const { inside, end } = lineThings[kind];
  return {
    right: [
      `They form closed loops: inside ${inside} they run from the S ${end} to the N ${end}.`,
      'Where they crowd closer together, the field is stronger.',
      'The tangent to a line at any point gives the direction of B there.',
      'No two of them ever cross.',
    ],
    wrong: [
      { value: `They begin at the N ${end} and end at the S ${end}, with none inside ${inside}.`, mistake: 'Drew the lines like electric field lines, starting and stopping', why: 'Magnetic field lines have no ends: they carry on through the inside and close on themselves.', misconceptionId: 'lines-start-at-n' },
      { value: `Inside ${inside} they run from the N ${end} to the S ${end}.`, mistake: 'Carried the outside direction through the inside', why: 'Outside, the lines go from N to S; to close the loop they come back from S to N inside.', misconceptionId: 'inside-n-to-s' },
      { value: 'Two of them can cross where the field is strong.', mistake: 'Let field lines cross', why: 'At a crossing B would point two ways at once, but B has one direction at each point.', misconceptionId: 'lines-cross' },
      { value: 'They show the direction of the force on a charge moving through the field.', mistake: 'Read them as lines of force', why: 'The magnetic force qv × B is at right angles to B, so it never points along the line.', misconceptionId: 'lines-of-force' },
      { value: 'Where they spread wide apart, the field is stronger.', mistake: 'Read the spacing the wrong way', why: 'The more lines cross a unit area, the stronger the field: crowded lines mean a strong field.', misconceptionId: 'density-meaning' },
    ] satisfies CommonError<string>[],
  };
}

export const fieldLines: Template<McqQuestion> = {
  id: `${CHAPTER}.field-lines`,
  chapterId: CHAPTER,
  conceptId: 'field-lines',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const kind = rng.pick(['magnet', 'solenoid'] as const);
    const { right, wrong } = lineStatements(kind);
    const correct = rng.pick(right);
    // One wrong statement, chosen at random, is the key mistake, so every misconception gets its turn.
    const keyAt = rng.int(0, wrong.length - 1);
    return mcq(rng, {
      prompt: `${rng.pick(NAMES)} sprinkles iron filings round ${lineThings[kind].what} to trace its magnetic field lines. Which statement about these field lines is correct?`,
      hints: ['Magnetic field lines have no beginning or end.', 'Think of what the tangent to a line and the crowding of the lines tell you.'],
      working: [{ title: 'Properties', text: 'Field lines are closed loops (S to N inside), the tangent gives the direction of B, crowding shows strength, and they never cross.' }],
      explanation: 'These properties come from B having one direction at each point and from there being no magnetic monopoles.',
      correct,
      errors: wrong.map((e, i) => (i === keyAt ? { ...e, key: true as const } : e)),
    });
  },
  verify: (q) => {
    const { right, wrong } = lineStatements(q.prompt.includes('solenoid') ? 'solenoid' : 'magnet');
    const others = q.options.filter((o) => o.id !== q.answer).map((o) => o.text);
    return right.includes(answerText(q)) && others.every((t) => wrong.some((w) => w.value === t));
  },
};

// ── The bar magnet ───────────────────────────────────────────────────────────────────────────────────────────────

const RIGHT_CUT = 'A weaker magnet with a N pole and a S pole of its own';
const RIGHT_TEST = 'An end of one bar repels an end of the other';
const RIGHT_FILINGS = 'Near its two ends';
const RIGHT_HUNG = 'Roughly north–south, with its N pole towards the geographic north';

export const barMagnet: Template<McqQuestion> = {
  id: `${CHAPTER}.bar-magnet`,
  chapterId: CHAPTER,
  conceptId: 'bar-magnet',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const who = rng.pick(NAMES);
    const scenario = rng.pick(['cut', 'test', 'filings', 'hung'] as const);
    if (scenario === 'cut') {
      const pieces = rng.pick([2, 3, 4]);
      const way = rng.pick(['across its length', 'along its length']);
      return mcq(rng, {
        prompt: `${who} cuts a bar magnet ${way} into ${pieces} equal pieces. What does each piece become?`,
        hints: ['Can a magnetic pole exist on its own?'],
        working: [{ title: 'No monopoles', text: 'Each piece is itself a magnet with both poles, weaker than the whole bar; however it is cut, no piece is a single pole.' }],
        explanation: 'Isolated magnetic poles do not exist: cutting a magnet only makes more, smaller magnets.',
        correct: RIGHT_CUT,
        errors: [
          pieces === 2
            ? { value: 'One piece is a N pole and the other a S pole', mistake: 'Thought cutting separates the poles', why: 'Each half is a complete magnet, with a N pole and a S pole.', misconceptionId: 'cut-isolates-pole', key: true }
            : { value: 'The end pieces are single poles, and the middle pieces are unmagnetised', mistake: 'Thought the poles stay at the old ends', why: 'Every piece, the middle ones too, is a complete magnet with both poles.', misconceptionId: 'cut-isolates-pole', key: true },
          { value: 'Plain unmagnetised iron: cutting destroys the magnetism', mistake: 'Thought cutting demagnetises', why: 'The atomic magnets in each piece stay lined up, so each piece stays a magnet.', misconceptionId: 'cut-demagnetises' },
          { value: 'A single magnetic pole, N or S, on its own', mistake: 'Expected an isolated pole', why: 'No isolated magnetic pole (monopole) has ever been found.', misconceptionId: 'monopole-exists' },
        ],
      });
    }
    if (scenario === 'test') {
      return mcq(rng, {
        prompt: `${who} has two iron bars that look exactly alike; at least one of them is a magnet. Which single observation shows that both bars are magnets?`,
        hints: ['A magnet attracts unmagnetised iron too. What can only happen between two magnets?'],
        working: [{ title: 'Repulsion', text: 'A magnet attracts plain iron, so attraction proves nothing about the second bar. Only two magnets can repel: like poles repel.' }],
        explanation: 'Repulsion is the sure test that both are magnets.',
        correct: RIGHT_TEST,
        errors: [
          { value: 'An end of one bar attracts an end of the other', mistake: 'Took attraction as proof', why: 'A magnet attracts unmagnetised iron as well, so attraction is no proof.', misconceptionId: 'attraction-proves-magnet', key: true },
          { value: 'Every end of one bar attracts every end of the other', mistake: 'Took attraction everywhere as proof', why: 'Attraction at every end is what a magnet and a plain iron bar give: it suggests one bar is not a magnet.', misconceptionId: 'attraction-proves-magnet' },
          { value: 'The bars cling together when touched end to end', mistake: 'Took clinging as proof', why: 'A magnet clings to plain iron too.', misconceptionId: 'attraction-proves-magnet' },
        ],
      });
    }
    if (scenario === 'filings') {
      return mcq(rng, {
        prompt: `${who} sprinkles iron filings on a sheet of card laid over a bar magnet. Where do the filings cluster most thickly?`,
        hints: ['Where are the field lines most crowded?'],
        working: [{ title: 'Poles', text: 'The field of a bar magnet is strongest near its two ends, its poles, and weakest at its middle.' }],
        explanation: 'Both poles are equally strong; the field is weakest half-way along.',
        correct: RIGHT_FILINGS,
        errors: [
          { value: 'Round its middle', mistake: 'Put the strongest field at the middle', why: 'The middle of a bar magnet is where its field is weakest.', misconceptionId: 'poles-at-middle', key: true },
          { value: 'Evenly all along it', mistake: 'Thought the field is uniform along the magnet', why: 'The field is concentrated at the poles.', misconceptionId: 'uniform-along' },
          { value: 'Only near its N pole', mistake: 'Thought the N pole is the stronger', why: 'The two poles of a magnet are equally strong.', misconceptionId: 'n-pole-stronger' },
        ],
      });
    }
    return mcq(rng, {
      prompt: `${who} hangs a bar magnet from a thread tied round its middle, well away from other magnets and iron, and lets it settle. How does it come to rest?`,
      hints: ['How is the N pole of a magnet named?'],
      working: [{ title: 'Naming', text: 'A freely hung magnet settles roughly north–south; the end that points to the geographic north is called its north (N) pole.' }],
      explanation: 'That is how the poles got their names, and how a compass works.',
      correct: RIGHT_HUNG,
      errors: [
        { value: 'Roughly north–south, with its N pole towards the geographic south', mistake: 'Swapped the naming', why: 'The N pole is defined as the end that points to the geographic north.', misconceptionId: 'pole-naming', key: true },
        { value: 'Roughly east–west', mistake: 'Expected no north–south setting', why: 'A freely hung magnet turns to lie roughly north–south.', misconceptionId: 'rests-anywhere' },
        { value: 'In whatever direction it was let go', mistake: 'Thought it does not turn', why: 'It turns until it lies roughly north–south.', misconceptionId: 'rests-anywhere' },
      ],
    });
  },
  verify: (q) => {
    const right = q.prompt.includes('cuts') ? RIGHT_CUT : q.prompt.includes('look exactly alike') ? RIGHT_TEST : q.prompt.includes('filings') ? RIGHT_FILINGS : RIGHT_HUNG;
    return answerText(q) === right;
  },
};

// ── The equivalent solenoid ──────────────────────────────────────────────────────────────────────────────────────

const LIKE_N = 'Like the N pole of a bar magnet';
const LIKE_S = 'Like the S pole of a bar magnet';
const RIGHT_SPLIT = 'A shorter magnet, with a N pole at one end and a S pole at the other';
const RIGHT_WHY = 'Its atoms hold circulating currents that act together like the turns of a solenoid';

export const solenoidEquivalent: Template<McqQuestion> = {
  id: `${CHAPTER}.solenoid-equivalent`,
  chapterId: CHAPTER,
  conceptId: 'equivalent-solenoid',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const who = rng.pick(NAMES);
    const scenario = rng.pick(['pole', 'pole', 'split', 'why'] as const);
    if (scenario === 'pole') {
      const end = rng.pick(['left', 'right']);
      const sense = rng.pick(['clockwise', 'anticlockwise']);
      const right = sense === 'anticlockwise' ? LIKE_N : LIKE_S;
      return mcq(rng, {
        prompt: `A current-carrying solenoid lies along a bench. Looking straight at its ${end} end, ${who} sees the (conventional) current go round ${sense}. How does that end behave?`,
        hints: ['Curl the fingers of your right hand the way the current goes: your thumb points along B inside, towards the N end.', 'Seen from a N end, the current goes anticlockwise.'],
        working: [{ title: 'Right-hand rule', text: `Seen from an end, an anticlockwise current makes B inside point out of that end, so it is a N pole; a clockwise current makes it a S pole. Here the current is ${sense}.` }],
        explanation: 'A solenoid’s field outside is like a bar magnet’s, with a N pole at one end and a S pole at the other.',
        correct: right,
        errors: [
          { value: right === LIKE_N ? LIKE_S : LIKE_N, mistake: 'Used the rule the wrong way round', why: 'Seen from a N end the current is anticlockwise; seen from a S end it is clockwise.', misconceptionId: 'solenoid-pole-rule', key: true },
          { value: 'Like both poles of a bar magnet at once', mistake: 'Put two poles at one end', why: 'Each end of a solenoid is one pole: N at one end, S at the other.', misconceptionId: 'pole-each-end' },
          { value: 'Like no pole at all: a solenoid has no poles', mistake: 'Thought a solenoid is not like a magnet', why: 'Its field lines leave one end and enter the other, just as with a bar magnet.', misconceptionId: 'solenoid-unlike-magnet' },
        ],
      });
    }
    if (scenario === 'split') {
      return mcq(rng, {
        prompt: `${who} splits a long current-carrying solenoid into two shorter solenoids, each still carrying the same current. What does each shorter solenoid behave like?`,
        hints: ['Cutting a solenoid is like cutting a bar magnet.'],
        working: [{ title: 'Two magnets', text: 'Each piece is still a solenoid, with field lines leaving one end and entering the other: a shorter, weaker magnet with both poles.' }],
        explanation: 'This matches what happens when a bar magnet is cut, which is one reason to picture a magnet as an equivalent solenoid.',
        correct: RIGHT_SPLIT,
        errors: [
          { value: 'One behaves as a N pole only, and the other as a S pole only', mistake: 'Thought splitting separates the poles', why: 'Each piece has both ends, so both poles.', misconceptionId: 'cut-solenoid-poles', key: true },
          { value: 'Neither behaves like a magnet any more', mistake: 'Thought only a long solenoid acts as a magnet', why: 'Any current-carrying solenoid acts as a magnet.', misconceptionId: 'solenoid-unlike-magnet' },
          { value: 'Each has a N pole at both of its ends', mistake: 'Gave one piece two like poles', why: 'The current goes round the same way along a piece, so its two ends are opposite poles.', misconceptionId: 'pole-each-end' },
        ],
      });
    }
    return mcq(rng, {
      prompt: 'Why is a bar magnet said to behave like a current-carrying solenoid?',
      hints: ['What did Ampère suggest is behind all magnetism?'],
      working: [{ title: 'Ampère’s hypothesis', text: 'Electrons circulating in the atoms are tiny current loops. Lined up in a magnet, they act like the turns of a solenoid, which is why the two fields look alike.' }],
      explanation: 'Iron filings and a compass needle show the same pattern round both.',
      correct: RIGHT_WHY,
      errors: [
        { value: 'It holds free magnetic charges at its two ends', mistake: 'Pictured free poles', why: 'There are no magnetic charges; the magnetism comes from circulating currents.', misconceptionId: 'magnet-free-poles', key: true },
        { value: 'It does not: the two have quite different fields', mistake: 'Missed the likeness', why: 'Their field lines, and the way they deflect a compass, are alike.', misconceptionId: 'solenoid-unlike-magnet' },
        { value: 'A steady current flows along the bar from one end to the other', mistake: 'Pictured the currents flowing along the bar', why: 'The atomic currents circulate round the axis, like turns; a current along the bar would give circles round it instead.', misconceptionId: 'magnet-no-currents' },
      ],
    });
  },
  verify: (q) => {
    if (q.prompt.includes('Looking straight at')) {
      // An independent check by Biot–Savart: em-sim's loop has I > 0 anticlockwise seen from +x, so B points along +x.
      const fromRight = q.prompt.includes('its right end');
      const anticlockwise = q.prompt.includes('round anticlockwise');
      const I = (anticlockwise ? 1 : -1) * (fromRight ? 1 : -1);
      const Bx = fieldOfLoop({ I, R: 0.02, x: 0 })[0];
      const outOfThatEnd = fromRight ? Bx > 0 : Bx < 0;
      return answerText(q) === (outOfThatEnd ? LIKE_N : LIKE_S);
    }
    return answerText(q) === (q.prompt.includes('splits') ? RIGHT_SPLIT : RIGHT_WHY);
  },
};

// ── Gauss's law ──────────────────────────────────────────────────────────────────────────────────────────────────

const SURFACES = ['encloses only the N pole of a bar magnet', 'encloses the whole of a bar magnet', 'encloses one end of a current-carrying solenoid', 'cuts through the middle of a bar magnet, enclosing its S half'];

export const gaussClosed: Template<McqQuestion> = {
  id: `${CHAPTER}.gauss-closed`,
  chapterId: CHAPTER,
  conceptId: 'gauss-magnetism',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const surface = rng.pick(SURFACES);
    const phi = rng.pick([0.4, 0.6, 0.8, 1.2, 1.5, 2.4, 3.0, 3.6]);
    return mcq(
      rng,
      {
        prompt: `A closed surface S ${surface}. A magnetic flux of ${n(phi)} mWb leaves S through one part of it. What is the net magnetic flux through the whole of S?`,
        hints: ['Do magnetic field lines ever start or stop?', 'Gauss’s law for magnetism is about closed surfaces.'],
        working: [
          { title: 'Law', text: 'Gauss’s law for magnetism: $\\sum \\vec B\\cdot\\Delta\\vec S = 0$ for any closed surface.' },
          { title: 'Why', text: `Every line that leaves S comes back in elsewhere, so ${n(phi)} mWb also enters through the rest of S.` },
          { title: 'Answer', text: 'Net flux = 0 mWb.' },
        ],
        explanation: 'There are no magnetic monopoles to act as sources or sinks of B, so the net flux through any closed surface is zero, whatever it encloses.',
        correct: '0 mWb',
        errors: [
          { value: `${n(phi)} mWb`, mistake: 'Counted the flux leaving as the net flux', why: 'The same flux comes back in through the rest of S.', misconceptionId: 'flux-out-of-n', key: true },
          { value: `${n(2 * phi)} mWb`, mistake: 'Added the inward flux as outward', why: 'Inward flux counts negative: +Φ − Φ = 0.', misconceptionId: 'inward-added' },
          { value: `−${n(phi)} mWb`, mistake: 'Counted only the flux coming back in', why: 'The net flux adds the outward and inward parts: +Φ − Φ = 0.', misconceptionId: 'one-part-only' },
        ],
      },
      { correct: 0, of: (t) => Number(t.replace('−', '-').split(' ')[0]) },
    );
  },
  verify: (q) => {
    const [phi] = readNumbers(q.prompt);
    return answerText(q) === '0 mWb' && q.options.some((o) => o.text === `${n(phi!)} mWb`);
  },
};

type Shape = 'hemisphere' | 'cone';
const describe = (shape: Shape, h: number) => (shape === 'hemisphere' ? 'a hemispherical bowl on it' : `a cone of height ${h} cm standing on it`);
/** Reads the shape and sizes back from a printed prompt: [r, h?, B, …] with lengths in cm. */
const readShape = (prompt: string) => {
  const nums = readNumbers(prompt);
  const shape: Shape = prompt.includes('cone') ? 'cone' : 'hemisphere';
  return shape === 'cone' ? { shape, r: nums[0]!, h: nums[1]!, rest: nums.slice(2) } : { shape, r: nums[0]!, h: 0, rest: nums.slice(1) };
};
/** The area of the curved part (the wrong area to use). */
const curvedArea = (shape: Shape, r: number, h: number) => (shape === 'hemisphere' ? 2 * Math.PI * r * r : Math.PI * r * Math.hypot(r, h));

export const gaussSurface: Template<NumericQuestion> = {
  id: `${CHAPTER}.gauss-surface`,
  chapterId: CHAPTER,
  conceptId: 'gauss-magnetism',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const shape = rng.pick(['hemisphere', 'cone'] as const);
    const rCm = rng.pick([4, 5, 6, 8, 10, 12, 15]);
    const hCm = rng.pick([6, 9, 12, 16, 20]);
    const B = rng.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8]);
    const r = rCm / 100;
    const flux = B * Math.PI * r * r * 1000;
    return numeric({
      prompt: `A closed surface is made of a flat circular disc of radius ${rCm} cm and ${describe(shape, hCm)}. It sits in a uniform magnetic field of ${n(B)} T directed at right angles to the disc. Find the size of the magnetic flux through the curved part of the surface.`,
      conventions: ['Give the size of the flux in mWb, to 3 significant figures.'],
      hints: ['The net flux through the whole closed surface is zero (Gauss’s law for magnetism).', 'So the curved part carries as much flux as the flat disc, the other way.'],
      working: [
        { title: 'Gauss’s law', text: '$\\Phi_{\\text{curved}} + \\Phi_{\\text{disc}} = 0$, so $|\\Phi_{\\text{curved}}| = |\\Phi_{\\text{disc}}| = B\\pi r^2$' },
        { title: 'Substitute', text: `$|\\Phi| = ${n(B)}\\,\\text{T}\\times\\pi\\times(${n(r)}\\,\\text{m})^2$` },
        { title: 'Answer', text: `$|\\Phi| = ${show(flux / 1000, 3).tex}$ Wb $= ${show(flux, 3).tex}$ mWb` },
      ],
      explanation: 'Every field line that crosses the disc also crosses the curved part, so the curved part needs no area of its own: only the disc’s πr² matters.',
      exact: flux,
      sig: 3,
      unit: 'mWb',
      errors: [
        { value: B * curvedArea(shape, r, hCm / 100) * 1000, mistake: 'Used the area of the curved part', why: 'The field is not at right angles to the curved part; Gauss’s law gives its flux from the disc, B·πr².', misconceptionId: 'area-wrong' },
        { value: 0, mistake: 'Took the flux through the curved part as zero', why: 'The net flux is zero; the curved part balances the disc, so its own flux is not zero.', misconceptionId: 'curved-zero' },
        { value: B * Math.PI * rCm * rCm * 1000, mistake: 'Put the radius in centimetres', why: 'Areas must be in m²: r = ' + n(r) + ' m.', misconceptionId: 'radius-cm' },
      ],
    });
  },
  verify: (q) => {
    const { shape, r, h, rest } = readShape(q.prompt);
    const B = rest[0]!;
    // The flux through the curved part itself, integrated numerically (no Gauss's law used).
    const flux = Math.abs(curvedFlux(shape, r / 100, h / 100, [0, 0, B])) * 1000;
    return agrees(q, flux);
  },
};

const TILTS = [
  [37, 0.8, 0.6],
  [53, 0.6, 0.8],
  [60, 0.5, 0.866],
] as const;

export const gaussTilted: Template<NumericQuestion> = {
  id: `${CHAPTER}.gauss-tilted`,
  chapterId: CHAPTER,
  conceptId: 'gauss-magnetism',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const shape = rng.pick(['hemisphere', 'cone'] as const);
    const rCm = rng.pick([5, 6, 8, 10, 12]);
    const hCm = rng.pick([8, 12, 15, 24]);
    const B = rng.pick([0.2, 0.25, 0.4, 0.5, 0.6]);
    const [theta, c, s] = rng.pick(TILTS);
    const into = rng.bool();
    const r = rCm / 100;
    const disc = (into ? -1 : 1) * B * Math.PI * r * r * c * 1000;
    const curved = -disc;
    return numeric({
      prompt: `A closed surface is made of a flat circular disc of radius ${rCm} cm and ${describe(shape, hCm)}. A uniform magnetic field of ${n(B)} T makes an angle of ${theta}° with the normal to the disc, and it ${into ? 'enters' : 'leaves'} the closed surface through the disc. Take cos ${theta}° = ${c} and sin ${theta}° = ${s}. Find the magnetic flux through the curved part of the surface.`,
      conventions: ['Take outward flux as positive: give the flux with its sign, in mWb, to 3 significant figures.'],
      hints: ['First find the flux through the flat disc: B·A·cos θ, with the sign for in or out.', 'Gauss’s law for magnetism: the two parts add up to zero.'],
      working: [
        { title: 'Disc', text: `$\\Phi_{\\text{disc}} = ${into ? '-' : '+'}B\\pi r^2\\cos\\theta = ${into ? '-' : '+'}${n(B)}\\times\\pi\\times(${n(r)})^2\\times${c} = ${show(disc, 3).tex}$ mWb (${into ? 'inward, so negative' : 'outward, so positive'})` },
        { title: 'Gauss’s law', text: '$\\Phi_{\\text{curved}} + \\Phi_{\\text{disc}} = 0$' },
        { title: 'Answer', text: `$\\Phi_{\\text{curved}} = ${show(curved, 3).tex}$ mWb` },
      ],
      explanation: `The lines that ${into ? 'enter through the disc must leave through the curved part' : 'leave through the disc must have entered through the curved part'}, so the two fluxes are equal and opposite.`,
      exact: curved,
      sig: 3,
      unit: 'mWb',
      errors: [
        { value: disc, mistake: 'Gave the curved part the disc’s sign', why: 'The curved part carries the same lines the other way, so its flux has the opposite sign.', misconceptionId: 'curved-flux-sign', key: true },
        { value: (curved / c) * s, mistake: 'Used sin θ', why: 'θ is measured from the normal to the disc, so the flux through the disc is BA cos θ.', misconceptionId: 'cos-sin' },
        { value: 0, mistake: 'Took the flux through the curved part as zero', why: 'Only the total over the closed surface is zero.', misconceptionId: 'curved-zero' },
        { value: Math.sign(curved) * B * curvedArea(shape, r, hCm / 100) * c * 1000, mistake: 'Used the area of the curved part', why: 'Gauss’s law gives the curved part’s flux from the disc’s, which uses πr².', misconceptionId: 'area-wrong' },
      ],
    });
  },
  verify: (q) => {
    const { shape, r, h, rest } = readShape(q.prompt);
    const [B, , , c] = rest;
    const into = q.prompt.includes('enters the closed surface');
    // The disc lies in z = 0 with the curved part above it, so its outward normal is −z: a field entering through
    // the disc points up (+z). Integrate the flux through the curved part directly.
    const Bz = (into ? 1 : -1) * B! * c!;
    const Bx = B! * Math.sqrt(1 - c! * c!);
    return agrees(q, curvedFlux(shape, r / 100, h / 100, [Bx, 0, Bz]) * 1000);
  },
};

export const lineTemplates = [fieldLines, barMagnet, solenoidEquivalent, gaussClosed, gaussSurface, gaussTilted] as Template[];
