import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-13 Oscillations: the teaching blocks and one check per concept. Each opens on a lab mode
 * (docs/chapters/physics-11-13.md lists them). The energy in SHM and the period of the simple pendulum are storyboards of 3 marks
 * each, as their exam notes, the long answers and the ordering item have them. The last two lessons are for JEE Advanced alone.
 * No number here is a case, or the ratio of a case, that a generator can draw, a hand-written question sets or a lab shows.
 * Checked against the 2026-27 reprint, whose wording, examples and figures are not used (ADR 0005).
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const IDS = ['a', 'b', 'c', 'd'] as const;
const ALL: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
/** JEE Advanced names SHM, but not periodic motion in general. */
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
const ADVANCED: ExamTag[] = ['jee-adv'];

/** A check is written with the right answer first; it is moved to position k mod 4, so answers are spread over a to d. */
const check = (k: number, conceptId: string, exams: ExamTag[], q: Omit<CheckBody, 'conventions'> & { conventions?: string[] }): { type: 'check'; question: McqQuestion } => {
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
      learningStage: 'foundation',
      exams,
      marks: 1,
      conventions: [],
      ...q,
      options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
      answer: relabel.get(q.answer)!,
      errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
    },
  };
};

/** Points of a curve, for the figures below. */
const curve = (from: number, to: number, f: (x: number) => number, count = 48): [number, number][] =>
  Array.from({ length: count + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / count;
    return [Number(x.toFixed(3)), Number(f(x).toFixed(3))];
  });

/** Two equal oscillations, the second a quarter of a period (1.5 s of 6 s) behind the first. */
const TWO_PHASES: GraphFigure = {
  type: 'graph',
  xLabel: 'time t',
  yLabel: 'displacement x',
  xUnit: 's',
  yUnit: 'cm',
  x: [0, 12],
  y: [-5, 5],
  gridStep: [1.5, 1],
  series: [
    { label: 'first', points: curve(0, 12, (t) => 4 * Math.cos((Math.PI * t) / 3)), style: 'solid' },
    { label: 'second', points: curve(0, 12, (t) => 4 * Math.cos((Math.PI * t) / 3 - Math.PI / 2)), style: 'dashed' },
  ],
  ariaSummary: 'Displacement against time for two oscillations with the same amplitude, 4 cm, and the same period, 6 s. The first one starts at its right end, 4 cm. The second one is 1.5 s behind: it starts in the middle and reaches 4 cm at 1.5 s.',
};

/** Energies against the place, for 150 N/m and 4 cm. */
const ENERGY_CURVES: GraphFigure = {
  type: 'graph',
  xLabel: 'displacement x',
  yLabel: 'energy',
  xUnit: 'cm',
  yUnit: 'mJ',
  x: [-5, 5],
  y: [0, 140],
  gridStep: [1, 20],
  series: [
    { label: 'potential', points: curve(-4, 4, (x) => 7.5 * x * x), style: 'solid' },
    { label: 'kinetic', points: curve(-4, 4, (x) => 120 - 7.5 * x * x), style: 'dashed' },
  ],
  ariaSummary: 'Energies of a block on a spring against its displacement, from −4 cm to 4 cm. The potential energy is a parabola that is open upwards: 0 in the middle, 120 mJ at both ends. The kinetic energy is the same parabola upside down: 120 mJ in the middle, 0 at both ends. At every place the two add up to 120 mJ.',
};

