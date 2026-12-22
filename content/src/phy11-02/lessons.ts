import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { CH } from './concepts';

/**
 * Lessons for XI-2 Motion in a Straight Line: 3–5 teaching blocks per concept (room for one lab block each at merge;
 * docs/chapters/physics-11-02.md names the lab mode), each with an exam note and one check. The graphical and the
 * calculus derivations of the equations of motion are storyboards with marks on every step. The frame of reference,
 * average velocity and speed, and the calculus lesson are original (no reprint section); the rest is checked against
 * the 2026-27 reprint, whose wording, examples and figures are not used (ADR 0005).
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

const XT: GraphFigure = {
  type: 'graph',
  xLabel: 't',
  yLabel: 'x',
  xUnit: 's',
  yUnit: 'm',
  x: [0, 10],
  y: [0, 20],
  gridStep: [1, 2],
  series: [
    { label: 'A', points: [[0, 0], [10, 20]], style: 'solid' },
    { label: 'B', points: [[0, 12], [10, 12]], style: 'dashed' },
    { label: 'C', points: [[0, 18], [9, 0]], style: 'solid' },
  ],
  ariaSummary: 'Position against time for three bodies on one straight road. A: a straight line rising from x = 0 at t = 0 to x = 20 m at t = 10 s. B: a horizontal line at x = 12 m. C: a straight line falling from x = 18 m at t = 0 to x = 0 at t = 9 s.',
};

const VT: GraphFigure = {
  type: 'graph',
  xLabel: 't',
  yLabel: 'v',
  xUnit: 's',
  yUnit: 'm/s',
  x: [0, 18],
  y: [0, 14],
  gridStep: [2, 2],
  series: [{ label: 'Train', points: [[0, 0], [4, 12], [10, 12], [16, 0]], style: 'solid' }],
  ariaSummary: 'Velocity against time for a local train: a straight rise from 0 to 12 m/s over the first 4 s, level at 12 m/s until t = 10 s, then a straight fall to 0 at t = 16 s.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'frame-position',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.motion`, mode: 'position' },
      {
        type: 'text',
        md: 'Before you can say how something moves, you must say **from where you are watching**. A **frame of reference** is three choices: an origin O, an axis through it with one direction called positive, and a clock to read times.\n\n- In that frame, the **position** of a body on a straight line is one signed number, $x$.\n- Rest and motion depend on the frame. A passenger dozing in a moving bus is at rest relative to the bus and moving relative to the road.\n- We treat a body as a **point object** when its size is small next to the distance it moves: a bus on a 300 km trip, but not a bus parking in a 12 m bay.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'Put the origin at a house, with east positive. The school is at $x = +600$ m and the market at $x = -400$ m.\n\nWalking from the school to the market: displacement $\\Delta x = x_2 - x_1 = -400 - 600 = -1000$ m (1000 m **west**); path length 1000 m.\n\nWalking from the school to the house and back to the school: displacement 0; path length 1200 m.',
      },
      {
        type: 'why',
        md: '**Displacement against path length.** Displacement $\\Delta x = x_2 - x_1$ only compares the end with the start, so it can be positive, negative or zero. Path length adds up every metre covered and is never negative. Its size equals the path length only if the body never turns back.',
      },
      check(1, 'frame-position', {
        prompt: 'Take the ground floor as the origin, upwards as positive, and each floor 4 m above the one below. A lift goes from the 3rd floor down to the ground floor, then up to the 5th floor. What are its displacement and the path length?',
        options: [
          { id: 'a', text: 'Displacement +8 m; path length 32 m' },
          { id: 'b', text: 'Displacement +32 m; path length 32 m' },
          { id: 'c', text: 'Displacement +8 m; path length 8 m' },
          { id: 'd', text: 'Displacement −8 m; path length 32 m' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The 3rd floor is at x = +12 m and the 5th at x = +20 m.'],
        working: [{ title: 'Reason', text: 'Displacement = 20 − 12 = +8 m. Path length = 12 m down + 20 m up = 32 m.' }],
        explanation: 'The lift turned back, so the path length is more than the size of the displacement.',
        errors: [
          { value: 'b', mistake: 'Took the displacement as the path length', why: 'Displacement compares only the end (+20 m) with the start (+12 m).', misconceptionId: 'displacement-is-path', key: true },
          { value: 'c', mistake: 'Took the path length as the size of the displacement', why: 'The lift went down 12 m before coming up 20 m: 32 m in all.', misconceptionId: 'displacement-is-path' },
          { value: 'd', mistake: 'Measured from the end to the start', why: 'Displacement is final minus initial position: 20 − 12 = +8 m.', misconceptionId: 'sign-ignored' },
        ],
      }),
      { type: 'exam', md: 'One-mark items ask whether a body is at rest (answer: it depends on the frame, and name it), when a body is a point object, and to compare displacement with path length. Always state the origin and the positive direction before writing a signed answer.' },
    ],
  },
  {
    conceptId: 'average-velocity',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.motion`, mode: 'position' },
      {
        type: 'text',
        md: 'Motion is **uniform** when the body covers equal displacements in **every** pair of equal time intervals, however short; otherwise it is **non-uniform**. A car covering 60 km in each hour may still stop at signals in between, so that alone does not make it uniform.\n\n$$\\text{average velocity } \\bar{v} = \\dfrac{\\Delta x}{\\Delta t} = \\dfrac{x_2 - x_1}{t_2 - t_1},\\qquad \\text{average speed} = \\dfrac{\\text{path length}}{\\Delta t}.$$',
      },
      {
        type: 'table',
        caption: 'Average velocity and average speed',
        head: ['', 'Average velocity', 'Average speed'],
        rows: [
          ['Uses', 'displacement', 'path length'],
          ['Sign', '+, − or 0 (a direction on the line)', 'never negative'],
          ['Round trip', 'zero', 'not zero'],
          ['Compared', 'its size ≤ the average speed', 'equal only if the body never turns back'],
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A courier rides 12 km to a depot at 40 km/h and back along the same road at 60 km/h.\n\nTimes: $12/40 = 0.3$ h out and $12/60 = 0.2$ h back. Average speed $= \\dfrac{24\\ \\text{km}}{0.5\\ \\text{h}} = 48$ km/h, **not** 50 km/h: more time is spent at the slower speed. Average velocity $= 0$, since the courier ends where it started.\n\nFor equal distances in general, $\\bar{v} = \\dfrac{2v_1v_2}{v_1 + v_2}$.',
      },
      check(2, 'average-velocity', {
        prompt: 'An athlete runs two full laps of a 400 m track in 160 s and stops at the starting line. What are the athlete’s average speed and average velocity?',
        options: [
          { id: 'a', text: 'Average speed 5 m/s; average velocity 0' },
          { id: 'b', text: 'Average speed 5 m/s; average velocity 5 m/s' },
          { id: 'c', text: 'Average speed 2.5 m/s; average velocity 0' },
          { id: 'd', text: 'Average speed 0; average velocity 0' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Path length 800 m; displacement zero.'],
        working: [{ title: 'Reason', text: 'Average speed = 800/160 = 5 m/s. The athlete ends where it began, so the displacement and the average velocity are zero.' }],
        explanation: 'Speed uses the path length; velocity uses the displacement.',
        errors: [
          { value: 'b', mistake: 'Gave the round trip an average velocity', why: 'The displacement of a closed path is zero, so the average velocity is zero.', misconceptionId: 'round-trip-velocity', key: true },
          { value: 'c', mistake: 'Used one lap as the whole path', why: 'Two laps make 800 m.', misconceptionId: 'total-distance-halved' },
          { value: 'd', mistake: 'Took the speed as zero too', why: 'The path length is 800 m, so the average speed is not zero.', misconceptionId: 'speed-velocity-same' },
        ],
      }),
      { type: 'exam', md: 'Write the definition with its formula, then substitute. For “equal distances at two speeds”, find the two times first (or use 2v₁v₂/(v₁ + v₂)) and never just average the speeds. Give average velocity with a sign or a direction.' },
    ],
  },
  {
    conceptId: 'x-t-graphs',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.motion`, mode: 'position' },
      {
        type: 'text',
        md: 'A **position–time graph** plots $x$ upwards against $t$ along. Between two instants the average velocity is $\\Delta x/\\Delta t$, the **slope** of the line joining the two points.\n- Horizontal line: $x$ does not change, so the body is **at rest**.\n- Straight rising line: equal displacements in equal times, **uniform motion** in $+x$; a falling line, uniform motion in $-x$.\n- A curve: the slope, and so the velocity, is changing.',
      },
      { type: 'figure', figure: XT },
      check(3, 'x-t-graphs', {
        prompt: 'The graph above shows three bodies on one straight road. What is the velocity of body C?',
        options: [
          { id: 'a', text: '−2 m/s' },
          { id: 'b', text: '+2 m/s' },
          { id: 'c', text: '−0.5 m/s' },
          { id: 'd', text: '+18 m/s' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Slope = Δx/Δt, from (0 s, 18 m) to (9 s, 0 m).'],
        working: [{ title: 'Slope', text: '$v = \\dfrac{0 - 18}{9 - 0} = -2$ m/s: C moves steadily in the −x direction.' }],
        explanation: 'A falling straight x–t line means a constant negative velocity, not slowing down.',
        errors: [
          { value: 'b', mistake: 'Dropped the sign of the falling line', why: 'x decreases with time, so the velocity is negative.', misconceptionId: 'slope-ignores-sign', key: true },
          { value: 'c', mistake: 'Took Δt/Δx', why: 'The slope of an x–t graph is Δx/Δt.', misconceptionId: 'slope-inverted' },
          { value: 'd', mistake: 'Read the starting position as the velocity', why: '18 m is where C starts, not how fast it moves.', misconceptionId: 'height-is-velocity' },
        ],
      }),
      {
        type: 'why',
        md: '**The graph is not the path.** A and C cross on the graph at $t = 4.5$ s: that is the moment they pass each other on the one road. And an x–t line can never be vertical, because a body cannot be at many places at one instant.',
      },
      { type: 'exam', md: 'Sketch questions: rest is a horizontal line, uniform motion a sloping straight line, uniformly accelerated motion a parabola curving upwards (speeding up in +x). Label both axes with quantities and units, and read slopes from two well-separated points.' },
    ],
  },
  {
    conceptId: 'instantaneous-velocity',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.motion`, mode: 'velocity' },
      {
        type: 'text',
        md: 'Average velocity says nothing about any one instant. Shrink the interval: the **instantaneous velocity** is $$v = \\lim_{\\Delta t\\to 0}\\dfrac{\\Delta x}{\\Delta t} = \\dfrac{dx}{dt},$$ the slope of the **tangent** to the x–t graph. Its size is the **instantaneous speed**, which a speedometer shows.',
      },
      {
        type: 'table',
        caption: 'Closing in on the velocity at t = 3 s for x = 2t² (x in m, t in s)',
        head: ['Interval', 'Δx (m)', 'Average velocity (m/s)'],
        rows: [
          ['3 s to 4 s', '32 − 18 = 14', '14'],
          ['3 s to 3.1 s', '19.22 − 18 = 1.22', '12.2'],
          ['3 s to 3.01 s', '18.1202 − 18 = 0.1202', '12.02'],
          ['limit', '', '12, which is dx/dt = 4t at t = 3 s'],
        ],
      },
      {
        type: 'steps',
        title: 'Differentiating a position law',
        steps: [
          { title: 'Constants', md: 'A constant term (the starting position) does not change, so its derivative is 0.' },
          { title: 'Powers', md: '$\\dfrac{d}{dt}(ct^n) = nct^{n-1}$: for example $\\dfrac{d}{dt}(5t^2) = 10t$ and $\\dfrac{d}{dt}(3t) = 3$.' },
          { title: 'Sums', md: 'Differentiate term by term: $x = 4 + 3t - t^3$ gives $v = 3 - 3t^2$.' },
          { title: 'Substitute last', md: 'Only now put in the time: at $t = 1$ s, $v = 0$; the body stops for an instant and turns back.' },
        ],
      },
      check(4, 'instantaneous-velocity', {
        prompt: 'A bead moves along a straight wire with $x = 3 + 6t - t^2$ (x in metres, t in seconds). What is its velocity at t = 2 s?',
        options: [
          { id: 'a', text: '2 m/s' },
          { id: 'b', text: '5.5 m/s' },
          { id: 'c', text: '4 m/s' },
          { id: 'd', text: '11 m/s' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['v = dx/dt = 6 − 2t.'],
        working: [{ title: 'Derivative', text: '$v = 6 - 2t$, so $v(2) = 6 - 4 = 2$ m/s.' }],
        explanation: 'The velocity at an instant comes from the derivative, not from x/t.',
        errors: [
          { value: 'b', mistake: 'Divided x by t', why: 'x(2)/2 = 11/2 is an average, not the velocity at t = 2 s.', misconceptionId: 'average-for-instant', key: true },
          { value: 'c', mistake: 'Did not bring the power down', why: 'd(t²)/dt = 2t, not t.', misconceptionId: 'derivative-slip' },
          { value: 'd', mistake: 'Gave the position', why: 'x(2) = 11 m says where the bead is, not how fast it moves.', misconceptionId: 'position-for-velocity' },
        ],
      }),
      { type: 'exam', md: 'State v = dx/dt, differentiate in one line, then substitute the time. In graph items, the velocity at an instant is the slope of the tangent there; draw the tangent and use two far-apart points on it.' },
    ],
  },
  {
    conceptId: 'acceleration',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.motion`, mode: 'acceleration' },
      {
        type: 'text',
        md: '**Acceleration** is the rate of change of velocity: $$\\bar{a} = \\dfrac{v_2 - v_1}{t_2 - t_1},\\qquad a = \\dfrac{dv}{dt} = \\dfrac{d^2x}{dt^2},$$ in m s⁻². Along a line its sign is a direction, not a judgement: a negative acceleration does **not** always mean slowing down.',
      },
      {
        type: 'table',
        caption: 'Speeding up or slowing down? Compare the signs of v and a',
        head: ['v', 'a', 'The body'],
        rows: [
          ['+', '+', 'speeds up, moving in +x'],
          ['+', '−', 'slows down, moving in +x'],
          ['−', '−', 'speeds up, moving in −x'],
          ['−', '+', 'slows down, moving in −x'],
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A car speeds up from 36 km/h to 72 km/h in 5 s. In m/s that is 10 to 20 (multiply by 5/18), so $\\bar{a} = (20 - 10)/5 = 2$ m s⁻².\n\nA ball thrown straight up has $v = 0$ for an instant at the top, yet $a = -9.8$ m s⁻² there (up positive): the velocity is still changing, from upwards to downwards.',
      },
      check(5, 'acceleration', {
        prompt: 'A scooter moves in the −x direction along a straight road. Its velocity changes steadily from −12 m/s to −4 m/s in 4 s. What is its acceleration?',
        options: [
          { id: 'a', text: '+2 m/s²' },
          { id: 'b', text: '−2 m/s²' },
          { id: 'c', text: '−1 m/s²' },
          { id: 'd', text: '0, because it keeps moving the same way' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['a = (v − u)/t with the signs kept.'],
        working: [{ title: 'Formula', text: '$a = \\dfrac{-4 - (-12)}{4} = \\dfrac{8}{4} = +2$ m/s². v and a have opposite signs, so the scooter slows down.' }],
        explanation: 'Slowing down while moving in −x means a positive acceleration.',
        errors: [
          { value: 'b', mistake: 'Took slowing down to mean a negative acceleration', why: 'The velocity rises from −12 to −4 m/s, so Δv is positive.', misconceptionId: 'negative-means-slowing', key: true },
          { value: 'c', mistake: 'Divided the final velocity by the time', why: 'Acceleration is the change in velocity per second.', misconceptionId: 'velocity-over-time' },
          { value: 'd', mistake: 'Thought there is no acceleration without a turn', why: 'The speed changes from 12 to 4 m/s, so the velocity changes.', misconceptionId: 'speed-change-ignored' },
        ],
      }),
      { type: 'exam', md: 'Convert km/h to m/s first (× 5/18). Keep signs with a stated positive direction. For a(t) from x(t), differentiate twice and only then substitute the time.' },
    ],
  },
  {
    conceptId: 'v-t-graphs',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.motion`, mode: 'velocity' },
      {
        type: 'text',
        md: 'On a **velocity–time graph**:\n- the **slope** is the acceleration ($\\Delta v/\\Delta t$);\n- the **area** between the graph and the time axis is the displacement, because each thin strip has area $v\\,\\Delta t$, a small displacement. Area below the axis counts as negative.\n\nUniform motion gives a horizontal line; uniform acceleration a straight sloping line.',
      },
      { type: 'figure', figure: VT },
      check(6, 'v-t-graphs', {
        prompt: 'The graph above is the v–t graph of a local train between two stations. How far apart are the stations?',
        options: [
          { id: 'a', text: '132 m' },
          { id: 'b', text: '192 m' },
          { id: 'c', text: '72 m' },
          { id: 'd', text: '96 m' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Area = triangle + rectangle + triangle.'],
        working: [{ title: 'Area', text: '$\\tfrac{1}{2}(4)(12) + (6)(12) + \\tfrac{1}{2}(6)(12) = 24 + 72 + 36 = 132$ m.' }],
        explanation: 'The area under a v–t graph is the displacement.',
        errors: [
          { value: 'b', mistake: 'Multiplied the top speed by the whole time', why: 'The train is slower while speeding up and slowing down.', misconceptionId: 'peak-times-time', key: true },
          { value: 'c', mistake: 'Counted only the steady part', why: 'The train also moves while speeding up and slowing down.', misconceptionId: 'flat-part-only' },
          { value: 'd', mistake: 'Treated the graph as one triangle', why: 'The level part makes it a trapezium: ½ × 16 × 12 leaves out half the level stretch.', misconceptionId: 'one-triangle' },
        ],
      }),
      {
        type: 'why',
        md: 'Reading the same graph for acceleration: from 0 to 4 s the slope is $12/4 = 3$ m s⁻²; from 4 to 10 s it is 0; from 10 to 16 s it is $-12/6 = -2$ m s⁻². The velocity is positive all the way, yet the acceleration is negative at the end: the signs of v and a are independent. The area under an **a–t** graph, likewise, is the change in velocity.',
      },
      { type: 'exam', md: 'For “find the distance from the graph”, split the area into triangles and rectangles and show each one. For uniform acceleration, sketch x–t as a parabola and v–t as a straight line, with the slope labelled a.' },
    ],
  },
  {
    conceptId: 'calculus-motion',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.motion`, mode: 'acceleration' },
      {
        type: 'text',
        md: 'Calculus links the three graphs. **Differentiate** to go down the chain, $x \\to v \\to a$: $v = dx/dt$, $a = dv/dt$. **Integrate** to go back up: $$v = v_0 + \\int_0^t a\\,dt,\\qquad x = x_0 + \\int_0^t v\\,dt,\\qquad \\int t^n\\,dt = \\dfrac{t^{n+1}}{n+1}.$$ The starting values $v_0$ and $x_0$ are the constants of integration. This works whatever the acceleration does; the constant-acceleration equations are one special case.',
      },
      {
        type: 'storyboard',
        id: 'sb-calculus',
        title: 'The equations of uniformly accelerated motion by calculus',
        steps: [
          { md: '**Start**: $a = \\dfrac{dv}{dt}$ with a constant; at $t = 0$, $v = u$ and $x = 0$.', changed: ['a = dv/dt'] },
          { md: '**First equation**: $dv = a\\,dt$; integrate, $\\int_u^v dv = \\int_0^t a\\,dt$, so $v - u = at$, giving $v = u + at$.', changed: ['v = u + at'], marks: 1 },
          { md: '**Second equation**: $v = \\dfrac{dx}{dt}$, so $dx = (u + at)\\,dt$; integrate, $\\int_0^x dx = \\int_0^t (u + at)\\,dt$, giving $x = ut + \\tfrac{1}{2}at^2$.', changed: ['x = ut + ½at²'], marks: 1 },
          { md: '**Third equation**: write $a = \\dfrac{dv}{dt} = \\dfrac{dv}{dx}\\dfrac{dx}{dt} = v\\dfrac{dv}{dx}$, so $v\\,dv = a\\,dx$; integrate, $\\tfrac{1}{2}(v^2 - u^2) = ax$, giving $v^2 = u^2 + 2ax$.', changed: ['v² = u² + 2ax'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked example (a changing acceleration)',
        md: 'A drone climbs straight up with a net acceleration $a = 6t$ (m s⁻², t in s), starting at the ground with $v_0 = 2$ m/s.\n\n$v = 2 + \\int_0^t 6t\\,dt = 2 + 3t^2$; $x = \\int_0^t (2 + 3t^2)\\,dt = 2t + t^3$.\n\nAt $t = 2$ s: $v = 14$ m/s and $x = 12$ m. Using $v = u + at$ with the final $a = 12$ m s⁻² would give 26 m/s, which is wrong: a was smaller earlier.',
      },
      check(7, 'calculus-motion', {
        prompt: 'A toy car moves along a straight line with velocity $v = 3t^2 + 2$ (v in m/s, t in s). How far does it go between t = 0 and t = 3 s?',
        options: [
          { id: 'a', text: '33 m' },
          { id: 'b', text: '87 m' },
          { id: 'c', text: '46.5 m' },
          { id: 'd', text: '18 m' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['x = ∫₀³ (3t² + 2) dt.'],
        working: [{ title: 'Integrate', text: '$x = \\big[t^3 + 2t\\big]_0^3 = 27 + 6 = 33$ m.' }],
        explanation: 'For a changing velocity, the displacement is the integral (the area under the v–t curve).',
        errors: [
          { value: 'b', mistake: 'Multiplied the final velocity by the time', why: 'v(3) × 3 = 29 × 3 treats the final speed as if it lasted all the way.', misconceptionId: 'endpoint-times-time', key: true },
          { value: 'c', mistake: 'Averaged the first and last velocities', why: '(2 + 29)/2 × 3 works only for a straight-line v–t graph.', misconceptionId: 'constant-accel-assumed' },
          { value: 'd', mistake: 'Differentiated instead of integrating', why: 'dv/dt = 6t gives the acceleration, 18 m/s² at 3 s, not a distance.', misconceptionId: 'derivative-for-integral' },
        ],
      }),
      { type: 'exam', md: 'The calculus derivation is a standard 3-mark item: write a = dv/dt, separate, integrate with limits, and state the result after each integration. Use a = v dv/dx for the third equation.' },
    ],
  },
  {
    conceptId: 'kinematic-equations',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.motion`, mode: 'acceleration' },
      {
        type: 'text',
        md: 'With **constant** acceleration a, initial velocity u, and displacement x in time t: $$v = u + at,\\qquad x = ut + \\tfrac{1}{2}at^2,\\qquad v^2 = u^2 + 2ax,\\qquad x = \\tfrac{1}{2}(u + v)t.$$ Pick the one without the quantity you neither know nor need. Fix a positive direction first: a body slowing down while moving in +x has a negative a.',
      },
      {
        type: 'storyboard',
        id: 'sb-graphical',
        title: 'The equations of uniformly accelerated motion from the v–t graph',
        steps: [
          { md: '**Graph**: for constant a the v–t graph is a straight line from (0, u) at A to (t, v) at B. Drop BD to the time axis and draw AC parallel to it, meeting BD at C; O is the origin.', changed: ['line AB', 'BD', 'AC'], marks: 1 },
          { md: '**First equation**: slope = acceleration, $a = \\dfrac{BC}{AC} = \\dfrac{v - u}{t}$, so $v = u + at$.', changed: ['slope'], marks: 1 },
          { md: '**Second equation**: displacement = area under AB = rectangle OACD, $(u)(t)$, + triangle ABC, $\\tfrac{1}{2}(t)(v - u) = ut + \\tfrac{1}{2}(t)(at)$, so $x = ut + \\tfrac{1}{2}at^2$.', changed: ['rectangle', 'triangle'], marks: 1.5 },
          { md: '**Third equation**: the area is also a trapezium, $x = \\tfrac{1}{2}(u + v)t$. Put $t = \\dfrac{v - u}{a}$: $x = \\dfrac{(v + u)(v - u)}{2a}$, so $v^2 = u^2 + 2ax$.', changed: ['trapezium'], marks: 1.5 },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A bike at 5 m/s accelerates at 2 m s⁻² for 6 s.\n\n$v = 5 + 2\\times6 = 17$ m/s; $x = 5\\times6 + \\tfrac{1}{2}\\times2\\times36 = 66$ m.\n\nCheck with the third equation: $u^2 + 2ax = 25 + 264 = 289 = 17^2$. ✓',
      },
      check(8, 'kinematic-equations', {
        prompt: 'A car speeds up uniformly from 10 m/s to 30 m/s with an acceleration of 4 m/s². How far does it travel while doing so?',
        options: [
          { id: 'a', text: '100 m' },
          { id: 'b', text: '200 m' },
          { id: 'c', text: '50 m' },
          { id: 'd', text: '150 m' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['No time is given: use v² = u² + 2ax.'],
        working: [{ title: 'Formula', text: '$x = \\dfrac{v^2 - u^2}{2a} = \\dfrac{900 - 100}{8} = 100$ m.' }],
        explanation: 'The third equation needs no time.',
        errors: [
          { value: 'b', mistake: 'Left out the 2 in 2ax', why: 'Dividing by a instead of 2a doubles the answer.', misconceptionId: 'two-dropped', key: true },
          { value: 'c', mistake: 'Used (v − u)² for v² − u²', why: '(30 − 10)²/8 = 50; but v² − u² = 800, not 400.', misconceptionId: 'difference-squared' },
          { value: 'd', mistake: 'Multiplied the final speed by the time', why: 'The 5 s at 30 m/s gives 150 m, but the car was slower before.', misconceptionId: 'final-speed-times-time' },
        ],
      }),
      { type: 'exam', md: 'The graphical derivation of all three equations is a 5-mark board item: draw and label the v–t graph, then one step per equation. In numericals, list u, v, a, x, t with signs, cross out the one not involved, and write the equation you chose.' },
    ],
  },
  {
    conceptId: 'free-fall',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.relative`, mode: 'freefall' },
      {
        type: 'text',
        md: 'Without air resistance, every body near the Earth’s surface has the same downward acceleration $g = ' + g + '$ m s⁻², whatever its mass, all the way up and all the way down. **Free fall** is just uniformly accelerated motion with $a = -g$ (taking up as positive).',
      },
      {
        type: 'table',
        caption: 'Free fall and vertical throws (no air resistance)',
        head: ['Case', 'Results'],
        rows: [
          ['Dropped from rest, falls h', 'h = ½gt², v = gt, v² = 2gh, so t = √(2h/g)'],
          ['Thrown up at u', 'top after u/g; greatest height u²/(2g)'],
          ['Back at the hand', 'after 2u/g, moving down at u'],
          ['At the top', 'v = 0 but a = g downwards'],
        ],
      },
      {
        type: 'why',
        md: '**The odd-number rule.** From rest, the distance fallen in time t is ½gt², so after 1, 2, 3, 4 equal intervals the totals go 1 : 4 : 9 : 16. The distances **in** each interval are the differences: 1 : 3 : 5 : 7, the odd numbers. With g = ' + g + ' m s⁻² that is 4.9 m, 14.7 m, 24.5 m, 34.3 m in successive seconds.',
      },
      check(9, 'free-fall', {
        prompt: 'A stone is dropped from rest into a dry well 19.6 m deep. Taking g = 9.8 m/s² and ignoring air resistance, how long does it take to reach the bottom?',
        options: [
          { id: 'a', text: '2 s' },
          { id: 'b', text: '4 s' },
          { id: 'c', text: '1.41 s' },
          { id: 'd', text: 'It depends on the mass of the stone' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['t = √(2h/g).'],
        working: [{ title: 'Formula', text: '$t = \\sqrt{\\dfrac{2\\times19.6}{9.8}} = \\sqrt{4} = 2$ s.' }],
        explanation: 'Every body falls with the same g when air resistance is negligible.',
        errors: [
          { value: 'b', mistake: 'Forgot the square root', why: '2h/g = 4 is t², not t.', misconceptionId: 'no-root', key: true },
          { value: 'c', mistake: 'Left out the 2', why: 'h = ½gt², so t² = 2h/g, not h/g.', misconceptionId: 'forgot-two' },
          { value: 'd', mistake: 'Thought a heavier stone falls faster', why: 'Without air resistance g is the same for every body.', misconceptionId: 'heavier-falls-faster' },
        ],
      }),
      { type: 'exam', md: 'State “g = 9.8 m s⁻², air resistance neglected” and the positive direction. For a throw from a height, use one equation for the whole flight, x = ut − ½gt², with x negative below the launch point, and reject the negative root.' },
    ],
  },
  {
    conceptId: 'stopping-distance',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.motion`, mode: 'velocity' },
      {
        type: 'text',
        md: 'When a driver sees danger, two distances add up:\n- the **reaction (thinking) distance** $u\\,t_r$: for the reaction time $t_r$ the car still moves at full speed;\n- the **braking distance** $u^2/(2a)$, from $v^2 = u^2 - 2ad$ with $v = 0$.\n\nSo the total stopping distance is $u\\,t_r + \\dfrac{u^2}{2a}$, and the braking part grows as the **square** of the speed.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'At 54 km/h = 15 m/s, with $t_r = 0.6$ s and a = 5 m s⁻²: thinking 9 m, braking $225/10 = 22.5$ m, total 31.5 m.\n\nAt 108 km/h = 30 m/s: thinking 18 m, braking $900/10 = 90$ m, total 108 m. Twice the speed, more than three times the distance.',
      },
      {
        type: 'why',
        md: '**Measuring a reaction time.** A friend holds a ruler just above your open fingers and lets go without warning; you catch it after it falls a distance d. The ruler falls freely from rest, so $d = \\tfrac{1}{2}g t_r^2$ and $t_r = \\sqrt{2d/g}$. A catch after 19.6 cm means $t_r = \\sqrt{0.04} = 0.2$ s.',
      },
      check(10, 'stopping-distance', {
        prompt: 'With the same steady braking, a car’s speed is doubled. What happens to its braking distance (not counting the reaction time)?',
        options: [
          { id: 'a', text: 'It becomes four times as long' },
          { id: 'b', text: 'It becomes twice as long' },
          { id: 'c', text: 'It stays the same' },
          { id: 'd', text: 'It becomes about 1.4 times as long' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['d = u²/(2a).'],
        working: [{ title: 'Ratio', text: 'd ∝ u² when a is fixed: (2)² = 4.' }],
        explanation: 'This is why speed limits near schools are low: halving the speed quarters the braking distance.',
        errors: [
          { value: 'b', mistake: 'Took the distance as proportional to the speed', why: 'd = u²/(2a): it goes as the square of the speed.', misconceptionId: 'stopping-linear', key: true },
          { value: 'c', mistake: 'Thought the same brakes give the same distance', why: 'A faster car has more speed to lose at the same rate.', misconceptionId: 'stopping-fixed' },
          { value: 'd', mistake: 'Used the square root of the speed ratio', why: 'It is the speed that goes as the square root of the distance.', misconceptionId: 'stopping-root' },
        ],
      }),
      { type: 'exam', md: 'Derive d = u²/(2a) from v² = u² + 2ax (2 marks) and conclude d ∝ u². In numericals, convert km/h to m/s and keep the thinking distance separate from the braking distance.' },
    ],
  },
  {
    conceptId: 'relative-velocity-1d',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.relative`, mode: 'cars' },
      {
        type: 'text',
        md: 'Entrance examinations (JEE Main, JEE Advanced, NEET) ask about **relative velocity** along a line. It is not in the CBSE syllabus or the reprint body. The velocity of A relative to B is $$v_{AB} = v_A - v_B,$$ what an observer riding with B sees A doing, with signs along the line. Similarly $a_{AB} = a_A - a_B$.',
      },
      {
        type: 'table',
        caption: 'Relative speed of two bodies on one line',
        head: ['Motion', 'Relative speed', 'Example'],
        rows: [
          ['Same direction', 'difference of the speeds', '72 km/h overtaking 54 km/h: 18 km/h'],
          ['Towards each other', 'sum of the speeds', '72 km/h and 54 km/h: 126 km/h'],
          ['Two trains passing completely', 'distance = sum of the lengths', 'time = (L₁ + L₂)/v_rel'],
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'Trains 150 m and 100 m long run towards each other at 54 km/h (15 m/s) and 36 km/h (10 m/s). Relative speed 25 m/s; they pass completely in $(150 + 100)/25 = 10$ s.\n\nIf they ran the same way, the relative speed would be 5 m/s and the passing would take 50 s.',
      },
      check(
        11,
        'relative-velocity-1d',
        {
          prompt: 'Car A moves east at 108 km/h and car B moves east at 72 km/h on a straight highway. Taking east as positive, what is the velocity of A relative to B?',
          options: [
            { id: 'a', text: '+36 km/h' },
            { id: 'b', text: '+180 km/h' },
            { id: 'c', text: '−36 km/h' },
            { id: 'd', text: '+108 km/h' },
          ],
          answer: 'a',
          conventions: [],
          hints: ['v_AB = v_A − v_B, with east positive.'],
          working: [{ title: 'Relative velocity', text: '$v_{AB} = 108 - 72 = +36$ km/h: seen from B, A creeps ahead eastwards.' }],
          explanation: 'Moving the same way, the relative speed is the difference.',
          errors: [
            { value: 'b', mistake: 'Added the speeds', why: 'The cars move the same way, so the speeds subtract.', misconceptionId: 'relative-sum', key: true },
            { value: 'c', mistake: 'Took v_B − v_A', why: 'The velocity of A relative to B is v_A − v_B.', misconceptionId: 'relative-sign' },
            { value: 'd', mistake: 'Gave A’s velocity over the ground', why: 'Relative to B, B’s own motion must be taken away.', misconceptionId: 'ground-speed-used' },
          ],
        },
        ['jee-main', 'jee-adv', 'neet'],
      ),
      { type: 'exam', md: 'Entrance only. Choose the frame of one body, find the relative velocity (and relative acceleration), and the problem becomes one body moving past one that stands still.' },
    ],
  },
];
