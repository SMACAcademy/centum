import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-14 Waves: the teaching blocks and one check per concept. Each opens on a lab mode
 * (docs/chapters/physics-11-14.md lists them). The standing wave is a storyboard of 5 marks, the closed pipe and the beats are
 * storyboards of 3 marks, as their exam notes and the long and ordering items have them. The Doppler effect is not in the
 * reprint and is marked JEE Advanced throughout. No number here is a case, or the ratio of a case, that a generator can draw,
 * a hand-written question sets or a lab shows. The reprint's wording, examples and figures are not used (ADR 0005).
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const IDS = ['a', 'b', 'c', 'd'] as const;
const ALL: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
/** What JEE Advanced does not name: the speed on a string by its tension, and the reflection of waves. */
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];

/** A check is written with the right answer first; it is moved to position k mod 4, so answers are spread over a to d. */
const check = (k: number, conceptId: string, exams: ExamTag[], q: CheckBody): { type: 'check'; question: McqQuestion } => {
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
      ...q,
      options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
      answer: relabel.get(q.answer)!,
      errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
    },
  };
};

const curve = (count: number, end: number, f: (x: number) => number): [number, number][] => Array.from({ length: count + 1 }, (_, i): [number, number] => [Number(((i * end) / count).toFixed(4)), Number(f((i * end) / count).toFixed(3))]);

/** One wave at two moments, a quarter of a period apart: the picture has moved on by a quarter of the wavelength. */
const TWO_MOMENTS: GraphFigure = {
  type: 'graph',
  xLabel: 'position x',
  yLabel: 'displacement y',
  xUnit: 'm',
  yUnit: 'mm',
  x: [0, 5.2],
  y: [-3, 3],
  gridStep: [0.65, 1],
  series: [
    { label: 'at first', points: curve(48, 5.2, (x) => 2 * Math.sin((2 * Math.PI * x) / 2.6)), style: 'solid' },
    { label: 'T/4 later', points: curve(48, 5.2, (x) => 2 * Math.sin((2 * Math.PI * (x - 0.65)) / 2.6)), style: 'dashed' },
  ],
  ariaSummary: 'A sine wave along x at two moments, with a wavelength of 2.6 metres. The dashed curve, a quarter of a period later, is the same curve moved by 0.65 metres towards larger x.',
};

