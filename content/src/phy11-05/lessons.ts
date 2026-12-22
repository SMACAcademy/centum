import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-5 Work, Energy and Power: 4 teaching blocks and one check per concept, with room for one lab block
 * each when the labs merge (docs/chapters/physics-11-05.md names the lab mode). The work–energy theorem, the energy of
 * a spring, the elastic collision and the vertical circle are storyboards with marks on every marked step, and each
 * storyboard's marks equal its exam note's and its long answer's. Checked against the 2026-27 reprint, whose wording,
 * examples and figures are not used (ADR 0005). No check reuses a lab default or a number from the block above it.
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

const G_NOTE = 'Take g = 9.8 m/s².';

const PUSH: GraphFigure = {
  type: 'graph',
  xLabel: 'x',
  yLabel: 'F',
  xUnit: 'm',
  yUnit: 'N',
  x: [0, 6],
  y: [-8, 14],
  gridStep: [1, 2],
  series: [{ label: 'Force along the motion', points: [[0, 12], [2, 12], [4, 0], [5, -6]], style: 'solid' }],
  ariaSummary: 'Force against position: the force is a steady 12 N from x = 0 to x = 2 m, then falls in a straight line to 0 at x = 4 m and on to −6 N at x = 5 m.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'work-constant',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.energy`, mode: 'work' },
      {
        type: 'text',
        md: 'In physics a force does **work** only when the body it acts on moves, and only through the part of the motion along the force. A constant force $\\vec{F}$ that displaces a body by $\\vec{d}$ does work $$W = \\vec{F}\\cdot\\vec{d} = Fd\\cos\\theta,$$ where θ is the angle between the force and the displacement.\n\n- Work is a **scalar**, measured in **joules**: 1 J = 1 N m, the work done when 1 N pushes a body 1 m along itself.\n- $0^\\circ \\le \\theta < 90^\\circ$: positive work, the force helps the motion (gravity on a falling apple).\n- $\\theta = 90^\\circ$: **zero** work (the floor’s normal force on a sliding box; the string on a stone going round a circle).\n- $90^\\circ < \\theta \\le 180^\\circ$: negative work, the force opposes the motion (friction on a sliding box).',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**At an angle.** A suitcase is pulled 10 m along a level airport floor by a strap at 60° to the floor, with a steady pull of 30 N: $W = 30\\times10\\times\\cos60^\\circ = 150$ J. Only the forward part of the pull, $F\\cos\\theta = 15$ N, does work.\n\n**In components.** A force $\\vec{F} = (3\\hat{i} + 4\\hat{j})$ N acts while a body moves by $\\vec{d} = (5\\hat{i} - 2\\hat{j})$ m: $W = F_xd_x + F_yd_y = 15 - 8 = 7$ J. Multiply matching components, keep their signs, then add.',
      },
      {
        type: 'why',
        md: '**Tired is not the same as working.** Hold a heavy bag still for ten minutes and your arms ache, yet you do no work on the bag: it does not move. A satellite in a circular orbit is pulled by gravity at right angles to its motion, so gravity does no work on it and its speed stays the same. Work measures energy handed over, and a force at right angles to the motion hands over none.',
      },
      check(1, 'work-constant', {
        prompt: 'A gardener pushes a lawnmower 12 m along level ground with a steady push of 25 N along its handle. The handle makes an angle θ with the ground, where cos θ = 0.8 and sin θ = 0.6. How much work does the push do?',
        options: [
          { id: 'a', text: '240 J' },
          { id: 'b', text: '300 J' },
          { id: 'c', text: '180 J' },
          { id: 'd', text: '375 J' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Only the part of the push along the motion, F cos θ, does work.'],
        working: [{ title: 'Work', text: '$W = Fd\\cos\\theta = 25\\times12\\times0.8 = 240$ J.' }],
        explanation: 'The downward part of the push, F sin θ, is at right angles to the motion and does no work.',
        errors: [
          { value: 'b', mistake: 'Left out the angle', why: '25 × 12 = 300 J treats the whole push as acting along the ground.', misconceptionId: 'angle-ignored', key: true },
          { value: 'c', mistake: 'Used the sine of the angle', why: '25 × 12 × 0.6 = 180 J uses the part of the push at right angles to the ground, which does no work.', misconceptionId: 'sin-for-cos' },
          { value: 'd', mistake: 'Divided by cos θ', why: '300/0.8 = 375 J; the work is Fd times cos θ, which is never larger than Fd.', misconceptionId: 'cos-divided' },
        ],
      }),
      { type: 'exam', md: 'One-mark items ask when work is zero or negative, or for its unit and whether it is a scalar. Numericals give the angle between the force and the motion (with its cosine) or the two vectors in $\\hat{i}, \\hat{j}, \\hat{k}$ form: write $W = Fd\\cos\\theta$ or $W = \\vec{F}\\cdot\\vec{d}$ first, then substitute.' },
    ],
  },
  {
    conceptId: 'variable-force',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.energy`, mode: 'work' },
      {
        type: 'text',
        md: 'Most real forces change as a body moves: a spring pulls harder the more it is stretched, a rocket’s thrust changes as it climbs. To find the work, split the displacement into small steps Δx, so small that the force is nearly constant over each. Each step adds $F(x)\\,\\Delta x$, the area of a thin strip under the **force–displacement graph**. Adding all the strips and letting Δx shrink gives $$W = \\int_{x_i}^{x_f} F\\,dx = \\text{area under the } F\\text{–}x \\text{ graph}.$$ Area **below** the x-axis, where the force points against the motion, counts as **negative** work.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A catapult’s band is drawn back slowly, the force rising in a straight line from 0 to 30 N over 0.4 m. The graph is a triangle, so the work done on the band is $\\tfrac{1}{2}\\times0.4\\times30 = 6$ J. Had the force been a steady 30 N all the way, the area would be a rectangle, $30\\times0.4 = 12$ J: twice as much.',
      },
      {
        type: 'why',
        md: '**Read the graph in pieces.** Split the area into rectangles, triangles and trapeziums, find each one, and give each its sign before adding. In exams, a constant part of the graph is a rectangle (Fd), a straight rise or fall is a triangle or a trapezium, and the part below the axis is taken away. Using the largest force times the whole distance is the most common slip.',
      },
      { type: 'figure', figure: PUSH },
      check(2, 'variable-force', {
        prompt: 'The graph above shows how the force along the motion of a cart changes with its position as it moves from x = 0 to x = 5 m. How much work does the force do over the whole 5 m?',
        options: [
          { id: 'a', text: '33 J' },
          { id: 'b', text: '39 J' },
          { id: 'c', text: '36 J' },
          { id: 'd', text: '60 J' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Rectangle from 0 to 2 m, triangle above the axis from 2 m to 4 m, triangle below it from 4 m to 5 m.'],
        working: [{ title: 'Areas', text: '$12\\times2 + \\tfrac{1}{2}\\times2\\times12 - \\tfrac{1}{2}\\times1\\times6 = 24 + 12 - 3 = 33$ J.' }],
        explanation: 'From 4 m to 5 m the force points against the motion, so that piece of area is negative work.',
        errors: [
          { value: 'b', mistake: 'Added the area below the axis', why: '24 + 12 + 3 = 39 J treats the backward force as helping the motion.', misconceptionId: 'negative-area-added', key: true },
          { value: 'c', mistake: 'Left out the area below the axis', why: '24 + 12 = 36 J stops at 4 m; the last metre takes 3 J away.', misconceptionId: 'negative-area-ignored' },
          { value: 'd', mistake: 'Used the largest force times the whole distance', why: '12 × 5 = 60 J would need a steady 12 N all the way.', misconceptionId: 'peak-times-distance' },
        ],
      }),
    ],
  },
  {
    conceptId: 'kinetic-energy',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.energy`, mode: 'energy' },
      {
        type: 'text',
        md: '**Energy** is the capacity to do work. A moving body can do work as it is stopped: a hammer drives a nail, moving water turns a turbine. The energy a body has because it moves is its **kinetic energy**, $$K = \\tfrac{1}{2}mv^2.$$ It is the work a net force must do to bring the body from rest up to speed v.\n\n- K is a scalar, measured in joules, and is never negative.\n- It depends on the **square** of the speed: twice the speed, four times the kinetic energy.\n- With momentum $p = mv$: $$K = \\dfrac{p^2}{2m}, \\qquad p = \\sqrt{2mK}.$$',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 0.4 kg football is kicked off at 15 m/s: $K = \\tfrac{1}{2}\\times0.4\\times15^2 = 45$ J, and $p = 0.4\\times15 = 6$ kg m/s. Check: $p^2/(2m) = 36/0.8 = 45$ J.\n\nTwo bodies with the same momentum: the lighter one has more kinetic energy, since K = p²/(2m). Two bodies with the same kinetic energy: the heavier one has more momentum, since p = √(2mK).',
      },
      {
        type: 'why',
        md: '**Why speed limits matter so much.** A car’s brakes give a roughly fixed stopping force, so the braking distance is set by the work needed, $\\tfrac{1}{2}mv^2$. Go from 40 km/h to 80 km/h and the kinetic energy, and with it the braking distance, becomes four times as large, not twice.',
      },
      check(3, 'kinetic-energy', {
        prompt: 'A runner speeds up from 2 m/s to 6 m/s. By what factor does the runner’s kinetic energy increase?',
        options: [
          { id: 'a', text: '9' },
          { id: 'b', text: '3' },
          { id: 'c', text: '4' },
          { id: 'd', text: 'It cannot be found without the runner’s mass.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['K is proportional to v², so the factor is (v₂/v₁)².'],
        working: [{ title: 'Ratio', text: '$\\dfrac{K_2}{K_1} = \\left(\\dfrac{6}{2}\\right)^2 = 9$.' }],
        explanation: 'The mass is the same before and after, so it cancels from the ratio.',
        errors: [
          { value: 'b', mistake: 'Took kinetic energy as proportional to speed', why: 'Three times the speed gives 3² = 9 times the kinetic energy.', misconceptionId: 'ke-linear', key: true },
          { value: 'c', mistake: 'Squared the increase in speed', why: '(6 − 2)/2 = 2 and 2² = 4 squares the wrong thing; the ratio of the speeds is 3.', misconceptionId: 'increase-squared' },
          { value: 'd', mistake: 'Thought the mass is needed', why: 'The same mass appears in both energies and cancels from the ratio.', misconceptionId: 'mass-needed' },
        ],
      }),
      { type: 'exam', md: 'One-mark items ask how K changes when the speed or the momentum changes, and compare bodies with equal momenta or equal kinetic energies using K = p²/(2m). In numericals change km/h to m/s first, and keep the ½.' },
    ],
  },
  {
    conceptId: 'work-energy-theorem',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.energy`, mode: 'work' },
      {
        type: 'text',
        md: '**The work–energy theorem:** the net work done on a body by all the forces acting on it equals the change in its kinetic energy, $$W_{\\text{net}} = K_f - K_i = \\tfrac{1}{2}mv^2 - \\tfrac{1}{2}mu^2.$$ The net work is the sum of the works of all the forces, each with its sign; it is the same as the work of the net force. Positive net work speeds a body up, negative net work slows it down, and zero net work leaves its speed unchanged. The theorem holds for varying forces too: since $\\dfrac{dK}{dt} = mv\\dfrac{dv}{dt} = Fv$ and $v\\,dt = dx$, each small step gives $dK = F\\,dx$.',
      },
      {
        type: 'storyboard',
        id: 'sb-we-theorem',
        title: 'The work–energy theorem for a constant force',
        steps: [
          { md: '**Set-up**: a constant net force F acts on a body of mass m along its motion. Over a displacement s its speed changes from u to v.', changed: ['F', 'm', 's', 'u → v'] },
          { md: '**Kinematics**: the acceleration is constant, so $v^2 - u^2 = 2as$.', changed: ['v² − u² = 2as'], marks: 1 },
          { md: '**Multiply by m/2** and use the second law, $F = ma$: $\\tfrac{1}{2}mv^2 - \\tfrac{1}{2}mu^2 = mas = Fs$.', changed: ['× m/2', 'F = ma'], marks: 1 },
          { md: '**Conclusion**: Fs is the work done by the net force, so $W_{\\text{net}} = K_f - K_i$: the net work equals the change in kinetic energy.', changed: ['W = ΔK'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 5 kg crate starts from rest and is pushed 6 m across a rough floor by a steady horizontal 25 N, against 10 N of friction.\n\nWork by the push: $25\\times6 = 150$ J. Work by friction: $-10\\times6 = -60$ J. The normal force and the weight, at right angles to the motion, do none.\n\n$W_{\\text{net}} = 90$ J $= \\tfrac{1}{2}\\times5\\times v^2$, so $v^2 = 36$ and $v = 6$ m/s.',
      },
      check(4, 'work-energy-theorem', {
        prompt: 'A 0.2 kg ice-hockey puck slides at 10 m/s and comes to rest after 25 m on the ice. What is the average friction force on it?',
        options: [
          { id: 'a', text: '0.4 N' },
          { id: 'b', text: '0.8 N' },
          { id: 'c', text: '0.08 N' },
          { id: 'd', text: '10 N' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The work done by friction, −f × 25 m, equals the change in kinetic energy.'],
        working: [{ title: 'Work–energy', text: '$K_i = \\tfrac{1}{2}\\times0.2\\times10^2 = 10$ J; $f\\times25 = 10$, so $f = 0.4$ N.' }],
        explanation: 'Friction does −10 J of work, taking away all of the puck’s kinetic energy.',
        errors: [
          { value: 'b', mistake: 'Left out the ½ in the kinetic energy', why: '0.2 × 100/25 = 0.8 N uses mv² for the kinetic energy.', misconceptionId: 'half-dropped', key: true },
          { value: 'c', mistake: 'Did not square the speed', why: '0.2 × 10/25 = 0.08 N uses mv, the momentum, in place of the energy.', misconceptionId: 'square-dropped' },
          { value: 'd', mistake: 'Gave the kinetic energy as the force', why: '10 J is the work friction must do; divide it by the 25 m.', misconceptionId: 'ke-for-force' },
        ],
      }),
      { type: 'exam', md: 'Stating the theorem and proving it for a constant force is a 3-mark item: one mark each for v² − u² = 2as, for multiplying by m/2 with F = ma, and for naming Fs as the work. Numericals on stopping distances and braking forces are 2 or 3 marks: list every force’s work with its sign.' },
    ],
  },
  {
    conceptId: 'potential-energy',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.energy`, mode: 'friction' },
      {
        type: 'text',
        md: 'Lift a vase onto a shelf and gravity does −mgh of work on it; lower it back down and gravity does +mgh. However the vase goes up, straight or by a winding stair, gravity’s work depends only on where it starts and ends. A force like this is **conservative**: its work depends only on the end points, and round any **closed path** it is zero. For a conservative force we can define a **potential energy** U, with $$\\Delta U = -W, \\qquad F = -\\dfrac{dU}{dx}.$$ Near the Earth’s surface $U = mgh$, where h is the height above a level we choose as zero.\n\n- Conservative: gravity, the spring force, the electrostatic force.\n- **Non-conservative**: friction, air resistance. Their work depends on the path; round a closed path it is negative, and the energy appears as heat.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 10 kg box is raised 3 m, once by a straight lift and once up a long ramp. With g = 9.8 m/s², its potential energy rises by $10\\times9.8\\times3 = 294$ J both times.\n\nNow push a crate 4 m across a floor and back, against 5 N of friction. Friction opposes the motion on both legs: $-5\\times4 - 5\\times4 = -40$ J, not zero. No potential energy can be defined for friction.',
      },
      {
        type: 'why',
        md: '**Only changes count.** Taking the floor or the table top as the zero changes every value of U by the same amount, but not the difference between two points, and only differences appear in physics. So U can be negative: a stone at the bottom of a well, below a zero taken at the ground, has negative potential energy. Always say where the zero is.',
      },
      check(5, 'potential-energy', {
        prompt: 'A 3 kg bag is carried up a winding staircase from the ground floor to a landing 4 m higher, and then brought straight back down in a lift. What net work does gravity do on the bag over the whole round trip?',
        options: [
          { id: 'a', text: '0 J' },
          { id: 'b', text: '−117.6 J' },
          { id: 'c', text: '−235.2 J' },
          { id: 'd', text: 'It cannot be found without the length of the staircase.' },
        ],
        answer: 'a',
        conventions: [G_NOTE],
        hints: ['Gravity is conservative: what is its work round a closed path?'],
        working: [{ title: 'Two legs', text: 'Going up: $-3\\times9.8\\times4 = -117.6$ J. Coming down: $+117.6$ J. Total: 0 J.' }],
        explanation: 'The bag ends where it started, so gravity’s work over the round trip is zero, whatever the paths.',
        errors: [
          { value: 'b', mistake: 'Counted only the way up', why: '−117.6 J is the work on the way up; on the way down gravity does +117.6 J.', misconceptionId: 'one-leg-only', key: true },
          { value: 'c', mistake: 'Added both legs as negative', why: 'On the way down the bag moves along gravity, so that leg’s work is positive.', misconceptionId: 'closed-path-adds' },
          { value: 'd', mistake: 'Thought gravity’s work depends on the path', why: 'Gravity is conservative: only the start and end heights matter.', misconceptionId: 'path-dependent' },
        ],
      }),
      { type: 'exam', md: 'Two- and three-mark items ask you to define a conservative force, give two examples of each kind, and show that gravity’s work depends only on the change in height. One-mark items test F = −dU/dx and the choice of zero.' },
    ],
  },
  {
    conceptId: 'spring',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.scenes`, mode: 'spring' },
      {
        type: 'text',
        md: 'Stretch or compress a spring by x from its natural length and it pulls or pushes back with $$F = -kx \\quad\\text{(Hooke’s law)},$$ where k, the **spring constant** in N/m, measures its stiffness. To stretch it slowly you must apply $+kx$, a force that grows in a straight line with x. The work you do is stored in the spring as **elastic potential energy**: $$U = \\tfrac{1}{2}kx^2,$$ with the zero at the natural length. The spring force is conservative: from an extension $x_1$ to $x_2$ the work needed is $\\tfrac{1}{2}k(x_2^2 - x_1^2)$.',
      },
      {
        type: 'storyboard',
        id: 'sb-spring',
        title: 'The potential energy of a stretched spring',
        steps: [
          { md: '**Applied force**: to stretch the spring slowly, the pull must balance the spring force at every stage, $F = kx$, so the F–x graph is a straight line through the origin; the work is the area under it.', changed: ['F = kx', 'W = area'], marks: 1 },
          { md: '**Area**: up to an extension x the area is a triangle of base x and height kx, so $W = \\tfrac{1}{2}\\times x\\times kx = \\tfrac{1}{2}kx^2$, stored as $U = \\tfrac{1}{2}kx^2$.', changed: ['U = ½kx²'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 0.8 kg block slides at 3 m/s on a smooth floor into a spring with k = 720 N/m. It stops when all its kinetic energy is in the spring: $\\tfrac{1}{2}\\times0.8\\times3^2 = \\tfrac{1}{2}\\times720\\times x^2$, so $x^2 = 0.01$ m² and $x = 0.1$ m. The spring then pushes the block back out at 3 m/s.',
      },
      check(6, 'spring', {
        prompt: 'A spring stores 2 J of energy when it is stretched by 1 cm. How much energy does it store when it is stretched by 3 cm?',
        options: [
          { id: 'a', text: '18 J' },
          { id: 'b', text: '6 J' },
          { id: 'c', text: '2 J' },
          { id: 'd', text: '0.22 J' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['U = ½kx², so U grows as the square of the stretch.'],
        working: [{ title: 'Ratio', text: '$\\dfrac{U_2}{U_1} = \\left(\\dfrac{3}{1}\\right)^2 = 9$, so $U_2 = 9\\times2 = 18$ J.' }],
        explanation: 'Three times the stretch stores nine times the energy.',
        errors: [
          { value: 'b', mistake: 'Took the energy as proportional to the stretch', why: 'U = ½kx² grows as x², not as x.', misconceptionId: 'spring-linear', key: true },
          { value: 'c', mistake: 'Thought the stored energy depends only on k', why: 'k is the same, but U also depends on how far the spring is stretched.', misconceptionId: 'k-only' },
          { value: 'd', mistake: 'Inverted the ratio', why: '2/9 J would mean a larger stretch stores less energy.', misconceptionId: 'ratio-inverted' },
        ],
      }),
      { type: 'exam', md: 'Deriving U = ½kx² from the area under the F–x graph is a 2-mark item: one mark for the straight-line force F = kx and the work as the area, one for the triangle ½kx². Numericals change cm to m and use ½kx² = ½mv² for a block meeting a spring.' },
    ],
  },
  {
    conceptId: 'energy-conservation',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.energy`, mode: 'energy' },
      {
        type: 'text',
        md: 'When only conservative forces do work, the work–energy theorem gives $W = \\Delta K$ and the potential energy gives $W = -\\Delta U$. So $\\Delta K + \\Delta U = 0$: $$K + U = E \\quad\\text{stays constant.}$$ This is the **conservation of mechanical energy**. Kinetic energy and potential energy change into each other, but their sum does not change.\n\nWhen friction or air resistance also acts, their work equals the change in mechanical energy: $W_{\\text{friction}} = \\Delta E$, a negative amount, and the energy that leaves appears as heat and sound. Total energy, counting every form, is always conserved.',
      },
      {
        type: 'table',
        caption: 'A 0.5 kg stone dropped from 10 m (g = 9.8 m/s², zero of potential energy at the ground, no air resistance)',
        head: ['Height (m)', 'Potential energy (J)', 'Kinetic energy (J)', 'Total (J)'],
        rows: [
          ['10', '49', '0', '49'],
          ['7.5', '36.75', '12.25', '49'],
          ['5', '24.5', '24.5', '49'],
          ['0', '0', '49', '49'],
        ],
      },
      {
        type: 'why',
        md: '**Only the drop matters.** On a smooth slide, curved or straight, the normal force is at right angles to the motion and does no work, so the speed at the bottom is $\\sqrt{2gh}$ for a drop h, whatever the shape. A ball thrown from a cliff with speed u at any angle lands with the same speed, $\\sqrt{u^2 + 2gh}$, because only its height changes, not where it points.',
      },
      check(7, 'energy-conservation', {
        prompt: 'A child starts from rest at the top of a smooth playground slide 1.2 m long whose top is 0.4 m above its bottom. Ignoring air resistance, with what speed does the child reach the bottom?',
        options: [
          { id: 'a', text: '2.8 m/s' },
          { id: 'b', text: '1.98 m/s' },
          { id: 'c', text: '7.84 m/s' },
          { id: 'd', text: '4.85 m/s' },
        ],
        answer: 'a',
        conventions: [G_NOTE, 'Take the bottom of the slide as the zero of gravitational potential energy.'],
        hints: ['mgh at the top becomes ½mv² at the bottom; h is the height, not the length.'],
        working: [{ title: 'Energy', text: '$v = \\sqrt{2gh} = \\sqrt{2\\times9.8\\times0.4} = \\sqrt{7.84} = 2.8$ m/s.' }],
        explanation: 'The mass cancels, and on a smooth slide only the drop in height matters.',
        errors: [
          { value: 'b', mistake: 'Left out the ½ in the kinetic energy', why: '√(gh) = 1.98 m/s comes from mgh = mv²; the kinetic energy is ½mv².', misconceptionId: 'half-dropped', key: true },
          { value: 'c', mistake: 'Forgot the square root', why: '7.84 m²/s² is v².', misconceptionId: 'root-forgotten' },
          { value: 'd', mistake: 'Used the length of the slide for the height', why: '√(2 × 9.8 × 1.2) uses the 1.2 m along the slide; gravity’s work depends on the 0.4 m drop.', misconceptionId: 'length-for-height' },
        ],
      }),
      { type: 'exam', md: 'A 3-mark item asks you to show that the mechanical energy of a freely falling body is the same at the top, part-way down and at the ground. Numericals give the zero of potential energy; write the energy at two points and set them equal, or set the difference equal to the work done by friction.' },
    ],
  },
  {
    conceptId: 'power',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.energy`, mode: 'work' },
      {
        type: 'text',
        md: '**Power** is the rate of doing work, or of handing over energy. Average power: $P = \\dfrac{W}{t}$. Instantaneous power: $P = \\dfrac{dW}{dt} = \\vec{F}\\cdot\\vec{v}$.\n\n- Unit: the **watt**, 1 W = 1 J/s. One horsepower is about 746 W.\n- A vehicle moving at a steady speed v needs a driving force equal to all the forces against it, so its engine delivers $P = Fv$.\n- The **kilowatt hour** is a unit of **energy**: $1\\ \\text{kWh} = 1000\\ \\text{W}\\times3600\\ \\text{s} = 3.6\\times10^6$ J.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A car cruises at a steady 25 m/s on a level road against 600 N of air resistance and rolling friction. Its wheels must push forwards with 600 N, so $P = Fv = 600\\times25 = 15000$ W = 15 kW. Up a slope the engine must also supply $mg\\sin\\theta$, the part of the weight down the slope.',
      },
      {
        type: 'why',
        md: '**What the electricity bill counts.** A 2 kW heater left on for 3 hours uses $2\\times3 = 6$ kWh, six “units”, whatever happens in between. Power says how fast energy is used; kilowatt hours say how much. A strong machine does the same work as a weak one, only in less time.',
      },
      check(8, 'power', {
        prompt: 'An electric motor lifts a 60 kg load 5 m straight up at a steady speed in 12 s. What power does the motor deliver to the load?',
        options: [
          { id: 'a', text: '245 W' },
          { id: 'b', text: '2940 W' },
          { id: 'c', text: '25 W' },
          { id: 'd', text: '35280 W' },
        ],
        answer: 'a',
        conventions: [G_NOTE],
        hints: ['The motor does work mgh against gravity; power is that work divided by the time.'],
        working: [{ title: 'Power', text: '$W = mgh = 60\\times9.8\\times5 = 2940$ J; $P = W/t = 2940/12 = 245$ W.' }],
        explanation: 'At a steady speed the load’s kinetic energy does not change, so all the work goes into potential energy.',
        errors: [
          { value: 'b', mistake: 'Gave the work done as the power', why: '2940 J is the work; divide by the 12 s.', misconceptionId: 'energy-for-power', key: true },
          { value: 'c', mistake: 'Used the mass instead of the weight', why: '60 × 5/12 leaves out g: the lifting force is mg = 588 N.', misconceptionId: 'g-dropped' },
          { value: 'd', mistake: 'Multiplied by the time', why: 'Power is work per second, so divide by the time.', misconceptionId: 'time-multiplied' },
        ],
      }),
      { type: 'exam', md: 'One-mark items ask for the SI unit of power, the joules in 1 kWh, or P = F·v. Numericals on pumps, lifts and vehicles are 2 or 3 marks: find the force needed (weight, resistance, mg sin θ), then P = Fv or P = W/t.' },
    ],
  },
  {
    conceptId: 'collisions-elastic',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.collisions`, mode: 'elastic' },
      {
        type: 'text',
        md: 'In a **collision** two bodies push hard on each other for a short time. The forces are equal and opposite (third law) and, with no external force, the **total momentum is conserved in every collision**. Kinetic energy is a different matter: in an **elastic** collision the total kinetic energy is the same after as before; in an **inelastic** one some of it becomes heat, sound and the work of denting the bodies.\n\nFor a head-on elastic collision of $m_1$ moving at $u_1$ with $m_2$ at rest: $$v_1 = \\dfrac{(m_1 - m_2)u_1}{m_1 + m_2}, \\qquad v_2 = \\dfrac{2m_1u_1}{m_1 + m_2}.$$',
      },
      {
        type: 'storyboard',
        id: 'sb-elastic',
        title: 'An elastic collision in one dimension, target at rest',
        steps: [
          { md: '**Set-up**: $m_1$ moving at $u_1$ strikes $m_2$ at rest head-on; afterwards they move along the same line at $v_1$ and $v_2$.', changed: ['m₁, u₁', 'm₂ at rest'] },
          { md: '**Momentum**: $m_1u_1 = m_1v_1 + m_2v_2$, so $m_1(u_1 - v_1) = m_2v_2$.', changed: ['momentum'], marks: 1 },
          { md: '**Kinetic energy**: $\\tfrac{1}{2}m_1u_1^2 = \\tfrac{1}{2}m_1v_1^2 + \\tfrac{1}{2}m_2v_2^2$, so $m_1(u_1^2 - v_1^2) = m_2v_2^2$.', changed: ['kinetic energy'], marks: 1 },
          { md: '**Divide** the second by the first: $u_1 + v_1 = v_2$. The speed of separation equals the speed of approach.', changed: ['u₁ + v₁ = v₂'], marks: 1 },
          { md: '**Solve**: putting $v_2 = u_1 + v_1$ into the momentum equation gives $v_1 = \\dfrac{(m_1 - m_2)u_1}{m_1 + m_2}$ and $v_2 = \\dfrac{2m_1u_1}{m_1 + m_2}$.', changed: ['v₁', 'v₂'], marks: 1 },
          { md: '**Cases**: $m_1 = m_2$: $v_1 = 0$, $v_2 = u_1$, the velocities are exchanged. $m_1 \\gg m_2$: $v_1 \\approx u_1$, $v_2 \\approx 2u_1$. $m_1 \\ll m_2$: $v_1 \\approx -u_1$, the light body bounces back, $v_2 \\approx 0$.', changed: ['equal', 'heavy on light', 'light on heavy'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 0.3 kg steel ball moving at 4 m/s strikes a 0.1 kg steel ball at rest, head-on and elastically.\n\n$v_1 = \\dfrac{0.2\\times4}{0.4} = 2$ m/s and $v_2 = \\dfrac{0.6\\times4}{0.4} = 6$ m/s, both forwards.\n\nCheck the energy: before $\\tfrac{1}{2}\\times0.3\\times16 = 2.4$ J; after $\\tfrac{1}{2}\\times0.3\\times4 + \\tfrac{1}{2}\\times0.1\\times36 = 0.6 + 1.8 = 2.4$ J.',
      },
      check(9, 'collisions-elastic', {
        prompt: 'A billiard ball moving at 5 m/s strikes an identical ball at rest, head-on and elastically. What happens just after the collision?',
        options: [
          { id: 'a', text: 'The first ball stops and the second moves off at 5 m/s.' },
          { id: 'b', text: 'Both balls move forwards together at 2.5 m/s.' },
          { id: 'c', text: 'The first ball bounces back at 5 m/s and the second stays at rest.' },
          { id: 'd', text: 'Each ball moves forwards at about 3.54 m/s.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Put m₁ = m₂ into v₁ = (m₁ − m₂)u₁/(m₁ + m₂).'],
        working: [{ title: 'Equal masses', text: '$v_1 = 0$ and $v_2 = \\dfrac{2m u_1}{2m} = u_1 = 5$ m/s: the velocities are exchanged.' }],
        explanation: 'Only this outcome keeps both the momentum and the kinetic energy unchanged.',
        errors: [
          { value: 'b', mistake: 'Treated the collision as one where the balls stick', why: 'Moving off together keeps the momentum but loses half the kinetic energy; an elastic collision loses none.', misconceptionId: 'stuck-together', key: true },
          { value: 'c', mistake: 'Treated the second ball as a fixed wall', why: 'A free ball moves when it is struck; bouncing back at 5 m/s with the other at rest would turn a momentum of +5m into −5m, which momentum conservation forbids.', misconceptionId: 'wall-like' },
          { value: 'd', mistake: 'Shared the kinetic energy equally', why: '3.54 m/s each keeps the kinetic energy but gives a momentum of 7.07m, more than the 5m before.', misconceptionId: 'ke-shared-equally' },
        ],
      }),
      { type: 'exam', md: 'Finding v₁ and v₂ for an elastic head-on collision with the target at rest, and discussing the special cases, is a 5-mark item: one mark each for momentum, kinetic energy, u₁ + v₁ = v₂, the two results, and the three cases. Give velocities with signs and say which way is positive.' },
    ],
  },
  {
    conceptId: 'collisions-inelastic',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.collisions`, mode: 'inelastic' },
      {
        type: 'text',
        md: 'In an **inelastic** collision momentum is still conserved, because the bodies’ forces on each other are internal, but some kinetic energy is turned into heat, sound and the work of deforming them. When the bodies **stick together** the collision is **perfectly inelastic** and the loss is the greatest possible: $$m_1u_1 + m_2u_2 = (m_1 + m_2)v.$$ With $m_2$ at rest the fraction of kinetic energy lost is $\\dfrac{m_2}{m_1 + m_2}$.\n\nAn **explosion** runs the other way: stored chemical or spring energy becomes kinetic energy, while the total momentum stays what it was, often zero.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 6 kg trolley moving at 2 m/s couples to a 4 kg trolley at rest.\n\nMomentum: $6\\times2 = 10\\times v$, so $v = 1.2$ m/s.\n\nKinetic energy before: $\\tfrac{1}{2}\\times6\\times2^2 = 12$ J. After: $\\tfrac{1}{2}\\times10\\times1.2^2 = 7.2$ J. Lost: 4.8 J, which is $\\tfrac{4}{10}$ of the 12 J, just as $\\dfrac{m_2}{m_1 + m_2}$ says.',
      },
      {
        type: 'why',
        md: '**Where the energy goes.** Squash a ball of clay against another and both warm slightly; a car crash crumples metal and makes a loud bang. The crumple zone of a car is built to take up kinetic energy by deforming, so less of it reaches the people inside. Momentum cannot be lost this way, since every push inside the system has an equal and opposite push.',
      },
      check(10, 'collisions-inelastic', {
        prompt: 'A 3 kg lump of clay sliding at 6 m/s on a smooth floor hits a 1 kg lump at rest and the two stick together. What is their common velocity just after the collision?',
        options: [
          { id: 'a', text: '4.5 m/s' },
          { id: 'b', text: '3 m/s' },
          { id: 'c', text: '6 m/s' },
          { id: 'd', text: '5.2 m/s' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Total momentum before = (combined mass) × common velocity.'],
        working: [{ title: 'Momentum', text: '$3\\times6 = (3 + 1)v$, so $v = 4.5$ m/s.' }],
        explanation: 'Kinetic energy falls from 54 J to 40.5 J; momentum stays 18 kg m/s.',
        errors: [
          { value: 'b', mistake: 'Averaged the two velocities', why: '(6 + 0)/2 ignores the masses; the heavier lump counts for more.', misconceptionId: 'average-velocities', key: true },
          { value: 'c', mistake: 'Divided by one mass only', why: '18/3 = 6 m/s leaves out the 1 kg lump that now moves too.', misconceptionId: 'one-mass-only' },
          { value: 'd', mistake: 'Used conservation of kinetic energy', why: 'Kinetic energy is not conserved when bodies stick; only momentum is.', misconceptionId: 'ke-conserved-inelastic' },
        ],
      }),
      { type: 'exam', md: 'Two- and three-mark items: find the common velocity and the kinetic energy lost when bodies couple, or state which quantities are conserved in elastic and inelastic collisions. One-mark items ask which collision loses the most kinetic energy (the perfectly inelastic one).' },
    ],
  },
  {
    conceptId: 'collisions-2d',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.scenes`, mode: 'glance' },
      {
        type: 'text',
        md: 'Momentum is a vector, so when bodies collide in a plane **each component** is conserved on its own: $$\\sum p_x \\text{ before} = \\sum p_x \\text{ after}, \\qquad \\sum p_y \\text{ before} = \\sum p_y \\text{ after}.$$ If two bodies moving at right angles stick together, their momenta $p_1$ and $p_2$ add like perpendicular vectors: the combined body moves off with momentum $\\sqrt{p_1^2 + p_2^2}$, at an angle α to the first direction with $\\tan\\alpha = p_2/p_1$.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'On an ice rink a 48 kg skater gliding east at 2.5 m/s grabs a 72 kg skater gliding north at 1.25 m/s, and they move off together.\n\n$p_x = 48\\times2.5 = 120$ kg m/s, $p_y = 72\\times1.25 = 90$ kg m/s, so $p = \\sqrt{120^2 + 90^2} = 150$ kg m/s.\n\n$v = 150/120 = 1.25$ m/s, at $\\tan\\alpha = 90/120 = 0.75$ north of east.',
      },
      {
        type: 'why',
        md: '**Equal masses, glancing blow.** When a moving body strikes an identical one at rest, elastically but off-centre, momentum makes the three velocities a triangle, $\\vec{u} = \\vec{v}_1 + \\vec{v}_2$, and kinetic energy makes $u^2 = v_1^2 + v_2^2$. That is Pythagoras: the two bodies move off **at right angles** to each other, on opposite sides of the first direction. Snooker players use this every day.',
      },
      check(11, 'collisions-2d', {
        prompt: 'A firework shell at rest bursts into three pieces of equal mass. Two of them fly off at right angles to each other, each at 10 m/s. How fast does the third piece move?',
        options: [
          { id: 'a', text: '14.1 m/s' },
          { id: 'b', text: '20 m/s' },
          { id: 'c', text: '0 m/s' },
          { id: 'd', text: '7.07 m/s' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The total momentum stays zero: the third piece’s momentum must cancel the vector sum of the other two.'],
        working: [{ title: 'Components', text: 'The two pieces carry $10m$ along x and $10m$ along y; their sum is $10\\sqrt{2}\\,m$. The third piece has the same mass m, so $v = 10\\sqrt{2} = 14.1$ m/s, opposite to that sum.' }],
        explanation: 'Each component of momentum is conserved separately.',
        errors: [
          { value: 'b', mistake: 'Added the perpendicular momenta as numbers', why: '10m + 10m treats momenta at right angles as if they were in the same line.', misconceptionId: 'momenta-added', key: true },
          { value: 'c', mistake: 'Subtracted the perpendicular momenta', why: 'Perpendicular momenta do not cancel; their sum has size 10√2 m.', misconceptionId: 'momenta-subtracted' },
          { value: 'd', mistake: 'Divided by the mass of two pieces', why: 'The third piece has mass m, not 2m.', misconceptionId: 'wrong-mass' },
        ],
      }),
      { type: 'exam', md: 'Two-dimensional collisions appear as 2- or 3-mark numericals: write the x and y momentum equations separately, then combine with Pythagoras and tan α. Entrance papers add the glancing elastic collision of equal masses (moving off at 90°).' },
    ],
  },
  {
    conceptId: 'vertical-circle',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.scenes`, mode: 'loop' },
      {
        type: 'text',
        md: 'Whirl a bob on a string in a **vertical** circle of radius r and its speed does not stay the same: gravity has a part along the path, slowing the bob as it rises and speeding it up as it falls. The tension, along the radius, is always at right angles to the motion and does no work, so energy conservation links the speeds: $v_{\\text{bottom}}^2 = v_{\\text{top}}^2 + 4gr$.\n\n- At the **bottom** the centre is above: $T - mg = \\dfrac{mv^2}{r}$, the tension is greatest.\n- At the **top** the centre is below: $T + mg = \\dfrac{mv^2}{r}$, the tension is least.\n- A string can only pull, $T \\ge 0$, so at the top $v^2 \\ge gr$.\n- On the inside of a loop of track the normal force takes the place of the tension: the track can only push, $N \\ge 0$, so the same least speeds hold. A rigid **rod** can push as well as pull, so a body on a rod need only reach the top: $\\sqrt{4gr}$ at the bottom is enough.\n- On a string, a body given more than $\\sqrt{2gr}$ but less than $\\sqrt{5gr}$ at the bottom rises above the level of the centre and the string goes slack before the top; with $\\sqrt{2gr}$ or less it only swings to and fro below the centre.',
      },
      {
        type: 'storyboard',
        id: 'sb-vertical-circle',
        title: 'The least speed for a complete vertical circle',
        steps: [
          { md: '**Set-up**: a bob of mass m on a light string of length r moves in a vertical circle; take the zero of potential energy at the lowest point.', changed: ['m', 'r', 'U = 0 at bottom'] },
          { md: '**Top**: $T_t + mg = \\dfrac{mv_t^2}{r}$; the string stays taut while $T_t \\ge 0$, so the least speed at the top is $v_t = \\sqrt{gr}$.', changed: ['T_t = 0', 'v_t = √(gr)'], marks: 1 },
          { md: '**Energy** from the bottom to the top, a rise of 2r: $\\tfrac{1}{2}mv_b^2 = \\tfrac{1}{2}mv_t^2 + mg(2r)$.', changed: ['energy'], marks: 1 },
          { md: '**Least speed at the bottom**: $v_b^2 = gr + 4gr = 5gr$, so $v_b = \\sqrt{5gr}$.', changed: ['v_b = √(5gr)'], marks: 1 },
          { md: '**Tension at the bottom**: $T_b - mg = \\dfrac{mv_b^2}{r} = 5mg$, so $T_b = 6mg$.', changed: ['T_b = 6mg'], marks: 1 },
          { md: '**In general**: for any speed, $T_b - T_t = \\dfrac{m(v_b^2 - v_t^2)}{r} + 2mg = 4mg + 2mg = 6mg$.', changed: ['T_b − T_t = 6mg'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A stone on a string 0.5 m long is to go round a complete vertical circle (g = 9.8 m/s²).\n\nTop: $v_t = \\sqrt{9.8\\times0.5} = \\sqrt{4.9} \\approx 2.21$ m/s at least.\n\nBottom: $v_b = \\sqrt{5\\times9.8\\times0.5} = \\sqrt{24.5} \\approx 4.95$ m/s at least. Any slower, and the string goes slack before the stone reaches the top.',
      },
      check(12, 'vertical-circle', {
        prompt: 'A bob on a string passes the highest point of a vertical circle at exactly the least speed it can have there. Which force supplies the centripetal force at that point?',
        options: [
          { id: 'a', text: 'The weight alone; the tension there is zero.' },
          { id: 'b', text: 'The tension, which there equals the weight.' },
          { id: 'c', text: 'None: the weight is balanced by an outward centrifugal force.' },
          { id: 'd', text: 'None is needed at the least speed.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['At the top, T + mg = mv²/r. What is T at the least speed?'],
        working: [{ title: 'Top', text: 'At the least speed $T = 0$, so $mg = \\dfrac{mv^2}{r}$: gravity alone pulls the bob towards the centre.' }],
        explanation: 'Any slower and the weight would be more than the centripetal force needed: the bob would fall inside the circle.',
        errors: [
          { value: 'c', mistake: 'Used a centrifugal force to balance the weight', why: 'Seen from the ground there is no outward force; the bob is not in equilibrium but accelerating towards the centre.', misconceptionId: 'centrifugal-balance', key: true },
          { value: 'b', mistake: 'Took the tension at the top as the weight', why: 'At the least speed the tension falls to zero; the weight alone supplies mv²/r.', misconceptionId: 'tension-equals-weight' },
          { value: 'd', mistake: 'Thought no centripetal force is needed', why: 'The bob is still going round a circle, so it needs mv²/r towards the centre; here gravity supplies it.', misconceptionId: 'no-force-needed' },
        ],
      }),
      { type: 'exam', md: 'Deriving the least speeds at the top and the bottom of a vertical circle and the tensions there is a 5-mark item: one mark each for the top condition, the energy equation, √(5gr), T at the bottom = 6mg, and T_b − T_t = 6mg. Say where the zero of potential energy is.' },
    ],
  },
];
