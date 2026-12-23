import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-6 Systems of Particles and Rotational Motion: the teaching blocks and one check per concept, and a
 * lab block at the start of eight of them (docs/chapters/physics-11-06.md names the lab mode). The motion of the
 * centre of mass, dL/dt = τ, the kinetic energy of rotation and τ = Iα are storyboards whose marks equal their exam
 * notes' and their long answers'. No number here is a case a generator can draw or a hand-written question sets.
 * Checked against the 2026-27 reprint, whose wording, examples and figures are not used (ADR 0005).
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const IDS = ['a', 'b', 'c', 'd'] as const;

/** A check is written with the right answer first; it is moved to position k mod 4, so answers are spread over a to d. */
const check = (k: number, conceptId: string, q: CheckBody, exams: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet']): { type: 'check'; question: McqQuestion } => {
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, k % 4), right!, ...wrong.slice(k % 4)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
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
      options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
      answer: relabel.get(q.answer)!,
      errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
    },
  };
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'centre-of-mass',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.com`, mode: 'balance' },
      {
        type: 'text',
        md: 'Throw a spanner across a room and it tumbles, yet one point of it moves along a smooth curve. That point is its **centre of mass**: the average position of the mass, each particle counting in proportion to its mass. For particles on a line, $$X = \\dfrac{m_1x_1 + m_2x_2 + \\dots}{m_1 + m_2 + \\dots} = \\dfrac{\\sum m_ix_i}{M},$$ and in space the same rule gives Y and Z.\n\n- **Two particles**: the centre of mass is on the line joining them, nearer the heavier one. Its distances from them are in the inverse ratio of the masses: $m_1r_1 = m_2r_2$.\n- **Uniform rod**: for every small piece on one side of the middle there is an equal piece just as far on the other side, so the terms cancel in pairs: the centre of mass is at the middle.\n- **Uniform ring, disc, cylinder, sphere**: the geometric centre, by the same symmetry. A ring’s centre of mass lies in empty space.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Two particles.** Masses of 2 kg and 6 kg are 1 m apart. With the origin at the 2 kg mass, $X = \\dfrac{2\\times0 + 6\\times1}{2 + 6} = 0.75$ m: closer to the heavier mass.\n\n**A rod with a load.** A uniform 6 kg rod, 2 m long, carries a 2 kg ball at one end. Replace the rod by 6 kg at its middle and put the origin there; the ball is then 1 m away: $X = \\dfrac{6\\times0 + 2\\times1}{8} = 0.25$ m from the middle, towards the ball.\n\n**Three particles.** Work out X and Y separately. Masses 1 kg, 2 kg and 5 kg at (0, 0), (4, 0) and (0, 2) (in m): $X = \\dfrac{2\\times4}{8} = 1$ m, $Y = \\dfrac{5\\times2}{8} = 1.25$ m.',
      },
      {
        type: 'why',
        md: '**Choose the origin well.** Put it at one of the masses, or at the middle of the largest body, and that body drops out of Σmx. Measure every position from the same origin.\n\n**A piece cut out (mostly Entrance).** A plate with a hole is the whole plate plus a **negative mass** at the centre of the hole. For a uniform sheet, mass goes with area. A disc of radius 3a with a hole of radius a centred 2a from its centre: masses in the ratio 9 to 1, so $X = \\dfrac{9\\times0 - 1\\times2a}{9 - 1} = -\\dfrac{a}{4}$: the centre of mass moves away from the hole.',
      },
      check(1, 'centre-of-mass', {
        prompt: 'Two balls of masses 3 kg and 1 kg are joined by a light rod 2 m long. How far is their centre of mass from the 3 kg ball?',
        options: [
          { id: 'a', text: '0.5 m' },
          { id: 'b', text: '1 m' },
          { id: 'c', text: '1.5 m' },
          { id: 'd', text: '0.67 m' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Put the origin at the 3 kg ball.'],
        working: [{ title: 'Centre of mass', text: '$X = \\dfrac{3\\times0 + 1\\times2}{3 + 1} = 0.5$ m.' }],
        explanation: 'Three times the mass, one third of the distance: 0.5 m from the 3 kg ball and 1.5 m from the 1 kg ball.',
        errors: [
          { value: 'b', mistake: 'Took the middle of the rod', why: 'The middle is right only for equal masses; the heavier ball pulls the centre of mass towards itself.', misconceptionId: 'cm-midpoint', key: true },
          { value: 'c', mistake: 'Gave the distance from the lighter ball', why: '1.5 m is measured from the 1 kg ball.', misconceptionId: 'cm-wrong-end' },
          { value: 'd', mistake: 'Divided by one mass', why: '(1 × 2)/3 = 0.67 m leaves the 1 kg ball out of the total mass.', misconceptionId: 'cm-one-mass' },
        ],
      }),
      { type: 'exam', md: 'One-mark items ask where the centre of mass of a standard body is, or whether it must lie in the material. Numericals give two or three particles, or a rod with a load: state the origin first, then write $X = \\sum m_ix_i/M$ and substitute. A part removed is mostly an entrance question, but the textbook has one among its exercises, so know the negative-mass method for the board too.' },
    ],
  },
  {
    conceptId: 'cm-motion',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.com`, mode: 'burst' },
      {
        type: 'text',
        md: 'Differentiate $MX = \\sum m_ix_i$ with time and the positions become velocities: $$M\\vec{V} = m_1\\vec{v}_1 + m_2\\vec{v}_2 + \\dots = \\vec{P}.$$ The total momentum of a system is its total mass times the velocity of its centre of mass. Differentiate again, and the internal forces cancel in pairs, leaving $$M\\vec{A} = \\vec{F}_{\\text{ext}}, \\qquad \\dfrac{d\\vec{P}}{dt} = \\vec{F}_{\\text{ext}}.$$ **The centre of mass moves as if all the mass and all the external force were there.** If $\\vec{F}_{\\text{ext}} = 0$, the total momentum is constant and the centre of mass keeps its velocity, or stays at rest, whatever the parts do to one another.',
      },
      {
        type: 'storyboard',
        id: 'sb-cm-motion',
        title: 'The centre of mass moves with MA = F_ext',
        steps: [
          { md: '**Set-up**: particles of masses $m_1, m_2, \\dots$ at $\\vec{r}_1, \\vec{r}_2, \\dots$, with total mass M. By definition $M\\vec{R} = m_1\\vec{r}_1 + m_2\\vec{r}_2 + \\dots$', changed: ['MR = Σmr'] },
          { md: '**Differentiate twice** with respect to time (the masses are constant): $M\\vec{V} = \\sum m_i\\vec{v}_i$, then $M\\vec{A} = \\sum m_i\\vec{a}_i$.', changed: ['MV', 'MA'], marks: 1 },
          { md: '**Second law**: each $m_i\\vec{a}_i$ is the total force on that particle, external and internal, so $M\\vec{A} = \\vec{F}_1 + \\vec{F}_2 + \\dots$', changed: ['MA = ΣF'], marks: 1 },
          { md: '**Third law**: the internal forces come in equal and opposite pairs, so their sum is zero, and $M\\vec{A} = \\vec{F}_{\\text{ext}}$: only external forces change the motion of the centre of mass.', changed: ['ΣF_int = 0', 'MA = F_ext'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Velocity of the centre of mass.** 4 kg moves east at 5 m/s and 6 kg moves west at 2 m/s. With east positive, $V = \\dfrac{4\\times5 - 6\\times2}{10} = 0.8$ m/s, east.\n\n**Walking on a raft.** An 80 kg person walks 5 m along a 120 kg raft on still water, all at rest at first. The centre of mass cannot move: if the raft goes back by d, the person goes forward only 5 − d over the water. $80(5 - d) = 120d$ gives $d = 2$ m.\n\n**A shell that bursts (Entrance).** A shell would land at distance R. It bursts at the top of its path into two equal pieces, and one drops straight down, at R/2. The centre of mass still lands at R, so the other lands at x with $\\tfrac{1}{2}(R/2) + \\tfrac{1}{2}x = R$: $x = 1.5R$. For unequal pieces, weigh each landing point by its mass.',
      },
      check(2, 'cm-motion', {
        prompt: 'Blocks of 2 kg and 3 kg, joined by a light spring, lie on a smooth level table. The 2 kg block is pulled with a horizontal force of 10 N. What is the acceleration of the centre of mass of the two blocks?',
        options: [
          { id: 'a', text: '2 m/s²' },
          { id: 'b', text: '5 m/s²' },
          { id: 'c', text: '3.33 m/s²' },
          { id: 'd', text: '0 m/s²' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which forces are external to the two blocks and the spring?'],
        working: [{ title: 'System', text: '$A = \\dfrac{F_{\\text{ext}}}{M} = \\dfrac{10}{2 + 3} = 2\\ \\text{m/s}^2$.' }],
        explanation: 'The spring’s pushes and pulls are internal. The blocks may jerk to and fro, but their centre of mass accelerates steadily.',
        errors: [
          { value: 'b', mistake: 'Used only the mass that is pulled', why: '10/2 = 5 m/s² would be the acceleration if the 3 kg block were not joined to it; the system’s mass is 5 kg.', misconceptionId: 'one-mass-only', key: true },
          { value: 'c', mistake: 'Used only the other mass', why: '10/3 = 3.33 m/s² leaves the 2 kg block out of the total mass.', misconceptionId: 'one-mass-only' },
          { value: 'd', mistake: 'Let the spring cancel the pull', why: 'The spring’s forces are internal and cancel each other; the 10 N pull is external and accelerates the centre of mass.', misconceptionId: 'external-cancelled' },
        ],
      }),
      { type: 'exam', md: 'The board asks for the proof that the centre of mass moves with $M\\vec{A} = \\vec{F}_{\\text{ext}}$ (3 marks) and for examples: a bursting firework, the Earth and the Moon. State the third law in words when you drop the internal forces. In numericals, name the positive direction, or say that the centre of mass stays where it is.' },
    ],
  },
  {
    conceptId: 'angular-velocity',
    blocks: [
      {
        type: 'text',
        md: 'A **rigid body** keeps its shape: the distances between its particles do not change. When it turns about a **fixed axis**, every particle moves in a circle centred on the axis, in a plane at right angles to it, and all of them turn through the same angle in the same time. So the whole body has one **angular velocity** $$\\omega = \\dfrac{d\\theta}{dt}, \\quad \\text{in rad/s}.$$ One revolution is 2π rad, so N revolutions per minute is $\\omega = 2\\pi N/60$.\n\nA particle at a perpendicular distance r from the axis has linear speed $$v = \\omega r:$$ zero on the axis, greatest at the rim. The **angular acceleration** is $\\alpha = d\\omega/dt$, in rad/s².',
      },
      {
        type: 'why',
        md: '**Angular velocity is a vector along the axis.** Curl the fingers of your right hand the way the body turns: the thumb gives the direction of $\\vec{\\omega}$. Seen from above, an anticlockwise turn in the xy-plane has $\\vec{\\omega}$ along +z. Then for a point at $\\vec{r}$ from an origin on the axis, $$\\vec{v} = \\vec{\\omega}\\times\\vec{r},$$ at right angles to both, so along the tangent. The order matters: $\\vec{r}\\times\\vec{\\omega}$ points the wrong way. Remember $\\hat{k}\\times\\hat{i} = \\hat{j}$ but $\\hat{k}\\times\\hat{j} = -\\hat{i}$.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**From revolutions per minute.** A record turns at 30 revolutions per minute. $\\omega = \\dfrac{2\\pi\\times30}{60} = 3.14$ rad/s. A point 0.15 m from the centre moves at $v = 3.14\\times0.15 = 0.471$ m/s; a point twice as far out moves twice as fast, at the same ω.\n\n**As a vector product.** A plate turns about the z-axis with $\\vec{\\omega} = 10\\hat{k}$ rad/s. The point at $\\vec{r} = (3\\hat{i} + 4\\hat{j})$ m has $\\vec{v} = 10\\hat{k}\\times(3\\hat{i} + 4\\hat{j}) = 30\\hat{j} - 40\\hat{i}$, that is $(-40\\hat{i} + 30\\hat{j})$ m/s. Check: $\\vec{v}\\cdot\\vec{r} = -120 + 120 = 0$, so v is at right angles to r.',
      },
      check(3, 'angular-velocity', {
        prompt: 'A point on the rim of a wheel of radius 0.6 m, turning about a fixed axle, moves at 3 m/s. How fast does a point of the wheel 0.2 m from the axle move?',
        options: [
          { id: 'a', text: '1 m/s' },
          { id: 'b', text: '3 m/s' },
          { id: 'c', text: '9 m/s' },
          { id: 'd', text: '5 m/s' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Both points have the same angular speed.'],
        working: [{ title: 'Same ω', text: '$\\omega = \\dfrac{3}{0.6} = 5$ rad/s, so $v = 5\\times0.2 = 1$ m/s.' }],
        explanation: 'One third of the distance from the axle, one third of the speed.',
        errors: [
          { value: 'b', mistake: 'Gave both points the same linear speed', why: 'It is ω that is the same for all points; v = ωr is smaller nearer the axle.', misconceptionId: 'same-linear-speed', key: true },
          { value: 'c', mistake: 'Made the inner point faster', why: 'v is proportional to r, so a point nearer the axle moves more slowly, not faster.', misconceptionId: 'inverse-with-r' },
          { value: 'd', mistake: 'Gave the angular speed', why: '5 is ω in rad/s; multiply it by 0.2 m for the linear speed.', misconceptionId: 'omega-for-v' },
        ],
      }),
      { type: 'exam', md: 'Objective items compare two points of one turning body (same ω, different v) or ask for the direction of $\\vec{\\omega}$. In numericals change revolutions per minute to rad/s on the first line; the working line $\\omega = 2\\pi N/60$ earns credit by itself.' },
    ],
  },
  {
    conceptId: 'torque',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.rotation`, mode: 'torque' },
      {
        type: 'text',
        md: 'To open a heavy door you push far from the hinges and at right angles to the door. The turning effect of a force is its **torque**, or moment of force. About a chosen point, $$\\vec{\\tau} = \\vec{r}\\times\\vec{F}, \\qquad \\tau = rF\\sin\\theta,$$ where r runs from the point to where the force acts and θ is the angle between $\\vec{r}$ and $\\vec{F}$. Its unit is N m.\n\n- $r\\sin\\theta$ is the **perpendicular distance** of the line of the force from the point (the moment arm), so τ = force × arm.\n- $F\\sin\\theta$ is the part of the force at right angles to r: only this part turns.\n- A force whose line passes through the axis has **no torque**, however large it is.\n- For $\\vec{r}$ and $\\vec{F}$ in the xy-plane, $\\vec{\\tau} = (xF_y - yF_x)\\hat{k}$: along +z means anticlockwise as seen from the +z side.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**At an angle.** A 60 N pull acts on the end of a 50 cm bar, at 30° to the bar. About the other end, $\\tau = 0.5\\times60\\times\\sin30^\\circ = 15$ N m. At right angles to the bar the same pull would give 30 N m, twice as much.\n\n**In components.** $\\vec{F} = (10\\hat{i} + 20\\hat{j})$ N acts at $\\vec{r} = (2\\hat{i} + 3\\hat{j})$ m from the origin: $\\tau = xF_y - yF_x = 2\\times20 - 3\\times10 = 10$, so $\\vec{\\tau} = 10\\hat{k}$ N m, anticlockwise as seen from the +z side.',
      },
      {
        type: 'why',
        md: '**A couple turns without pushing along.** Two equal and opposite forces along different parallel lines form a **couple**: your hands on a steering wheel, or your fingers on a tap. The net force is zero, so the centre of mass does not accelerate, but the torques add: $\\tau = Fd$, with d the perpendicular distance **between** the two lines. Forces of 20 N along lines 0.4 m apart give 8 N m, and this is the same about every point.\n\nTorque and work are both measured in N m, but torque is a vector and work a scalar; never write a torque in joules.',
      },
      check(4, 'torque', {
        prompt: 'A driver turns a steering wheel of diameter 0.36 m with both hands at opposite ends of a diameter. Each hand pulls with 15 N along the tangent, in opposite directions. What is the total torque about the centre of the wheel?',
        options: [
          { id: 'a', text: '5.4 N m' },
          { id: 'b', text: '0 N m' },
          { id: 'c', text: '2.7 N m' },
          { id: 'd', text: '10.8 N m' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Both forces turn the wheel the same way. The arm of each is one radius.'],
        working: [{ title: 'Couple', text: '$\\tau = 15\\times0.18 + 15\\times0.18 = 15\\times0.36 = 5.4$ N m.' }],
        explanation: 'The forces cancel, but their torques are in the same sense and add: a couple of moment Fd.',
        errors: [
          { value: 'b', mistake: 'Cancelled the torques along with the forces', why: 'The forces are opposite but act on opposite sides of the centre, so both turn the wheel the same way.', misconceptionId: 'couple-cancels', key: true },
          { value: 'c', mistake: 'Counted only one hand', why: '15 × 0.18 = 2.7 N m is the torque of one hand; the other adds as much.', misconceptionId: 'one-force-only' },
          { value: 'd', mistake: 'Gave each hand the whole diameter as its arm', why: 'About the centre each arm is one radius, 0.18 m, not 0.36 m.', misconceptionId: 'arm-doubled' },
        ],
      }),
      { type: 'exam', md: 'Short answers ask for the definition with the unit and direction, or why a door handle is far from the hinge. In numericals give the point or axis the torque is about, change cm to m, and write sin θ even when it is 1. Vector items need $\\vec{r}\\times\\vec{F}$ in that order, with its $\\hat{k}$.' },
    ],
  },
  {
    conceptId: 'angular-momentum',
    blocks: [
      {
        type: 'text',
        md: 'The rotational partner of momentum is **angular momentum**. A particle of momentum $\\vec{p}$ at $\\vec{r}$ from a point has about that point $$\\vec{l} = \\vec{r}\\times\\vec{p}, \\qquad l = mvr\\sin\\theta,$$ in kg m²/s. As with torque, $r\\sin\\theta$ is the perpendicular distance from the point to the line of motion.\n\nA particle need not go round in a circle to have angular momentum. One moving steadily along a straight line has $l = mv\\times(\\text{perpendicular distance of the line})$ about a fixed point, and since that distance does not change, neither does l.\n\nThe angular momentum of a **system** is the vector sum over its particles, all about the same point: $$\\vec{L} = \\sum\\vec{r}_i\\times\\vec{p}_i.$$ For a body turning about a fixed axis this sum takes a simple form, L = Iω, met after the moment of inertia.',
      },
      {
        type: 'storyboard',
        id: 'sb-dl-dt',
        title: 'Torque is the rate of change of angular momentum',
        steps: [
          { md: '**Start**: for one particle, $\\vec{l} = \\vec{r}\\times\\vec{p}$ about a fixed point.', changed: ['l = r × p'] },
          { md: '**Differentiate**, keeping the order: $\\dfrac{d\\vec{l}}{dt} = \\dfrac{d\\vec{r}}{dt}\\times\\vec{p} + \\vec{r}\\times\\dfrac{d\\vec{p}}{dt}$.', changed: ['product rule'], marks: 1 },
          { md: '**First term zero, second a torque**: $\\vec{v}\\times m\\vec{v} = 0$ (parallel vectors), and $d\\vec{p}/dt = \\vec{F}$, so $\\dfrac{d\\vec{l}}{dt} = \\vec{r}\\times\\vec{F} = \\vec{\\tau}$.', changed: ['v × p = 0', 'dl/dt = τ'], marks: 1 },
          { md: '**System**: add over all particles. Internal forces between two particles are equal, opposite and along the line joining them, so their torques cancel: $\\dfrac{d\\vec{L}}{dt} = \\vec{\\tau}_{\\text{ext}}$.', changed: ['Στ_int = 0', 'dL/dt = τ_ext'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A particle on a straight line.** A 0.5 kg ball rolls at 10 m/s along a straight line that passes 3 m from a peg. About the peg, $l = 0.5\\times10\\times3 = 15$ kg m²/s, all along its path. When the ball is 6 m from the peg, sin θ = 3/6: $l = 0.5\\times10\\times6\\times\\tfrac{1}{2} = 15$ again.\n\n**Torque changes it.** A stone of mass m is dropped from a point a horizontal distance d from a peg. Its weight has torque mgd about the peg at every moment, so its angular momentum grows steadily: after t seconds $l = mgd\\,t$. Check: its speed is gt, along a line at distance d from the peg, so $l = m(gt)d$.',
      },
      check(5, 'angular-momentum', {
        prompt: 'A 2 kg toy car moves at 3 m/s along a straight track. The track passes 4 m from a lamp at its nearest point; at this moment the car is 5 m from the lamp. What is the magnitude of the car’s angular momentum about the lamp?',
        options: [
          { id: 'a', text: '24 kg m²/s' },
          { id: 'b', text: '30 kg m²/s' },
          { id: 'c', text: '6 kg m²/s' },
          { id: 'd', text: '18 kg m²/s' },
        ],
        answer: 'a',
        conventions: ['Treat the car as a particle.'],
        hints: ['Use the perpendicular distance of the track from the lamp.'],
        working: [{ title: 'l = p × arm', text: '$l = 2\\times3\\times4 = 24$ kg m²/s; the same as $mvr\\sin\\theta$ with $r = 5$ m and $\\sin\\theta = \\tfrac{4}{5}$.' }],
        explanation: 'The answer is the same at every point of the track, because the perpendicular distance never changes.',
        errors: [
          { value: 'b', mistake: 'Used the distance to the car', why: '2 × 3 × 5 = 30 needs the velocity at right angles to r; only r sin θ = 4 m counts.', misconceptionId: 'distance-not-perpendicular', key: true },
          { value: 'c', mistake: 'Gave the linear momentum', why: 'mv = 6 kg m/s is p; angular momentum needs a distance as well.', misconceptionId: 'p-for-l' },
          { value: 'd', mistake: 'Used the distance along the track', why: '2 × 3 × 3 = 18 uses r cos θ, the distance to the nearest point measured along the track.', misconceptionId: 'cos-for-sin' },
        ],
      }),
      { type: 'exam', md: 'The derivation $d\\vec{L}/dt = \\vec{\\tau}_{\\text{ext}}$ is worth 3 marks: product rule, first term zero with its reason, internal torques cancelling. Say “about a fixed point” in the first line. Numericals ask for mvr sin θ: name the point, and use the perpendicular distance of the path from it.' },
    ],
  },
  {
    conceptId: 'rigid-equilibrium',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.rolling`, mode: 'equilibrium' },
      {
        type: 'text',
        md: 'A rigid body is in **mechanical equilibrium** when neither its linear nor its angular momentum changes. That needs two conditions:\n\n- **translational equilibrium**: $\\sum\\vec{F} = 0$;\n- **rotational equilibrium**: $\\sum\\vec{\\tau} = 0$. If the forces add to zero as well, the torques then add to zero about every point.\n\nOne does not imply the other: a couple has no net force but turns a body. For a **lever** balanced on its pivot, the torques of load and effort cancel, which is the **principle of moments**: load × load arm = effort × effort arm. The **centre of gravity** is the point about which the weights of all the parts have no total torque. Where g is the same over the whole body it is the **centre of mass**, so a uniform beam’s weight acts at its middle.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A see-saw.** 60 kg sits 1 m from the pivot. A 25 kg child balances it at d on the other side: $25d = 60\\times1$, $d = 2.4$ m.\n\n**A plank on two supports** (g = 9.8 m/s²). A uniform 50 kg plank AB, 8 m long, rests on supports at its ends; an 80 kg person stands 2 m from A. Moments about A, where $R_A$ has none: $R_B\\times8 = 50g\\times4 + 80g\\times2 = 360g$, so $R_B = 441$ N. Then $R_A = 130g - 441 = 833$ N.\n\n**A ladder on a smooth wall.** A uniform 25 kg ladder touches the wall 2.5 m up; its foot is 2 m from the wall. The wall pushes horizontally with F. Moments about the foot: $F\\times2.5 = 25g\\times1$, so $F = 98$ N. Friction at the foot is also 98 N, and the floor’s normal force is $25g = 245$ N.',
      },
      {
        type: 'why',
        md: '**Pick the point that kills an unknown.** The torques must cancel about any point, so take moments about the point where an unknown force acts: it drops out. For the plank, moments about A give $R_B$ alone; for the ladder, moments about the foot remove both the friction and the normal force.\n\nThen measure every **arm at right angles to its force**: for a vertical weight the arm is a horizontal distance, for a wall’s horizontal push it is a height. Draw the free-body diagram first, with the weight at the middle.',
      },
      check(6, 'rigid-equilibrium', {
        prompt: 'A uniform metre rule is pivoted at its 50 cm mark. A 2 N weight hangs from the 10 cm mark. At which mark must a 5 N weight hang to balance the rule?',
        options: [
          { id: 'a', text: '66 cm' },
          { id: 'b', text: '34 cm' },
          { id: 'c', text: '16 cm' },
          { id: 'd', text: '90 cm' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Take moments about the pivot: the rule’s own weight acts there. Find the arm first, then the mark.'],
        working: [{ title: 'Moments', text: '$2\\times40 = 5\\times d$, so $d = 16$ cm on the other side: the $50 + 16 = 66$ cm mark.' }],
        explanation: 'The 2 N weight is 40 cm from the pivot; the 5 N weight needs only 16 cm.',
        errors: [
          { value: 'b', mistake: 'Hung it on the same side', why: 'At 34 cm both weights would turn the rule the same way; the second must be on the other side of the pivot.', misconceptionId: 'same-side' },
          { value: 'c', mistake: 'Gave the distance as the mark', why: '16 cm is the distance from the pivot, which is at the 50 cm mark.', misconceptionId: 'mark-for-distance', key: true },
          { value: 'd', mistake: 'Used equal arms', why: 'Equal arms balance equal weights; here the arms are in the ratio 5 : 2.', misconceptionId: 'equal-arms' },
        ],
      }),
      { type: 'exam', md: 'Three-mark questions ask for the two conditions of equilibrium and the principle of moments, or a beam or ladder numerical. Draw the forces, name the point you take moments about, and write one line for the forces and one for the torques. Leaving out the weight of the beam costs marks.' },
    ],
  },
  {
    conceptId: 'moment-of-inertia',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.rotation`, mode: 'inertia' },
      {
        type: 'storyboard',
        id: 'sb-rot-ke',
        title: 'The kinetic energy of rotation, and what I means',
        steps: [
          { md: '**Set-up**: a rigid body turns about a fixed axis at ω. A particle of mass $m_i$ at a perpendicular distance $r_i$ from the axis moves in a circle.', changed: ['ω', 'mᵢ', 'rᵢ'] },
          { md: '**One particle**: its speed is $v_i = \\omega r_i$, so its kinetic energy is $k_i = \\tfrac{1}{2}m_iv_i^2 = \\tfrac{1}{2}m_ir_i^2\\omega^2$.', changed: ['vᵢ = ωrᵢ', 'kᵢ'], marks: 1 },
          { md: '**Add**: ω is the same for every particle, so $K = \\tfrac{1}{2}\\left(\\sum m_ir_i^2\\right)\\omega^2$.', changed: ['Σmr² taken out'], marks: 1 },
          { md: '**Define**: $I = \\sum m_ir_i^2$, the **moment of inertia** about the axis. Then $K = \\tfrac{1}{2}I\\omega^2$, the same form as $\\tfrac{1}{2}mv^2$ with I for m and ω for v.', changed: ['I = Σmr²', 'K = ½Iω²'], marks: 1 },
        ],
      },
      {
        type: 'table',
        caption: 'Moments of inertia to know (no derivation is asked in CBSE); M is the mass',
        head: ['Body', 'Axis', 'I'],
        rows: [
          ['Thin ring, radius R', 'through the centre, at right angles to its plane', '$MR^2$'],
          ['Thin ring, radius R', 'a diameter', '$\\tfrac{1}{2}MR^2$'],
          ['Disc, radius R', 'through the centre, at right angles to its plane', '$\\tfrac{1}{2}MR^2$'],
          ['Disc, radius R', 'a diameter', '$\\tfrac{1}{4}MR^2$'],
          ['Hollow cylinder (thin wall), radius R', 'its own axis', '$MR^2$'],
          ['Solid cylinder, radius R', 'its own axis', '$\\tfrac{1}{2}MR^2$'],
          ['Solid sphere, radius R', 'a diameter', '$\\tfrac{2}{5}MR^2$'],
          ['Thin rod, length L', 'through the middle, at right angles to it', '$\\tfrac{1}{12}ML^2$'],
        ],
      },
      {
        type: 'example',
        title: 'Worked examples: I = Σmr² and the radius of gyration',
        md: '**Particles.** Balls of 5 kg and 4 kg on a light rod are 0.2 m and 0.5 m from an axis at right angles to it: $I = 5\\times0.2^2 + 4\\times0.5^2 = 0.2 + 1 = 1.2$ kg m². The lighter ball adds more, because it is farther out and r is squared.\n\n**Radius of gyration.** k is the distance from the axis at which the whole mass could sit and give the same I: $$I = Mk^2, \\qquad k = \\sqrt{\\dfrac{I}{M}}.$$ A 50 kg wheel with k = 0.4 m has $I = 50\\times0.16 = 8$ kg m²; and from I = 8 and M = 50, $k = \\sqrt{0.16} = 0.4$ m. For a ring about its axis k = R; for a rod about its middle $k = L/\\sqrt{12}$. k depends on the shape and the axis, not on the mass.',
      },
      {
        type: 'why',
        md: '**Moment of inertia is the inertia of rotation.** Mass alone does not say how hard a body is to spin up; where the mass sits matters more. A **flywheel** is a heavy wheel with most of its mass at the rim, so that its large I smooths out the jerks of an engine: a big change in energy makes only a small change in ω.\n\nUnlike mass, I is not one number for a body. Change the axis and every r changes, so I changes. Always say about which axis.',
      },
      check(7, 'moment-of-inertia', {
        prompt: 'Two small equal balls are fixed to the ends of a light rod. The moment of inertia is first taken about an axis at right angles to the rod through its middle, then about a parallel axis through one of the balls. How does the second value compare with the first?',
        options: [
          { id: 'a', text: 'It is twice as large.' },
          { id: 'b', text: 'It is the same.' },
          { id: 'c', text: 'It is half as large.' },
          { id: 'd', text: 'It is four times as large.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Let each ball have mass m and the rod length L. Write Σmr² for both axes.'],
        working: [{ title: 'Compare', text: 'Middle: $m(L/2)^2 + m(L/2)^2 = \\tfrac{1}{2}mL^2$. End: $0 + mL^2 = mL^2$.' }],
        explanation: 'One ball no longer counts, but the other is twice as far away and counts four times as much.',
        errors: [
          { value: 'b', mistake: 'Took the moment of inertia as fixed for the body', why: 'I depends on the axis: every distance r has changed.', misconceptionId: 'mi-one-number', key: true },
          { value: 'c', mistake: 'Dropped the ball on the axis but kept the other’s distance', why: 'The other ball is now a full L from the axis, not L/2.', misconceptionId: 'axis-ignored' },
          { value: 'd', mistake: 'Counted both balls at the new distance', why: 'The ball on the axis has r = 0 and adds nothing.', misconceptionId: 'whole-length-used' },
        ],
      }),
      { type: 'exam', md: 'Learn the table with the axis of each value: one-mark items ask for a value, for the unit, or on what I depends, and no value has to be derived in CBSE. A 3-mark question asks you to show that $K = \\tfrac{1}{2}I\\omega^2$ and so define I. For the radius of gyration write $I = Mk^2$ first, then take the square root.' },
    ],
  },
  {
    conceptId: 'rotational-kinematics',
    blocks: [
      {
        type: 'text',
        md: 'When the angular acceleration α about a fixed axis is **uniform**, the equations of straight-line motion hold with θ for x, ω for v and α for a: $$\\omega = \\omega_0 + \\alpha t, \\qquad \\theta = \\theta_0 + \\omega_0t + \\tfrac{1}{2}\\alpha t^2, \\qquad \\omega^2 = \\omega_0^2 + 2\\alpha(\\theta - \\theta_0).$$ They come from $\\alpha = d\\omega/dt$ and $\\omega = d\\theta/dt$ by integration, just as for motion in a straight line. A fourth form is often quickest: $\\theta - \\theta_0 = \\tfrac{1}{2}(\\omega_0 + \\omega)t$.\n\n- Take the direction of rotation as positive; a body that slows down then has a negative α.\n- Angles are in radians: 1 revolution = 2π rad.\n- On an **ω–t graph** the slope is α and the area under the line is the angle turned.',
      },
      {
        type: 'table',
        caption: 'Straight-line motion and rotation about a fixed axis, side by side',
        head: ['Straight line', 'Rotation'],
        rows: [
          ['displacement x', 'angle θ'],
          ['velocity $v = dx/dt$', 'angular velocity $\\omega = d\\theta/dt$'],
          ['acceleration $a = dv/dt$', 'angular acceleration $\\alpha = d\\omega/dt$'],
          ['mass m', 'moment of inertia I'],
          ['force $F = ma$', 'torque $\\tau = I\\alpha$'],
          ['work $dW = F\\,dx$', 'work $dW = \\tau\\,d\\theta$'],
          ['kinetic energy $\\tfrac{1}{2}mv^2$', 'kinetic energy $\\tfrac{1}{2}I\\omega^2$'],
          ['power $P = Fv$', 'power $P = \\tau\\omega$'],
          ['momentum $p = mv$', 'angular momentum $L = I\\omega$'],
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Speeding up.** A turbine goes from rest to 100 rad/s in 20 s: $\\alpha = 100/20 = 5$ rad/s², $\\theta = \\tfrac{1}{2}\\times5\\times20^2 = 1000$ rad.\n\n**Counting revolutions.** A centrifuge slows uniformly from 3000 to 1000 rev/min in 6 s. Average speed $\\tfrac{1}{2}(3000 + 1000) = 2000$ rev/min $= \\tfrac{100}{3}$ rev/s, so it makes $\\tfrac{100}{3}\\times6 = 200$ revolutions. Revolutions may be used throughout, as long as the time unit matches.\n\n**Braking.** A wheel at 100 rad/s is slowed at 4 rad/s²: $0 = 100^2 - 2\\times4\\times\\theta$, so $\\theta = 1250$ rad before it stops, after $100/4 = 25$ s.',
      },
      check(8, 'rotational-kinematics', {
        prompt: 'A wheel starts from rest with a uniform angular acceleration and turns through 20 rad in the first 2 s. Through what angle does it turn in the next 2 s?',
        options: [
          { id: 'a', text: '60 rad' },
          { id: 'b', text: '20 rad' },
          { id: 'c', text: '40 rad' },
          { id: 'd', text: '80 rad' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['From rest, θ is proportional to t². Find the angle for the whole 4 s first.'],
        working: [{ title: 'Whole time', text: 'Twice the time gives four times the angle: 80 rad in 4 s. The next 2 s: $80 - 20 = 60$ rad.' }],
        explanation: 'Equal time intervals from rest give angles in the ratio 1 : 3 : 5, as for falling bodies.',
        errors: [
          { value: 'b', mistake: 'Treated the turning as steady', why: 'The wheel speeds up, so it turns farther in the second 2 s than in the first.', misconceptionId: 'steady-turning', key: true },
          { value: 'c', mistake: 'Took the angle as proportional to the time', why: 'From rest θ = ½αt², so doubling the time multiplies the angle by four, not two.', misconceptionId: 'proportional-to-time' },
          { value: 'd', mistake: 'Gave the angle for the whole 4 s', why: '80 rad includes the first 2 s; take away the 20 rad already turned.', misconceptionId: 'total-for-part' },
        ],
      }),
      { type: 'exam', md: 'The board asks for the equations derived from $\\alpha = d\\omega/dt$ (3 marks) and for the table that compares the two motions. In numericals change rev/min to rad/s, unless both the speeds and the answer are in revolutions, and give a retardation its minus sign.' },
    ],
  },
  {
    conceptId: 'rotational-dynamics',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.rotation`, mode: 'torque' },
      {
        type: 'text',
        md: 'A force acting on a body that turns about a fixed axis works through its torque about that axis. If the body turns through dθ, the point where the force acts moves r dθ, and the work done is $$dW = \\tau\\,d\\theta, \\qquad P = \\dfrac{dW}{dt} = \\tau\\omega.$$ This work changes the kinetic energy $\\tfrac{1}{2}I\\omega^2$, and that leads to the **second law for rotation**: $$\\tau = I\\alpha.$$ The bearings of the axle hold the axis in place, so any part of a force that would tilt it is balanced there and does no work.\n\nFor a pulley with a light cord that does not slip, the rim and the cord move together: $v = R\\omega$ and $a = R\\alpha$.',
      },
      {
        type: 'storyboard',
        id: 'sb-torque-alpha',
        title: 'The second law for rotation, τ = Iα',
        steps: [
          { md: '**Work by a torque**: in a small turn dθ about the fixed axis the external torque τ does work $dW = \\tau\\,d\\theta$, so its power is $P = \\tau\\,\\dfrac{d\\theta}{dt} = \\tau\\omega$.', changed: ['dW = τ dθ', 'P = τω'], marks: 1 },
          { md: '**Rate of change of energy**: a rigid body has no internal motion, so all the work goes into $\\tfrac{1}{2}I\\omega^2$. With I constant, $\\dfrac{d}{dt}\\left(\\tfrac{1}{2}I\\omega^2\\right) = I\\omega\\,\\dfrac{d\\omega}{dt} = I\\omega\\alpha$.', changed: ['d(½Iω²)/dt = Iωα'], marks: 1 },
          { md: '**Equate**: $\\tau\\omega = I\\omega\\alpha$, so $\\tau = I\\alpha$: the angular acceleration is proportional to the torque and inversely proportional to the moment of inertia.', changed: ['τ = Iα'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A cord on a wheel.** A uniform disc of 50 kg and radius 0.4 m turns on a smooth axle; a cord on its rim is pulled with 60 N. $I = \\tfrac{1}{2}MR^2 = 4$ kg m², $\\tau = 60\\times0.4 = 24$ N m, $\\alpha = 24/4 = 6$ rad/s².\n\n**A block on a cord** (g = 9.8 m/s²). A 10 kg block hangs from a cord round a uniform disc pulley of 36 kg. Block: $mg - T = ma$. Pulley: $TR = \\tfrac{1}{2}MR^2\\alpha$ and $a = R\\alpha$, so $T = \\tfrac{1}{2}Ma = 18a$. Then $98 - 18a = 10a$: $a = 3.5$ m/s² and $T = 63$ N, less than the weight of 98 N.\n\n**Power.** A torque of 30 N m on a shaft turning at 50 rad/s delivers $P = \\tau\\omega = 1500$ W.',
      },
      check(9, 'rotational-dynamics', {
        prompt: 'A flywheel of moment of inertia 0.5 kg m² turns at 12 rad/s about a fixed axle. A steady braking torque of 4 N m about the axle brings it to rest. Through what angle does it turn while it is being braked?',
        options: [
          { id: 'a', text: '9 rad' },
          { id: 'b', text: '18 rad' },
          { id: 'c', text: '36 rad' },
          { id: 'd', text: '0.75 rad' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The work done against the torque, τθ, equals the kinetic energy at the start.'],
        working: [{ title: 'Energy', text: '$\\tfrac{1}{2}I\\omega^2 = \\tfrac{1}{2}\\times0.5\\times12^2 = 36$ J, and $\\tau\\theta = 36$, so $\\theta = \\dfrac{36}{4} = 9$ rad.' }],
        explanation: 'The equations of motion agree: α = 4/0.5 = 8 rad/s² against the motion, and 12²/(2 × 8) = 9 rad.',
        errors: [
          { value: 'b', mistake: 'Left out the ½ in the kinetic energy', why: '0.5 × 144/4 = 18 rad uses Iω²; the kinetic energy is ½Iω².', misconceptionId: 'half-dropped', key: true },
          { value: 'c', mistake: 'Gave the kinetic energy', why: '36 is the energy in joules; divide it by the torque for the angle.', misconceptionId: 'energy-not-divided' },
          { value: 'd', mistake: 'Did not square the angular speed', why: '½ × 0.5 × 12/4 = 0.75; the kinetic energy depends on ω².', misconceptionId: 'omega-not-squared' },
        ],
      }),
      { type: 'exam', md: 'The derivation $\\tau = I\\alpha$ from work and power carries 3 marks. In numericals write three lines: the torque, the moment of inertia (quote the standard result), then $\\alpha = \\tau/I$. For a block on a heavy pulley, write one equation for each body and link them with $a = R\\alpha$; the tension is less than the weight.' },
    ],
  },
  {
    conceptId: 'angular-momentum-conservation',
    blocks: [
      {
        type: 'text',
        md: 'A particle at distance r from the axis of a turning body has $l = m(\\omega r)r = mr^2\\omega$ about it. Add over the body: about a fixed axis, $$L = I\\omega,$$ in kg m²/s. If no external torque acts about the axis, $dL/dt = 0$ and the **angular momentum is conserved**; when the moment of inertia changes, $$I_1\\omega_1 = I_2\\omega_2.$$ A smaller moment of inertia means a larger angular speed. Forces that pass through the axis, or are parallel to it, such as the weight of a skater on level ice, have no torque about it.\n\n- A skater or a dancer spins faster with the arms pulled in.\n- A diver tucks in to somersault quickly, then stretches out to enter the water with little spin.\n- A student on a swivel chair with dumb-bells: arms in, faster; arms out, slower.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Angular momentum of a disc.** A 10 kg disc of radius 0.2 m turns at 50 rad/s about its central axis: $I = \\tfrac{1}{2}\\times10\\times0.2^2 = 0.2$ kg m² and $L = I\\omega = 10$ kg m²/s.\n\n**A diver.** Stretched out, a diver’s moment of inertia is 12 kg m² and the turning is 0.5 rev/s. Tucked in, it is 4 kg m²: $\\omega_2 = 0.5\\times\\dfrac{12}{4} = 1.5$ rev/s. Rev/s may be used on both sides.\n\n**One disc on another.** A disc with $I = 0.3$ kg m² turns at 10 rad/s; a second, at rest, with 0.2 kg m² about the same axle, is dropped on it, and they end up turning together: $\\omega = \\dfrac{0.3\\times10}{0.3 + 0.2} = 6$ rad/s.\n\n**A jump on to a platform (Entrance).** A 20 kg child runs at 5 m/s along a tangent and jumps on to the rim of a platform at rest, radius 2 m, $I = 120$ kg m². About the axle $L = mvR = 200$, and the child adds $mR^2 = 80$ to I: $\\omega = 200/200 = 1$ rad/s.',
      },
      {
        type: 'why',
        md: '**Is the kinetic energy conserved too?** Usually not. Write it as $K = \\dfrac{L^2}{2I}$: with L fixed, a smaller I means more kinetic energy.\n\n- The student who pulls the dumb-bells in does work, and that work becomes the extra kinetic energy. If I falls from 6 to 4 kg m² with ω at first 2 rad/s, ω becomes 3 rad/s and K rises from 12 J to 18 J.\n- For the two discs above, K falls from $\\tfrac{1}{2}\\times0.3\\times10^2 = 15$ J to $\\tfrac{1}{2}\\times0.5\\times6^2 = 9$ J: the rubbing turned 6 J into heat, as in a collision where bodies stick.',
      },
      check(10, 'angular-momentum-conservation', {
        prompt: 'A spinning skater pulls both arms in, so that the skater’s moment of inertia about the vertical axis becomes half of what it was. No external torque acts about this axis. What happens to the kinetic energy of rotation?',
        options: [
          { id: 'a', text: 'It doubles.' },
          { id: 'b', text: 'It stays the same.' },
          { id: 'c', text: 'It becomes four times as large.' },
          { id: 'd', text: 'It becomes half as large.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Iω stays the same, so ω doubles. Put both into ½Iω².'],
        working: [{ title: 'Energy', text: '$K = \\dfrac{L^2}{2I}$: L is constant and I is halved, so K doubles.' }],
        explanation: 'The skater’s arms do work as they pull inwards, and that work is the extra kinetic energy.',
        errors: [
          { value: 'b', mistake: 'Thought the kinetic energy is conserved', why: 'Only Iω is conserved here; the arms do work, so ½Iω² grows.', misconceptionId: 'ke-conserved', key: true },
          { value: 'c', mistake: 'Used the new angular speed with the old moment of inertia', why: 'ω doubles, so ω² is four times as large, but I is halved at the same time: ½ × 4 = 2.', misconceptionId: 'inertia-unchanged' },
          { value: 'd', mistake: 'Kept the angular speed the same', why: 'ω does not stay the same: with I halved and Iω fixed, it doubles.', misconceptionId: 'omega-unchanged' },
        ],
      }),
      { type: 'exam', md: 'A 3-mark question asks you to state the law, show it from $d\\vec{L}/dt = \\vec{\\tau}_{\\text{ext}}$ and give two examples. In every example say why the external torque is zero, and what I and ω each do. For L = Iω, quote the moment of inertia first. Never write that the kinetic energy stays the same.' },
    ],
  },
  {
    conceptId: 'axes-theorems',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.rolling`, mode: 'axes' },
      {
        type: 'text',
        md: '**Entrance extra (JEE and NEET); not in the CBSE course.** Two theorems turn the few standard values into many.\n\n**Parallel axes.** For any body, $$I = I_{\\text{cm}} + Md^2,$$ where $I_{\\text{cm}}$ is about the axis **through the centre of mass** parallel to the one you want, and d is the distance between the two. Of all parallel axes, the one through the centre of mass gives the least I.\n\n**Perpendicular axes.** For a **flat** body only, $$I_z = I_x + I_y,$$ where x and y are any two axes at right angles in its plane and z is at right angles to the plane through the same point. It holds because each point of a flat body has $r^2 = x^2 + y^2$ from the z-axis.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Disc about an axis through its rim**, at right angles to its plane. A 10 kg disc of radius 0.5 m: $I = \\tfrac{1}{2}MR^2 + MR^2 = \\tfrac{3}{2}MR^2 = 3.75$ kg m².\n\n**Diameter.** A disc’s two diameters at right angles are alike, so $2I_{\\text{dia}} = \\tfrac{1}{2}MR^2$ and $I_{\\text{dia}} = \\tfrac{1}{4}MR^2$. A **tangent in the plane** is parallel to a diameter: $\\tfrac{1}{4}MR^2 + MR^2 = \\tfrac{5}{4}MR^2$. For a ring the same steps give $\\tfrac{1}{2}MR^2$ and $\\tfrac{3}{2}MR^2$.\n\n**Rod about one end.** $\\tfrac{1}{12}ML^2 + M(L/2)^2 = \\tfrac{1}{3}ML^2$. **Sphere about a tangent**: $\\tfrac{2}{5}MR^2 + MR^2 = \\tfrac{7}{5}MR^2$.\n\n**Rectangular sheet**, 12 kg, 1 m by 2 m, through its centre at right angles to it: $I_z = \\tfrac{1}{12}M(a^2 + b^2) = 1\\times(1 + 4) = 5$ kg m².',
      },
      {
        type: 'why',
        md: '**Two traps.** First, the parallel axes theorem always starts from the centre of mass. To go from one axis to another when neither passes through it, go through the centre: subtract $Md_1^2$, then add $Md_2^2$. Secondly, the perpendicular axes theorem fails for a sphere, a cylinder or a block, because their points also have a height z.\n\n**Adding parts.** Moments of inertia about the **same axis** add. For a frame of rods, find each rod’s I about the common axis with the parallel axes theorem, then add them all.',
      },
      check(
        11,
        'axes-theorems',
        {
          prompt: 'A thin uniform rod of mass M and length L has moment of inertia ML²/12 about the axis through its middle at right angles to it. What is its moment of inertia about the parallel axis through the point of the rod L/6 from its middle?',
          options: [
            { id: 'a', text: '$\\tfrac{1}{9}ML^2$' },
            { id: 'b', text: '$\\tfrac{1}{12}ML^2$' },
            { id: 'c', text: '$\\tfrac{1}{36}ML^2$' },
            { id: 'd', text: '$\\tfrac{7}{36}ML^2$' },
          ],
          answer: 'a',
          conventions: [],
          hints: ['The axis through the middle passes through the centre of mass, so I = I_cm + Md² starts from it.'],
          working: [{ title: 'Parallel axes', text: '$I = \\tfrac{1}{12}ML^2 + M\\left(\\tfrac{L}{6}\\right)^2 = \\tfrac{3}{36}ML^2 + \\tfrac{1}{36}ML^2 = \\tfrac{1}{9}ML^2$.' }],
          explanation: 'Moving the axis away from the centre of mass always adds Md², here ML²/36.',
          errors: [
            { value: 'b', mistake: 'Left out the Md² term', why: 'ML²/12 is about the axis through the middle; the new axis is L/6 away, so add M(L/6)².', misconceptionId: 'md2-dropped', key: true },
            { value: 'c', mistake: 'Gave only Md²', why: 'M(L/6)² is the part for moving the axis; the rod also has ML²/12 about the parallel axis through its middle.', misconceptionId: 'cm-term-dropped' },
            { value: 'd', mistake: 'Measured d from the end of the rod', why: 'The point is L/3 from the nearer end, but d runs from the centre of mass: L/6.', misconceptionId: 'wrong-axis-distance' },
          ],
        },
        ['jee-main', 'jee-adv', 'neet'],
      ),
    ],
  },
  {
    conceptId: 'rolling',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.rolling`, mode: 'race' },
      {
        type: 'text',
        md: '**Entrance extra (JEE Advanced); not in the CBSE course.** A wheel that **rolls without slipping** moves forward while it turns. When it has turned once it has moved one circumference, so its centre moves at $$v = \\omega R.$$ Each point has the forward velocity v of the centre plus the turning velocity ωr about it.\n\n- **Contact point**: the two cancel, so it is at rest for an instant.\n- **Top**: the two add, so it moves at 2v.\n- **Any other point**: add the two velocities as vectors, with the angle between them. The turning velocity is along the tangent, at right angles to the radius of the point.\n\nThe kinetic energy has two parts, for the motion of the centre of mass and for the turning about it: $$K = \\tfrac{1}{2}mv^2 + \\tfrac{1}{2}I\\omega^2 = \\tfrac{1}{2}mv^2\\left(1 + \\beta\\right), \\qquad \\beta = \\dfrac{I}{mR^2}.$$ β is 1 for a ring or thin hollow cylinder, ½ for a disc or solid cylinder, 2/5 for a solid sphere.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Energy.** A 10 kg solid cylinder rolls at 2 m/s: $K = \\tfrac{1}{2}\\times10\\times2^2\\times1.5 = 30$ J, of which 10 J is in the turning.\n\n**Speed after a drop** (g = 9.8 m/s²; zero of potential energy at the bottom). Friction acts at a point at rest, so it does no work, and $mgh = \\tfrac{1}{2}mv^2(1 + \\beta)$: $$v = \\sqrt{\\dfrac{2gh}{1 + \\beta}}.$$ A thin hollow cylinder rolling down through 2.5 m reaches $\\sqrt{\\dfrac{2\\times9.8\\times2.5}{2}} = \\sqrt{24.5} = 4.95$ m/s; a block sliding without friction would reach 7 m/s.',
      },
      {
        type: 'why',
        md: '**The race down a slope.** Along the slope $mg\\sin\\theta - f = ma$; about the centre $fR = I\\alpha$ with $a = R\\alpha$, so $f = \\beta ma$ and $$a = \\dfrac{g\\sin\\theta}{1 + \\beta}.$$ Mass and radius cancel; only the shape matters. The solid sphere wins, then the disc, then the ring: the more of the mass is at the rim, the more of the energy goes into turning. To roll without slipping the static friction must be at least $f = \\dfrac{\\beta}{1 + \\beta}mg\\sin\\theta$, so on a steep or smooth slope a body slips.',
      },
      check(
        12,
        'rolling',
        {
          prompt: 'A bicycle wheel of mass m and radius R rolls without slipping along a level road. Its moment of inertia about its axle is ¾mR². What fraction of its total kinetic energy is in its turning about the axle?',
          options: [
            { id: 'a', text: '3/7' },
            { id: 'b', text: '3/4' },
            { id: 'c', text: '4/7' },
            { id: 'd', text: '1/2' },
          ],
          answer: 'a',
          conventions: [],
          hints: ['Write both parts in terms of ½mv².'],
          working: [{ title: 'Two parts', text: 'Turning: $\\tfrac{3}{4}\\left(\\tfrac{1}{2}mv^2\\right)$. Total: $\\left(1 + \\tfrac{3}{4}\\right)\\left(\\tfrac{1}{2}mv^2\\right)$. Fraction: $\\dfrac{3/4}{7/4} = \\dfrac{3}{7}$.' }],
          explanation: 'In general the fraction is β/(1 + β). It is less than the ½ of a ring, because the spokes and the hub are nearer the axle than the rim.',
          errors: [
            { value: 'b', mistake: 'Compared with the translational part instead of the total', why: '3/4 is turning energy ÷ ½mv²; the total also contains the turning energy.', misconceptionId: 'fraction-of-translation', key: true },
            { value: 'c', mistake: 'Gave the fraction in the forward motion', why: '4/7 is the share of ½mv²; the turning has the rest.', misconceptionId: 'rotation-ignored' },
            { value: 'd', mistake: 'Shared the energy equally', why: 'Equal shares hold only for a ring or a thin hollow cylinder, with I = mR².', misconceptionId: 'equal-shares' },
          ],
        },
        ['jee-adv'],
      ),
    ],
  },
];