/** Two notes of 14 and 17 Hz, too low to hear but easy to draw: three beats in one second. */
const SWELL: GraphFigure = {
  type: 'graph',
  xLabel: 'time t',
  yLabel: 'displacement y',
  xUnit: 's',
  yUnit: 'mm',
  x: [0, 1],
  y: [-2.5, 2.5],
  gridStep: [0.25, 1],
  series: [
    { label: 'sum', points: curve(300, 1, (t) => Math.cos(2 * Math.PI * 14 * t) + Math.cos(2 * Math.PI * 17 * t)), style: 'solid' },
    { label: 'envelope', points: curve(96, 1, (t) => 2 * Math.abs(Math.cos(Math.PI * 3 * t))), style: 'dashed' },
  ],
  ariaSummary: 'The sum of two oscillations of 14 and 17 hertz during one second. The fast oscillation swells and fades three times. It dies away at one sixth, one half and five sixths of a second.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'wave-types',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wave`, mode: 'travelling' },
      {
        type: 'text',
        md: 'Shake one end of a long rope once. A hump runs to the other end, but no piece of the rope goes there: each piece only moves up and down once. A **wave** passes on a **disturbance and its energy**, not the matter itself.\n\nWaves on strings, on water and in air are **mechanical** waves. They need a **medium** whose pieces pull or push their neighbours. Light and radio waves are **electromagnetic** waves. They need no medium. Moving electrons and atoms also have waves, the matter waves of quantum physics.\n\nTwo directions decide on the kind of a mechanical wave: the way of the wave, and the line on which the particles swing.',
      },
      {
        type: 'table',
        caption: 'The two kinds',
        head: ['', 'Transverse', 'Longitudinal'],
        rows: [
          ['Particles swing', 'at right angles to the way of the wave', 'along the way of the wave'],
          ['What one sees', 'crests and troughs', 'places squeezed together and places thinned out'],
          ['The medium must resist', 'a change of shape', 'a change of volume or of length'],
          ['Runs through', 'solids, along stretched strings', 'solids, liquids and gases'],
        ],
      },
      {
        type: 'why',
        md: '**Why is sound in air never transverse?** In a transverse wave one layer slides sideways past the next. A solid pulls it back, because it has a shear modulus. A gas or a liquid at rest does not: its layers just stay where they slid. But every body pushes back when it is squeezed, so a longitudinal wave runs through all of them.\n\n**Waves on water** are a case of their own. At the surface gravity and surface tension pull the water back, and the particles move in small circles or ellipses: up and down **and** to and fro at once.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: '**One blow, two sounds.** A worker hits a long steel rail 1020 m away. The sound comes through the steel at 5100 m/s and through the air at 340 m/s. The times are $\\dfrac{1020}{5100} = 0.20$ s and $\\dfrac{1020}{340} = 3.0$ s. So a person with one ear on the rail hears the blow twice, 2.8 s apart. Both sounds are longitudinal waves. The steel could carry a transverse wave as well, and the air could not.',
      },
      check(1, 'wave-types', ALL, {
        prompt: 'Low, long waves run across a lake towards the shore. A wooden float lies on the water, far from the shore. How does it move?',
        conventions: ['There is no wind and no current.'],
        options: [
          { id: 'a', text: 'It moves up and down, and a little to and fro, about one place.' },
          { id: 'b', text: 'It travels to the shore with the speed of the waves.' },
          { id: 'c', text: 'It travels to the shore, but much more slowly than the waves.' },
          { id: 'd', text: 'It stays at rest, because the waves run below it.' },
        ],
        answer: 'a',
        hints: ['What does a wave carry along, and what stays?'],
        working: [{ title: 'What travels', text: 'The disturbance and its energy run to the shore. The water, and the float with it, only swings about its place.' }],
        explanation: 'If the water went along with the waves, the lake would soon be empty on one side.',
        errors: [
          { value: 'b', mistake: 'Let the matter travel with the wave', why: 'The crest moves on, but it is made of other water at each moment.', misconceptionId: 'matter-travels', key: true },
          { value: 'c', mistake: 'Let the waves push the float along', why: 'After each wave the float is back where it was. Without wind and current nothing carries it on.', misconceptionId: 'matter-travels' },
          { value: 'd', mistake: 'Forgot that the surface itself swings', why: 'The wave is a motion of the surface, and the float lies on it.', misconceptionId: 'matter-travels' },
        ],
      }),
      { type: 'exam', md: 'A typical **2-mark** question asks for two differences between transverse and longitudinal waves. Name both directions, the one of the wave and the one of the particles. Do not write that longitudinal waves run in gases only. All four exams name the two kinds of waves.' },
    ],
  },
  {
    conceptId: 'progressive-wave',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wave`, mode: 'travelling' },
      {
        type: 'text',
        md: 'A wave that runs on through a medium is a **progressive** or travelling wave. If its source swings with simple harmonic motion, the wave is a sine curve: $$y(x, t) = a\\sin(kx - \\omega t + \\varphi).$$\n\n- **a** is the **amplitude**: the largest displacement.\n- The whole bracket is the **phase**, in radians. It tells how far a particle has come in its oscillation.\n- **φ** is the phase at x = 0 and t = 0, the initial phase.\n- **k** says how fast the phase changes along x (in rad/m), **ω** how fast it changes with time (in rad/s).\n\nHold t fixed, and you have a photo of the wave. Hold x fixed, and you have the motion of one particle: a simple harmonic motion.',
      },
      { type: 'figure', figure: TWO_MOMENTS },
      {
        type: 'why',
        md: '**Which way does it run?** Follow one crest. There the phase keeps its value. In $kx - \\omega t$ a growing t must be made up by a growing x: the crest runs towards **+x**. In $kx + \\omega t$ it runs towards **−x**. What counts is whether the signs before x and t are **unlike** or **like**. $\\sin(\\omega t - kx)$ also runs towards +x: it is the same wave with another initial phase.\n\n**Two different speeds.** The crest runs at $v = \\omega/k$, the same everywhere. A particle swings across at a speed that changes all the time. Its largest value is $\\omega a$, at the rest place. One belongs to the medium, the other one to the amplitude as well.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A wave on a rope is $y = 0.0045\\sin(6.0x - 132t)$, with x and y in metres and t in seconds.\n\n**Direction:** unlike signs, so towards +x. **Speed of the wave:** $\\dfrac{132}{6.0} = 22$ m/s. **Greatest speed of a point of the rope:** $\\omega a = 132\\times0.0045 = 0.594$ m/s.\n\nThe point at x = 0 follows $y = 0.0045\\sin(-132t)$: just after t = 0 it moves **down**. This makes sense. The wave runs to the right, and at t = 0 there is a trough on the left of this point.',
      },
      check(2, 'progressive-wave', ALL, {
        prompt: 'A wave runs along a rope. Now the hand swings twice as far up and down, but as often as before. What changes?',
        conventions: ['The amplitude stays small, and the tension stays the same.'],
        options: [
          { id: 'a', text: 'Only the points of the rope move faster; the wave runs on at the old speed.' },
          { id: 'b', text: 'The wave runs twice as fast.' },
          { id: 'c', text: 'Both the wave and the points of the rope move twice as fast.' },
          { id: 'd', text: 'Nothing changes but the height: the points move as fast as before.' },
        ],
        answer: 'a',
        hints: ['Which speed contains the amplitude: ω/k or ωa?'],
        working: [{ title: 'Two speeds', text: 'The wave runs at $\\omega/k$, which does not contain a. The greatest speed of a point is $\\omega a$, and this becomes twice as large.' }],
        explanation: 'The medium decides how fast a small wave runs. The hand decides how high it is.',
        errors: [
          { value: 'b', mistake: 'Took the speed of the points for the speed of the wave', why: 'The crest needs the same time as before for the way along the rope.', misconceptionId: 'particle-for-wave', key: true },
          { value: 'c', mistake: 'Tied the two speeds together', why: 'ωa grows with the amplitude, ω/k does not.', misconceptionId: 'particle-for-wave' },
          { value: 'd', mistake: 'Forgot that a longer way needs a higher speed', why: 'Each point covers twice the way in the same time.', misconceptionId: 'particle-for-wave' },
        ],
      }),
      { type: 'exam', md: 'To read an equation, compare it with $y = a\\sin(kx - \\omega t + \\varphi)$ and write down a, k, ω and the direction: **1 mark** each time. Look at the units in the question, y is often in mm or cm. Entrance papers like to ask for the ratio of ωa to ω/k. It is ka. All four exams use this equation.' },
    ],
  },
  {
    conceptId: 'wavelength-frequency',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wave`, mode: 'travelling' },
      {
        type: 'text',
        md: 'The **wavelength** λ is the shortest distance between two particles that swing in step, say from crest to crest. Over one wavelength the phase changes by 2π, so $$k = \\dfrac{2\\pi}{\\lambda}.$$ k is the **angular wave number**.\n\nThe **period** T is the time of one oscillation, and the **frequency** $f = 1/T$ counts the oscillations in a second. In one period the phase changes by 2π too: $$\\omega = \\dfrac{2\\pi}{T} = 2\\pi f.$$\n\nIn one period the wave runs on by exactly one wavelength: $$v = \\dfrac{\\lambda}{T} = f\\lambda = \\dfrac{\\omega}{k}.$$ This holds for every progressive wave.',
      },
      {
        type: 'why',
        md: '**Who decides what?** The **source** sets the frequency. The **medium** sets the speed. The wavelength has to follow: $\\lambda = v/f$.\n\nSo what happens when a wave enters another medium? At the boundary as many crests leave in a second as arrive. No crest is lost, and none is made. The **frequency stays**. The speed takes the value of the new medium, and the wavelength changes in the same ratio as the speed.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**From air into water.** A whistle of 1250 Hz has in air (345 m/s) the wavelength $\\dfrac{345}{1250} = 0.276$ m. In water (1450 m/s) the same tone has $\\dfrac{1450}{1250} = 1.16$ m.\n\n**Phase difference.** Two points in the air lie 4.6 cm apart along the way of this sound. That is $\\dfrac{4.6}{27.6} = \\dfrac{1}{6}$ of a wavelength, so their phases differ by $\\dfrac{360^\\circ}{6} = 60^\\circ$, or π/3.\n\n**From an equation.** For $y = 0.015\\sin(14x - 4200t)$ in SI units: $\\lambda = \\dfrac{2\\pi}{14} = 0.449$ m, $f = \\dfrac{4200}{2\\pi} = 668$ Hz, $v = \\dfrac{4200}{14} = 300$ m/s.',
      },
      check(3, 'wavelength-frequency', ALL, {
        prompt: 'A guitar string swings and makes a sound in the air. What have the wave on the string and the sound in the air in common?',
        conventions: ['The wave runs along the string at a speed that is not the speed of sound in air.'],
        options: [
          { id: 'a', text: 'The frequency' },
          { id: 'b', text: 'The wavelength' },
          { id: 'c', text: 'The speed' },
          { id: 'd', text: 'The wavelength and the frequency' },
        ],
        answer: 'a',
        hints: ['The string is the source of the sound. What does a source set?'],
        working: [{ title: 'Source and medium', text: 'The air is pushed as often as the string swings, so f is the same. The speeds differ, and with $\\lambda = v/f$ the wavelengths differ too.' }],
        explanation: 'The wave on the string is transverse, the sound in the air longitudinal. Even so they have one frequency.',
        errors: [
          { value: 'd', mistake: 'Kept the wavelength although the speed changes', why: 'With the same f and another v the wavelength v/f must be another one.', misconceptionId: 'frequency-changes', key: true },
          { value: 'b', mistake: 'Took the wavelength for the quantity that the source sets', why: 'The source sets how often, not how long. The length depends on the speed in the medium.', misconceptionId: 'frequency-changes' },
          { value: 'c', mistake: 'Let the source set the speed', why: 'Each medium has its own speed: the string by tension and mass, the air by its temperature.', misconceptionId: 'frequency-changes' },
        ],
      }),
      { type: 'exam', md: 'Two graphs look alike: y against **x** shows the wavelength, y against **t** shows the period. Read the axis before anything else. In a change of medium write “the frequency stays the same” first, this is a mark. All four exams ask for v = fλ.' },
    ],
  },
  {
    conceptId: 'wave-speed-string',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wave`, mode: 'string' },
      {
        type: 'text',
        md: 'What makes a wave on a string fast? The **tension** T pulls a displaced piece back, so a large tension helps. The **mass per length** $\\mu = m/L$ is what has to be moved, so a large μ slows the wave down. The result is $$v = \\sqrt{\\dfrac{T}{\\mu}},$$ with T in newtons and μ in **kg/m**.\n\nNothing else counts. For a small wave the speed does not depend on the **amplitude**, nor on the **frequency**, nor on the length of the string.',
      },
      {
        type: 'why',
        md: '**The units leave no choice.** T has the unit N = kg m/s², μ the unit kg/m. Their quotient has the unit m²/s², so only its square root can be a speed. Units cannot tell whether a pure number stands before the root. The full derivation shows that it is 1.\n\n**Thick and thin strings.** For one material μ grows with the cross-section, that is with the **square** of the diameter. So with the same tension a string of six times the diameter has 36 times the mass per length, and the wave is six times slower. This is why the bass strings of a guitar are thick.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Speed.** A rope of 3.6 m has a mass of 45 g and is pulled with 45 N. $\\mu = \\dfrac{0.045}{3.6} = 0.0125$ kg/m, so $v = \\sqrt{\\dfrac{45}{0.0125}} = \\sqrt{3600} = 60$ m/s.\n\n**Tension.** How large must the tension be if the wave is to run at 75 m/s? $T = \\mu v^2 = 0.0125\\times75^2 = 70.3$ N. For a speed that is 1.25 times as large the tension must be $1.25^2 = 1.56$ times as large.',
      },
      check(4, 'wave-speed-string', NO_ADVANCED, {
        prompt: 'A heavy rope hangs down from a hook, with nothing fixed to its lower end. A pulse is started at the lower end and runs upwards. How does its speed change on the way?',
        conventions: ['The rope has the same thickness everywhere.'],
        options: [
          { id: 'a', text: 'It grows, because the tension is larger higher up.' },
          { id: 'b', text: 'It falls, because the pulse has to climb against gravity.' },
          { id: 'c', text: 'It stays the same, because it is the same rope.' },
          { id: 'd', text: 'It stays the same, because the hand sets the speed at the start.' },
        ],
        answer: 'a',
        hints: ['Which part of the rope does a point near the hook have to carry?'],
        working: [{ title: 'Tension along the rope', text: 'Each point carries the weight of the rope below it. So T grows from zero at the bottom to the full weight at the hook, while μ is the same everywhere. With $v = \\sqrt{T/\\mu}$ the pulse becomes faster.' }],
        explanation: 'The speed at a place depends on the tension at this place.',
        errors: [
          { value: 'b', mistake: 'Treated the pulse like a ball that is thrown up', why: 'No matter is carried up. The tension and the mass per length decide on the speed.', misconceptionId: 'source-sets-speed', key: true },
          { value: 'c', mistake: 'Looked at the mass per length only', why: 'μ is the same everywhere, but the tension is not.', misconceptionId: 'one-speed-for-all' },
          { value: 'd', mistake: 'Let the source set the speed', why: 'The hand sets the shape and the height of the pulse. The rope sets its speed.', misconceptionId: 'source-sets-speed' },
        ],
      }),
      { type: 'exam', md: 'Work out μ in **kg/m** as a line of its own: it is worth a mark, and grams are the most common slip. In ratio questions write the root over the whole fraction. CBSE, JEE Main and NEET name the speed of a wave on a string. JEE Advanced does not name it.' },
    ],
  },
  {
    conceptId: 'sound-speed',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wave`, mode: 'air' },
      {
        type: 'text',
        md: 'A longitudinal wave squeezes and thins the medium. The stiffer the medium, the faster the wave; the denser, the slower:\n\n- in a fluid $v = \\sqrt{\\dfrac{B}{\\rho}}$, with the bulk modulus B,\n- along a thin solid rod $v = \\sqrt{\\dfrac{Y}{\\rho}}$, with Young’s modulus Y.\n\nSolids and liquids are denser than gases, and yet sound is faster in them. Their moduli are larger by a much greater factor than their densities.\n\nFor a gas the question is: which bulk modulus? **Newton** took the temperature as constant. Then B = P, and the speed in air comes out about 15% too small. **Laplace** corrected this. A sound wave squeezes the gas so quickly, over such long distances, that no heat has time to flow. The changes are **adiabatic**: $$B = \\gamma P, \\qquad v = \\sqrt{\\dfrac{\\gamma P}{\\rho}}.$$',
      },
      {
        type: 'steps',
        title: 'What does the speed in a gas depend on?',
        steps: [
          { title: 'Rewrite', md: 'For an ideal gas $\\dfrac{P}{\\rho} = \\dfrac{RT}{M}$, with M in kg/mol. So $v = \\sqrt{\\dfrac{\\gamma RT}{M}}$.' },
          { title: 'Temperature', md: 'v grows with $\\sqrt{T}$, T in kelvin. Near room temperature sound in air gains about 0.6 m/s for each degree.' },
          { title: 'Pressure', md: 'At a fixed temperature it does not count. More pressure means more density, and P/ρ stays.' },
          { title: 'Kind of gas', md: 'A small M and a large γ make sound fast. Moist air has a smaller mean M than dry air, so sound is a little faster in it.' },
        ],
      },
      {
        type: 'why',
        md: '**Why does the pitch or the loudness not count?** Neither f nor a stands in the formula. If high notes were faster, music would arrive at the back of a hall in disorder.\n\n**Why does adiabatic mean faster?** Squeezed gas becomes warmer. Its pressure rises more than it would at a constant temperature, so it pushes back harder: γP is larger than P.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Newton and Laplace for neon.** At $1.013\\times10^5$ Pa neon has a density of 0.900 kg/m³ and γ = 1.67. Newton: $\\sqrt{\\dfrac{1.013\\times10^5}{0.900}} = 335$ m/s. Laplace: $335.5\\times\\sqrt{1.67} = 434$ m/s, which agrees with the measured value.\n\n**Temperature.** In a gas sound runs at 323 m/s at −13 °C (260 K). At 52 °C (325 K) it is $323\\times\\sqrt{\\dfrac{325}{260}} = 323\\times1.118 = 361$ m/s.\n\n**A rod.** For aluminium with $Y = 7.0\\times10^{10}$ N/m² and ρ = 2700 kg/m³: $v = \\sqrt{\\dfrac{7.0\\times10^{10}}{2700}} = 5090$ m/s.',
      },
      check(5, 'sound-speed', ALL, {
        prompt: 'On a mountain and at the sea the air has the same temperature today. On the mountain the pressure is lower. Where is sound faster?',
        conventions: ['The air has the same composition at both places and behaves as an ideal gas.'],
        options: [
          { id: 'a', text: 'Equally fast at both places' },
          { id: 'b', text: 'At the sea, because the pressure is higher there' },
          { id: 'c', text: 'On the mountain, because the air is thinner there' },
          { id: 'd', text: 'On the mountain for loud sounds, at the sea for soft ones' },
        ],
        answer: 'a',
        hints: ['The density is lower on the mountain too. What is P/ρ?'],
        working: [{ title: 'P and ρ together', text: '$\\dfrac{P}{\\rho} = \\dfrac{RT}{M}$ is the same at both places, because T and M are the same. So $v = \\sqrt{\\gamma P/\\rho}$ is the same.' }],
        explanation: 'In real life the mountain is colder, and this does make sound slower there.',
        errors: [
          { value: 'b', mistake: 'Looked at the pressure only', why: 'The density falls with the pressure in the same ratio, so the quotient P/ρ stays.', misconceptionId: 'pressure-changes-speed', key: true },
          { value: 'c', mistake: 'Looked at the density only', why: 'The thin air also has a lower pressure. The two effects cancel exactly.', misconceptionId: 'density-alone' },
          { value: 'd', mistake: 'Let the loudness decide', why: 'The amplitude does not stand in the formula. Loud and soft sounds are equally fast.', misconceptionId: 'loud-is-fast' },
        ],
      }),
      { type: 'exam', md: 'The correction of Newton’s formula is a **3-mark** question: isothermal assumption with B = P, the value that is too small, adiabatic changes with B = γP. Always say **why** the changes are adiabatic. All four exams can ask for the speed of sound in a gas. JEE Advanced names it by itself.' },
    ],
  },
  {
    conceptId: 'superposition',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wave`, mode: 'superpose' },
      {
        type: 'text',
        md: 'Two pulses run towards each other on a rope. Where they meet, the displacement is the **sum of the two displacements, with their signs**: $$y = y_1 + y_2.$$ This is the **principle of superposition**. Afterwards each pulse runs on as if the other one had never been there. The principle holds for all small waves, and for any number of them.\n\nTwo sine waves of equal frequency and direction give again a sine wave. With the phase difference φ its amplitude is $$A = \\sqrt{a_1^2 + a_2^2 + 2a_1a_2\\cos\\varphi}.$$ For two equal waves this becomes $A = 2a\\left|\\cos\\dfrac{\\varphi}{2}\\right|$.',
      },
      {
        type: 'table',
        caption: 'Two waves of one frequency',
        head: ['Phase difference', 'Path difference', 'Amplitude'],
        rows: [
          ['0, 2π, 4π …', '0, λ, 2λ …', 'largest: $a_1 + a_2$'],
          ['π, 3π, 5π …', 'λ/2, 3λ/2, 5λ/2 …', 'smallest: $|a_1 - a_2|$'],
          ['anything else', 'anything else', 'between the two'],
        ],
      },
      {
        type: 'why',
        md: '**Why the formula looks like the one for forces.** Each wave is an arrow that turns with the angular speed ω. Its length is the amplitude, and the angle between the two arrows is φ. The sum of the waves is the sum of the arrows. So the rule for adding two vectors gives the amplitude.\n\n**Where does the energy go?** When two pulses cancel for a moment, the rope is straight but not at rest: all the energy is motion then. A moment later both pulses are back.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Two amplitudes.** Waves of 11 mm and 4 mm with a phase difference of 120°: $A = \\sqrt{121 + 16 - 44} = \\sqrt{93} = 9.64$ mm. In step they would give 15 mm, in opposite phase 7 mm.\n\n**Two equal waves** of 6.5 mm at 60°: $A = 2\\times6.5\\times\\cos30^\\circ = 11.3$ mm.\n\n**Two paths.** Two loudspeakers swing in step. At a certain place the path difference is 0.24 m. With v = 342 m/s the sound is weak when $0.24 = \\lambda/2$, so at $f = \\dfrac{342}{0.48} = 712.5$ Hz, and strong at twice this frequency.',
      },
      check(6, 'superposition', ALL, {
        prompt: 'An upright pulse and an equal pulse that hangs down run towards each other on a rope. At one moment the rope is quite straight. What happens after this?',
        conventions: ['Nothing is lost by friction.'],
        options: [
          { id: 'a', text: 'Both pulses appear again and run on, each in its old direction.' },
          { id: 'b', text: 'The rope stays straight: the pulses have destroyed each other.' },
          { id: 'c', text: 'Both pulses appear again and run back to where they came from.' },
          { id: 'd', text: 'One pulse of twice the height runs on.' },
        ],
        answer: 'a',
        hints: ['Is the rope at rest at the moment when it is straight?'],
        working: [{ title: 'Superposition', text: 'The displacements add up to zero at this moment, but the pieces of the rope are moving. Each pulse runs on by itself, as if it were alone.' }],
        explanation: 'If both pulses vanished, their energy would have vanished too. This is not possible.',
        errors: [
          { value: 'b', mistake: 'Let the waves destroy each other', why: 'Only the displacements cancel, and only for a moment. The rope is moving.', misconceptionId: 'waves-destroy', key: true },
          { value: 'c', mistake: 'Let the pulses bounce off each other', why: 'Pulses are no balls. Each one runs through the other.', misconceptionId: 'waves-destroy' },
          { value: 'd', mistake: 'Added the heights without their signs', why: 'One displacement is positive, the other one negative. And the two pulses run in opposite directions.', misconceptionId: 'signs-ignored' },
        ],
      }),
      { type: 'exam', md: 'State the principle with the word **sum of the displacements**, not “sum of the amplitudes”: **1 mark**. Before you add amplitudes, ask for the phase difference. All four exams name superposition. Two sources with a path difference are a favourite of the entrance papers.' },
    ],
  },
  {
    conceptId: 'reflection',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wave`, mode: 'reflect' },
      {
        type: 'text',
        md: 'What happens to a pulse at the end of its rope? It comes back. How it looks depends on the end.\n\n- **Fixed end** (tied to a wall): the end cannot move. The pulse comes back **upside down**. The phase of the displacement changes by **π**.\n- **Free end** (a light ring on a smooth rod): the pulse comes back **upright**. The phase does not change, and the end moves **twice** as far as the pulse is high.\n\nSpeed, frequency and wavelength are the same as before, because the medium is the same. If the end neither holds fully nor lets go fully, as at a knot between two ropes, a part of the wave is reflected and a part goes on.',
      },
      {
        type: 'why',
        md: '**The rule from superposition.** At a fixed end the two waves together must give zero at every moment: $y_i + y_r = 0$. So the reflected wave has the opposite displacement there.\n\n**The sign in the equation depends on the form.** Test it at the end, x = 0. Take $y_i = a\\sin(\\omega t - kx)$ and a fixed end. At x = 0 this is $a\\sin\\omega t$, so $y_r = -a\\sin(\\omega t + kx)$. Take the form $y_i = a\\sin(kx - \\omega t)$, and at x = 0 it is $-a\\sin\\omega t$, so $y_r = +a\\sin(kx + \\omega t)$. Both say the same: zero at the end. Do not learn the sign by heart. Put x = 0.\n\n**Sound in a pipe.** At a closed end the air cannot move along the pipe, so for the **displacement** it is a fixed end, with a change of phase by π. The **pressure** behaves the other way round. It changes most just there, and it is reflected without a change of phase.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**An echo.** A clap in front of a high wall comes back after 1.1 s, at 346 m/s. The sound runs there and back: $d = \\dfrac{346\\times1.1}{2} = 190$ m. The ear hears an echo apart from the clap only if it comes at least 0.1 s later, so the wall must be about 17 m away or more.\n\n**Fixed end.** The wave $y = 5\\sin(28t - 0.7x)$ (y in mm, x in m, t in s) meets a fixed end at x = 0. It comes back as $y = -5\\sin(28t + 0.7x)$. The speed is 40 m/s both ways.',
      },
      check(7, 'reflection', NO_ADVANCED, {
        prompt: 'A sound wave in a pipe comes to the closed end. What is true for the air just at this end?',
        conventions: ['The end wall is rigid.'],
        options: [
          { id: 'a', text: 'The air there cannot move along the pipe, and the pressure changes most strongly there.' },
          { id: 'b', text: 'The air there cannot move along the pipe, and the pressure does not change there.' },
          { id: 'c', text: 'The air there moves most strongly, and the pressure does not change there.' },
          { id: 'd', text: 'Nothing changes there, because the wave ends.' },
        ],
        answer: 'a',
        hints: ['Can the air move through the wall? And where can it go when more air pushes from behind?'],
        working: [{ title: 'Displacement and pressure', text: 'The wall stops the air, so the displacement is zero. The air behind is pushed against it and is squeezed and thinned there the most.' }],
        explanation: 'A node of the displacement is an antinode of the pressure, and the other way round.',
        errors: [
          { value: 'b', mistake: 'Took the pressure to behave like the displacement', why: 'Just because the air cannot give way, its pressure changes most there.', misconceptionId: 'pressure-for-displacement', key: true },
          { value: 'c', mistake: 'Described an open end', why: 'At an open end the air moves freely and the pressure stays that of the air outside.', misconceptionId: 'ends-swapped' },
          { value: 'd', mistake: 'Let the wave vanish at the wall', why: 'A rigid wall sends the wave back with all its energy.', misconceptionId: 'wave-altered' },
        ],
      }),
      { type: 'exam', md: 'Write “the phase of the displacement changes by π at a fixed end, and does not change at a free end”: **1 mark** each. In echo problems use 2d. CBSE, JEE Main and NEET name the reflection of waves; JEE Advanced does not. How much of a wave is reflected at a knot is extra: no syllabus line asks for it.' },
    ],
  },
  {
    conceptId: 'standing-waves',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.sound`, mode: 'standing' },
      {
        type: 'text',
        md: 'Send a sine wave along a string to a fixed end. It meets its own reflection. Two equal waves now run in **opposite directions**, and their sum is something new: a **standing wave**. It runs nowhere. Some points, the **nodes**, never move. Midway between them are the **antinodes**, which swing most. Between two neighbouring nodes the string swings to and fro as one **loop**.',
      },
      {
        type: 'storyboard',
        id: 'sb-standing-wave',
        title: 'A standing wave from two running waves',
        steps: [
          { md: 'Take two waves of equal amplitude a, equal frequency and equal wavelength that run in opposite directions: $$y_1 = a\\sin(kx - \\omega t), \\qquad y_2 = a\\sin(kx + \\omega t).$$', changed: ['y₁ = a sin(kx − ωt)', 'y₂ = a sin(kx + ωt)'], marks: 1 },
          { md: 'Add them by superposition and use $\\sin(A - B) + \\sin(A + B) = 2\\sin A\\cos B$: $$y = y_1 + y_2 = 2a\\sin kx\\,\\cos\\omega t.$$', changed: ['y = 2a sin kx cos ωt'], marks: 1 },
          { md: 'Read the result. There is no bracket with $kx - \\omega t$, so nothing runs. Each point swings with the same ω, and its amplitude $|2a\\sin kx|$ depends on its place.', changed: ['amplitude |2a sin kx|'], marks: 1 },
          { md: 'Nodes: $\\sin kx = 0$, so $kx = n\\pi$ and $$x = \\dfrac{n\\lambda}{2}, \\quad n = 0, 1, 2 \\ldots$$ Neighbouring nodes are λ/2 apart.', changed: ['x = nλ/2'], marks: 1 },
          { md: 'Antinodes: $|\\sin kx| = 1$, so $kx = \\left(n + \\tfrac{1}{2}\\right)\\pi$ and $$x = \\left(n + \\tfrac{1}{2}\\right)\\dfrac{\\lambda}{2}.$$ The amplitude is 2a. From a node to the next antinode it is λ/4.', changed: ['x = (n + ½)λ/2'], marks: 1 },
        ],
      },
      {
        type: 'table',
        caption: 'Running and standing',
        head: ['', 'Progressive wave', 'Standing wave'],
        rows: [
          ['Pattern', 'runs on at $v = \\omega/k$', 'stays where it is'],
          ['Amplitude', 'the same for all particles', 'from 0 at a node to 2a at an antinode'],
          ['Phase', 'changes steadily along x', 'the same within one loop, opposite in the next one'],
          ['Energy', 'is carried along', 'is not carried along on average'],
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: '$y = 7\\sin(3.5\\pi x)\\cos(455\\pi t)$, with y in mm, x in m and t in s. Compare with $2a\\sin kx\\cos\\omega t$.\n\n- Each running wave has the amplitude $a = 3.5$ mm.\n- $\\lambda = \\dfrac{2}{3.5} = 0.571$ m, so neighbouring nodes are 0.286 m apart.\n- $f = \\dfrac{455}{2} = 227.5$ Hz, and the running waves move at $\\dfrac{455}{3.5} = 130$ m/s.',
      },
      check(8, 'standing-waves', ALL, {
        prompt: 'On a string with a standing wave two points lie on different sides of the same node, each 2 cm from it. How do they swing?',
        conventions: ['Neighbouring nodes are 11 cm apart.'],
        options: [
          { id: 'a', text: 'With equal amplitudes and in opposite phase' },
          { id: 'b', text: 'With equal amplitudes and in step' },
          { id: 'c', text: 'With a small phase difference, as the wave reaches one point a little later' },
          { id: 'd', text: 'Not at all, as they lie close to a node' },
        ],
        answer: 'a',
        hints: ['Look at the sign of sin kx on the two sides of a node.'],
        working: [{ title: 'Sign of the amplitude factor', text: '$2a\\sin kx$ has the same size on both sides of the node and changes its sign there. So when one point is up, the other one is just as far down.' }],
        explanation: 'Within one loop all points are in step. Across a node the phase jumps by π.',
        errors: [
          { value: 'b', mistake: 'Took the whole string to swing in step', why: 'This is true only between two neighbouring nodes. Beyond the node the displacement has the opposite sign.', misconceptionId: 'phase-in-loops', key: true },
          { value: 'c', mistake: 'Thought of a running wave', why: 'A standing wave does not travel from point to point.', misconceptionId: 'standing-runs' },
          { value: 'd', mistake: 'Took a whole region for the node', why: 'Only the node itself is at rest. Two centimetres away the string swings already.', misconceptionId: 'phase-in-loops' },
        ],
      }),
      { type: 'exam', md: 'The derivation is worth **5 marks**, with the places of nodes and antinodes. Say at the start that the two waves have equal amplitude and frequency and **opposite directions**. In an equation given to you the number before the sine is 2a, not a. All four exams name standing (or stationary) waves.' },
    ],
  },
  {
    conceptId: 'string-harmonics',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.sound`, mode: 'standing' },
      {
        type: 'text',
        md: 'A string of length L is fixed at both ends, so there must be a **node at each end**. Nodes are λ/2 apart. Therefore only waves fit for which $$L = n\\,\\dfrac{\\lambda}{2}, \\qquad f_n = \\dfrac{nv}{2L}, \\qquad n = 1, 2, 3 \\ldots$$\n\n- n = 1 is the **fundamental** or first harmonic: one loop, $f_1 = v/2L$.\n- n = 2 is the second harmonic, which is the **first overtone**: two loops, $2f_1$.\n- n = 3 is the third harmonic, the second overtone, and so on.\n\nAll **harmonics** are there, odd and even. Drive the string with one of these frequencies and it swings strongly: this is **resonance**. A plucked string swings in many of them at once, and the mixture gives an instrument its own sound.',
      },
      {
        type: 'steps',
        title: 'What decides on the note?',
        steps: [
          { title: 'The formula', md: 'Put $v = \\sqrt{T/\\mu}$ into the fundamental: $$f_1 = \\dfrac{1}{2L}\\sqrt{\\dfrac{T}{\\mu}}.$$' },
          { title: 'Length', md: 'Half the length, twice the frequency. This is what the fingers of the left hand do.' },
          { title: 'Tension', md: 'The frequency goes with √T. This is what the tuning pegs do.' },
          { title: 'Mass per length', md: 'The frequency goes with 1/√μ. Thick strings sound low.' },
        ],
      },
      {
        type: 'why',
        md: '**Two neighbours give the fundamental away.** The harmonics are equally spaced: $f_{n+1} - f_n = \\dfrac{v}{2L} = f_1$. If two neighbouring resonances of a string are known, their **difference** is the fundamental. The lower one of the two is not the fundamental, unless the difference is as large as it.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Harmonics.** A string of 0.84 m carries waves at 147 m/s. $f_1 = \\dfrac{147}{2\\times0.84} = 87.5$ Hz. The third harmonic has three loops of 0.28 m each and the frequency 262.5 Hz.\n\n**Sonometer.** 40 cm of a wire with μ = 1.0 g/m swing under 67.6 N. $v = \\sqrt{\\dfrac{67.6}{1.0\\times10^{-3}}} = 260$ m/s, so $f_1 = \\dfrac{260}{0.80} = 325$ Hz.\n\n**Neighbours.** A string swings strongly at 217 Hz and next at 248 Hz. The fundamental is 31 Hz, and the two are harmonics 7 and 8.',
      },
      check(9, 'string-harmonics', ALL, {
        prompt: 'A string swings in its second overtone. How many nodes does it have, counting the two ends?',
        conventions: ['The string is fixed at both ends.'],
        options: [
          { id: 'a', text: '4' },
          { id: 'b', text: '3' },
          { id: 'c', text: '2' },
          { id: 'd', text: '6' },
        ],
        answer: 'a',
        hints: ['Which harmonic is the second overtone, and how many loops does it have?'],
        working: [{ title: 'Count', text: 'The fundamental is harmonic 1, the first overtone harmonic 2, the second overtone harmonic 3. It has three loops, and three loops have four nodes: two inside and two at the ends.' }],
        explanation: 'n loops always have n + 1 nodes and n antinodes.',
        errors: [
          { value: 'b', mistake: 'Took the second overtone for the second harmonic', why: 'The second harmonic has two loops and three nodes. The second overtone is the third harmonic.', misconceptionId: 'overtone-is-harmonic', key: true },
          { value: 'c', mistake: 'Counted only the nodes inside', why: 'The two ends are fixed, so they are nodes as well.', misconceptionId: 'harmonic-ignored' },
          { value: 'd', mistake: 'Took each loop for a whole wave', why: 'Three loops are three half waves. Neighbouring loops share a node.', misconceptionId: 'loop-is-wave' },
        ],
      }),
      { type: 'exam', md: 'Draw the first three harmonics with their loops and mark the nodes: **3 marks** with the formula. Do not mix up the two ways of counting: harmonic number = overtone number + 1 for a string. All four exams name the harmonics of a string. The formula with the tension belongs to CBSE, JEE Main and NEET.' },
    ],
  },
  {
    conceptId: 'pipe-harmonics',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.sound`, mode: 'standing' },
      {
        type: 'text',
        md: 'The air in a pipe has standing waves too. Here the ends decide again. At a **closed** end the air cannot move: a **node** of the displacement. At an **open** end it moves freely: an **antinode**.\n\n**Open at both ends:** an antinode at each end, so whole half waves fit, as on a string: $$f_n = \\dfrac{nv}{2L}, \\qquad n = 1, 2, 3 \\ldots$$ All harmonics are there.\n\n**Closed at one end:** a node at one end and an antinode at the other. The next steps show what fits.\n\n**The pressure** does the opposite. Where the displacement has a node, the pressure has an antinode. At the open end the pressure stays that of the air outside.\n\nIn the lab choose one of the two pipes and step through its vibrations.',
      },
      {
        type: 'storyboard',
        id: 'sb-closed-pipe',
        title: 'Harmonics of a pipe closed at one end',
        steps: [
          { md: 'The closed end is a displacement node, the open end an antinode. From a node to the next antinode it is λ/4, and each further half wave leads to an antinode again: $$L = \\dfrac{\\lambda}{4} + n\\,\\dfrac{\\lambda}{2} = (2n + 1)\\dfrac{\\lambda}{4}, \\quad n = 0, 1, 2 \\ldots$$', changed: ['L = (2n + 1)λ/4'], marks: 1 },
          { md: 'With $f = v/\\lambda$: $$f = (2n + 1)\\,\\dfrac{v}{4L}.$$ The lowest one, n = 0, is the fundamental $f_1 = \\dfrac{v}{4L}$.', changed: ['f = (2n + 1)v/4L'], marks: 1 },
          { md: 'The frequencies are $f_1, 3f_1, 5f_1 \\ldots$: **only odd harmonics**. The first overtone is the third harmonic, the second overtone the fifth.', changed: ['f₁, 3f₁, 5f₁ …'], marks: 1 },
        ],
      },
      {
        type: 'table',
        caption: 'Two pipes of the same length',
        head: ['', 'Open at both ends', 'Closed at one end'],
        rows: [
          ['Fundamental', '$v/2L$', '$v/4L$, an octave lower'],
          ['Harmonics', '1, 2, 3, 4 …', '1, 3, 5, 7 …'],
          ['First overtone', '2nd harmonic', '3rd harmonic'],
          ['Neighbours differ by', '$f_1 = v/2L$', '$2f_1 = v/2L$'],
        ],
      },
      { type: 'lab', labId: `${CH}.lab.sound`, mode: 'tube' },
      {
        type: 'example',
        title: 'The resonance tube, and worked examples',
        md: '**The resonance tube.** A fork sounds above a tube with water in it. The water surface is a closed end that can be moved. The air resounds when its length is λ/4, 3λ/4, 5λ/4 … So from one resonance to the next the water falls by **λ/2**, and $$v = f\\lambda = 2f(l_2 - l_1).$$ Why two lengths? The antinode does not lie exactly at the rim but a little above it. So each length is too short by the same small piece, the **end correction**. In the difference it cancels.\n\nExtra, named in no syllabus: this piece is about 0.3 times the diameter of the tube.\n\n**Closed pipe.** 38 cm long, v = 342 m/s: $f_1 = \\dfrac{342}{4\\times0.38} = 225$ Hz. Its overtones are 675 Hz and 1125 Hz. **Opened**, the same pipe has 450, 900, 1350 Hz …\n\n**Speed of sound.** With a fork of 470 Hz the tube resounds at 17.2 cm and at 53.5 cm. $\\dfrac{\\lambda}{2} = 36.3$ cm, so $v = 470\\times0.726 = 341$ m/s. The first length alone would give $4\\times0.172\\times470 = 323$ m/s, which is too small.',
      },
      check(10, 'pipe-harmonics', ALL, {
        prompt: 'A pipe open at both ends sounds its fundamental. Now one end is closed with the hand, and it is blown again. What happens to the fundamental?',
        conventions: ['No end correction. The temperature stays the same.'],
        options: [
          { id: 'a', text: 'It becomes half as high.' },
          { id: 'b', text: 'It becomes twice as high.' },
          { id: 'c', text: 'It stays the same, because the length stays the same.' },
          { id: 'd', text: 'It becomes a quarter as high.' },
        ],
        answer: 'a',
        hints: ['Which part of a wavelength fits before, and which part afterwards?'],
        working: [{ title: 'Compare', text: 'Open: $L = \\lambda/2$. Closed at one end: $L = \\lambda/4$. The wavelength is twice as long, so at the same speed the frequency is one half.' }],
        explanation: 'This is why organ builders use closed pipes for low notes: they need only half the length.',
        errors: [
          { value: 'c', mistake: 'Looked at the length only', why: 'The ends decide what fits into the length: an antinode at both ends, or a node at one of them.', misconceptionId: 'open-closed-swapped', key: true },
          { value: 'b', mistake: 'Changed over the two kinds of pipe', why: 'The closed pipe has the longer wave, so the lower note.', misconceptionId: 'open-closed-swapped' },
          { value: 'd', mistake: 'Compared the closed pipe with a wave as long as the pipe', why: 'In the open pipe half a wave fits, not a whole one.', misconceptionId: 'fraction-inverted' },
        ],
      }),
      { type: 'exam', md: 'The harmonics of a closed pipe are a **3-mark** derivation. Draw the pipe with node and antinode first. “Second overtone” of a closed pipe is the **fifth** harmonic. All four exams name air columns. The resonance tube is a school experiment and an experimental skill in JEE Main, NEET and JEE Advanced: give the reason for using two lengths.' },
    ],
  },
  {
    conceptId: 'beats',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.sound`, mode: 'beats' },
      {
        type: 'text',
        md: 'Two notes of **nearly equal frequency** sound together. You do not hear two notes but one, and it swells and fades in a steady rhythm. These are **beats**. They come from superposition: for a while the two oscillations are in step, then one gets ahead of the other until they cancel, and so on.',
      },
      {
        type: 'storyboard',
        id: 'sb-beats',
        title: 'The number of beats in a second',
        steps: [
          { md: 'At the place of the ear two oscillations of equal amplitude meet: $$s_1 = a\\cos2\\pi f_1t, \\qquad s_2 = a\\cos2\\pi f_2t.$$ Their sum is $$s = 2a\\cos\\left(2\\pi\\dfrac{f_1 - f_2}{2}t\\right)\\cos\\left(2\\pi\\dfrac{f_1 + f_2}{2}t\\right).$$', changed: ['s = 2a cos(2π·½(f₁ − f₂)t) · cos(2π·½(f₁ + f₂)t)'], marks: 1 },
          { md: 'The second factor is a fast oscillation with the **mean** frequency: this is the note that is heard. The first factor changes slowly, because $f_1 - f_2$ is small. It is the changing amplitude.', changed: ['½(f₁ + f₂)', '½(f₁ − f₂)'], marks: 1 },
          { md: 'The sound is loud whenever the slow factor is **+1 or −1**, so twice in each of its periods. Its frequency is $\\tfrac{1}{2}|f_1 - f_2|$. The number of beats in a second is $$f_{beat} = 2\\times\\tfrac{1}{2}|f_1 - f_2| = |f_1 - f_2|.$$', changed: ['|f₁ − f₂|'], marks: 1 },
        ],
      },
      { type: 'figure', figure: SWELL },
      {
        type: 'example',
        title: 'Which note is higher? Worked examples',
        md: '**Which of the two is higher?** The beats do not tell. If an unknown note beats 4 times in a second with 435 Hz, it is 431 Hz or 439 Hz. A small change decides:\n\n- **Wax** on a tuning fork makes it heavier: its note **falls**.\n- **Filing** the prongs shorter: the note **rises**.\n- More **tension** on a string: the note **rises**.\n\nIf the beats then become fewer, the two notes have come closer together.\n\nWhen the difference is larger than about 10 Hz, the ear can no longer follow the single beats.\n\n**Counting.** Notes of 371 Hz and 374.5 Hz beat 3.5 times in a second, that is 21 times in 6 s. The note heard has 372.75 Hz.\n\n**Tuning.** A string beats 4 times in a second with a fork of 435 Hz. It is tightened a little, and only 2 beats are left. Tightening raises the note. As it came closer to 435 Hz, it was below: 431 Hz at first, 433 Hz now.',
      },
      check(11, 'beats', ALL, {
        prompt: 'Two flutes play almost the same note, and beats are heard. The beats become slower and slower and stop at last. What does this mean?',
        conventions: ['Both flutes go on playing equally loudly.'],
        options: [
          { id: 'a', text: 'The two frequencies have become equal.' },
          { id: 'b', text: 'One of the frequencies has become twice the other.' },
          { id: 'c', text: 'The two sounds now cancel each other for good.' },
          { id: 'd', text: 'Both notes have become lower by the same amount.' },
        ],
        answer: 'a',
        hints: ['How many beats are there for |f₁ − f₂| = 0?'],
        working: [{ title: 'Beat frequency', text: 'The number of beats in a second is $|f_1 - f_2|$. When it goes to zero, the two frequencies are equal.' }],
        explanation: 'This is how musicians tune: they listen for the beats and make them vanish.',
        errors: [
          { value: 'd', mistake: 'Let the pitch and not the difference decide', why: 'If both notes fall by the same amount, their difference stays, and so do the beats.', misconceptionId: 'sum-or-mean', key: true },
          { value: 'b', mistake: 'Took an octave for the end of the beats', why: 'On the way there the difference grows, so the beats become faster, not slower.', misconceptionId: 'sum-or-mean' },
          { value: 'c', mistake: 'Took the end of the beats for silence', why: 'Between beats it is soft for a moment only. With equal frequencies the loudness stays steady.', misconceptionId: 'time-inverted' },
        ],
      }),
      { type: 'exam', md: 'The derivation is worth **3 marks**. Do not forget why the factor ½ disappears: loud at +1 **and** at −1. In fork problems write both candidates first, then use the wax or the file to choose. All four exams name beats.' },
    ],
  },
  {
    conceptId: 'doppler',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.sound`, mode: 'doppler' },
      {
        type: 'text',
        md: '**This lesson is for JEE Advanced.** The other exams and the textbook of Class XI do not have it.\n\nAn ambulance drives past. Its siren sounds higher while it comes and lower while it goes. The siren itself has not changed. This is the **Doppler effect**: the frequency that is heard differs from the one that is sent when source or listener moves.\n\nLet v be the speed of sound in air at rest, $v_s$ the speed of the source and $v_o$ that of the listener, both along the line that joins them and both smaller than v: $$f\' = f\\,\\dfrac{v + v_o}{v - v_s},$$ with each speed taken as **positive when it is directed towards the other one** and negative when it is directed away.',
      },
      {
        type: 'steps',
        title: 'Where the two parts come from',
        steps: [
          { title: 'The source moves', md: 'In one period it follows its own crest by $v_s/f$. So the crests in front of it are closer together: $\\lambda\' = \\dfrac{v - v_s}{f}$. The sound still runs at v. A listener at rest hears $f\' = \\dfrac{v}{\\lambda\'} = \\dfrac{fv}{v - v_s}$.' },
          { title: 'The listener moves', md: 'The wavelength in the air stays $v/f$. But the listener runs into the crests, at the relative speed $v + v_o$: $f\' = \\dfrac{v + v_o}{\\lambda} = \\dfrac{f(v + v_o)}{v}$.' },
          { title: 'Both move', md: 'Put the two together: the source sets the wavelength, the listener the rate of meeting the crests. This gives $f\' = f\\,\\dfrac{v + v_o}{v - v_s}$.' },
        ],
      },
      {
        type: 'why',
        md: '**The two motions are not the same.** One might think that only the relative speed counts. For sound it does not, because there is a third partner: the **air**. A moving source changes the wavelength in the air. A moving listener does not.\n\n**Signs without rules.** Closer together: higher. So above the line choose the sign that makes the fraction larger, and below the line too. Farther apart: the other way round.\n\n**An echo from a wall** is shifted twice. The wall is first a listener at rest and then a source at rest.\n\n**Limits.** The formula holds along the joining line and for speeds below that of sound. If a wind blows, v is replaced by the speed of sound relative to the ground along the way of the sound. Wind alone, with source and listener at rest, shifts nothing.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: 'A horn of 880 Hz, a speed of 30 m/s, and v = 345 m/s.\n\n- **Source comes:** $880\\times\\dfrac{345}{315} = 964$ Hz.\n- **Listener comes** to a horn at rest: $880\\times\\dfrac{375}{345} = 957$ Hz. The speed is the same, the note is not.\n- **Source goes away:** $880\\times\\dfrac{345}{375} = 810$ Hz.\n\nWhen the horn drives past, the note falls from 964 Hz to 810 Hz.',
      },
      check(12, 'doppler', ['jee-adv'], {
        prompt: 'A train comes straight towards a station at a constant speed and whistles all the time. What does a person on the platform hear while it comes?',
        conventions: ['There is no wind. The whistle sends one steady note.'],
        options: [
          { id: 'a', text: 'One steady note, higher than the one sent' },
          { id: 'b', text: 'A note that rises more and more as the train comes nearer' },
          { id: 'c', text: 'The note sent, only louder and louder' },
          { id: 'd', text: 'One steady note, lower than the one sent' },
        ],
        answer: 'a',
        hints: ['Does the distance stand in the formula?'],
        working: [{ title: 'Only the speeds count', text: '$f\' = \\dfrac{fv}{v - v_s}$ contains the speed of the train, not its distance. The speed is constant, so the note is steady. It is higher, because the train comes closer.' }],
        explanation: 'What does grow as the train comes nearer is the loudness. The two are easily mixed up.',
        errors: [
          { value: 'b', mistake: 'Let the distance change the note', why: 'The loudness grows with a shorter distance. The frequency depends on the speeds only.', misconceptionId: 'motion-left-out', key: true },
          { value: 'c', mistake: 'Left out the Doppler effect', why: 'The source moves, so the crests in front of it lie closer together.', misconceptionId: 'motion-left-out' },
          { value: 'd', mistake: 'Shifted the note to the wrong side', why: 'Closer together means that the crests arrive faster one after the other: higher.', misconceptionId: 'wrong-direction' },
        ],
      }),
      { type: 'exam', md: 'Only **JEE Advanced** names the Doppler effect in sound. Write down who is the source and who the listener before you put in numbers: the source below the line, the listener above it. Many problems join it with beats, for the direct note and the echo from a wall together.' },
    ],
  },
];
