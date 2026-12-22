import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { CH } from './concepts';

/**
 * Lessons for XI-3 Motion in a Plane: 3–6 teaching blocks per concept, each with an exam note; the parallelogram law,
 * the path of a projectile, its time, height and range, and the centripetal acceleration as storyboards with marks
 * on every step. Original wording (ADR 0005); facts checked against the 2026-27 reprint, whose wording, examples and
 * figures are not used. Lab blocks are added after the chapter's labs are merged (docs/chapters/physics-11-03.md
 * names the lab mode for each concept).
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

const g = fact('g').value;
const DEG = Math.PI / 180;
/** Points of a projectile's path from launch to landing, for a graph figure (g from @centum/facts). */
const path = (u: number, deg: number, steps = 12): [number, number][] => {
  const ux = u * Math.cos(deg * DEG);
  const uy = u * Math.sin(deg * DEG);
  const T = (2 * uy) / g;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (T * i) / steps;
    return [Number((ux * t).toFixed(2)), Number(Math.max(0, uy * t - 0.5 * g * t * t).toFixed(2))];
  });
};

const TRAJECTORY: GraphFigure = {
  type: 'graph',
  xLabel: 'Horizontal distance x',
  yLabel: 'Height y',
  xUnit: 'm',
  yUnit: 'm',
  x: [0, 45],
  y: [0, 15],
  gridStep: [5, 5],
  series: [{ label: '20 m/s at 45°', points: path(20, 45), style: 'solid' }],
  ariaSummary: 'The path of a ball launched at 20 m/s, 45° above the horizontal, with g = 9.8 m/s²: a symmetric parabola rising to about 10 m and landing about 41 m away.',
};

