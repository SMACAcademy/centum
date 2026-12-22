import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-4 Laws of Motion: 4 teaching blocks and one check per concept, with room for one lab block each when
 * the labs merge (docs/chapters/physics-11-04.md names the lab mode). The conservation of momentum, the greatest
 * speed on a level road and the greatest speed on a banked road are storyboards with marks on every marked step, and
 * each storyboard's marks equal its exam note's and its long answer's. Checked against the 2026-27 reprint, whose
 * wording, examples and figures are not used (ADR 0005). The pseudo-force lesson is the JEE Advanced extra.
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const check = (k: number, conceptId: string, q: CheckBody, exams: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet']): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: {
    id: `chk:${CH}:${String(k).padStart(2, '0')}`,
    templateId: null,
    chapterId: CH,
    conceptId,
    kind: 'mcq',
    difficulty: 'easy',
    learningStage: exams.includes('cbse11') ? 'foundation' : 'entrance',
    exams,
    marks: 1,
    ...q,
  },
});


const KICK: GraphFigure = {
  type: 'graph',
  xLabel: 't',
  yLabel: 'F',
  xUnit: 'ms',
  yUnit: 'N',
  x: [0, 12],
  y: [0, 900],
  gridStep: [1, 100],
  series: [{ label: 'Force of the boot', points: [[0, 0], [5, 800], [10, 0]], style: 'solid' }],
  ariaSummary: 'Force against time for a boot kicking a ball: the force rises in a straight line from 0 at t = 0 to 800 N at t = 5 ms, then falls in a straight line to 0 at t = 10 ms.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'force-inertia',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.forces`, mode: 'bare' },
      {
        type: 'text',
        md: 'A **force** is a push or a pull. Its job is to **change** how a body moves: to start it, stop it, speed it up, slow it down or turn it.\n\n- For centuries people believed, with Aristotle, that a body keeps moving only while something keeps pushing it.\n- Everyday motion seems to agree, because friction and air resistance quietly slow every moving thing down.\n- Remove those, and a moving body simply keeps going. Every body resists a change in its velocity; this property is its **inertia**, and its measure is the body’s **mass**.\n\n**Newton’s first law:** every body stays at rest, or in uniform motion in a straight line, unless a net external force acts on it.',
      },
      {
        type: 'why',
        md: '**Galileo’s two ramps.** Let a ball roll down one smooth ramp and up a second one facing it. It climbs to almost the height it started from, whatever the slope of the second ramp; on a gentler slope it simply rolls farther. Now lay the second ramp flat. The ball can never regain its height, so it should roll on for ever. What stops real balls is friction, an external force, not some natural tendency to rest.',
      },
      {
        type: 'example',
        title: 'Inertia every day',
        md: '- A bus pulls away suddenly: standing passengers fall backwards, because their bodies tend to stay at rest while their feet are carried forwards.\n- The same bus brakes hard: they lurch forwards, because their bodies keep moving.\n- A carpet is beaten with a stick: the carpet jerks away and the dust, staying where it was, falls out.\n- A loaded truck is harder to start and to stop than an empty one: more mass, more inertia.',
      },
      check(1, 'force-inertia', {
        prompt: 'A coin rests on a playing card placed over the mouth of an empty glass. The card is flicked away sideways, very quickly. What happens to the coin?',
        options: [
          { id: 'a', text: 'It drops into the glass, because its inertia keeps it where it was while the card shoots away.' },
          { id: 'b', text: 'It flies off sideways with the card, because the moving card carries it along.' },
          { id: 'c', text: 'It hangs in the air for a moment, because inertia is a force holding it up.' },
          { id: 'd', text: 'It flies off with the card, because a coin at rest has no inertia.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['During the very short flick, how much sideways force can the card give the coin?'],
        working: [{ title: 'Reason', text: 'Friction from the card acts on the coin only for an instant, too briefly to give it much sideways velocity. The coin stays nearly at rest, and once the card is gone, gravity pulls it down into the glass.' }],
        explanation: 'A body at rest tends to stay at rest: that is inertia of rest.',
        errors: [
          { value: 'b', mistake: 'Thought a moving support drags a body along', why: 'Only a force can change the coin’s velocity, and the card’s friction acts for a mere instant.', misconceptionId: 'force-along-velocity', key: true },
          { value: 'c', mistake: 'Took inertia as a force', why: 'Inertia is not a force; nothing holds the coin up once the card is gone, so gravity pulls it straight down.', misconceptionId: 'inertia-is-force' },
          { value: 'd', mistake: 'Thought only moving bodies have inertia', why: 'Every body has inertia, measured by its mass, whether it is moving or not.', misconceptionId: 'inertia-only-moving' },
        ],
      }),
      { type: 'exam', md: 'One- and two-mark items ask you to state the first law, to say what inertia is and what measures it (mass), and to explain an everyday event (a bus starting or braking, dust leaving a carpet, a cyclist coasting) by naming inertia of rest or of motion.' },
    ],
  },
  {
    conceptId: 'second-law',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.forces`, mode: 'push' },
      {
        type: 'text',
        md: 'The **momentum** of a body is $\\vec{p} = m\\vec{v}$, in kg m s⁻¹, pointing along its velocity. A fast cricket ball and a slow, heavy truck can both be hard to stop: momentum measures both mass and speed.\n\n**Newton’s second law:** the net external force on a body equals the rate of change of its momentum, $$\\vec{F} = \\dfrac{d\\vec{p}}{dt}.$$ For a body of fixed mass, $\\dfrac{d\\vec{p}}{dt} = m\\dfrac{d\\vec{v}}{dt}$, so $\\vec{F} = m\\vec{a}$. One **newton** is the net force that gives 1 kg an acceleration of 1 m s⁻²: 1 N = 1 kg m s⁻².',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 1500 kg car speeds up from 10 m/s to 25 m/s in 6 s on a straight road.\n\n$a = \\dfrac{25 - 10}{6} = 2.5$ m s⁻², so $F = ma = 1500\\times2.5 = 3750$ N.\n\nThe same answer comes from momentum: $\\dfrac{\\Delta p}{\\Delta t} = \\dfrac{1500\\times25 - 1500\\times10}{6} = 3750$ N.',
      },
      {
        type: 'why',
        md: '**Read the law carefully.**\n- It is the **net** force that counts: add every force on the body, with directions, before using $F = ma$.\n- It works along each axis on its own: $F_x = ma_x$ and $F_y = ma_y$.\n- A zero net force means a zero acceleration, not a zero velocity: a lift rising at a steady speed has its cable’s pull exactly balancing its weight. The first law is the special case $F = 0$ of the second.',
      },
      check(2, 'second-law', {
        prompt: 'A 0.5 kg trolley on a straight track speeds up steadily from 2 m/s to 8 m/s in 3 s. What net force acts on it?',
        options: [
          { id: 'a', text: '1 N' },
          { id: 'b', text: '1.33 N' },
          { id: 'c', text: '3 N' },
          { id: 'd', text: '2 N' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['F = m(v − u)/t.'],
        working: [{ title: 'Second law', text: '$F = \\dfrac{m(v - u)}{t} = \\dfrac{0.5\\times(8 - 2)}{3} = 1$ N.' }],
        explanation: 'The force is set by the change in velocity per second, times the mass.',
        errors: [
          { value: 'b', mistake: 'Used the final speed instead of the change in speed', why: '0.5 × 8/3 treats the trolley as starting from rest; it already had 2 m/s.', misconceptionId: 'u-dropped', key: true },
          { value: 'c', mistake: 'Gave the change in momentum', why: '0.5 × 6 = 3 N s is the impulse; divide by the 3 s.', misconceptionId: 'impulse-for-force' },
          { value: 'd', mistake: 'Gave the acceleration', why: '(8 − 2)/3 = 2 m s⁻² is the acceleration; multiply by the 0.5 kg mass.', misconceptionId: 'accel-for-force' },
        ],
      }),
      { type: 'exam', md: 'State the second law in terms of momentum and derive F = ma for a fixed mass (3 marks, with the definition of the newton). In numericals write F = ma or F = Δp/Δt, convert km/h to m/s, and use the net force.' },
    ],
  },
  {
    conceptId: 'impulse',
    blocks: [
      {
        type: 'text',
        md: 'When a bat hits a ball the force is huge and lasts only milliseconds, so it is hard to measure directly. What we can find is its **impulse**, $$J = F\\,\\Delta t = \\Delta p,$$ the change in momentum it causes, in N s. For a force that varies, the impulse is the **area under the force–time graph**, and the average force is $\\Delta p/\\Delta t$. For a ball that bounces straight back from u to v, the change in momentum is $m(u + v)$: it must be stopped and then sent back.',
      },
      { type: 'figure', figure: KICK },
      check(3, 'impulse', {
        prompt: 'The graph above shows the force of a boot on a football during a kick. What impulse does the boot give the ball?',
        options: [
          { id: 'a', text: '4 N s' },
          { id: 'b', text: '8 N s' },
          { id: 'c', text: '4000 N s' },
          { id: 'd', text: '800 N s' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Impulse is the area under the F–t graph: here a triangle. Change ms to s.'],
        working: [{ title: 'Area', text: '$J = \\tfrac{1}{2}\\times0.010\\ \\text{s}\\times800\\ \\text{N} = 4$ N s.' }],
        explanation: 'The area under a force–time graph is the impulse, the change in momentum.',
        errors: [
          { value: 'b', mistake: 'Multiplied the peak force by the whole time', why: 'The force is 800 N only at one instant; the area is a triangle, half of 800 × 0.010.', misconceptionId: 'peak-times-time', key: true },
          { value: 'c', mistake: 'Left the time in milliseconds', why: '10 ms = 0.010 s.', misconceptionId: 'unit-slip' },
          { value: 'd', mistake: 'Gave the peak force', why: '800 N is a force; the impulse is force × time, in N s.', misconceptionId: 'force-for-impulse' },
        ],
      }),
      {
        type: 'why',
        md: '**Why we draw the hands back when catching.** To stop a 0.4 kg ball moving at 15 m/s, the hands must take away $\\Delta p = 6$ N s, however they do it.\n- Stopped in 0.05 s, the average force is $6/0.05 = 120$ N.\n- Drawn back so that it stops in 0.3 s, the force is only $6/0.3 = 20$ N.\n\nThe same idea is at work in crumple zones and air bags in cars, the sand pit at a long-jump track, and the bent knees of a person landing from a jump.',
      },
      { type: 'exam', md: 'Define impulse and give its unit (N s); show that it equals the change in momentum (from F = Δp/Δt). Two-mark items explain catching, air bags or sand pits: the same Δp spread over a longer Δt means a smaller force. With a bounce, give the two velocities opposite signs.' },
    ],
  },
  {
    conceptId: 'third-law',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.forces`, mode: 'push' },
      {
        type: 'text',
        md: '**Newton’s third law:** to every action there is an equal and opposite reaction. If body A exerts a force on body B, then B exerts on A a force of the same size in the opposite direction, at the same instant.\n\n- The two forces act on **different** bodies.\n- They are of the **same kind**: both gravitational, both contact pushes, both tensions.\n- Neither comes first; “action” and “reaction” are just names for the two halves of one interaction.',
      },
      {
        type: 'table',
        caption: 'Action–reaction pairs',
        head: ['Force on one body', 'Its pair, on the other body'],
        rows: [
          ['the Earth pulls an apple down', 'the apple pulls the Earth up'],
          ['a foot pushes the ground backwards', 'the ground pushes the foot forwards'],
          ['a rocket pushes its exhaust gases down', 'the gases push the rocket up'],
          ['a vase presses down on a table', 'the table pushes the vase up'],
        ],
      },
      {
        type: 'why',
        md: '**Why the pair never cancels.** Forces cancel only when they act on the same body. A horse pulls a cart forwards and the cart pulls the horse back equally, yet they move: the cart accelerates because the horse’s pull on it is more than the friction on its wheels, and the horse accelerates because the ground’s forward push on its hooves is more than the cart’s pull back. Equal forces on unequal masses give unequal accelerations, which is why a falling apple, not the Earth, does the visible moving.',
      },
      check(4, 'third-law', {
        prompt: 'Two skaters, of 60 kg and 40 kg, stand on smooth ice and push each other apart. The 40 kg skater feels a push of 120 N. What push does the 60 kg skater feel?',
        options: [
          { id: 'a', text: '120 N' },
          { id: 'b', text: '180 N' },
          { id: 'c', text: '0 N, because the two pushes cancel' },
          { id: 'd', text: 'It depends on which skater pushed first' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The two pushes are an action–reaction pair.'],
        working: [{ title: 'Third law', text: 'The pushes are equal in size and opposite in direction: 120 N each. The 40 kg skater gets the larger acceleration (3 m s⁻² against 2 m s⁻²).' }],
        explanation: 'Equal forces, unequal masses, unequal accelerations.',
        errors: [
          { value: 'b', mistake: 'Gave the heavier skater the larger force', why: 'The forces of a pair are always equal; only the accelerations differ.', misconceptionId: 'bigger-pushes-harder', key: true },
          { value: 'c', mistake: 'Cancelled the pair', why: 'The pushes act on different skaters, so they cannot cancel; both skaters move off.', misconceptionId: 'pairs-cancel' },
          { value: 'd', mistake: 'Thought the reaction comes later', why: 'The two forces of a pair act at the same instant, whoever starts the push.', misconceptionId: 'reaction-later' },
        ],
      }),
      { type: 'exam', md: 'State the third law and name the pair in an everyday case (walking, swimming, a rocket, a gun’s recoil). A common one-mark trap: the weight of a vase and the table’s push on it are not a third-law pair, since both act on the vase.' },
    ],
  },
  {
    conceptId: 'momentum-conservation',
    blocks: [
      {
        type: 'text',
        md: 'When bodies push or pull only on each other, with no net external force, their **total momentum stays the same**. This law is used in:\n- the **recoil** of a gun: $0 = mv - MV$, so $V = mv/M$, small because M is large;\n- a body thrown from a boat or by a skater on ice;\n- an **explosion** of a body at rest: the pieces’ momenta add to zero;\n- two bodies that **collide and stick**: $m_1u_1 + m_2u_2 = (m_1 + m_2)v$, with velocities taken with their signs.',
      },
      {
        type: 'storyboard',
        id: 'sb-momentum',
        title: 'The conservation of momentum from the second and third laws',
        steps: [
          { md: '**Set-up**: two balls A and B collide. During the short contact time Δt each feels only the other’s push; no net external force acts.', changed: ['A', 'B', 'Δt'] },
          { md: '**Second law**: the force on A is $\\vec{F}_{AB} = \\dfrac{\\Delta\\vec{p}_A}{\\Delta t}$ and the force on B is $\\vec{F}_{BA} = \\dfrac{\\Delta\\vec{p}_B}{\\Delta t}$.', changed: ['F = Δp/Δt'], marks: 1 },
          { md: '**Third law**: $\\vec{F}_{AB} = -\\vec{F}_{BA}$, so $\\dfrac{\\Delta\\vec{p}_A}{\\Delta t} = -\\dfrac{\\Delta\\vec{p}_B}{\\Delta t}$; both act for the same Δt, so $\\Delta\\vec{p}_A = -\\Delta\\vec{p}_B$.', changed: ['F_AB = −F_BA'], marks: 1 },
          { md: '**Conclusion**: $\\Delta\\vec{p}_A + \\Delta\\vec{p}_B = 0$, so $\\vec{p}_A + \\vec{p}_B$ after the collision equals its value before: the total momentum is conserved.', changed: ['p_A + p_B constant'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 2 kg toy cannon stands on a smooth floor and fires a 50 g ball horizontally at 20 m/s.\n\nBefore: total momentum 0. After: $0.050\\times20 + 2\\times V = 0$, so $V = -0.5$ m/s. The cannon recoils at 0.5 m/s, opposite to the ball.',
      },
      check(5, 'momentum-conservation', {
        prompt: 'Trolleys of 2 kg and 3 kg are held together at rest on a smooth track with a compressed spring between them, then let go. The 3 kg trolley moves off at 2 m/s. How fast does the 2 kg trolley move?',
        options: [
          { id: 'a', text: '3 m/s, the other way' },
          { id: 'b', text: '1.33 m/s, the other way' },
          { id: 'c', text: '2 m/s, the other way' },
          { id: 'd', text: '0 m/s: it stays put, since no outside force acts' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The total momentum is zero before and after.'],
        working: [{ title: 'Conservation', text: '$0 = 3\\times2 + 2\\times v$, so $v = -3$ m/s: 3 m/s the other way.' }],
        explanation: 'The lighter trolley moves faster, in the ratio of the masses.',
        errors: [
          { value: 'b', mistake: 'Inverted the mass ratio', why: '2 × 2/3 gives the lighter trolley the smaller speed; equal momenta need 2v = 3 × 2.', misconceptionId: 'recoil-ratio', key: true },
          { value: 'c', mistake: 'Gave both trolleys the same speed', why: 'The momenta are equal in size, not the speeds.', misconceptionId: 'same-speed' },
          { value: 'd', mistake: 'Thought nothing moves without an outside force', why: 'The spring pushes both trolleys; with no outside force, the total momentum stays zero, so they move off in opposite directions.', misconceptionId: 'no-recoil' },
        ],
      }),
      { type: 'exam', md: 'The derivation from the second and third laws is a 3-mark item: one mark each for the second law on each body, the third law with the same Δt, and the conclusion. Recoil and coupling numericals need a stated positive direction and signed velocities.' },
    ],
  },
  {
    conceptId: 'equilibrium',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.strings`, mode: 'strings' },
      {
        type: 'text',
        md: 'A particle is in **equilibrium** when the net force on it is zero: $$\\vec{F}_1 + \\vec{F}_2 + \\vec{F}_3 + \\dots = 0,\\qquad\\text{so}\\qquad \\sum F_x = 0,\\quad \\sum F_y = 0.$$ Zero net force means zero acceleration, so the particle is at rest **or** moving at a constant velocity. To use it, resolve every force into components along two perpendicular axes and set each sum to zero.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 40 N lamp hangs from two equal cords, each at 60° to the vertical. The horizontal parts $T\\sin60^\\circ$ cancel. Vertically, $2T\\cos60^\\circ = 40$, and with $\\cos60^\\circ = 0.5$, $T = 40$ N. Each cord pulls as hard as the whole weight, because the cords slant so much.',
      },
      {
        type: 'why',
        md: '**The closed triangle.** For three concurrent forces in equilibrium, each one is equal and opposite to the resultant of the other two. Drawn head to tail, the three arrows close into a triangle. This is also why a heavy load can never be held by a perfectly horizontal string: the string would have no upward part, so its tension would have to be infinite.',
      },
      check(6, 'equilibrium', {
        prompt: 'A 30 N bird feeder hangs at rest from two equal strings, each at 45° to the vertical. Take cos 45° = 0.707. What is the tension in each string?',
        options: [
          { id: 'a', text: '21.2 N' },
          { id: 'b', text: '15 N' },
          { id: 'c', text: '42.4 N' },
          { id: 'd', text: '10.6 N' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['2T cos θ = W.'],
        working: [{ title: 'Vertical balance', text: '$T = \\dfrac{W}{2\\cos45^\\circ} = \\dfrac{30}{2\\times0.707} = 21.2$ N.' }],
        explanation: 'Only the vertical part of each tension holds the weight up, so the tension is more than half the weight.',
        errors: [
          { value: 'b', mistake: 'Shared the weight equally as if the strings were vertical', why: 'Each string pulls at 45°, so only T cos 45° of it is upwards.', misconceptionId: 'angle-ignored', key: true },
          { value: 'c', mistake: 'Let one string hold the whole weight', why: 'Two strings share it: 2T cos θ = W.', misconceptionId: 'one-string' },
          { value: 'd', mistake: 'Multiplied by cos θ instead of dividing', why: 'T cos θ = W/2, so T = W/(2 cos θ).', misconceptionId: 'cos-multiplied' },
        ],
      }),
      { type: 'exam', md: 'State the condition for equilibrium of a particle in vector and component form (2 marks). In numericals, draw the forces, choose axes, write ΣFx = 0 and ΣFy = 0, and use the trigonometric values the question gives.' },
    ],
  },
  {
    conceptId: 'common-forces',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.forces`, mode: 'slope' },
      {
        type: 'text',
        md: 'Of the forces in everyday mechanics, only **gravity** acts at a distance: it pulls each body down with its **weight** $mg$. All the others are **contact forces**, the push and pull of touching surfaces and strings.\n- A surface pushes at right angles to itself with the **normal force** N, and along itself with **friction**.\n- A string pulls along its length with a **tension** T; a light string pulls with the same tension all along, even over a smooth, light pulley.\n- A stretched or squashed spring pulls or pushes back with $F = -kx$.',
      },
      {
        type: 'table',
        caption: 'The common forces',
        head: ['Force', 'Direction', 'Size'],
        rows: [
          ['Weight', 'vertically down', 'mg'],
          ['Normal force', 'at right angles to the surface, pushing away', 'whatever stops the body sinking in'],
          ['Tension', 'along the string, pulling', 'the same all along a light string'],
          ['Spring force', 'back towards the natural length', 'kx'],
        ],
      },
      {
        type: 'example',
        title: 'Worked example: a ramp',
        md: 'A 10 kg crate rests on a ramp at 30°. Its weight is $10\\times9.8 = 98$ N. Split along and across the ramp (sin 30° = 0.5, cos 30° = 0.866):\n- along the ramp, down the slope: $mg\\sin30^\\circ = 49$ N;\n- into the ramp: $mg\\cos30^\\circ = 84.9$ N, so the normal force is 84.9 N, **less** than the weight.',
      },
      check(7, 'common-forces', {
        prompt: 'A 4 kg block rests on a level table, and a hand presses straight down on top of it with a force of 20 N. Take g = 9.8 m/s². What is the normal force of the table on the block?',
        options: [
          { id: 'a', text: '59.2 N' },
          { id: 'b', text: '39.2 N' },
          { id: 'c', text: '19.2 N' },
          { id: 'd', text: '24 N' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Vertically the block is in equilibrium: the normal force balances everything pushing down.'],
        working: [{ title: 'Balance', text: '$N = mg + 20 = 4\\times9.8 + 20 = 59.2$ N.' }],
        explanation: 'The normal force is whatever the surface must supply; it equals the weight only in the simplest case.',
        errors: [
          { value: 'b', mistake: 'Took the normal force as the weight', why: 'The hand pushes down too, so the table must push up harder.', misconceptionId: 'normal-is-weight', key: true },
          { value: 'c', mistake: 'Subtracted the push', why: 'The hand pushes down, the same way as the weight, so the two add.', misconceptionId: 'push-subtracted' },
          { value: 'd', mistake: 'Used the mass instead of the weight', why: 'The weight is 4 × 9.8 = 39.2 N, not 4.', misconceptionId: 'mass-for-weight' },
        ],
      }),
      { type: 'exam', md: 'Name and draw the forces on a body (a free-body diagram earns a mark of its own). On a ramp, resolve the weight into mg sin θ down the slope and mg cos θ into it, and never take the normal force as mg without checking.' },
    ],
  },
  {
    conceptId: 'friction',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.forces`, mode: 'push' },
      {
        type: 'text',
        md: '**Static friction** acts between surfaces that are not sliding. It is self-adjusting: push a heavy box gently and friction matches the push exactly, so the box stays put. It can grow only up to a **limiting** value $f_{\\max} = \\mu_s N$. Push harder and the box slides; then **kinetic friction** $f_k = \\mu_k N$ acts, usually smaller than the limit ($\\mu_k < \\mu_s$) and nearly independent of the speed.\n\n**Laws of friction:** limiting and kinetic friction are proportional to the normal force, are independent of the area of contact, and depend on the nature of the two surfaces.',
      },
      {
        type: 'table',
        caption: 'Kinds of friction',
        head: ['Kind', 'When', 'Size'],
        rows: [
          ['Static', 'no sliding', 'from 0 up to μs N, matching the applied force'],
          ['Limiting', 'just about to slide', 'μs N'],
          ['Kinetic', 'sliding', 'μk N, usually less than μs N'],
          ['Rolling', 'rolling without slipping', 'much smaller than sliding friction'],
        ],
      },
      {
        type: 'why',
        md: '**The angle of repose.** Tilt a plank slowly with a block on it. The pull down the slope, $mg\\sin\\theta$, grows; the limiting friction, $\\mu_s mg\\cos\\theta$, shrinks. The block just slides when they are equal: $\\tan\\theta = \\mu_s$.\n\n**Less friction, and more.** Wheels and ball bearings turn sliding into rolling, whose friction is far smaller; oil and grease (lubricants) keep surfaces apart and cut friction further. Yet friction is often needed: walking (the ground pushes the foot forwards), braking and turning a car all rely on it.',
      },
      check(8, 'friction', {
        prompt: 'A 10 kg box rests on a level floor. The coefficient of static friction is 0.5 and that of kinetic friction is 0.2. A horizontal push of 30 N acts on the box. Take g = 9.8 m/s². What is the frictional force on the box?',
        options: [
          { id: 'a', text: '30 N' },
          { id: 'b', text: '49 N' },
          { id: 'c', text: '19.6 N' },
          { id: 'd', text: '0 N' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Find the limit μs mg first, then compare it with the push.'],
        working: [{ title: 'Compare', text: 'Limit $= 0.5\\times10\\times9.8 = 49$ N. The push of 30 N is less, so the box stays at rest and static friction is 30 N.' }],
        explanation: 'Static friction is only as large as it needs to be.',
        errors: [
          { value: 'b', mistake: 'Gave the limiting friction', why: 'Friction reaches 49 N only when the box is about to slide; here it just matches the 30 N push.', misconceptionId: 'static-always-max', key: true },
          { value: 'c', mistake: 'Used kinetic friction', why: 'The box is not sliding, so kinetic friction does not apply.', misconceptionId: 'kinetic-for-static' },
          { value: 'd', mistake: 'Thought there is no friction at rest', why: 'Without friction the 30 N push would move the box; static friction balances it.', misconceptionId: 'no-friction-at-rest' },
        ],
      }),
      { type: 'exam', md: 'State the laws of limiting friction and define μs and μk (3 marks); explain why rolling friction is small and how lubricants help. In numericals, decide first whether the body slides (compare the push with μs N) before choosing the friction.' },
    ],
  },
  {
    conceptId: 'circular-dynamics',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.strings`, mode: 'conical' },
      {
        type: 'text',
        md: 'A body moving at a steady speed v round a circle of radius r accelerates towards the centre at $v^2/r$, so it needs a net force towards the centre, the **centripetal force** $$F = \\dfrac{mv^2}{r} = m\\omega^2 r.$$ It is not a new kind of force but a job done by a real one: the **tension** in a whirled string, **gravity** on the Moon, the **static friction** of the road on a car’s tyres. If it vanishes, the body flies off along the tangent, by the first law.',
      },
      {
        type: 'storyboard',
        id: 'sb-level-road',
        title: 'The greatest safe speed on a level curve',
        steps: [
          { md: '**Forces**: on a car turning on a level road, the weight mg acts down, the normal force N up, and static friction f horizontally towards the centre of the curve.', changed: ['mg', 'N', 'f'] },
          { md: '**Equations**: vertically N = mg; along the radius, friction supplies the centripetal force, $f = \\dfrac{mv^2}{r}$.', changed: ['N = mg', 'f = mv²/r'], marks: 1 },
          { md: '**Limit**: friction can be at most μs N, so $\\dfrac{mv^2}{r} \\le \\mu_s mg$, giving $v_{\\max} = \\sqrt{\\mu_s r g}$, the same for every mass.', changed: ['v_max = √(μs r g)'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: 'A 0.5 kg stone whirled on a 0.8 m string at 4 m/s: $T = \\dfrac{0.5\\times4^2}{0.8} = 10$ N.\n\nA car on a level curve of radius 50 m with $\\mu_s = 0.4$: $v_{\\max} = \\sqrt{0.4\\times50\\times9.8} = \\sqrt{196} = 14$ m/s, about 50 km/h.',
      },
      check(9, 'circular-dynamics', {
        prompt: 'A loaded truck and a small car take the same level curve. The coefficient of static friction between the tyres and the road is the same for both. Which can take the curve faster without skidding?',
        options: [
          { id: 'a', text: 'Neither: both have the same greatest speed.' },
          { id: 'b', text: 'The car, because it is lighter.' },
          { id: 'c', text: 'The truck, because its weight gives it more friction.' },
          { id: 'd', text: 'Neither can take a level curve; it must be banked.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['In mv²/r ≤ μs mg, what happens to m?'],
        working: [{ title: 'Reason', text: 'The truck’s extra mass needs more centripetal force, and its extra weight gives exactly as much more friction: m cancels and v_max = √(μs r g) for both.' }],
        explanation: 'The safe speed on a level curve depends on the road and the radius, not on the vehicle’s mass.',
        errors: [
          { value: 'b', mistake: 'Thought the lighter vehicle is safer', why: 'Less mass needs less force but also gets less friction: the mass cancels.', misconceptionId: 'mass-matters', key: true },
          { value: 'c', mistake: 'Thought the heavier vehicle grips better', why: 'More weight gives more friction but also needs more centripetal force: the mass cancels.', misconceptionId: 'mass-matters' },
          { value: 'd', mistake: 'Forgot that friction can turn a car', why: 'On a level road static friction supplies the centripetal force, up to μs mg.', misconceptionId: 'banking-needed' },
        ],
      }),
      { type: 'exam', md: 'Derive the greatest speed on a level curve, v = √(μs r g) (2 marks: one for N = mg with f = mv²/r, one for the limit). Name the force that supplies the centripetal force in each case; never draw an outward “centrifugal” force on a body in the ground’s frame.' },
    ],
  },
  {
    conceptId: 'banked-road',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.strings`, mode: 'banking' },
      {
        type: 'text',
        md: 'Highways and race tracks tilt their curves inwards: they are **banked**. The normal force, at right angles to the tilted road, then leans towards the centre, and its horizontal part $N\\sin\\theta$ helps supply the centripetal force. With no friction at all, $N\\cos\\theta = mg$ and $N\\sin\\theta = mv^2/R$, so $$v_0 = \\sqrt{R g\\tan\\theta},$$ the **optimum speed**. Faster than this, the car tends to slide up the bank and friction acts down the slope; slower, friction acts up the slope.',
      },
      {
        type: 'storyboard',
        id: 'sb-banked',
        title: 'The greatest safe speed on a banked curve',
        steps: [
          { md: '**Free-body diagram**: on a car at its greatest speed on a curve of radius R banked at θ, the weight mg acts down, the normal force N at right angles to the road, and friction f down the slope (the car tends to slide up).', changed: ['mg', 'N', 'f down the slope'], marks: 1 },
          { md: '**Vertical**: no vertical acceleration, so $N\\cos\\theta = mg + f\\sin\\theta$.', changed: ['N cos θ'], marks: 1 },
          { md: '**Along the radius**: $N\\sin\\theta + f\\cos\\theta = \\dfrac{mv^2}{R}$.', changed: ['N sin θ + f cos θ'], marks: 1 },
          { md: '**Limit**: put $f = \\mu_s N$ and divide: $\\dfrac{v^2}{Rg} = \\dfrac{\\sin\\theta + \\mu_s\\cos\\theta}{\\cos\\theta - \\mu_s\\sin\\theta}$.', changed: ['f = μs N'], marks: 1 },
          { md: '**Result**: dividing top and bottom by cos θ, $v_{\\max} = \\sqrt{\\dfrac{R g(\\mu_s + \\tan\\theta)}{1 - \\mu_s\\tan\\theta}}$. With $\\mu_s = 0$ this gives the optimum speed $v_0 = \\sqrt{R g\\tan\\theta}$.', changed: ['v_max', 'v₀'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A curve of radius 40 m is banked with tan θ = 0.5. Optimum speed: $v_0 = \\sqrt{40\\times9.8\\times0.5} = \\sqrt{196} = 14$ m/s.\n\nWith $\\mu_s = 0.4$: $v_{\\max} = \\sqrt{\\dfrac{392\\times0.9}{0.8}} = \\sqrt{441} = 21$ m/s, against only $\\sqrt{0.4\\times392} = 12.5$ m/s if the same curve were level.',
      },
      check(10, 'banked-road', {
        prompt: 'A curve of radius 320 m is banked at an angle θ with tan θ = 0.25. Take g = 9.8 m/s². At what speed can a car take it without any need for friction?',
        options: [
          { id: 'a', text: '28 m/s' },
          { id: 'b', text: '784 m/s' },
          { id: 'c', text: '56 m/s' },
          { id: 'd', text: '112 m/s' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['v₀ = √(R g tan θ).'],
        working: [{ title: 'Optimum speed', text: '$v_0 = \\sqrt{320\\times9.8\\times0.25} = \\sqrt{784} = 28$ m/s.' }],
        explanation: 'At the optimum speed the tilted normal force alone turns the car.',
        errors: [
          { value: 'b', mistake: 'Forgot the square root', why: '784 is v² in m²/s².', misconceptionId: 'root-forgotten', key: true },
          { value: 'c', mistake: 'Left out tan θ', why: '√(R g) = 56 would need tan θ = 1; only N sin θ turns the car.', misconceptionId: 'tan-dropped' },
          { value: 'd', mistake: 'Divided by tan θ', why: 'tan θ = v²/(R g), so v² = R g tan θ, not R g/tan θ.', misconceptionId: 'tan-inverted' },
        ],
      }),
      { type: 'exam', md: 'The banked-road derivation is a 5-mark item: one mark each for the free-body diagram, the vertical equation, the radial equation, putting f = μs N, and the final result with the optimum speed as the case μs = 0. Say which way friction acts and why.' },
    ],
  },
  {
    conceptId: 'connected-bodies',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.strings`, mode: 'strings' },
      {
        type: 'text',
        md: '**Solving a problem in mechanics.**\n1. Pick the bodies, one at a time.\n2. Draw a **free-body diagram** for each: every force **on** that body, and only those.\n3. Choose a positive direction for each body, along its motion.\n4. Write $F_{\\text{net}} = ma$ for each body.\n5. Use the links: a light, taut string gives both bodies the same size of acceleration and pulls each with the same tension; pushed blocks share one acceleration. Then solve the equations together.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 4 kg block on a smooth table is pulled by a string, over a smooth pulley at the edge, by a 1 kg block hanging freely.\n\nHanging block: $1\\times9.8 - T = 1\\times a$. Table block: $T = 4a$. Adding: $9.8 = 5a$, so $a = 1.96$ m s⁻² and $T = 4\\times1.96 = 7.84$ N, less than the hanging weight of 9.8 N.',
      },
      {
        type: 'table',
        caption: 'A scale in a lift reads the normal force N (up positive)',
        head: ['The lift', 'Acceleration', 'Scale reads'],
        rows: [
          ['at rest, or moving at a steady speed', '0', 'mg'],
          ['moving up and speeding up, or moving down and slowing down', 'a upwards', 'm(g + a), more than mg'],
          ['moving up and slowing down, or moving down and speeding up', 'a downwards', 'm(g − a), less than mg'],
          ['falling freely (cable broken)', 'g downwards', '0: “weightless”'],
        ],
      },
      check(11, 'connected-bodies', {
        prompt: 'A 60 kg student stands on a scale reading in newtons in a lift that is moving downwards and speeding up at 1.5 m/s². Take g = 9.8 m/s². What does the scale read?',
        options: [
          { id: 'a', text: '498 N' },
          { id: 'b', text: '678 N' },
          { id: 'c', text: '588 N' },
          { id: 'd', text: '90 N' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Speeding up while moving down: the acceleration points down.'],
        working: [{ title: 'Second law (up positive)', text: '$N - mg = m(-1.5)$, so $N = 60\\times(9.8 - 1.5) = 498$ N.' }],
        explanation: 'With a downward acceleration the floor pushes less than mg.',
        errors: [
          { value: 'b', mistake: 'Took the acceleration as upwards', why: 'Speeding up on the way down means the acceleration points down, so N = m(g − a).', misconceptionId: 'lift-sign', key: true },
          { value: 'c', mistake: 'Gave the weight', why: 'The lift is accelerating, so the normal force is not mg.', misconceptionId: 'acceleration-ignored' },
          { value: 'd', mistake: 'Gave only ma', why: 'The floor still holds up most of the weight: N = m(g − a).', misconceptionId: 'weight-dropped' },
        ],
      }),
      { type: 'exam', md: 'Draw a separate free-body diagram for each body before writing any equation; examiners give it a mark. For lifts, decide the direction of the acceleration (not of the motion) and write N − mg = ma with up positive.' },
    ],
  },
  {
    conceptId: 'pseudo-force',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.strings`, mode: 'car' },
      {
        type: 'text',
        md: 'JEE Advanced asks about **pseudo forces**; they are not in the CBSE syllabus or the reprint. Newton’s laws hold in **inertial** frames, such as the ground. In a frame that accelerates at $\\vec{a}_0$ (a braking bus, a car speeding up), a body with no force on it seems to accelerate at $-\\vec{a}_0$. To keep using the laws there, add to every body a **pseudo force** $$\\vec{F}_{\\text{pseudo}} = -m\\vec{a}_0,$$ opposite to the frame’s acceleration. No body exerts it, and it has no reaction.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A bob hangs from the roof of a car that speeds up at 2.45 m s⁻². In the car’s frame the bob hangs still, so the tension balances mg down and the pseudo force ma backwards: $\\tan\\theta = \\dfrac{a}{g} = \\dfrac{2.45}{9.8} = 0.25$, with the string tilted backwards.\n\nIn the ground’s frame the same result comes without any pseudo force: the horizontal part of the tension gives the bob its acceleration a.',
      },
      {
        type: 'why',
        md: '**Pick one frame and stay in it.** In the ground’s frame, use only real forces. In the accelerating frame, add the pseudo force once to each body. In a frame turning with angular speed ω, the pseudo force is the outward **centrifugal force** $m\\omega^2 r$: that is why it appears only when you ride with the turning body, never in the ground’s description.',
      },
      check(
        12,
        'pseudo-force',
        {
          prompt: 'A 2 kg box rests on the floor of a truck that accelerates forwards at 3 m/s² on a straight road. Working in the truck’s frame, what is the pseudo force on the box?',
          options: [
            { id: 'a', text: '6 N, backwards' },
            { id: 'b', text: '6 N, forwards' },
            { id: 'c', text: 'None: no body pushes on the box sideways' },
            { id: 'd', text: '6 N backwards, but only for someone standing on the road' },
          ],
          answer: 'a',
          conventions: [],
          hints: ['F_pseudo = −m a₀, opposite to the frame’s acceleration.'],
          working: [{ title: 'Pseudo force', text: '$F = m a_0 = 2\\times3 = 6$ N, pointing backwards. Static friction of 6 N forwards balances it, so the box stays at rest in the truck.' }],
          explanation: 'In the truck’s frame the box is at rest, so the real friction must balance a backward pseudo force.',
          errors: [
            { value: 'b', mistake: 'Pointed the pseudo force along the acceleration', why: 'The pseudo force is −m a₀: opposite to the truck’s acceleration.', misconceptionId: 'pseudo-direction', key: true },
            { value: 'c', mistake: 'Left out the pseudo force', why: 'In an accelerating frame, the laws hold only if every body gets −m a₀.', misconceptionId: 'pseudo-ignored' },
            { value: 'd', mistake: 'Gave the pseudo force to the ground’s observer', why: 'On the road the frame is inertial and no pseudo force is used; the friction there gives the box its acceleration.', misconceptionId: 'pseudo-in-inertial' },
          ],
        },
        ['jee-adv'],
      ),
      { type: 'exam', md: 'JEE Advanced only. State which frame you work in. In an accelerating frame, add −m a₀ to each body and then treat the problem as statics or as ordinary dynamics; check the answer once in the ground’s frame.' },
    ],
  },
];