/** Steady amplitude of a driven block of 0.3 kg on 43.2 N/m, under 0.9 N, for two drags. */
const driven = (b: number) => (w: number) => 90 / Math.hypot(0.3 * (144 - w * w), b * w);
const RESONANCE: GraphFigure = {
  type: 'graph',
  xLabel: 'ω of the force',
  yLabel: 'amplitude',
  xUnit: 'rad/s',
  yUnit: 'cm',
  x: [6, 18],
  y: [0, 16],
  gridStep: [2, 2],
  series: [
    { label: 'weak drag', points: curve(6, 18, driven(0.5)), style: 'solid' },
    { label: 'strong drag', points: curve(6, 18, driven(1)), style: 'dashed' },
  ],
  ariaSummary: 'Amplitude of a driven block against the angular frequency of the force, for two drags. Both curves have a peak close to the natural 12 rad/s. With the weak drag the peak is high and narrow, about 15 cm. With twice the drag it is half as high and broader.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'periodic-motion',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.spring`, mode: 'motion' },
      {
        type: 'text',
        md: 'A motion is **periodic** if it repeats itself after a fixed time. The shortest such time is the **period** T, in seconds. The **frequency** is the number of repeats in one second: $$f = \\dfrac{1}{T}, \\qquad 1\\ \\text{Hz} = 1\\ \\text{s}^{-1}.$$\n\nIf the body goes **to and fro** about a middle position, the motion is an **oscillation**, or a vibration when it is fast. In the middle no force acts along the way: this is the position of equilibrium.\n\nThe distance from the middle, with a sign, is the **displacement** x. The word is used more widely too. The angle of a pendulum, the pressure in a sound wave and the voltage of the mains can all “oscillate”.',
      },
      {
        type: 'table',
        caption: 'Three groups, one inside the other',
        head: ['Motion', 'Example', 'What must hold'],
        rows: [
          ['Periodic', 'the Moon round the Earth', 'it repeats after a fixed time'],
          ['Oscillation', 'a ball that jumps between two walls', 'it repeats, to and fro about a middle'],
          ['Simple harmonic', 'a block on a spring', 'to and fro, and x is a single sine or cosine'],
        ],
      },
      {
        type: 'why',
        md: '**The period of a function.** A function of time is periodic if $f(t + T) = f(t)$ for every t. Sine and cosine repeat when the angle has grown by 2π. So $\\sin\\omega t$ and $\\cos\\omega t$ have the period $T = \\dfrac{2\\pi}{\\omega}$.\n\n**A sum** of two such functions repeats when **both** parts have finished a whole number of oscillations. $\\sin\\omega t + \\sin2\\omega t$ has the period $\\dfrac{2\\pi}{\\omega}$, that of the slower part. It is periodic, but not simple harmonic. If no common time exists, as for $\\sin t + \\sin\\sqrt{2}\\,t$, the sum is not periodic at all. Nor is $e^{-\\omega t}$: it only falls and never comes back.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Counting.** A bird beats its wings 270 times in 45 s. $f = \\dfrac{270}{45} = 6.0$ Hz and $T = \\dfrac{1}{6.0} = 0.167$ s.\n\n**A sum.** $x = \\sin(12\\pi t) + \\sin(16\\pi t)$, with t in seconds. The parts have the periods $\\dfrac{2}{12} = \\dfrac{1}{6}$ s and $\\dfrac{2}{16} = \\dfrac{1}{8}$ s. After 0.5 s the first has done 3 oscillations and the second 4, and before that they are never both finished. So T = 0.5 s.',
      },
      check(1, 'periodic-motion', NO_ADVANCED, {
        prompt: 'Which of these motions is periodic, but not an oscillation?',
        options: [
          { id: 'a', text: 'The tip of a fan blade while the fan turns at a steady speed' },
          { id: 'b', text: 'The prong of a tuning fork that hums' },
          { id: 'c', text: 'A child on a swing that is pushed again and again' },
          { id: 'd', text: 'A stone that falls into a well' },
        ],
        answer: 'a',
        hints: ['An oscillation goes to and fro about a middle position.'],
        working: [{ title: 'Two questions', text: 'Does it repeat after a fixed time? The blade, the prong and the swing do. Does it go to and fro? The blade does not: it goes round and round.' }],
        explanation: 'Every oscillation here is periodic, but not every periodic motion is an oscillation.',
        errors: [
          { value: 'b', mistake: 'Chose a true oscillation', why: 'The prong goes to and fro about its rest position.', misconceptionId: 'periodic-is-shm', key: true },
          { value: 'c', mistake: 'Took the pushes for a reason against it', why: 'The swing still goes to and fro about its lowest place, so it is an oscillation.', misconceptionId: 'periodic-is-shm' },
          { value: 'd', mistake: 'Chose a motion that does not repeat', why: 'The stone falls once. Nothing repeats, so it is not periodic.', misconceptionId: 'periodic-is-shm' },
        ],
      }),
      { type: 'exam', md: '“Every oscillation is SHM” and “every periodic motion is an oscillation” are both **false**, and both are asked for **1 mark**. To show that a function is periodic (**2 marks**), give its period and say what repeats. CBSE, JEE Main and NEET name periodic motion; the JEE Advanced line starts with SHM.' },
    ],
  },
  {
    conceptId: 'shm-equation',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.spring`, mode: 'motion' },
      {
        type: 'text',
        md: 'The simplest oscillation is **simple harmonic motion** (SHM). Its displacement is one cosine: $$x = A\\cos(\\omega t + \\varphi).$$\n\n- **A**, the **amplitude**: the greatest distance from the middle. The body swings between +A and −A, over a width of 2A.\n- **ω**, the **angular frequency**, in rad/s: $\\omega = \\dfrac{2\\pi}{T} = 2\\pi f$.\n- **ωt + φ**, the **phase**, in **radians**. φ is its value at t = 0.\n\nA sine does as well, because $\\sin\\theta = \\cos\\left(\\theta - \\tfrac{\\pi}{2}\\right)$. Only φ changes. So look first which of the two stands in the question.',
      },
      {
        type: 'table',
        caption: 'One oscillation, for x = A cos ωt',
        head: ['Time', 'Phase', 'Place', 'Way so far'],
        rows: [
          ['0', '0', 'right end, +A', '0'],
          ['T/4', 'π/2', 'middle', 'A'],
          ['T/2', 'π', 'left end, −A', '2A'],
          ['3T/4', '3π/2', 'middle', '3A'],
          ['T', '2π', 'right end, +A', '4A'],
        ],
      },
      {
        type: 'why',
        md: '**A sine and a cosine together.** $a\\sin\\omega t + b\\cos\\omega t$ is also SHM, with the same ω. Expand $A\\sin(\\omega t + \\varphi) = A\\cos\\varphi\\,\\sin\\omega t + A\\sin\\varphi\\,\\cos\\omega t$ and compare: $A\\cos\\varphi = a$ and $A\\sin\\varphi = b$. Square and add: $$A = \\sqrt{a^2 + b^2}, \\qquad \\tan\\varphi = \\dfrac{b}{a}.$$ The amplitudes do not simply add, because the sine is zero just when the cosine is greatest.\n\nThis works only if **both parts have the same ω**.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Read an equation.** $x = 15\\cos\\left(4\\pi t - \\tfrac{\\pi}{3}\\right)$, in cm and s. Compare: A = 15 cm, ω = 4π rad/s, so $T = \\dfrac{2\\pi}{4\\pi} = 0.50$ s and f = 2.0 Hz. At t = 0.25 s the phase is $\\pi - \\tfrac{\\pi}{3} = \\tfrac{2\\pi}{3}$, so $x = 15\\times(-0.5) = -7.5$ cm: left of the middle.\n\n**Sine and cosine.** $x = 2.8\\sin\\omega t + 4.5\\cos\\omega t$, in cm. The amplitude is $\\sqrt{2.8^2 + 4.5^2} = \\sqrt{28.09} = 5.3$ cm.',
      },
      check(2, 'shm-equation', ALL, {
        prompt: 'Two bodies move with x₁ = 3 cos 5t and x₂ = 6 cos 5t, in cm and s. Which statement is right?',
        options: [
          { id: 'a', text: 'Both have the same period, and the second body is always twice as far from the middle.' },
          { id: 'b', text: 'The second body needs twice the time for one oscillation, because its way is twice as long.' },
          { id: 'c', text: 'The second body needs half the time for one oscillation.' },
          { id: 'd', text: 'Both cover the same way in one period.' },
        ],
        answer: 'a',
        hints: ['Which number in the equation fixes the period?'],
        working: [{ title: 'Compare', text: 'Both have ω = 5 rad/s, so both have T = 2π/5 s. The factor in front of the cosine is 3 cm and 6 cm, so x₂ = 2x₁ at every moment.' }],
        explanation: 'A and ω are independent of each other. In one period each body covers four of its own amplitudes.',
        errors: [
          { value: 'b', mistake: 'Let the amplitude change the period', why: 'The second body has a longer way, but it is also faster at every place.', misconceptionId: 'amplitude-misread', key: true },
          { value: 'c', mistake: 'Took the factor 6 for the angular frequency', why: 'ω is the factor of t inside the cosine, and it is 5 for both.', misconceptionId: 'omega-as-frequency' },
          { value: 'd', mistake: 'Took the same period for the same way', why: 'In one period a body covers four amplitudes: 12 cm and 24 cm.', misconceptionId: 'way-for-place' },
        ],
      }),
      { type: 'exam', md: 'The usual **2-mark** item: “x = … Find the amplitude, the period and the displacement at t = …” Write the general equation above the given one and compare. There is no scientific calculator in the exam hall: turn π into **180°** and use the values of 30°, 45° and 60°. For a sum of sine and cosine write “both have the same ω, so the sum is SHM”. All four exams use this equation.' },
    ],
  },
  {
    conceptId: 'phase',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.spring`, mode: 'circle' },
      {
        type: 'text',
        md: 'The **phase** ωt + φ says at which point of its oscillation a body is: **where** it is and **which way** it moves. It grows steadily, by 2π in each period.\n\nφ is the phase at t = 0. It does not change the motion itself, only the moment at which the clock was started. To find it for $x = A\\cos(\\omega t + \\varphi)$ use **both** facts about the start:\n\n1. **Place**: $\\cos\\varphi = \\dfrac{x_0}{A}$. Two angles fit, +φ and −φ.\n2. **Direction**: $v_0 = -\\omega A\\sin\\varphi$. If the body moves in the **negative** direction, φ is **positive**, and the reverse.',
      },
      { type: 'figure', figure: TWO_PHASES },
      {
        type: 'why',
        md: '**Comparing two oscillations** with the same period. If the second body does everything a time τ later, its phase **lags** by $$\\Delta\\varphi = 2\\pi\\,\\dfrac{\\tau}{T}.$$ In the graph τ = 1.5 s and T = 6 s, a quarter of a period, so the lag is $\\tfrac{\\pi}{2}$.\n\n- **In phase**: the difference is 0 or 2π. Both pass the middle together, in the same direction.\n- **In opposite phase**: the difference is π. When one is at the right end, the other one is at the left end.\n\nWith different periods there is no fixed phase difference: it grows all the time.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: '**Find φ.** A block swings with an amplitude of 10 cm. At t = 0 it is 6 cm to the right of the middle and moves to the **right**, the positive direction. $\\cos\\varphi = \\dfrac{6}{10} = 0.6$, so φ = +0.93 or −0.93 rad. It moves in the positive direction, so sin φ must be negative: **φ = −0.93 rad**.\n\n**Test it.** A moment later the phase is a little nearer to zero, so the cosine is a little larger, and the block is farther to the right. This is what the question says.',
      },
      check(3, 'phase', ALL, {
        prompt: 'In x = A cos(ωt + φ) only φ is changed. A and ω stay as they are. What changes?',
        options: [
          { id: 'a', text: 'The place and the velocity at t = 0' },
          { id: 'b', text: 'The period' },
          { id: 'c', text: 'The greatest speed' },
          { id: 'd', text: 'The width of the swing' },
        ],
        answer: 'a',
        hints: ['Put t = 0 into the equation.'],
        working: [{ title: 'What depends on φ?', text: 'x₀ = A cos φ and v₀ = −ωA sin φ depend on it. T = 2π/ω, the greatest speed ωA and the width 2A do not.' }],
        explanation: 'Another φ is the same motion, seen with a clock that was started at another moment.',
        errors: [
          { value: 'b', mistake: 'Let φ change the period', why: 'The period is 2π/ω, and ω is as before.', misconceptionId: 'phase-changes-period', key: true },
          { value: 'c', mistake: 'Let φ change the greatest speed', why: 'It is ωA. φ only says when it is reached.', misconceptionId: 'phase-changes-period' },
          { value: 'd', mistake: 'Let φ change the amplitude', why: 'The width is 2A, whatever the start.', misconceptionId: 'phase-changes-period' },
        ],
      }),
      { type: 'exam', md: 'The start gives **two** facts, the place and the direction. An answer with the place alone loses a mark, and in an MCQ the wrong sign is always among the options. State φ in radians between −π and π, and say whether your equation has a sine or a cosine. CBSE, JEE Main and NEET name phase; JEE Advanced asks it as a part of SHM.' },
    ],
  },
  {
    conceptId: 'shm-circle',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.spring`, mode: 'circle' },
      {
        type: 'text',
        md: 'Let a point go round a circle of radius A at the steady angular speed ω, **anticlockwise**. At t = 0 the line from the centre to the point makes the angle φ with the x-axis, at the time t the angle ωt + φ. Now look at its shadow on the x-axis, the **projection** on a diameter: $$x = A\\cos(\\omega t + \\varphi).$$ **The projection of uniform circular motion on a diameter is SHM.**\n\nSo each quantity has its picture: the amplitude is the radius, the period is the time of one turn, and the phase is the angle of the point. The shadow on the y-axis does SHM too, $y = A\\sin(\\omega t + \\varphi)$, a quarter of a period behind.\n\nThe **point** itself does not do SHM. It never stops, and its acceleration has always the same size.',
      },
      {
        type: 'steps',
        title: 'How long does it take from one place to another?',
        steps: [
          { title: 'Draw the circle', md: 'Its radius is the amplitude. Mark both places on the horizontal diameter.' },
          { title: 'Go up to the circle', md: 'Above or below each place lies the point. The upper half belongs to a motion to the left, the lower half to a motion to the right.' },
          { title: 'Find the two angles', md: 'With $\\cos\\theta = \\dfrac{x}{A}$, counted from the right end.' },
          { title: 'Turn the angle into a time', md: 'The point moves steadily: $t = \\dfrac{\\text{angle turned}}{360^\\circ}\\,T$, or $\\dfrac{\\text{angle in radians}}{\\omega}$.' },
        ],
      },
      {
        type: 'why',
        md: '**Why not use way ÷ speed?** The speed of the shadow changes all the time. Near the ends it creeps, because the point moves almost at right angles to the diameter there. In the middle the point runs parallel to the diameter, and the shadow is as fast as the point. So **equal ways do not take equal times, but equal angles do**.\n\nOnly whole quarters are simple: from the middle to an end takes T/4, always.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A wheel.** A wheel turns 40 times in a minute, and a knob is fixed 15 cm from its axle. Seen from the side, the knob does SHM with A = 15 cm and $T = \\dfrac{60}{40} = 1.5$ s.\n\n**How long is it far out?** A block swings with a period of 4.0 s. For what part of each period is it more than 0.6 A to the right of the middle? $\\cos\\theta = 0.6$ gives θ = 53.1°. The point is far enough to the right from −53.1° to +53.1°, that is for 106.2° of the 360°: $\\dfrac{106.2}{360}\\times4.0 = 1.18$ s.',
      },
      check(4, 'shm-circle', ALL, {
        prompt: 'A point goes round a circle at a steady speed. At which moment is its shadow on a diameter just as fast as the point itself?',
        options: [
          { id: 'a', text: 'When the shadow passes the centre' },
          { id: 'b', text: 'When the shadow is at an end of the diameter' },
          { id: 'c', text: 'Always, because the shadow follows the point' },
          { id: 'd', text: 'Never, because the shadow is always slower' },
        ],
        answer: 'a',
        hints: ['When does the point move parallel to the diameter?'],
        working: [{ title: 'Parallel or not', text: 'The shadow shows only the part of the velocity along the diameter. This is the whole velocity when the point is highest or lowest. Then its shadow is at the centre.' }],
        explanation: 'So the greatest speed in SHM is the speed of the point on the circle, ωA.',
        errors: [
          { value: 'b', mistake: 'Took the end for the fastest place', why: 'At the ends the point moves at right angles to the diameter, so the shadow stands still for a moment.', misconceptionId: 'complement-angle', key: true },
          { value: 'c', mistake: 'Let the shadow have the steady speed of the point', why: 'The shadow turns round at the ends, so it cannot be equally fast everywhere.', misconceptionId: 'equal-times' },
          { value: 'd', mistake: 'Left out the moment when the point moves along the diameter', why: 'At the highest and the lowest place the whole velocity of the point is parallel to the diameter.', misconceptionId: 'point-is-shm' },
        ],
      }),
      { type: 'exam', md: 'CBSE names **SHM and uniform circular motion**: “Show that the projection of uniform circular motion on a diameter is SHM” is worth **2–3 marks**, for the drawing with the angle ωt + φ, x = A cos(ωt + φ), and a sentence that this is SHM. For JEE Main, JEE Advanced and NEET the circle is the fastest way to every question that asks for a time.' },
    ],
  },
  {
    conceptId: 'shm-velocity-acceleration',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.spring`, mode: 'motion' },
      {
        type: 'text',
        md: 'The slope of x against t is the velocity, and the slope of v is the acceleration: $$x = A\\cos(\\omega t + \\varphi)$$ $$v = -\\omega A\\sin(\\omega t + \\varphi)$$ $$a = -\\omega^2A\\cos(\\omega t + \\varphi) = -\\omega^2x.$$ Each slope brings in one more factor ω. The greatest values are $v_{max} = \\omega A$ and $a_{max} = \\omega^2A$.\n\nThe last line is the most important one of the chapter: **the acceleration is proportional to the displacement and points the other way**, to the middle.',
      },
      {
        type: 'table',
        caption: 'Middle and ends',
        head: ['', 'Left end', 'Middle', 'Right end'],
        rows: [
          ['x', '−A', '0', '+A'],
          ['Speed', '0', 'ωA, greatest', '0'],
          ['Acceleration', 'ω²A, to the right', '0', 'ω²A, to the left'],
        ],
      },
      {
        type: 'why',
        md: '**At the ends the body stops, but its acceleration is greatest there.** If both were zero, it would stay. In the middle it is the reverse: no acceleration, but the greatest speed.\n\n**The speed at a given place.** From $\\sin^2 + \\cos^2 = 1$: $\\dfrac{v^2}{\\omega^2A^2} + \\dfrac{x^2}{A^2} = 1$, so $$v = \\pm\\,\\omega\\sqrt{A^2 - x^2}.$$ The two signs are the ways out and back: the body passes each place twice in a period, equally fast.\n\n**Never use** $v = u + at$ in SHM: there the acceleration must be constant, and here it is not.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A body does SHM with A = 2.5 cm and ω = 14 rad/s.\n\n**Greatest values.** $v_{max} = 14\\times0.025 = 0.35$ m/s and $a_{max} = 14^2\\times0.025 = 4.9\\ \\text{m/s}^2$.\n\n**At x = 1.5 cm.** $v = 14\\times\\sqrt{2.5^2 - 1.5^2} = 14\\times2.0 = 28$ cm/s, in one direction or the other. $a = 14^2\\times0.015 = 2.94\\ \\text{m/s}^2$, towards the middle. At 0.6 of the amplitude the acceleration is 0.6 of its greatest value, but the speed is still 0.8 of its own.',
      },
      check(5, 'shm-velocity-acceleration', ALL, {
        prompt: 'A body in SHM is on its way from the right end to the middle. What happens to its speed and to the size of its acceleration?',
        options: [
          { id: 'a', text: 'The speed grows, and the acceleration becomes smaller.' },
          { id: 'b', text: 'Both grow.' },
          { id: 'c', text: 'The speed grows, and the acceleration stays the same.' },
          { id: 'd', text: 'Both become smaller.' },
        ],
        answer: 'a',
        hints: ['a = −ω²x. What happens to x?'],
        working: [{ title: 'On the way in', text: 'x becomes smaller, so the acceleration does too. It still points along the motion, so the body still gets faster, only more slowly.' }],
        explanation: 'A small acceleration in the direction of motion still makes a body faster. In the middle the acceleration is zero, and there the speed no longer grows.',
        errors: [
          { value: 'b', mistake: 'Let the acceleration follow the speed', why: 'The acceleration follows the displacement, and this becomes smaller.', misconceptionId: 'stops-so-no-acceleration', key: true },
          { value: 'c', mistake: 'Took the acceleration for constant', why: 'It is proportional to x, so it changes on the way.', misconceptionId: 'constant-acceleration' },
          { value: 'd', mistake: 'Let the speed follow the acceleration', why: 'As long as the acceleration points along the motion, the speed grows.', misconceptionId: 'stops-so-no-acceleration' },
        ],
      }),
      { type: 'exam', md: 'Favourite forms: v_max and a_max from an equation (**2 marks**), ω from two pairs of speed and place (**3 marks**), and “sketch x, v and a against time” (**3 marks**): v is a quarter of a period ahead of x, and a is in opposite phase to x. Work in metres. This topic stands behind the SHM line of all four exams.' },
    ],
  },
  {
    conceptId: 'shm-force-law',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.spring`, mode: 'motion' },
      {
        type: 'text',
        md: 'Put $a = -\\omega^2x$ into F = ma: $$F = -m\\omega^2x = -kx, \\qquad k = m\\omega^2.$$ This is the **force law of SHM**. It can serve as the definition: a body does SHM if the force on it is **proportional to the displacement** from the middle and **directed back to the middle**. Such a force is called a **restoring force**.\n\nThe other way round it gives the angular frequency and the period: $$\\omega = \\sqrt{\\dfrac{k}{m}}, \\qquad T = 2\\pi\\sqrt{\\dfrac{m}{k}}.$$ k is the force for each metre of displacement, in N/m. It need not belong to a spring: gravity on a pendulum and the push of water on a floating block give such a force too.',
      },
      {
        type: 'table',
        caption: 'Is it SHM?',
        head: ['Law', 'SHM?', 'Why'],
        rows: [
          ['F = −6x', 'yes', 'proportional to x and directed back'],
          ['F = +6x', 'no', 'it pushes away from the middle, and the body never comes back'],
          ['F = −6x³', 'no', 'directed back, but not proportional to x: an oscillation, not SHM'],
          ['F = −6x + 12', 'yes', 'F = −6(x − 2): SHM about the place x = 2'],
        ],
      },
      {
        type: 'why',
        md: '**How to show that a motion is SHM.**\n\n1. Find the place where the body is in equilibrium.\n2. Displace it by a small x and write down the **net** force along the way.\n3. Bring it into the form F = −(something constant)·x. If this works, it is SHM.\n4. The constant is k, and $T = 2\\pi\\sqrt{m/k}$.\n\nThe last row of the table shows why step 1 matters. A constant extra force, such as a weight, does not spoil SHM. It only **moves the middle**.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'The net force on a body of 1.4 kg is F = −35x, in N and m. So $a = -\\dfrac{35}{1.4}\\,x = -25\\,x$, and comparing with $a = -\\omega^2x$ gives ω = 5.0 rad/s and $T = \\dfrac{6.28}{5.0} = 1.26$ s.\n\nWith an additional steady force of 7 N, F = −35x + 7 = −35(x − 0.2). The body now swings about x = 0.2 m, with the **same** period.',
      },
      check(6, 'shm-force-law', ALL, {
        prompt: 'A small ball slides to and fro in a groove with two straight sides that form a V. On each side the force along the way always has the same size and points down to the middle. Is this SHM?',
        conventions: ['There is no friction, and the ball passes the bottom smoothly.'],
        options: [
          { id: 'a', text: 'No: the force does not become smaller as the ball comes nearer to the middle.' },
          { id: 'b', text: 'Yes: the force always points to the middle.' },
          { id: 'c', text: 'Yes: the ball moves to and fro with a fixed period.' },
          { id: 'd', text: 'No: the ball does not move to and fro at all.' },
        ],
        answer: 'a',
        hints: ['SHM needs two things: the direction of the force and how its size depends on x.'],
        working: [{ title: 'Test the law', text: 'The force points back, but its size is constant and not proportional to x. So F = −kx does not hold.' }],
        explanation: 'It is a periodic oscillation, but not SHM. Its period even depends on the amplitude: from higher up it takes longer.',
        errors: [
          { value: 'b', mistake: 'Looked at the direction only', why: 'The size must be proportional to the distance from the middle as well.', misconceptionId: 'any-restoring-force', key: true },
          { value: 'c', mistake: 'Took every oscillation for SHM', why: 'To and fro with a fixed period is only an oscillation. SHM needs F = −kx.', misconceptionId: 'any-restoring-force' },
          { value: 'd', mistake: 'Let the ball stay in the middle', why: 'It arrives at the bottom with speed and runs up the other side.', misconceptionId: 'minus-sign-lost' },
        ],
      }),
      { type: 'exam', md: '“State the condition for SHM” is worth **1–2 marks**: the force is proportional to the displacement **and** directed towards the mean position, F = −kx. Many learners lose a mark because the minus sign is not explained. In longer items show the four steps above. CBSE names the restoring force and the force constant; JEE Main, JEE Advanced and NEET ask you to find k in new situations.' },
    ],
  },
  {
    conceptId: 'spring-oscillator',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.spring`, mode: 'motion' },
      {
        type: 'text',
        md: 'A spring that follows **Hooke’s law** pulls back with F = −kx. So a block of mass m on a smooth table, held by a spring of negligible mass, does SHM with $$T = 2\\pi\\sqrt{\\dfrac{m}{k}}.$$ k is the **force constant** of the spring. The lab calls it the spring constant; both names are in use.\n\n- A **heavier** block swings more slowly, with the **root** of the mass.\n- A **stiffer** spring makes it faster.\n- The **amplitude** is not in the formula. As long as Hooke’s law holds, a wide and a narrow swing take exactly the same time.\n- **g** is not in it either.',
      },
      {
        type: 'steps',
        title: 'The same spring, hanging',
        steps: [
          { title: 'At rest', md: 'The body stretches the spring by s, until $ks = mg$.' },
          { title: 'Displaced by y from there', md: 'Downwards counted positive, the net force is $mg - k(s + y)$.' },
          { title: 'The weight drops out', md: '$mg - ks - ky = -ky$. This is the force law of SHM with the same k.' },
          { title: 'Result', md: 'The body swings about its **rest position**, with the same $T = 2\\pi\\sqrt{\\dfrac{m}{k}}$. Because $\\dfrac{m}{k} = \\dfrac{s}{g}$, also $T = 2\\pi\\sqrt{\\dfrac{s}{g}}$.' },
        ],
      },
      {
        type: 'why',
        md: '**Why does the amplitude not count?** With twice the amplitude the way is twice as long. But every force is twice as large too, so at each stage the block is twice as fast. The two effects cancel.\n\n**A body that is let go from the empty spring** starts at the upper **end** of its swing. The rest position is the middle, one amplitude A = s below. The lowest place is another A below that, 2s under the start. There the spring pulls with twice the weight, and the body turns back.\n\nDo not mix up this 2s with the slow case: if you lower the body gently by hand, it just stops at s.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**On the table.** 0.90 kg on a spring of 8.1 N/m: $\\omega = \\sqrt{\\dfrac{8.1}{0.90}} = 3.0$ rad/s and $T = \\dfrac{6.28}{3.0} = 2.09$ s, whatever the amplitude.\n\n**Hanging.** A bag stretches a spring by 9.8 cm at rest. With g = 9.8 m/s² we get $\\dfrac{s}{g} = \\dfrac{0.098}{9.8} = 0.010\\ \\text{s}^2$, so $T = 6.28\\times0.10 = 0.628$ s. Neither the mass of the bag nor k had to be known.',
      },
      check(7, 'spring-oscillator', ALL, {
        prompt: 'A body that hangs on a spring is taken from the Earth to the Moon and set swinging there. What is different?',
        conventions: ['The spring follows Hooke’s law and has no mass.'],
        options: [
          { id: 'a', text: 'Only the rest position: the spring is stretched less. The period is the same.' },
          { id: 'b', text: 'The period is longer, because g is smaller.' },
          { id: 'c', text: 'The period is shorter, because the body weighs less.' },
          { id: 'd', text: 'Nothing at all: neither the rest position nor the period.' },
        ],
        answer: 'a',
        hints: ['Is g in the formula of the period? Is it in the stretch at rest?'],
        working: [{ title: 'Two formulas', text: 'At rest s = mg/k, and g is smaller on the Moon, so s is smaller. The period is 2π√(m/k), and neither m nor k has changed.' }],
        explanation: 'A pendulum behaves differently: there gravity itself pulls back, so g is in its formula.',
        errors: [
          { value: 'b', mistake: 'Used the rule of the pendulum', why: 'Here the spring pulls back, and it is as strong on the Moon as on the Earth.', misconceptionId: 'gravity-changes-period', key: true },
          { value: 'c', mistake: 'Took the weight for the mass', why: 'The mass has to be moved, and it is the same everywhere.', misconceptionId: 'gravity-changes-period' },
          { value: 'd', mistake: 'Let the rest position stay as well', why: 'With a smaller weight the spring is stretched less at rest: s = mg/k.', misconceptionId: 'end-for-middle' },
        ],
      }),
      { type: 'exam', md: 'CBSE names the **oscillations of a loaded spring**. The derivation of T from F = −kx is worth **2–3 marks**. In numericals change grams to kilograms first. In ratio items write $\\dfrac{T_2}{T_1} = \\sqrt{\\dfrac{m_2}{m_1}}$ and square it at the end. JEE Main, JEE Advanced and NEET like the body that is let go from the unstretched spring.' },
    ],
  },
  {
    conceptId: 'spring-combinations',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.spring`, mode: 'springs' },
      {
        type: 'text',
        md: '**Both springs act on the block**, side by side or one on each side. Move the block by x: both springs change their length by x, and both pull or push it back. The forces add: $$k = k_1 + k_2.$$ This is only Hooke’s law used twice.\n\n**One spring hangs on the end of the other** (in **series**). Now both feel the same force F, and the stretches add: $\\dfrac{F}{k} = \\dfrac{F}{k_1} + \\dfrac{F}{k_2}$, so $$\\dfrac{1}{k} = \\dfrac{1}{k_1} + \\dfrac{1}{k_2}, \\qquad k = \\dfrac{k_1k_2}{k_1 + k_2}.$$ In both cases put the k of the pair into $T = 2\\pi\\sqrt{m/k}$.',
      },
      {
        type: 'table',
        caption: 'What do the springs share?',
        head: ['', 'Both on the block', 'In series'],
        rows: [
          ['Equal for both', 'the change of length x', 'the force F'],
          ['Adds up', 'the forces', 'the stretches'],
          ['The pair is', 'stiffer than the stiffer spring', 'softer than the softer spring'],
          ['The period is', 'shorter', 'longer'],
        ],
      },
      {
        type: 'why',
        md: '**A piece of a spring is stiffer than the whole.** Think of the spring as many short springs in series. The same force stretches each of them by the same amount, so a piece with the fraction p of the length stretches only by the fraction p. Its force constant is $\\dfrac{k}{p}$: k is proportional to **1/length**.\n\n**One spring on each side.** Move the block to the right. The left spring is stretched and pulls to the left. The right one is squeezed and pushes to the left. The two forces do not cancel; they point the same way.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Both on the block.** 0.90 kg between springs of 14.0 and 18.4 N/m: k = 32.4 N/m, $\\omega = \\sqrt{\\dfrac{32.4}{0.90}} = 6.0$ rad/s, T = 1.05 s.\n\n**In series.** 0.84 kg on springs of 70 and 30 N/m, one on the end of the other: $k = \\dfrac{70\\times30}{100} = 21$ N/m, less than 30. $\\omega = \\sqrt{\\dfrac{21}{0.84}} = 5.0$ rad/s, T = 1.26 s.\n\n**Cut.** A spring is cut into 2/5 and 3/5 of its length. The pieces have the constants $\\tfrac{5}{2}k$ and $\\tfrac{5}{3}k$.',
      },
      check(8, 'spring-combinations', ALL, {
        prompt: 'A block on a smooth table is held between two walls by two equal springs of force constant k, one on each side. It is moved to the right by x. What is the net force of the springs on it?',
        conventions: ['Both springs follow Hooke’s law for stretch and squeeze.'],
        options: [
          { id: 'a', text: '2kx to the left' },
          { id: 'b', text: 'Zero: the two forces cancel.' },
          { id: 'c', text: 'kx to the left' },
          { id: 'd', text: '½kx to the left' },
        ],
        answer: 'a',
        hints: ['One spring becomes longer and the other one shorter. Which way does each act?'],
        working: [{ title: 'Two forces', text: 'The left spring is stretched by x and pulls to the left with kx. The right spring is squeezed by x and pushes to the left with kx. Together 2kx.' }],
        explanation: 'So the pair acts like one spring of 2k.',
        errors: [
          { value: 'b', mistake: 'Let the two forces cancel', why: 'A stretched spring pulls and a squeezed one pushes. Here both do it to the left.', misconceptionId: 'springs-cancel', key: true },
          { value: 'c', mistake: 'Counted only the stretched spring', why: 'The squeezed spring acts on the block as well.', misconceptionId: 'one-spring-only' },
          { value: 'd', mistake: 'Used the rule for two springs in series', why: 'In series one spring hangs on the other. Here each acts on the block itself.', misconceptionId: 'series-parallel-swapped' },
        ],
      }),
      { type: 'exam', md: '**Two springs on one block** belong to the loaded spring and can come in every exam, for **2–3 marks** in CBSE: show the force −(k₁ + k₂)x first. **Extra**: no syllabus line names springs **in series** or a **piece of a spring**. JEE Main, JEE Advanced and NEET papers ask them all the same, so here those questions carry the tags of these three exams and not that of CBSE.' },
    ],
  },
  {
    conceptId: 'shm-energy',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.spring`, mode: 'energy' },
      {
        type: 'text',
        md: 'A block on a spring has **potential** energy when the spring is stretched or squeezed, and **kinetic** energy when it moves. Both change all the time, but without friction their sum does not: $$\\tfrac{1}{2}mv^2 + \\tfrac{1}{2}kx^2 = \\tfrac{1}{2}kA^2.$$ In the **middle** all of it is kinetic, at the **ends** all of it is potential. The potential energy is counted from the middle position. K and U below are the KE and PE of the lab and the questions.\n\nOn a **hanging** spring count x from the rest position. The same formulas hold, and ½kx² then stands for the energy of the spring and of gravity together.\n\n**How often do the energies change?** In one period the block passes the middle twice and turns twice. Each energy depends on a **square**, so it does not know left from right. Both therefore run through their values with **twice the frequency** of x. They are never negative.\n\n**What fixes the total?** Only k and the amplitude, squared. A heavier block on the same spring with the same amplitude has the **same** energy; it is just slower. With the same ω and A, however, a heavier body has more: then the force constant mω² is larger. Always ask what is kept the same.',
      },
      {
        type: 'storyboard',
        id: 'sb-shm-energy',
        title: 'Energy in SHM',
        steps: [
          { md: '**Potential energy.** The force −kx is that of a spring. The work done against it from 0 to x is $U = \\int_0^x kx\\,dx = \\tfrac{1}{2}kx^2$. With $x = A\\cos(\\omega t + \\varphi)$: $\\ U = \\tfrac{1}{2}kA^2\\cos^2(\\omega t + \\varphi)$.', changed: ['U = ½kx²'], marks: 1 },
          { md: '**Kinetic energy.** With $v = -\\omega A\\sin(\\omega t + \\varphi)$: $\\ K = \\tfrac{1}{2}mv^2 = \\tfrac{1}{2}m\\omega^2A^2\\sin^2(\\omega t + \\varphi)$. Because $m\\omega^2 = k$, this is $K = \\tfrac{1}{2}kA^2\\sin^2(\\omega t + \\varphi) = \\tfrac{1}{2}k(A^2 - x^2)$.', changed: ['K = ½k(A² − x²)'], marks: 1 },
          { md: '**Total.** Since $\\sin^2 + \\cos^2 = 1$, $$E = U + K = \\tfrac{1}{2}kA^2 = \\tfrac{1}{2}m\\omega^2A^2.$$ It holds no time and no place: the total energy is constant.', changed: ['E = ½kA²'], marks: 1 },
        ],
      },
      { type: 'figure', figure: ENERGY_CURVES },
      {
        type: 'example',
        title: 'Worked example',
        md: 'The graph is for a spring of 150 N/m and an amplitude of 4.0 cm. The total is $E = \\tfrac{1}{2}\\times150\\times0.040^2 = 0.120$ J.\n\n**At x = 2.5 cm** the spring holds $\\tfrac{1}{2}\\times150\\times0.025^2 = 0.0469$ J, and 0.120 − 0.0469 = 0.0731 J are kinetic. More than half the way out, more than half of the energy is still kinetic.\n\n**At one third of the amplitude** the potential energy is only $\\tfrac{1}{9}$ of the total.',
      },
      check(9, 'shm-energy', ALL, {
        prompt: 'A block on a spring oscillates with a frequency of 3 Hz. With what frequency does its kinetic energy go up and down?',
        options: [
          { id: 'a', text: '6 Hz' },
          { id: 'b', text: '3 Hz' },
          { id: 'c', text: '1.5 Hz' },
          { id: 'd', text: '9 Hz' },
        ],
        answer: 'a',
        hints: ['How often in one oscillation does the block pass the middle?'],
        working: [{ title: 'Two peaks', text: 'In each oscillation the block passes the middle twice, and each time its kinetic energy is greatest. So there are 2 × 3 = 6 peaks in a second.' }],
        explanation: 'The potential energy has the same 6 Hz: it is greatest at each of the two ends.',
        errors: [
          { value: 'b', mistake: 'Gave the energy the frequency of the block', why: 'The kinetic energy does not depend on the direction of motion, so it repeats after half a period.', misconceptionId: 'energy-same-frequency', key: true },
          { value: 'c', mistake: 'Halved the frequency', why: 'The energy repeats after half the time, so its frequency is doubled.', misconceptionId: 'energy-same-frequency' },
          { value: 'd', mistake: 'Squared the frequency', why: 'The sine is squared, not its frequency. The square of a sine has twice the frequency.', misconceptionId: 'energy-same-frequency' },
        ],
      }),
      { type: 'exam', md: 'Energy in SHM is a **3-mark** derivation in CBSE: potential, kinetic, total, one mark each. Often a sketch of the energies against x or against t is asked with it (**1–2 marks** more). In numericals write the energy equation for two places; this needs no time and no phase. CBSE, JEE Main and NEET name this topic, and JEE Advanced asks it as a part of SHM.' },
    ],
  },
  {
    conceptId: 'simple-pendulum',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.pendulum`, mode: 'pendulum' },
      {
        type: 'text',
        md: 'A **simple pendulum** is a small, heavy **bob** on a light string that does not stretch. Its **length L** runs from the support to the **centre** of the bob. Two forces act: the **tension** along the string, and the **weight** mg. When the string makes the angle θ with the vertical, only the part **mg sin θ** of the weight acts along the way. It pulls the bob back.\n\nFor **small angles** the motion is SHM, with $$T = 2\\pi\\sqrt{\\dfrac{L}{g}}.$$',
      },
      {
        type: 'storyboard',
        id: 'sb-pendulum-period',
        title: 'Period of the simple pendulum',
        steps: [
          { md: '**Forces.** Split the weight. The part mg cos θ and the tension act along the string and only keep the bob on its circle. Along the way acts the restoring force $F = -mg\\sin\\theta$; the minus sign says that it points back to the lowest place.', changed: ['F = −mg sin θ'], marks: 1 },
          { md: '**Small angles.** For small θ in radians, $\\sin\\theta\\approx\\theta = \\dfrac{x}{L}$, where x is the displacement along the way. So $F = -\\dfrac{mg}{L}\\,x$. This is F = −kx with $k = \\dfrac{mg}{L}$: the motion is SHM.', changed: ['k = mg/L'], marks: 1 },
          { md: '**Period.** $$T = 2\\pi\\sqrt{\\dfrac{m}{k}} = 2\\pi\\sqrt{\\dfrac{m}{mg/L}} = 2\\pi\\sqrt{\\dfrac{L}{g}}.$$ The mass cancels.', changed: ['T = 2π√(L/g)'], marks: 1 },
        ],
      },
      {
        type: 'why',
        md: '**What changes the period?**\n\n- A **heavier bob**: nothing, the mass cancels.\n- A slightly **wider swing**: almost nothing. A really wide swing takes longer.\n- **On the Moon** g is smaller, so the period is longer.\n- A **lift** whose acceleration points **upwards**: g + a stands for g, and the period is shorter. Downwards: g − a, longer. At a steady speed: no change.\n- **Free fall**: g − a = 0. Nothing pulls the bob back, and there is no oscillation.\n\n**Measuring g.** Square the formula: $T^2 = \\dfrac{4\\pi^2}{g}\\,L$. If T² is plotted against L, the points lie on a straight line through zero with the slope $\\dfrac{4\\pi^2}{g}$. Time many oscillations and divide, so that the error of your hand is shared among them. The lab mode “Find g” does this with you.\n\n**Small changes.** The root halves them: if L grows by 1%, T grows by about ½%. A clock whose pendulum becomes longer in summer goes slow.\n\n**Pendulum and spring are different.** For the spring, m counts and g does not. For the pendulum, g counts and m does not, because gravity pulls a heavy bob back more strongly.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Period.** L = 0.75 m, g = 9.8 m/s²: $T = 6.28\\times\\sqrt{\\dfrac{0.75}{9.8}} = 6.28\\times0.2766 = 1.74$ s.\n\n**In a lift.** The same pendulum in a lift with an upward acceleration of 1.2 m/s²: g + a = 11.0 m/s², so $T = 6.28\\times\\sqrt{\\dfrac{0.75}{11.0}} = 1.64$ s. It does not matter whether the lift is on its way up or on its way down. Only the direction of its acceleration counts.',
      },
      check(10, 'simple-pendulum', ALL, {
        prompt: 'A child sits on a swing and then stands up while the swing goes on. What happens to the period?',
        conventions: ['Take the swing for a simple pendulum with small swings.'],
        options: [
          { id: 'a', text: 'It becomes shorter, because the centre of mass comes nearer to the support.' },
          { id: 'b', text: 'It becomes longer, because a standing child is taller.' },
          { id: 'c', text: 'It stays the same, because the ropes are as long as before.' },
          { id: 'd', text: 'It stays the same, because the mass is the same.' },
        ],
        answer: 'a',
        hints: ['To which point does the length L of a pendulum run?'],
        working: [{ title: 'Length', text: 'L runs from the support to the centre of mass. When the child stands up, the centre of mass rises, so L becomes smaller and T = 2π√(L/g) too.' }],
        explanation: 'The ropes are not the length of the pendulum. The centre of mass decides.',
        errors: [
          { value: 'c', mistake: 'Took the ropes for the length', why: 'L goes to the centre of mass of what swings, and this has risen.', misconceptionId: 'length-to-top', key: true },
          { value: 'b', mistake: 'Let the height of the child lengthen the pendulum', why: 'The child becomes taller upwards, towards the support. The centre of mass comes nearer to it.', misconceptionId: 'length-to-top' },
          { value: 'd', mistake: 'Looked at the mass', why: 'The mass has no effect in any case. The length has changed.', misconceptionId: 'mass-changes-period' },
        ],
      }),
      { type: 'exam', md: 'CBSE names the **derivation of the period** in its syllabus: **3 marks**, for the restoring force with its minus sign, for sin θ ≈ θ with k = mg/L, and for T. Write “for small angles” or lose a mark. JEE Main and NEET name the simple pendulum too, and JEE Advanced has the measurement of g with it among its experiments.' },
    ],
  },
  {
    conceptId: 'damped-forced',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.pendulum`, mode: 'damped' },
      {
        type: 'text',
        md: '**JEE Advanced.** Every real oscillation dies away. For small speeds the drag is **proportional to the velocity**, −bv, with b in kg/s. If the drag is weak, $$x = A\\,e^{-bt/2m}\\cos(\\omega\'t + \\varphi), \\qquad \\omega\' = \\sqrt{\\dfrac{k}{m} - \\dfrac{b^2}{4m^2}}.$$\n\n- The amplitude falls **by the same factor in equal times**, never by the same length.\n- The energy goes with the square of the amplitude: $E = \\tfrac{1}{2}kA^2e^{-bt/m}$.\n- The frequency is a little **lower** than without drag.\n- The motion is **not strictly periodic**, because no swing is like the one before.',
      },
      {
        type: 'why',
        md: '**A driven oscillation.** A force $F_0\\cos\\omega t$ acts all the time. After a while the body’s own oscillation has died away, and it swings steadily **with the frequency of the force**. With $\\omega_0 = \\sqrt{k/m}$ its amplitude is $$A = \\dfrac{F_0}{\\sqrt{m^2(\\omega_0^2 - \\omega^2)^2 + b^2\\omega^2}}.$$\n\n- **Slow force** (ω near 0): the body simply follows, A ≈ F₀/k.\n- **Near ω₀**: the first part under the root is almost zero, and only the drag limits the swing. This is **resonance**. At ω = ω₀ itself, A = F₀/(bω₀).\n- **Fast force**: the body can hardly follow, and A becomes very small.\n\nWithout drag the amplitude would grow without limit at ω₀. With drag the peak is finite, and it lies **slightly below** ω₀, at $\\omega = \\sqrt{\\omega_0^2 - b^2/2m^2}$.',
      },
      { type: 'figure', figure: RESONANCE },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Dying away.** m = 0.50 kg, b = 0.30 kg/s, first amplitude 6.0 cm. $\\dfrac{b}{2m} = 0.30\\ \\text{s}^{-1}$. After 5.0 s the amplitude is $6.0\\,e^{-1.5} = 1.34$ cm. It halves in each $\\dfrac{\\ln 2}{0.30} = 2.31$ s.\n\n**Resonance** (the solid curve): 0.30 kg on 43.2 N/m, b = 0.50 kg/s, F₀ = 0.90 N. $\\omega_0 = \\sqrt{\\dfrac{43.2}{0.30}} = 12$ rad/s, and there $A = \\dfrac{0.90}{0.50\\times12} = 0.150$ m. A steady force of 0.90 N would stretch the spring by only $\\dfrac{0.90}{43.2} = 0.021$ m. The peak itself lies at $\\sqrt{144 - 1.39} = 11.9$ rad/s.',
      },
      check(11, 'damped-forced', ADVANCED, {
        prompt: 'A block on a spring would swing by itself with 2.0 Hz. A small force that varies with 1.4 Hz drives it, and there is some drag. With what frequency does the block swing after a long time?',
        options: [
          { id: 'a', text: '1.4 Hz' },
          { id: 'b', text: '2.0 Hz' },
          { id: 'c', text: '1.7 Hz' },
          { id: 'd', text: '0.6 Hz' },
        ],
        answer: 'a',
        hints: ['What becomes of the block’s own oscillation, for which nobody supplies energy?'],
        working: [{ title: 'After a long time', text: 'The own oscillation of 2.0 Hz dies away through the drag. What stays is the motion that the force keeps up, and it has the frequency of the force.' }],
        explanation: 'The natural frequency still matters: it decides how wide the swing is, not how fast it goes.',
        errors: [
          { value: 'b', mistake: 'Let the block keep its own frequency', why: 'This oscillation gets no energy and dies away.', misconceptionId: 'own-frequency-wins', key: true },
          { value: 'c', mistake: 'Took the mean of both frequencies', why: 'The steady motion has one frequency only, that of the force.', misconceptionId: 'own-frequency-wins' },
          { value: 'd', mistake: 'Took the difference of both frequencies', why: 'While both oscillations are present, the swing can become wider and narrower with this frequency. After a long time only one of them is left.', misconceptionId: 'own-frequency-wins' },
        ],
      }),
      { type: 'exam', md: 'Damped and forced oscillation and resonance stand in the syllabus of **JEE Advanced** only, in one dimension. In the experiments of CBSE, JEE Main and NEET one case appears: the square of a pendulum’s amplitude against time, as a sign of its falling energy. Learn three sentences: equal times, equal **factors**; the steady swing has the frequency of the **force**; the drag limits the **peak**.' },
    ],
  },
  {
    conceptId: 'angular-shm',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.pendulum`, mode: 'angular' },
      {
        type: 'text',
        md: '**JEE Advanced.** A body that turns to and fro about an axis does **angular SHM** if the torque pulls it back in proportion to the angle: $$\\tau = -\\kappa\\theta, \\qquad I\\alpha = -\\kappa\\theta, \\qquad T = 2\\pi\\sqrt{\\dfrac{I}{\\kappa}}.$$ Compare with the block on a spring: θ stands for x, the torque for the force, the moment of inertia **I** for the mass, and **κ** for the force constant. κ is measured in N m for each radian.\n\nA disc on a **twisted wire** is the standard case. The wire keeps to τ = −κθ even for a wide twist, so here the period does not depend on the amplitude.',
      },
      {
        type: 'steps',
        title: 'A body that swings about a nail',
        steps: [
          { title: 'Torque', md: 'Let the centre of mass be the distance d from the axis. The weight acts there, so $\\tau = -mgd\\sin\\theta$.' },
          { title: 'Small angles', md: '$\\sin\\theta\\approx\\theta$ gives $\\tau = -mgd\\,\\theta$, so $\\kappa = mgd$.' },
          { title: 'Period', md: '$T = 2\\pi\\sqrt{\\dfrac{I}{mgd}}$, with I about the **axis of turning**: $I = I_{cm} + md^2$.' },
          { title: 'Compare', md: 'A simple pendulum with $L = \\dfrac{I}{md}$ has the same period. With $I = md^2$, a small bob, this is L = d again.' },
        ],
      },
      {
        type: 'why',
        md: '**Why is a body slower than a small bob at its centre of mass?** It also has to turn about its own centre while it swings. This is the extra $I_{cm}$. So $L = d + \\dfrac{I_{cm}}{md}$ is always **longer** than d.\n\nIt follows that the period becomes very long when the axis is close to the centre of mass: gravity then has almost no lever arm. **Axis in the centre of mass**: no torque and no oscillation.\n\nThe wire is different: its torque comes from the wire and not from gravity, so g does not appear.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**On a wire.** A disc of 1.5 kg and radius 0.12 m hangs level from a wire with κ = 0.27 N m/rad. $I = \\tfrac{1}{2}mR^2 = 0.0108\\ \\text{kg m}^2$, so $T = 6.28\\times\\sqrt{\\dfrac{0.0108}{0.27}} = 6.28\\times0.20 = 1.26$ s.\n\n**On a nail.** An even rod of 0.96 m turns about a point 0.20 m from its centre. $\\dfrac{I}{m} = \\dfrac{0.96^2}{12} + 0.20^2 = 0.1168\\ \\text{m}^2$, and $\\dfrac{I}{md} = \\dfrac{0.1168}{0.20} = 0.584$ m. With g = 9.8 m/s², $T = 6.28\\times\\sqrt{\\dfrac{0.584}{9.8}} = 1.53$ s.',
      },
      check(12, 'angular-shm', ADVANCED, {
        prompt: 'A flat disc and a thin ring have the same mass and the same radius. Each is hung level from the same wire, one after the other, and twisted a little. Which one turns to and fro more slowly?',
        conventions: ['The wire is fixed at the centre. The ring is held by spokes without mass.'],
        options: [
          { id: 'a', text: 'The ring, because its mass is farther from the axis' },
          { id: 'b', text: 'The disc, because its mass is spread over a larger area' },
          { id: 'c', text: 'Both take the same time, because mass and radius are equal.' },
          { id: 'd', text: 'It depends on which of them is twisted farther.' },
        ],
        answer: 'a',
        hints: ['T = 2π√(I/κ). Which of the two has the larger I?'],
        working: [{ title: 'Compare I', text: 'Ring: I = mR². Disc: I = ½mR². κ belongs to the wire and is the same, so the ring takes longer.' }],
        explanation: 'Its period is √2 times that of the disc. For turning it is not the mass alone that counts, but where it is.',
        errors: [
          { value: 'c', mistake: 'Looked at mass and radius only', why: 'The moment of inertia also depends on how the mass is spread.', misconceptionId: 'body-as-point', key: true },
          { value: 'b', mistake: 'Gave the disc the larger moment of inertia', why: 'Much of the disc is close to the axis and is easy to turn.', misconceptionId: 'body-as-point' },
          { value: 'd', mistake: 'Let the twist change the period', why: 'The torque of the wire is proportional to the angle, so the period does not depend on it.', misconceptionId: 'twist-changes-period' },
        ],
      }),
      { type: 'exam', md: 'Angular SHM is named by **JEE Advanced** alone. The work is always the same: find the torque for a small angle, bring it to −κθ, take I about the **axis of turning**. The most frequent mistake is $I_{cm}$ without the md². For the simple pendulum this way gives $I = mL^2$, κ = mgL and the known formula, which is a good test.' },
    ],
  },
];