const PAIR: GraphFigure = {
  type: 'graph',
  xLabel: 'Horizontal distance x',
  yLabel: 'Height y',
  xUnit: 'm',
  yUnit: 'm',
  x: [0, 40],
  y: [0, 20],
  gridStep: [5, 5],
  series: [
    { label: '20 m/s at 30°', points: path(20, 30), style: 'solid' },
    { label: '20 m/s at 60°', points: path(20, 60), style: 'dashed' },
  ],
  ariaSummary: 'Two paths at the same speed, 20 m/s, launched at 30° and at 60°: the 60° path climbs about three times as high but both land at the same point, about 35 m away.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'scalars-vectors',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.vectors`, mode: 'add' },
      {
        type: 'text',
        md: 'Walk 3 m and you could end up anywhere on a circle of radius 3 m round where you started. To say **where** you are, the size is not enough: you also need the direction. That splits physical quantities into two kinds.\n- A **scalar** has only a size (with its unit): mass, time, temperature, distance, speed, energy. Scalars add like ordinary numbers.\n- A **vector** has a size **and** a direction, and adds by the triangle law: displacement, velocity, acceleration, force.\n\nIn print a vector is written in bold, **A**, or with an arrow, $\\vec{A}$; its magnitude is $|\\vec{A}|$ or simply $A$.',
      },
      {
        type: 'steps',
        title: 'Position and displacement',
        steps: [
          { title: 'Pick an origin', md: 'Choose a fixed point O and axes. A body at P has **position vector** $\\vec{r} = \\vec{OP}$: an arrow from O to P.' },
          { title: 'The body moves', md: 'It goes along any path, straight or winding, from P to a new point Q, with position vector $\\vec{r}\\,\'$.' },
          { title: 'Displacement', md: 'The **displacement** is the straight arrow $\\vec{PQ} = \\vec{r}\\,\' - \\vec{r}$. It depends only on where the body started and ended, not on the path between.' },
          { title: 'Compare with distance', md: 'The path length is a scalar and is never less than the size of the displacement. Round a full lap of a track, the path is 400 m and the displacement is zero.' },
        ],
      },
      {
        type: 'why',
        md: '**Equal vectors.** Two vectors are equal when they have the same magnitude **and** the same direction. Where they are drawn does not matter: slide one parallel to itself onto the other and they match. Two arrows of the same length pointing different ways are **not** equal.\n\nAnd a direction alone does not make a vector. Electric current has a sense along a wire, but two currents meeting at a junction add as plain numbers, so current is a scalar.',
      },
      check(1, 'scalars-vectors', {
        prompt: 'An autorickshaw drives once round a circular road of circumference 1.2 km and stops where it began. What are the distance travelled and the size of its displacement?',
        options: [
          { id: 'a', text: 'Distance 1.2 km; displacement 0' },
          { id: 'b', text: 'Distance 1.2 km; displacement 1.2 km' },
          { id: 'c', text: 'Distance 0; displacement 1.2 km' },
          { id: 'd', text: 'Distance 0; displacement 0' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Displacement joins the start to the finish in a straight line.'],
        working: [{ title: 'Reason', text: 'The path length is the whole circumference, 1.2 km. The start and finish are the same point, so the displacement is the null vector.' }],
        explanation: 'Distance follows the path; displacement only compares the end points.',
        errors: [
          { value: 'b', mistake: 'Took the displacement as the path length', why: 'The displacement is the straight arrow from start to finish, and here they are the same point.', misconceptionId: 'displacement-is-path', key: true },
          { value: 'c', mistake: 'Swapped distance and displacement', why: 'It is the distance that follows the path, 1.2 km.', misconceptionId: 'displacement-is-path' },
          { value: 'd', mistake: 'Set the distance to zero as well', why: 'Distance is the length of path covered, which is never zero for a moving body.', misconceptionId: 'speed-is-vector' },
        ],
      }),
      { type: 'exam', md: 'One-mark items ask you to sort quantities into scalars and vectors (watch speed, distance, current and work: all scalars), to compare distance with displacement, or to say when two vectors are equal. Give the reason in one line: “same magnitude and same direction”.' },
    ],
  },
  {
    conceptId: 'vector-algebra',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.vectors`, mode: 'add' },
      {
        type: 'text',
        md: '**Multiplying by a number.** $\\lambda\\vec{A}$ is a vector of magnitude $|\\lambda|A$. It points along $\\vec{A}$ if $\\lambda > 0$ and the opposite way if $\\lambda < 0$. So $2\\vec{A}$ is twice as long, and $-\\vec{A}$ is the same length turned round. A number with a unit works too: a velocity multiplied by a time is a displacement.\n\n**Adding.** Put the tail of $\\vec{B}$ on the head of $\\vec{A}$; the sum $\\vec{R} = \\vec{A} + \\vec{B}$ runs from the tail of $\\vec{A}$ to the head of $\\vec{B}$ (the **triangle law**). Drawing both from one point and completing the parallelogram gives the same $\\vec{R}$ as its diagonal (the **parallelogram law**).',
      },
      {
        type: 'table',
        caption: 'The rules of vector addition',
        head: ['Rule', 'In symbols', 'What it means'],
        rows: [
          ['Commutative', 'A + B = B + A', 'The order of adding does not matter'],
          ['Associative', '(A + B) + C = A + (B + C)', 'Group them any way'],
          ['Null vector', 'A + (−A) = 0', 'A vector of zero size; its direction is not defined'],
          ['Subtraction', 'A − B = A + (−B)', 'Add the reversed vector; A − B is the reverse of B − A'],
          ['Size of the sum', '|A − B| ≤ |A + B| ≤ A + B', 'Largest when the two point the same way, smallest when opposite'],
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A cyclist rides 6 km east, then 8 km west. With east as $\\hat{i}$, the displacement is $6\\hat{i} + (-8)\\hat{i} = -2\\hat{i}$: 2 km **west**, though the distance ridden is 14 km.\n\nHad the second leg been 8 km north instead, the displacement would be $\\sqrt{6^2 + 8^2} = 10$ km. Two vectors of 6 and 8 units can give a resultant of any size from 2 to 14 units, depending on the angle between them.',
      },
      {
        type: 'why',
        md: 'Why not just add the sizes? Because the parts may pull different ways. Two people pulling a cart with 300 N each give 600 N only if they pull side by side; pulling at right angles they give about 424 N, and pulling against each other, nothing.',
      },
      check(2, 'vector-algebra', {
        prompt: 'Two forces of 5 N and 12 N act at one point. Which of these could NOT be the size of their resultant?',
        options: [
          { id: 'a', text: '4 N' },
          { id: 'b', text: '7 N' },
          { id: 'c', text: '13 N' },
          { id: 'd', text: '17 N' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The resultant lies between the difference and the sum of the two sizes.'],
        working: [{ title: 'Range', text: 'The resultant lies from 12 − 5 = 7 N (opposite) to 12 + 5 = 17 N (together). 13 N is the right-angle case. 4 N is below the smallest possible value.' }],
        explanation: 'The two extremes are the forces opposed and the forces together.',
        errors: [
          { value: 'd', mistake: 'Thought the sum is never reached', why: 'Pointing the same way, the forces give exactly 17 N.', misconceptionId: 'resultant-bounds', key: true },
          { value: 'b', mistake: 'Thought the resultant cannot be smaller than the larger force', why: 'Opposed forces give 12 − 5 = 7 N, less than 12 N.', misconceptionId: 'resultant-bounds' },
          { value: 'c', mistake: 'Thought only the sum and the difference are possible', why: 'Any angle between gives a value between 7 N and 17 N; 13 N comes at 90°.', misconceptionId: 'magnitudes-add' },
        ],
      }),
      { type: 'exam', md: 'Draw the triangle or parallelogram neatly, with arrowheads, and label the resultant. State the range |A − B| ≤ R ≤ A + B when asked which values are possible. For subtraction, draw −B and add it.' },
    ],
  },
  {
    conceptId: 'resolution',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.vectors`, mode: 'resolve' },
      {
        type: 'text',
        md: 'A **unit vector** has magnitude 1 and no unit; it only marks a direction. Along the axes we use $\\hat{i}$, $\\hat{j}$ and $\\hat{k}$. Along any vector, $\\hat{A} = \\vec{A}/A$, so $\\vec{A} = A\\hat{A}$.\n\nAny vector in the xy-plane is the sum of a vector along x and a vector along y. For $\\vec{A}$ at angle $\\theta$ to the x-axis, $$\\vec{A} = A_x\\hat{i} + A_y\\hat{j},\\quad A_x = A\\cos\\theta,\\quad A_y = A\\sin\\theta.$$ $A_x$ and $A_y$ are the **rectangular components**: numbers that may be positive, negative or zero.',
      },
      {
        type: 'steps',
        title: 'Going back from components to the vector',
        steps: [
          { title: 'Magnitude', md: 'The components are at right angles, so $A = \\sqrt{A_x^2 + A_y^2}$.' },
          { title: 'Direction', md: '$\\tan\\theta = A_y/A_x$; check the signs to find the right quadrant.' },
          { title: 'In three dimensions', md: '$\\vec{A} = A_x\\hat{i} + A_y\\hat{j} + A_z\\hat{k}$ and $A = \\sqrt{A_x^2 + A_y^2 + A_z^2}$. With $\\alpha, \\beta, \\gamma$ the angles to the axes, $A_x = A\\cos\\alpha$, $A_y = A\\cos\\beta$, $A_z = A\\cos\\gamma$.' },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A kite string pulls with 40 N at 30° above the horizontal.\n\nHorizontal component: $40\\cos 30^\\circ = 34.6$ N. Vertical component: $40\\sin 30^\\circ = 20.0$ N.\n\nCheck: $\\sqrt{34.6^2 + 20.0^2} = 40.0$ N.',
      },
      {
        type: 'why',
        md: 'Which component gets the cosine? The one **along the line the angle is measured from**. If the angle were given from the vertical instead, the vertical component would be $A\\cos\\theta$. Always look at where the angle starts.',
      },
      check(3, 'resolution', {
        prompt: 'A velocity of 10 m/s points at 60° to the y-axis, in the xy-plane, with positive x and y components. What is its y-component?',
        options: [
          { id: 'a', text: '5.0 m/s' },
          { id: 'b', text: '8.7 m/s' },
          { id: 'c', text: '10 m/s' },
          { id: 'd', text: '0 m/s' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The angle is measured from the y-axis this time.'],
        working: [{ title: 'Component', text: 'Measured from the y-axis, $v_y = 10\\cos 60^\\circ = 5.0$ m/s (and $v_x = 10\\sin 60^\\circ = 8.7$ m/s).' }],
        explanation: 'The cosine goes with the axis the angle is measured from.',
        errors: [
          { value: 'b', mistake: 'Used sin for the y-component out of habit', why: 'The angle is from the y-axis, so the y-component takes the cosine.', misconceptionId: 'sin-cos-swap', key: true },
          { value: 'c', mistake: 'Gave the whole velocity', why: 'A component of a slanting vector is smaller than the vector.', misconceptionId: 'component-is-magnitude' },
          { value: 'd', mistake: 'Thought a slanting vector has no y-component', why: 'Only a vector along x has a zero y-component.', misconceptionId: 'component-is-magnitude' },
        ],
      }),
      { type: 'exam', md: 'Show the resolution on a diagram: the vector, the angle, and the two components drawn along the axes. Write A_x = A cos θ and A_y = A sin θ with θ marked. Questions on unit vectors often ask for Â = A/A.' },
    ],
  },
  {
    conceptId: 'analytical-addition',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.vectors`, mode: 'add' },
      {
        type: 'text',
        md: 'Drawing to scale is slow. With components, adding is just arithmetic: $$\\vec{A} + \\vec{B} = (A_x + B_x)\\hat{i} + (A_y + B_y)\\hat{j} + (A_z + B_z)\\hat{k}.$$ For two vectors given by size and angle, the parallelogram gives the resultant directly.',
      },
      {
        type: 'storyboard',
        id: 'sb-resultant',
        title: 'The magnitude and direction of the resultant (parallelogram law)',
        steps: [
          { md: '**Diagram**: $\\vec{A}$ along OP and $\\vec{B}$ along OQ with angle $\\theta$ between them; complete the parallelogram OPSQ. The diagonal OS is $\\vec{R}$. Drop a perpendicular SN from S onto OP extended.', changed: ['parallelogram', 'SN'], marks: 1 },
          { md: '**Sides of the right triangle**: PS equals OQ, so PN $= B\\cos\\theta$ and SN $= B\\sin\\theta$. Then ON $= A + B\\cos\\theta$.', changed: ['PN', 'SN'], marks: 1 },
          { md: '**Magnitude**: in triangle ONS, $R^2 = (A + B\\cos\\theta)^2 + (B\\sin\\theta)^2 = A^2 + B^2 + 2AB\\cos\\theta$.', changed: ['R²'], marks: 1 },
          { md: '**Direction**: with $\\alpha$ the angle between $\\vec{R}$ and $\\vec{A}$, $\\tan\\alpha = \\dfrac{SN}{ON} = \\dfrac{B\\sin\\theta}{A + B\\cos\\theta}$.', changed: ['α'], marks: 1 },
          { md: '**Checks**: $\\theta = 0$ gives $R = A + B$; $\\theta = 180^\\circ$ gives $R = |A - B|$; $\\theta = 90^\\circ$ gives $R = \\sqrt{A^2 + B^2}$.', changed: ['special cases'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'Forces of 6 N and 10 N act with 60° between them.\n\n$R = \\sqrt{36 + 100 + 2(6)(10)\\cos 60^\\circ} = \\sqrt{196} = 14$ N.\n\n$\\tan\\alpha = \\dfrac{10\\sin 60^\\circ}{6 + 10\\cos 60^\\circ} = \\dfrac{8.66}{11} = 0.787$, so $\\alpha \\approx 38^\\circ$ from the 6 N force.',
      },
      {
        type: 'why',
        md: 'The triangle’s cosine rule has $-2AB\\cos C$, where C is the angle **inside the triangle**, which is $180^\\circ - \\theta$. Since $\\cos(180^\\circ - \\theta) = -\\cos\\theta$, the sign flips to $+2AB\\cos\\theta$ when $\\theta$ is the angle between the vectors drawn tail to tail.',
      },
      check(4, 'analytical-addition', {
        prompt: 'Two forces of equal size F act at a point with 120° between them. What is the size of their resultant?',
        options: [
          { id: 'a', text: 'F' },
          { id: 'b', text: '2F' },
          { id: 'c', text: '√3 F' },
          { id: 'd', text: 'Zero' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['cos 120° = −½.'],
        working: [{ title: 'Resultant', text: '$R^2 = F^2 + F^2 + 2F^2\\cos 120^\\circ = 2F^2 - F^2 = F^2$, so $R = F$.' }],
        explanation: 'At 120°, two equal vectors and their resultant make an equilateral triangle.',
        errors: [
          { value: 'c', mistake: 'Wrote −2AB cos θ', why: 'With θ the angle between the forces the term is +2F² cos 120° = −F², giving R = F, not √3 F.', misconceptionId: 'cosine-sign', key: true },
          { value: 'b', mistake: 'Added the sizes', why: 'They add to 2F only when they point the same way.', misconceptionId: 'added-magnitudes' },
          { value: 'd', mistake: 'Thought the forces cancel', why: 'Equal forces cancel only when exactly opposite (180°).', misconceptionId: 'subtracted-magnitudes' },
        ],
      }),
      { type: 'exam', md: 'The parallelogram-law derivation is a 3-mark answer: diagram with the perpendicular, the two sides of the right triangle, R², and tan α. Add the special cases (0°, 90°, 180°) for full marks in a 5-mark question.' },
    ],
  },
  {
    conceptId: 'scalar-product',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.vectors`, mode: 'resolve' },
      {
        type: 'text',
        md: 'The **scalar product** (dot product) of two vectors is a number: $$\\vec{A}\\cdot\\vec{B} = AB\\cos\\theta.$$ Read it as “the size of $\\vec{A}$ times the component of $\\vec{B}$ along $\\vec{A}$” (or the other way round). It is positive for $\\theta < 90^\\circ$, zero at $90^\\circ$ and negative beyond.',
      },
      {
        type: 'table',
        caption: 'Properties of the scalar product',
        head: ['Property', 'Result'],
        rows: [
          ['Order', 'A·B = B·A (commutative)'],
          ['Distributive', 'A·(B + C) = A·B + A·C'],
          ['Unit vectors', 'î·î = ĵ·ĵ = k̂·k̂ = 1;  î·ĵ = ĵ·k̂ = k̂·î = 0'],
          ['From components', 'A·B = A_xB_x + A_yB_y + A_zB_z'],
          ['A vector with itself', 'A·A = A²'],
          ['Angle between two vectors', 'cos θ = A·B / (AB)'],
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: '$\\vec{A} = 2\\hat{i} + 3\\hat{j} - \\hat{k}$ and $\\vec{B} = \\hat{i} - \\hat{j} + 2\\hat{k}$.\n\n$\\vec{A}\\cdot\\vec{B} = (2)(1) + (3)(-1) + (-1)(2) = -3$.\n\n$A = \\sqrt{14}$, $B = \\sqrt{6}$, so $\\cos\\theta = \\dfrac{-3}{\\sqrt{84}} = -0.327$ and $\\theta \\approx 109^\\circ$.',
      },
      {
        type: 'why',
        md: 'Work is the everyday scalar product: $W = \\vec{F}\\cdot\\vec{d} = Fd\\cos\\theta$. Pushing at right angles to the motion, like the pull of a string on a stone going round a circle, does no work, because $\\cos 90^\\circ = 0$.',
      },
      check(5, 'scalar-product', {
        prompt: 'For which value of p are $\\vec{A} = 2\\hat{i} + p\\hat{j}$ and $\\vec{B} = 3\\hat{i} - 6\\hat{j}$ perpendicular?',
        options: [
          { id: 'a', text: 'p = 1' },
          { id: 'b', text: 'p = −1' },
          { id: 'c', text: 'p = −2' },
          { id: 'd', text: 'p = −4' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Perpendicular vectors have A·B = 0.'],
        working: [{ title: 'Condition', text: '$\\vec{A}\\cdot\\vec{B} = (2)(3) + (p)(-6) = 6 - 6p = 0$, so $p = 1$.' }],
        explanation: 'A zero scalar product is the test for perpendicular vectors.',
        errors: [
          { value: 'b', mistake: 'Dropped the minus sign of −6', why: 'The ĵ product is (p)(−6) = −6p, so 6 − 6p = 0.', misconceptionId: 'dot-sign-slip', key: true },
          { value: 'c', mistake: 'Kept the cross terms 2(−6) and 3p', why: 'Only like components multiply in the dot product, since î·ĵ = 0.', misconceptionId: 'dot-cross-terms' },
          { value: 'd', mistake: 'Used the condition for parallel vectors', why: 'p = −4 makes A a multiple of B (2/3 = p/(−6)): parallel, not perpendicular.', misconceptionId: 'parallel-for-perpendicular' },
        ],
      }),
      { type: 'exam', md: 'State A·B = AB cos θ, then the component form. Common 1- and 2-mark items: the angle between two vectors, a value that makes them perpendicular, or the work done by a force.' },
    ],
  },
  {
    conceptId: 'vector-product',
    blocks: [
      {
        type: 'text',
        md: 'The **vector product** (cross product) of two vectors is a **vector**: $$\\vec{C} = \\vec{A}\\times\\vec{B},\\quad C = AB\\sin\\theta,$$ at right angles to the plane of $\\vec{A}$ and $\\vec{B}$. Its direction follows the **right-hand rule**: point the fingers along $\\vec{A}$ and curl them towards $\\vec{B}$ through the smaller angle; the thumb points along $\\vec{A}\\times\\vec{B}$. (A right-handed screw turned from A to B advances the same way.)',
      },
      {
        type: 'table',
        caption: 'Properties of the vector product',
        head: ['Property', 'Result'],
        rows: [
          ['Order', 'B × A = −(A × B): not commutative'],
          ['Distributive', 'A × (B + C) = A × B + A × C'],
          ['Parallel vectors', 'A × A = 0; î × î = ĵ × ĵ = k̂ × k̂ = 0'],
          ['Unit vectors in turn', 'î × ĵ = k̂, ĵ × k̂ = î, k̂ × î = ĵ (reverse order: minus)'],
          ['In the xy-plane', 'A × B = (A_xB_y − A_yB_x) k̂'],
          ['Size as area', '|A × B| = area of the parallelogram on A and B'],
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: '$\\vec{A} = 3\\hat{i} + 2\\hat{j}$, $\\vec{B} = \\hat{i} + 4\\hat{j}$.\n\n$\\vec{A}\\times\\vec{B} = 3\\cdot4\\,(\\hat{i}\\times\\hat{j}) + 2\\cdot1\\,(\\hat{j}\\times\\hat{i}) = 12\\hat{k} - 2\\hat{k} = 10\\hat{k}$.\n\nThe parallelogram on A and B has area 10 square units.',
      },
      {
        type: 'why',
        md: 'Dot and cross are opposites in a useful way. The dot product is largest for parallel vectors and zero for perpendicular ones; the cross product is zero for parallel vectors and largest for perpendicular ones. Torque and angular momentum, met later, are vector products.',
      },
      check(6, 'vector-product', {
        prompt: 'What is $\\hat{k}\\times\\hat{j}$?',
        options: [
          { id: 'a', text: '−î' },
          { id: 'b', text: 'î' },
          { id: 'c', text: '0' },
          { id: 'd', text: '1' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['ĵ × k̂ = î; reversing the order changes the sign.'],
        working: [{ title: 'Order', text: 'The cyclic order is î → ĵ → k̂ → î. ĵ × k̂ = î, so k̂ × ĵ = −î.' }],
        explanation: 'Going against the cyclic order gives a minus sign.',
        errors: [
          { value: 'b', mistake: 'Ignored the order', why: 'The vector product is not commutative: k̂ × ĵ = −(ĵ × k̂).', misconceptionId: 'cross-commutes', key: true },
          { value: 'c', mistake: 'Treated it like a dot product of different unit vectors', why: 'k̂ and ĵ are perpendicular, so their cross product has size 1.', misconceptionId: 'dot-for-cross' },
          { value: 'd', mistake: 'Gave a number', why: 'A vector product is a vector, here along x.', misconceptionId: 'dot-for-cross' },
        ],
      }),
      { type: 'exam', md: 'State |A × B| = AB sin θ, its direction by the right-hand rule, and B × A = −A × B. Expect short items on unit-vector products and the area of a parallelogram.' },
    ],
  },
  {
    conceptId: 'plane-kinematics',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.projectile`, mode: 'components' },
      {
        type: 'text',
        md: 'In a plane, a body’s position is $\\vec{r} = x\\hat{i} + y\\hat{j}$. As it moves from $\\vec{r}$ to $\\vec{r}\\,\'$ in time $\\Delta t$:\n- the **displacement** is $\\Delta\\vec{r} = \\Delta x\\,\\hat{i} + \\Delta y\\,\\hat{j}$;\n- the **average velocity** is $\\bar{\\vec{v}} = \\Delta\\vec{r}/\\Delta t$, along $\\Delta\\vec{r}$;\n- the **instantaneous velocity** is the limit as $\\Delta t \\to 0$: $$\\vec{v} = \\frac{d\\vec{r}}{dt} = v_x\\hat{i} + v_y\\hat{j},\\quad v_x = \\frac{dx}{dt},\\ v_y = \\frac{dy}{dt}.$$',
      },
      {
        type: 'steps',
        title: 'Why the velocity is along the tangent',
        steps: [
          { title: 'A chord', md: 'Over a time Δt the displacement is the chord from P to a nearby point on the path.' },
          { title: 'Shrink Δt', md: 'As Δt gets smaller the second point slides towards P and the chord turns.' },
          { title: 'The limit', md: 'In the limit the chord becomes the **tangent** at P: the instantaneous velocity always points along the path, in the direction of motion.' },
        ],
      },
      {
        type: 'text',
        md: 'The **acceleration** is the rate of change of velocity: $$\\vec{a} = \\frac{d\\vec{v}}{dt} = a_x\\hat{i} + a_y\\hat{j},\\quad a_x = \\frac{dv_x}{dt},\\ a_y = \\frac{dv_y}{dt}.$$ Because velocity is a vector, changing only its **direction** is an acceleration too. In a plane, $\\vec{a}$ can point any way relative to $\\vec{v}$.',
      },
      check(7, 'plane-kinematics', {
        prompt: 'A car goes round a bend at a steady 40 km/h. Which statement is correct?',
        options: [
          { id: 'a', text: 'The car is accelerating, because the direction of its velocity is changing' },
          { id: 'b', text: 'The car has no acceleration, because its speed is constant' },
          { id: 'c', text: 'The car’s velocity points towards the centre of the bend' },
          { id: 'd', text: 'The car’s acceleration is along its velocity' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Velocity has a direction as well as a size.'],
        working: [{ title: 'Reason', text: 'The speed is steady but the direction of motion turns, so the velocity changes: there is an acceleration. The velocity is along the tangent; the acceleration points into the bend.' }],
        explanation: 'Any change in velocity, in size or direction, is an acceleration.',
        errors: [
          { value: 'b', mistake: 'Equated constant speed with no acceleration', why: 'A change of direction alone changes the velocity.', misconceptionId: 'constant-speed-no-accel', key: true },
          { value: 'c', mistake: 'Pointed the velocity to the centre', why: 'The velocity is along the tangent; it is the acceleration that points inwards.', misconceptionId: 'velocity-towards-centre' },
          { value: 'd', mistake: 'Put the acceleration along the velocity', why: 'Here the speed does not change at all, so no part of the acceleration is along v.', misconceptionId: 'accel-along-velocity' },
        ],
      }),
      { type: 'exam', md: 'Given x(t) and y(t), differentiate each to get v_x and v_y, then the speed √(v_x² + v_y²) and the direction tan θ = v_y/v_x. Differentiate again for the acceleration. Show each derivative on its own line.' },
    ],
  },
  {
    conceptId: 'constant-acceleration',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.projectile`, mode: 'components' },
      {
        type: 'text',
        md: '**Uniform velocity.** If $\\vec{v}$ is constant, $\\vec{r} = \\vec{r}_0 + \\vec{v}t$: a straight line at a steady rate.\n\n**Constant acceleration.** If $\\vec{a}$ is constant, the straight-line equations hold as vectors: $$\\vec{v} = \\vec{v}_0 + \\vec{a}t,\\qquad \\vec{r} = \\vec{r}_0 + \\vec{v}_0t + \\tfrac{1}{2}\\vec{a}t^2.$$',
      },
      {
        type: 'steps',
        title: 'The same equations, one axis at a time',
        steps: [
          { title: 'Along x', md: '$v_x = v_{0x} + a_xt$, and $x = x_0 + v_{0x}t + \\tfrac{1}{2}a_xt^2$.' },
          { title: 'Along y', md: '$v_y = v_{0y} + a_yt$, and $y = y_0 + v_{0y}t + \\tfrac{1}{2}a_yt^2$.' },
          { title: 'Joined by time', md: 'The two motions run independently; the only link is that both use the same t.' },
          { title: 'Combine', md: 'Find the magnitude and direction at the end: $v = \\sqrt{v_x^2 + v_y^2}$, $r = \\sqrt{x^2 + y^2}$.' },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A toy boat starts from the origin with $\\vec{v}_0 = 2\\hat{i}$ m/s and has $\\vec{a} = 0.5\\hat{j}$ m/s². After 4 s:\n\n$x = 2\\times4 = 8$ m; $y = \\tfrac{1}{2}(0.5)(16) = 4$ m; distance from the origin $= \\sqrt{64 + 16} = 8.94$ m.\n\n$v_x = 2$ m/s, $v_y = 0.5\\times4 = 2$ m/s, so the speed is $2.83$ m/s at 45° to x.',
      },
      {
        type: 'why',
        md: 'This splitting is the key idea of the whole chapter. A projectile is just the case $a_x = 0$, $a_y = -g$: steady motion along x and free fall along y, happening at once.',
      },
      { type: 'exam', md: 'Write the two component equations separately, substitute, and only then combine into a magnitude. Board items sometimes ask you to derive v = v₀ + a t and r = r₀ + v₀t + ½at² in vector form from the definitions.' },
    ],
  },
  {
    conceptId: 'projectile',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.projectile`, mode: 'launch' },
      {
        type: 'text',
        md: 'A **projectile** is a body thrown into the air and then left to gravity alone. Take x horizontal and y vertically up, launch from the origin with speed $u$ at angle $\\theta$ above the horizontal, and ignore air resistance. Then $$u_x = u\\cos\\theta,\\quad u_y = u\\sin\\theta,\\quad a_x = 0,\\quad a_y = -g.$$ So $x = (u\\cos\\theta)t$ and $y = (u\\sin\\theta)t - \\tfrac{1}{2}gt^2$.',
      },
      { type: 'figure', figure: TRAJECTORY },
      {
        type: 'storyboard',
        id: 'sb-trajectory',
        title: 'The path of a projectile is a parabola',
        steps: [
          { md: '**Set up**: origin at the launch point, x horizontal, y up; components $u\\cos\\theta$ and $u\\sin\\theta$; acceleration $g$ downwards only.', changed: ['axes', 'components'], marks: 0.5 },
          { md: '**Horizontal motion**: no horizontal force, so $x = (u\\cos\\theta)t$, giving $t = \\dfrac{x}{u\\cos\\theta}$.', changed: ['x(t)'], marks: 1 },
          { md: '**Vertical motion**: $y = (u\\sin\\theta)t - \\tfrac{1}{2}gt^2$.', changed: ['y(t)'], marks: 0.5 },
          { md: '**Eliminate t**: $y = x\\tan\\theta - \\dfrac{g}{2u^2\\cos^2\\theta}x^2$.', changed: ['y(x)'], marks: 1 },
          { md: '**Conclusion**: this is $y = ax - bx^2$ with constants a and b, the equation of a parabola.', changed: ['parabola'], marks: 0.5 },
        ],
      },
      {
        type: 'table',
        caption: 'Time of flight and greatest height (launch and landing at the same level)',
        head: ['Quantity', 'How it is found', 'Result'],
        rows: [
          ['Time to the top', 'v_y = 0 at the top: u sin θ − g t = 0', 't = u sin θ / g'],
          ['Time of flight', 'y = 0 again; the fall takes as long as the rise', 'T = 2u sin θ / g'],
          ['Greatest height', 'v_y² = u_y² − 2gH with v_y = 0', 'H = u² sin² θ / (2g)'],
          ['At the top', 'only the horizontal part is left', 'v = u cos θ, a = g downwards'],
          ['Thrown horizontally from height h', 'u_y = 0: h = ½ g t²', 't = √(2h/g), x = u√(2h/g)'],
        ],
      },
      check(8, 'projectile', {
        prompt: 'A ball is thrown at an angle above the horizontal. Air resistance is ignored. At the highest point of its path, which is true?',
        options: [
          { id: 'a', text: 'Its velocity is horizontal and its acceleration is g downwards' },
          { id: 'b', text: 'Its velocity and its acceleration are both zero' },
          { id: 'c', text: 'Its velocity is zero and its acceleration is g downwards' },
          { id: 'd', text: 'Its velocity is horizontal and its acceleration is zero' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['What happens to each component of the velocity during the flight?'],
        working: [{ title: 'Reason', text: 'At the top only the vertical velocity is zero; the horizontal velocity u cos θ is unchanged. Gravity acts throughout, so the acceleration is g downwards all the way.' }],
        explanation: 'Zero vertical velocity at the top is not zero velocity.',
        errors: [
          { value: 'c', mistake: 'Set the whole velocity to zero at the top', why: 'Only the vertical part is zero; the ball still moves sideways at u cos θ.', misconceptionId: 'top-velocity-zero', key: true },
          { value: 'd', mistake: 'Set the acceleration to zero at the top', why: 'Gravity does not switch off: the acceleration is g downwards throughout.', misconceptionId: 'top-accel-zero' },
          { value: 'b', mistake: 'Set both to zero', why: 'The ball still moves sideways, and gravity still acts.', misconceptionId: 'top-velocity-zero' },
        ],
      }),
      { type: 'exam', md: 'The derivation of the parabola is a 3-mark answer; the expressions for T and H another 2 marks each. State “air resistance neglected” and the axes before you start. A horizontal throw from a height: the time to land is the same as for a body dropped from rest.' },
    ],
  },
  {
    conceptId: 'projectile-range',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.projectile`, mode: 'range' },
      {
        type: 'text',
        md: 'The **horizontal range** R is the horizontal distance covered by the time the projectile returns to its launch level: the steady horizontal speed times the time of flight, $$R = (u\\cos\\theta)\\cdot\\frac{2u\\sin\\theta}{g} = \\frac{u^2\\sin 2\\theta}{g}.$$',
      },
      {
        type: 'storyboard',
        id: 'sb-range',
        title: 'Time of flight, greatest height and range',
        steps: [
          { md: '**Time of flight**: the projectile is back at $y = 0$ when $(u\\sin\\theta)T - \\tfrac{1}{2}gT^2 = 0$, so $T = \\dfrac{2u\\sin\\theta}{g}$.', changed: ['T'], marks: 1 },
          { md: '**Greatest height**: at the top $v_y = 0$, and $0 = u^2\\sin^2\\theta - 2gH$ gives $H = \\dfrac{u^2\\sin^2\\theta}{2g}$.', changed: ['H'], marks: 1 },
          { md: '**Range**: $R = (u\\cos\\theta)T = \\dfrac{2u^2\\sin\\theta\\cos\\theta}{g} = \\dfrac{u^2\\sin 2\\theta}{g}$.', changed: ['R'], marks: 1 },
          { md: '**Greatest range**: $\\sin 2\\theta$ is largest, 1, when $2\\theta = 90^\\circ$: so $\\theta = 45^\\circ$ and $R_{max} = \\dfrac{u^2}{g}$.', changed: ['45°', 'R_max'], marks: 1 },
        ],
      },
      { type: 'figure', figure: PAIR },
      {
        type: 'why',
        md: 'Why do 30° and 60° give the same range? $\\sin 60^\\circ = \\sin 120^\\circ$, and in general $\\sin 2\\theta = \\sin(180^\\circ - 2\\theta) = \\sin 2(90^\\circ - \\theta)$. So any two angles that add up to 90° (equally above and below 45°) land together. The steeper throw stays up longer and climbs higher, while the flatter one moves faster sideways.',
      },
      check(9, 'projectile-range', {
        prompt: 'Keeping the launch speed the same, a student changes the angle from 45° to 60°. What happens to the range on level ground?',
        options: [
          { id: 'a', text: 'It falls to about 87% of the 45° range' },
          { id: 'b', text: 'It rises, because the ball goes higher' },
          { id: 'c', text: 'It stays the same, because 45° and 60° both lie between 30° and 90°' },
          { id: 'd', text: 'It rises to about 122% of the 45° range' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Compare sin 2θ at the two angles.'],
        working: [{ title: 'Ratio', text: '$\\dfrac{R_{60}}{R_{45}} = \\dfrac{\\sin 120^\\circ}{\\sin 90^\\circ} = 0.866$: about 87%.' }],
        explanation: '45° gives the greatest range; any other angle gives less.',
        errors: [
          { value: 'b', mistake: 'Thought a steeper throw goes farther', why: 'Above 45° the range falls, though the height rises.', misconceptionId: 'steeper-farther', key: true },
          { value: 'c', mistake: 'Paired the wrong angles', why: 'Equal ranges need angles adding to 90°: 60° pairs with 30°, not 45°.', misconceptionId: 'complement-supplement' },
          { value: 'd', mistake: 'Used sin θ instead of sin 2θ', why: 'sin 60°/sin 45° = 1.22, but the range depends on sin 2θ: sin 120°/sin 90° = 0.866.', misconceptionId: 'single-angle' },
        ],
      }),
      { type: 'exam', md: 'Derive T, H and R in order (a 3- to 5-mark long answer), then show that R is greatest at 45° and that θ and 90° − θ give equal ranges. Say “launched and landing at the same level”.' },
    ],
  },
  {
    conceptId: 'circular-motion',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.circular`, mode: 'circular' },
      {
        type: 'text',
        md: 'In **uniform circular motion** a body goes round a circle of radius R at a constant speed v. The **angular speed** is the angle swept per second: $$\\omega = \\frac{\\Delta\\theta}{\\Delta t} = \\frac{2\\pi}{T} = 2\\pi\\nu,\\qquad v = \\omega R,$$ with T the period (time for one round) and ν the frequency (rounds per second). ω is in rad/s.',
      },
      {
        type: 'storyboard',
        id: 'sb-centripetal',
        title: 'The centripetal acceleration, a = v²/R',
        steps: [
          { md: '**Two instants**: at P and P′, a short time Δt apart, the velocities $\\vec{v}$ and $\\vec{v}\\,\'$ have the same size v and are along the tangents, each at right angles to its radius.', changed: ['v', 'v′'], marks: 1 },
          { md: '**Similar triangles**: the radius turns through Δθ, and so does the velocity. The triangle of the two position vectors and the triangle of the two velocities are similar: $\\dfrac{|\\Delta\\vec{v}|}{v} = \\dfrac{|\\Delta\\vec{r}|}{R}$.', changed: ['triangles'], marks: 1 },
          { md: '**Divide by Δt**: $\\dfrac{|\\Delta\\vec{v}|}{\\Delta t} = \\dfrac{v}{R}\\dfrac{|\\Delta\\vec{r}|}{\\Delta t}$; as $\\Delta t \\to 0$, $|\\Delta\\vec{r}|/\\Delta t \\to v$, so $a_c = \\dfrac{v^2}{R}$.', changed: ['a = v²/R'], marks: 1 },
          { md: '**Direction**: as Δt → 0, $\\Delta\\vec{v}$ becomes perpendicular to $\\vec{v}$, pointing along the radius **towards the centre**: a centripetal acceleration. With $v = \\omega R$, $a_c = \\omega^2R$.', changed: ['towards centre'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A stone on a 0.50 m string goes round 3 times a second.\n\n$\\omega = 2\\pi\\times3 = 18.8$ rad/s; $v = \\omega R = 9.42$ m/s; $a_c = \\omega^2R = 178$ m/s², about 18 times g, towards the centre.',
      },
      {
        type: 'why',
        md: 'The size of the centripetal acceleration stays the same, but its direction turns with the body, always pointing at the centre. So it is **not** a constant vector, and the equations for constant acceleration do not apply to circular motion.',
      },
      check(10, 'circular-motion', {
        prompt: 'A body moves round a circle at constant speed. If its speed is doubled on the same circle, its centripetal acceleration becomes',
        options: [
          { id: 'a', text: '4 times as large' },
          { id: 'b', text: '2 times as large' },
          { id: 'c', text: 'unchanged, because the radius is the same' },
          { id: 'd', text: 'half as large' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['a_c = v²/R.'],
        working: [{ title: 'Ratio', text: '$a_c \\propto v^2$ at fixed R: $(2)^2 = 4$.' }],
        explanation: 'The acceleration grows with the square of the speed.',
        errors: [
          { value: 'b', mistake: 'Used a ∝ v', why: 'a_c = v²/R, so doubling v quadruples a_c.', misconceptionId: 'forgot-square', key: true },
          { value: 'c', mistake: 'Thought only the radius matters', why: 'The speed enters as v².', misconceptionId: 'no-accel-uniform' },
          { value: 'd', mistake: 'Inverted the dependence', why: 'A faster body needs more acceleration to turn on the same circle.', misconceptionId: 'multiplied-radius' },
        ],
      }),
      { type: 'exam', md: 'The derivation of a = v²/R (3 marks): the velocity diagram at two instants, the similar triangles, the limit, and the direction towards the centre. Know ω = 2π/T and v = ωR, and give answers in rad/s and m/s².' },
    ],
  },
  {
    conceptId: 'relative-velocity',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.circular`, mode: 'relative' },
      {
        type: 'text',
        md: 'Entrance examinations (JEE Main, JEE Advanced, NEET) extend relative velocity to a plane. The velocity of A **relative to** B is $$\\vec{v}_{AB} = \\vec{v}_A - \\vec{v}_B,$$ what an observer moving with B sees A doing. This is not in the CBSE syllabus or the reprint.',
      },
      {
        type: 'table',
        caption: 'Three standard problems',
        head: ['Problem', 'Set-up', 'Result'],
        rows: [
          ['Boat heading straight across a river of width d', 'Boat v across (relative to water), current u downstream', 'Time d/v; drift u d/v downstream'],
          ['Boat landing straight opposite', 'Head upstream at α from straight across', 'sin α = u/v; time d/√(v² − u²)'],
          ['Rain and a moving person', 'Rain v_r vertically down, person v_p horizontally', 'Rain appears at tan⁻¹(v_p/v_r) to the vertical; tilt the umbrella forward'],
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A boat moves at 4 m/s relative to the water, straight across a 120 m river flowing at 3 m/s.\n\nTime $= 120/4 = 30$ s. Drift $= 3\\times30 = 90$ m downstream. Speed over the ground $= \\sqrt{16 + 9} = 5$ m/s.\n\nTo land opposite instead: $\\sin\\alpha = 3/4$, $\\alpha = 48.6^\\circ$ upstream; time $= 120/\\sqrt{16 - 9} = 45.4$ s.',
      },
      check(
        11,
        'relative-velocity',
        {
          prompt: 'A boat heads straight across a river. The current gets stronger, but the boat’s heading and its speed relative to the water stay the same. What happens?',
          options: [
            { id: 'a', text: 'It takes the same time to cross but lands farther downstream' },
            { id: 'b', text: 'It takes longer to cross and lands farther downstream' },
            { id: 'c', text: 'It takes the same time and lands at the same point' },
            { id: 'd', text: 'It crosses faster, because its speed over the ground is larger' },
          ],
          answer: 'a',
          conventions: [],
          hints: ['Which part of the velocity carries the boat across?'],
          working: [{ title: 'Reason', text: 'The time is d/v, set only by the velocity across the river. The current is at right angles, so it only adds drift: u d/v, larger for larger u.' }],
          explanation: 'Perpendicular motions are independent.',
          errors: [
            { value: 'b', mistake: 'Let the current slow the crossing', why: 'The current is along the river, at right angles to the heading.', misconceptionId: 'current-slows-crossing', key: true },
            { value: 'c', mistake: 'Ignored the drift', why: 'The current carries the boat downstream all the time it is crossing.', misconceptionId: 'no-drift' },
            { value: 'd', mistake: 'Used the ground speed for the crossing', why: 'Only the across part of the velocity takes it across; that is unchanged.', misconceptionId: 'relative-sum' },
          ],
        },
        ['jee-main', 'jee-adv', 'neet'],
      ),
      { type: 'exam', md: 'Entrance only. Draw the velocity triangle every time: the hypotenuse is the velocity relative to the ground for a boat heading across, or the boat’s own velocity when it must land opposite.' },
    ],
  },
];
