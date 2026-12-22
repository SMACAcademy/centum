import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/** Lessons for XII-7: 3–6 teaching blocks per concept, each with an exam note. Original wording (ADR 0005). */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];

const check = (n: number, conceptId: string, q: CheckBody, entrance = false): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: {
    id: `chk:${CH}:${String(n).padStart(2, '0')}`,
    templateId: null,
    chapterId: CH,
    conceptId,
    kind: 'mcq',
    difficulty: 'easy',
    learningStage: entrance ? 'entrance' : 'foundation',
    exams: entrance ? (conceptId === 'lc-oscillations' ? ['jee-adv'] : ['jee-main', 'jee-adv', 'neet']) : CBSE,
    marks: 1,
    ...q,
  },
});

const LAB = `${CH}.lab.lcr`;

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'alternating',
    blocks: [
      {
        type: 'text',
        md: 'The mains supply is an **alternating voltage**: it varies like a sine function of time, $$v = v_m\\sin\\omega t$$ where $v_m$ is the **peak value** (amplitude) and $\\omega = 2\\pi f$ the **angular frequency**. Indian mains has $f = 50$ Hz, so $\\omega = 100\\pi \\approx 314$ rad s⁻¹ and one cycle lasts $T = 1/f = 20$ ms.\n\nAcross a resistor, Ohm’s law holds at every instant: $i = v/R = i_m\\sin\\omega t$ with $i_m = v_m/R$. The current and the voltage reach zero, their peaks and their troughs **together**: they are **in phase**.',
      },
      {
        type: 'why',
        md: 'Over a full cycle the current is positive for half the time and negative for the other half, so its **average is zero**. Yet a resistor still warms up: the heating goes as $i^2R$, and $i^2$ is never negative. That is why AC needs a different kind of average (the rms value, next).',
      },
      {
        type: 'steps',
        title: 'Phasors',
        steps: [
          { title: 'The arrow', md: 'A **phasor** is an arrow from the origin that turns anticlockwise at angular speed ω. Its length is the **peak value** ($v_m$ or $i_m$).' },
          { title: 'The projection', md: 'Its projection on the vertical axis, $v_m\\sin\\omega t$, is the **instantaneous value**. As the arrow turns, the projection traces the sine wave.' },
          { title: 'Phase', md: 'The angle between two phasors is their **phase difference**. For a resistor the V and I phasors point the same way at every instant.' },
          { title: 'Not vectors', md: 'Voltage and current are not vectors. Phasors are a drawing trick: sinusoids of one frequency add exactly as the projections of turning arrows do.' },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'phase' },
      check(1, 'alternating', {
        prompt: 'A source gives $v = 300\\sin(100\\pi t)$ volts. Which statement about it is correct?',
        options: [
          { id: 'a', text: 'Its frequency is 50 Hz and its peak voltage is 300 V' },
          { id: 'b', text: 'Its frequency is 100 Hz and its peak voltage is 300 V' },
          { id: 'c', text: 'Its frequency is 314 Hz and its peak voltage is 300 V' },
          { id: 'd', text: 'Its frequency is 50 Hz and its rms voltage is 300 V' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Compare with v = v_m sin ωt: ω = 100π.', 'f = ω/2π.'],
        working: [{ title: 'Read off', text: '$v_m = 300$ V (peak); $\\omega = 100\\pi$, so $f = 100\\pi/2\\pi = 50$ Hz.' }],
        explanation: 'The number before the sine is the peak, and the number multiplying t is ω, not f.',
        errors: [
          { value: 'b', mistake: 'Took the number before π as f', why: 'ω = 100π rad/s, and f = ω/2π = 50 Hz.', misconceptionId: 'omega-is-f', key: true },
          { value: 'c', mistake: 'Took ω as the frequency', why: 'ω = 2πf; 314 is in rad/s, not Hz.', misconceptionId: 'omega-is-f' },
          { value: 'd', mistake: 'Took the amplitude as the rms value', why: 'The amplitude of a sine is its peak; the rms value is 300/√2.', misconceptionId: 'phasor-length-rms' },
        ],
      }),
      { type: 'exam', md: 'From $v = v_m\\sin\\omega t$, read the peak $v_m$ and $\\omega$ first, then write $f = \\omega/2\\pi$ and $T = 2\\pi/\\omega$. A one-mark answer on phasors needs both facts: the **length** is the peak value and the **projection** is the instantaneous value.' },
    ],
  },
  {
    conceptId: 'rms',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.lcr`, mode: 'phase' },
      {
        type: 'text',
        md: 'The **root mean square (rms)** current $I$ is the steady (DC) current that would produce heat in a resistor at the same average rate as the alternating current. For a sinusoid, $$I = \\dfrac{i_m}{\\sqrt{2}} = 0.707\\,i_m, \\qquad V = \\dfrac{v_m}{\\sqrt{2}} = 0.707\\,v_m$$ In rms values, $P = I^2R = VI = V^2/R$ and $V = IR$: the DC formulas carry straight over.',
      },
      {
        type: 'storyboard',
        id: 'sb-rms',
        title: 'Why the rms value is the peak over √2',
        steps: [
          { md: 'The instantaneous heating rate in a resistor is $p = i^2R = i_m^2R\\sin^2\\omega t$.', changed: ['instantaneous power'], marks: 0.5 },
          { md: 'Write $\\sin^2\\omega t = \\tfrac12(1 - \\cos 2\\omega t)$. Over a whole cycle the average of $\\cos 2\\omega t$ is zero, so $\\langle\\sin^2\\omega t\\rangle = \\tfrac12$.', changed: ['average of sin²'], marks: 0.5 },
          { md: 'So the average power is $\\bar p = \\tfrac12 i_m^2R$.', changed: ['average power'], marks: 0.5 },
          { md: 'Define $I$ by $\\bar p = I^2R$, the DC form. Then $I^2 = \\tfrac12 i_m^2$, so $$I = \\dfrac{i_m}{\\sqrt{2}} = 0.707\\,i_m$$', changed: ['rms current'], marks: 0.5 },
        ],
      },
      {
        type: 'example',
        title: 'The mains peak',
        md: 'A wall socket is rated 230 V. That is an rms value, so the voltage peaks at $$v_m = \\sqrt{2}\\times230 \\approx 1.414\\times230 \\approx 325\\ \\text{V}$$ in each half cycle. An appliance’s insulation must stand this peak, not just 230 V. (The textbook quotes household mains as 240 V, which peaks at about 340 V; whichever value a question gives, it is an rms value.)',
      },
      {
        type: 'why',
        md: 'AC voltmeters and ammeters are made to read **rms values**, and ratings such as 230 V or 1000 W are rms or average values. The ampere for AC is fixed by heating, which does not depend on the direction of the current: 1 A rms heats a resistor exactly as 1 A of DC does.',
      },
      check(2, 'rms', {
        prompt: 'The rms value of an alternating current is 5 A. What is its peak value?',
        options: [
          { id: 'a', text: '7.07 A' },
          { id: 'b', text: '3.54 A' },
          { id: 'c', text: '5 A' },
          { id: 'd', text: '10 A' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['i_m = √2 I.'],
        working: [{ title: 'Peak', text: '$i_m = \\sqrt{2}\\times5 = 1.414\\times5 \\approx 7.07$ A' }],
        explanation: 'The peak is larger than the rms value by the factor √2.',
        errors: [
          { value: 'b', mistake: 'Divided by √2', why: 'Dividing by √2 turns a peak into an rms value, not the other way.', misconceptionId: 'rms-root2-wrong-way', key: true },
          { value: 'c', mistake: 'Took the peak equal to the rms value', why: 'For a sinusoid they differ by √2.', misconceptionId: 'rms-no-root2' },
          { value: 'd', mistake: 'Doubled the rms value', why: 'The factor is √2, not 2.', misconceptionId: 'rms-factor-two' },
        ],
      }),
      { type: 'exam', md: 'Define rms current in words (“the steady current that produces the same heat in a resistor in the same time”) before writing $I = i_m/\\sqrt{2}$. Take √2 = 1.414 and 1/√2 = 0.707 in board arithmetic. In every numerical, say which values are rms and which are peak.' },
    ],
  },
  {
    conceptId: 'inductor',
    blocks: [
      {
        type: 'text',
        md: 'An ideal inductor has no resistance. Kirchhoff’s loop rule gives $v_m\\sin\\omega t = L\\,\\dfrac{di}{dt}$, so $$i = -\\dfrac{v_m}{\\omega L}\\cos\\omega t = i_m\\sin\\left(\\omega t - \\dfrac{\\pi}{2}\\right), \\qquad i_m = \\dfrac{v_m}{X_L}$$ The **inductive reactance** is $X_L = \\omega L = 2\\pi fL$, in ohms. The current **lags** the voltage by π/2: it reaches its peak a quarter cycle later.',
      },
      {
        type: 'why',
        md: 'The coil’s back emf opposes every change of current, and the faster the change, the stronger the opposition: so $X_L$ grows in proportion to f. For a steady current (f = 0) an ideal coil has no reactance at all: it is a plain wire for DC.\n\nOver a cycle the coil stores energy $\\tfrac12Li^2$ in its field for a quarter cycle and gives it back in the next: the **average power is zero**.',
      },
      {
        type: 'example',
        title: 'A choke on the mains',
        md: 'A coil of inductance $\\dfrac{0.5}{\\pi}$ H on 220 V, 50 Hz: $$X_L = 2\\pi\\times50\\times\\dfrac{0.5}{\\pi} = 50\\ \\Omega, \\qquad I = \\dfrac{220}{50} = 4.4\\ \\text{A (rms)}$$',
      },
      { type: 'lab', labId: LAB, mode: 'phase' },
      check(3, 'inductor', {
        prompt: 'The frequency of the supply to a pure inductor is doubled at the same rms voltage. What happens to the current?',
        options: [
          { id: 'a', text: 'It halves' },
          { id: 'b', text: 'It doubles' },
          { id: 'c', text: 'It stays the same' },
          { id: 'd', text: 'It falls to a quarter' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['X_L = 2πfL.'],
        working: [{ title: 'Reactance', text: '$X_L$ doubles with f, so $I = V/X_L$ halves.' }],
        explanation: 'A coil opposes fast changes more: high frequencies get through less.',
        errors: [
          { value: 'b', mistake: 'Thought X_L falls with f', why: 'X_L = 2πfL rises with f.', misconceptionId: 'xl-falls-with-f', key: true },
          { value: 'c', mistake: 'Ignored the frequency', why: 'X_L depends on f.', misconceptionId: 'xl-fixed' },
          { value: 'd', mistake: 'Took X_L to go as f²', why: 'X_L is in proportion to f itself.', misconceptionId: 'xl-square-f' },
        ],
      }),
      { type: 'exam', md: 'For “show that the current lags by π/2”: write the loop equation, integrate, use $-\\cos\\omega t = \\sin(\\omega t - \\pi/2)$, and state $X_L = \\omega L$ (about ½ mark each). Draw the phasor diagram with I a quarter turn behind V.' },
    ],
  },
  {
    conceptId: 'capacitor',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.lcr`, mode: 'phase' },
      {
        type: 'text',
        md: 'Across a capacitor $q = Cv = Cv_m\\sin\\omega t$, so the current is $$i = \\dfrac{dq}{dt} = \\omega Cv_m\\cos\\omega t = i_m\\sin\\left(\\omega t + \\dfrac{\\pi}{2}\\right), \\qquad i_m = \\dfrac{v_m}{X_C}$$ The **capacitive reactance** is $X_C = \\dfrac{1}{\\omega C} = \\dfrac{1}{2\\pi fC}$. The current **leads** the voltage by π/2.',
      },
      {
        type: 'why',
        md: 'Charge must flow on to the plates before the voltage across them can build up, so the current comes first. The faster the supply reverses, the more charge moves on and off the plates each second: $X_C$ **falls** as f rises. For DC (f = 0) $X_C$ is infinite: once charged, a capacitor **blocks** a steady current.\n\nThe capacitor stores $\\tfrac12Cv^2$ for a quarter cycle and returns it: no average power.',
      },
      {
        type: 'table',
        caption: 'The three elements on AC',
        head: ['Element', 'Opposition', 'Grows with f?', 'Current against voltage'],
        rows: [
          ['Resistor', '$R$', 'No', 'In phase'],
          ['Inductor', '$X_L = \\omega L$', 'Yes, as f', 'Lags by π/2'],
          ['Capacitor', '$X_C = 1/\\omega C$', 'No, falls as 1/f', 'Leads by π/2'],
        ],
      },
      {
        type: 'figure',
        figure: { type: 'circuit', scene: 'ac-c', params: {}, labels: { V: '220 V', C: '100/π µF' }, ariaSummary: 'An AC source of 220 V rms across a capacitor of 100/π microfarad.' },
      },
      check(4, 'capacitor', {
        prompt: 'A capacitor of $\\dfrac{100}{\\pi}\\,\\mu$F is connected to a 220 V, 50 Hz supply, as in the figure. What is its reactance?',
        options: [
          { id: 'a', text: '100 Ω' },
          { id: 'b', text: '0.01 Ω' },
          { id: 'c', text: '628 Ω' },
          { id: 'd', text: '10⁻⁴ Ω' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['X_C = 1/(2πfC), with C in farad.'],
        working: [{ title: 'Reactance', text: '$X_C = \\dfrac{1}{2\\pi\\times50\\times\\dfrac{100}{\\pi}\\times10^{-6}} = \\dfrac{1}{10^{-2}} = 100\\ \\Omega$' }],
        explanation: 'Writing C over π makes X_C round at 50 Hz.',
        errors: [
          { value: 'b', mistake: 'Used X_C = ωC', why: 'X_C = 1/(ωC).', misconceptionId: 'xc-not-inverse', key: true },
          { value: 'c', mistake: 'Used X_C = 1/(fC)', why: 'The reactance uses ω = 2πf.', misconceptionId: 'xc-no-2pi' },
          { value: 'd', mistake: 'Left C in microfarad', why: 'Taking 100/π µF as 100/π F makes X_C a million times too small; 1 µF = 10⁻⁶ F.', misconceptionId: 'xc-microfarad' },
        ],
      }),
      { type: 'exam', md: '“A capacitor blocks DC but passes AC”: give the reason in one line, $X_C = 1/(2\\pi fC)$ is infinite at f = 0 and finite for AC. In the phase derivation, end with $i = i_m\\sin(\\omega t + \\pi/2)$ and the phasor diagram with I a quarter turn ahead of V.' },
    ],
  },
  {
    conceptId: 'lcr-series',
    blocks: [
      {
        type: 'text',
        md: 'In a series LCR circuit **one current** $i = i_m\\sin(\\omega t - \\varphi)$ flows through R, L and C. Draw its phasor **I** first; then the voltage phasors are fixed by the single elements:\n- $V_R = IR$, **along** I;\n- $V_L = IX_L$, **π/2 ahead** of I;\n- $V_C = IX_C$, **π/2 behind** I.\n\nThe supply voltage is their **phasor sum**. In this chapter φ is the angle by which the voltage **leads** the current, positive for an inductive circuit. (NCERT writes $i = i_m\\sin(\\omega t + \\varphi)$ with $\\tan\\varphi = (X_C - X_L)/R$: the same physics with the sign of φ turned round.)',
      },
      {
        type: 'storyboard',
        id: 'sb-lcr-impedance',
        title: 'Impedance of a series LCR circuit from the phasor diagram',
        steps: [
          { md: 'Draw the current phasor I. Draw $V_R$ along it, $V_L$ a quarter turn ahead and $V_C$ a quarter turn behind, with lengths $v_{Rm} = i_mR$, $v_{Lm} = i_mX_L$ and $v_{Cm} = i_mX_C$.', changed: ['phasor diagram'], marks: 1 },
          { md: '$V_L$ and $V_C$ lie on one line, pointing opposite ways: they combine into one phasor of length $|v_{Lm} - v_{Cm}|$, at right angles to $V_R$.', changed: ['combined reactive phasor'], marks: 0.5 },
          { md: 'The supply phasor V is the hypotenuse of the right triangle with sides $V_R$ and $V_L + V_C$: $v_m^2 = v_{Rm}^2 + (v_{Lm} - v_{Cm})^2$.', changed: ['Pythagoras'], marks: 0.5 },
          { md: 'Substitute the lengths: $v_m^2 = i_m^2\\left[R^2 + (X_L - X_C)^2\\right]$, so $i_m = \\dfrac{v_m}{\\sqrt{R^2 + (X_L - X_C)^2}}$.', changed: ['current'], marks: 0.5 },
          { md: 'By analogy with $i = v/R$, the **impedance** is $$Z = \\sqrt{R^2 + (X_L - X_C)^2}, \\qquad i_m = \\dfrac{v_m}{Z}$$', changed: ['impedance'], marks: 0.5 },
          { md: 'The phase angle between V and I (= between V and $V_R$) comes from the same triangle: $$\\tan\\varphi = \\dfrac{X_L - X_C}{R}$$ $X_L > X_C$: inductive, the current lags; $X_C > X_L$: capacitive, the current leads.', changed: ['phase angle'], marks: 1 },
        ],
      },
      {
        type: 'figure',
        figure: { type: 'circuit', scene: 'lcr-series', params: {}, labels: { V: '200 V', R: '30 Ω', L: '0.9/π H', C: '200/π µF' }, ariaSummary: 'A 200 V rms, 50 Hz source in series with a 30 ohm resistor, an inductor of 0.9/π henry and a capacitor of 200/π microfarad.' },
      },
      {
        type: 'example',
        title: 'Working one through',
        md: 'For the circuit in the figure, at 50 Hz: $X_L = 2\\pi\\times50\\times\\dfrac{0.9}{\\pi} = 90\\ \\Omega$ and $X_C = \\dfrac{1}{2\\pi\\times50\\times\\dfrac{200}{\\pi}\\times10^{-6}} = 50\\ \\Omega$. So $$Z = \\sqrt{30^2 + 40^2} = 50\\ \\Omega, \\quad I = \\dfrac{200}{50} = 4\\ \\text{A (rms)}, \\quad \\tan\\varphi = \\dfrac{40}{30}$$ φ ≈ 53°: the circuit is inductive and the current lags. Note $V_R + V_L + V_C = 120 + 360 + 200 = 680$ V, far more than 200 V: rms voltages that are out of phase do not add as numbers.',
      },
      { type: 'lab', labId: LAB, mode: 'lcr' },
      { type: 'exam', md: 'CBSE asks the series LCR circuit **by phasors only**. The derivation earns about 1 mark for the labelled phasor diagram (I, V_R, V_L, V_C and V) and the rest for Pythagoras, Z and tan φ. Draw the impedance triangle (R, $X_L - X_C$, Z) when asked. State which way φ is measured.' },
    ],
  },
  {
    conceptId: 'resonance',
    blocks: [
      {
        type: 'text',
        md: 'As the frequency of the source changes, $X_L = \\omega L$ rises and $X_C = 1/\\omega C$ falls. At one angular frequency they are equal: $$\\omega_0 L = \\dfrac{1}{\\omega_0 C} \\quad\\Rightarrow\\quad \\omega_0 = \\dfrac{1}{\\sqrt{LC}}, \\quad f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}$$ At this **resonant frequency** $Z = R$, its least value, so the current $V/R$ is greatest and **in phase** with the voltage.',
      },
      {
        type: 'why',
        md: 'At resonance $V_L$ and $V_C$ are equal and opposite, so they cancel and the whole supply voltage is across R. Each one on its own is $IX_L$, which can be many times the supply voltage.\n\nResonance needs **both** L and C: in an RL or RC circuit there is nothing to cancel the one reactance, so there is no resonance. Below $\\omega_0$ the circuit is capacitive ($X_C > X_L$); above it, inductive.',
      },
      {
        type: 'example',
        title: 'Tuning a radio',
        md: 'The aerial picks up signals of many frequencies. Turning the dial changes C until $f_0$ matches one station: that station’s current is then largest, and the others are rejected. With $L = 0.1$ H, resonance at $\\omega = 1000$ rad/s needs $$C = \\dfrac{1}{\\omega^2L} = \\dfrac{1}{10^6\\times0.1} = 10\\ \\mu\\text{F}$$',
      },
      { type: 'lab', labId: LAB, mode: 'lcr' },
      check(5, 'resonance', {
        prompt: 'A series LCR circuit is at resonance. Which statement is true?',
        options: [
          { id: 'a', text: 'Its impedance equals R and its power factor is 1' },
          { id: 'b', text: 'Its impedance is zero and the current is unlimited' },
          { id: 'c', text: 'The voltage across the inductor is zero' },
          { id: 'd', text: 'The current lags the voltage by π/2' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['At resonance X_L = X_C.'],
        working: [{ title: 'At ω₀', text: '$X_L - X_C = 0$, so $Z = R$ and $\\cos\\varphi = R/Z = 1$.' }],
        explanation: 'The reactances cancel, but R remains to limit the current.',
        errors: [
          { value: 'b', mistake: 'Took Z as zero', why: 'Only the reactances cancel; R is still there.', misconceptionId: 'resonance-z-zero', key: true },
          { value: 'c', mistake: 'Thought V_L vanishes', why: 'V_L = IX_L is large; V_L and V_C cancel each other only in the sum.', misconceptionId: 'resonance-vl-zero' },
          { value: 'd', mistake: 'Thought the current is out of step', why: 'At resonance φ = 0.', misconceptionId: 'resonance-phase-shift' },
        ],
      }),
      { type: 'exam', md: 'Derive $\\omega_0 = 1/\\sqrt{LC}$ from $X_L = X_C$ (1 mark), and sketch $i_m$ against ω for two resistances: both peak at the same $\\omega_0$, the smaller R with the taller, sharper peak (1 mark). Give one use: tuning a radio, or a metal detector.' },
    ],
  },
  {
    conceptId: 'ac-power',
    blocks: [
      {
        type: 'text',
        md: 'With $v = v_m\\sin\\omega t$ and $i = i_m\\sin(\\omega t - \\varphi)$, the instantaneous power is $$p = vi = \\dfrac{v_mi_m}{2}\\left[\\cos\\varphi - \\cos(2\\omega t - \\varphi)\\right]$$ The second term averages to zero over a cycle, so the **average power** is $$P = \\dfrac{v_mi_m}{2}\\cos\\varphi = VI\\cos\\varphi$$ in rms values. **cos φ is the power factor.**',
      },
      {
        type: 'table',
        caption: 'Power factor in four cases',
        head: ['Circuit', 'φ', 'cos φ', 'Average power'],
        rows: [
          ['Resistor alone', '0', '1', '$VI$, the most'],
          ['Pure L or pure C', '±π/2', '0', 'Zero: the current is wattless'],
          ['Series LCR', 'tan φ = (X_L − X_C)/R', 'R/Z', '$VI\\cos\\varphi = I^2R$'],
          ['LCR at resonance', '0', '1', '$I^2R = V^2/R$, the most'],
        ],
      },
      {
        type: 'why',
        md: 'Since $\\cos\\varphi = R/Z$ and $V = IZ$, $P = VI\\dfrac{R}{Z} = I^2R$: all the power goes into the resistance. The inductor and capacitor take energy for a quarter cycle and hand it back in the next.\n\nA low power factor is costly: to deliver a power P at voltage V the supply must send a current $P/(V\\cos\\varphi)$, and the extra current heats the lines. Connecting a capacitor across an inductive load can raise the power factor towards 1.',
      },
      { type: 'lab', labId: LAB, mode: 'power' },
      check(6, 'ac-power', {
        prompt: 'In a series LCR circuit R = 30 Ω and Z = 50 Ω. The rms current is 2 A. What average power does it take?',
        options: [
          { id: 'a', text: '120 W' },
          { id: 'b', text: '200 W' },
          { id: 'c', text: '333 W' },
          { id: 'd', text: '160 W' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['P = I²R.'],
        working: [{ title: 'Power', text: '$P = I^2R = 2^2\\times30 = 120$ W (equal to $VI\\cos\\varphi = 100\\times2\\times0.6$)' }],
        explanation: 'Only the resistance takes power on average.',
        errors: [
          { value: 'b', mistake: 'Used I²Z', why: 'The reactances take no average power: P = I²R.', misconceptionId: 'power-in-reactance', key: true },
          { value: 'c', mistake: 'Used V²/R with the supply voltage', why: 'Only part of the supply voltage is across R.', misconceptionId: 'power-v2-over-r' },
          { value: 'd', mistake: 'Used X/Z as the power factor', why: 'cos φ = R/Z = 0.6; X/Z = 0.8 is sin φ.', misconceptionId: 'power-factor-uses-x' },
        ],
      }),
      { type: 'exam', md: 'For the average power, write $p = vi$, expand with $\\sin A\\sin B$, average the time-dependent term to zero and reach $P = VI\\cos\\varphi$ (about 1 mark each). Then discuss the cases: R alone, pure L or C, and resonance.' },
    ],
  },
  {
    conceptId: 'wattless',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.lcr`, mode: 'power' },
      {
        type: 'text',
        md: 'Resolve the current phasor I into two parts: $I\\cos\\varphi$ **along** V and $I\\sin\\varphi$ **at right angles** to V. Only the first carries power: $P = V(I\\cos\\varphi)$. The second, $$I_q = I\\sin\\varphi$$ takes no average power. It is the **wattless current**. In a pure inductor or capacitor ($\\varphi = \\pm\\pi/2$) all of the current is wattless.',
      },
      {
        type: 'why',
        md: '“Wattless” does not mean that no current flows: a pure inductor on 220 V can carry several amperes. It means that over a cycle it takes no power from the source. The current still flows in the supply wires, though, and heats them, so a wattless current is not free to the supplier.',
      },
      {
        type: 'example',
        title: 'Choke against resistor',
        md: 'A tube light needs its current cut down. A resistor would do it by turning energy into heat. A **choke** (a coil of large inductance and small resistance) does it with a reactance instead: its current is almost wattless, so it wastes very little energy.',
      },
      check(7, 'wattless', {
        prompt: 'A circuit draws an rms current of 5 A at a power factor of 0.6. What is the wattless component of the current?',
        options: [
          { id: 'a', text: '4 A' },
          { id: 'b', text: '3 A' },
          { id: 'c', text: '5 A' },
          { id: 'd', text: '0 A' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Wattless component = I sin φ.'],
        working: [{ title: 'sin φ', text: '$\\sin\\varphi = \\sqrt{1 - 0.36} = 0.8$, so $I\\sin\\varphi = 4$ A' }],
        explanation: 'The power component is I cos φ = 3 A; the wattless one is I sin φ = 4 A.',
        errors: [
          { value: 'b', mistake: 'Took I cos φ', why: 'I cos φ is the part that carries the power.', misconceptionId: 'wattless-uses-cos', key: true },
          { value: 'c', mistake: 'Took the whole current', why: 'Only in a pure L or C is all the current wattless.', misconceptionId: 'pure-l-takes-power' },
          { value: 'd', mistake: 'Thought wattless means no current', why: 'A wattless current flows; it just takes no average power.', misconceptionId: 'wattless-no-current' },
        ],
      }),
      { type: 'exam', md: 'Define wattless current in one sentence: the component of the current at π/2 to the voltage, which takes no average power. Give the example of a choke coil, and say why a choke is preferred to a resistor in a tube light.' },
    ],
  },
  {
    conceptId: 'generator',
    blocks: [
      {
        type: 'text',
        md: 'An **AC generator** turns mechanical energy into electrical energy by electromagnetic induction. Its parts:\n- the **armature**, a coil of N turns and area A, turned about an axis perpendicular to a uniform field B;\n- the field **magnets**;\n- **slip rings**, which turn with the coil, and carbon **brushes** pressing on them, which take the current to the outside circuit.',
      },
      {
        type: 'storyboard',
        id: 'sb-generator-emf',
        title: 'The emf of an AC generator',
        steps: [
          { md: 'Labelled diagram: the armature coil between the poles, its axis of rotation perpendicular to B, the slip rings and the brushes.', changed: ['diagram'], marks: 1 },
          { md: 'At time t the coil’s normal makes an angle θ = ωt with B (θ = 0 at t = 0). The flux linkage is $N\\Phi = NBA\\cos\\omega t$.', changed: ['flux'], marks: 0.5 },
          { md: 'By Faraday’s law, $\\varepsilon = -N\\dfrac{d\\Phi}{dt} = -NBA\\dfrac{d}{dt}(\\cos\\omega t)$.', changed: ['Faraday’s law'], marks: 0.5 },
          { md: 'So $\\varepsilon = NBA\\omega\\sin\\omega t = \\varepsilon_0\\sin\\omega t$, with peak emf $\\varepsilon_0 = NBA\\omega$ and $\\omega = 2\\pi\\nu$.', changed: ['emf'], marks: 0.5 },
          { md: 'The emf is greatest when $\\sin\\omega t = \\pm1$, with the coil’s plane **along** B (the flux is zero but changing fastest), and zero when the plane is **across** B. Its sign reverses every half turn: an alternating emf.', changed: ['extremes'], marks: 0.5 },
        ],
      },
      {
        type: 'example',
        title: 'A bicycle dynamo, roughly',
        md: 'A coil of 200 turns, each of area 20 cm², turns at 100 rad/s in a field of 0.25 T: $$\\varepsilon_0 = NBA\\omega = 200\\times0.25\\times(20\\times10^{-4})\\times100 = 10\\ \\text{V (peak)}$$ and the rms emf is $10/\\sqrt{2} \\approx 7.1$ V.',
      },
      {
        type: 'why',
        md: 'Doubling the speed of rotation doubles ω, so it doubles **both** the peak emf (NBAω) and the frequency. Power stations turn the armature with falling water (hydro-electric), with steam made by burning coal (thermal) or by nuclear fuel (nuclear).',
      },
      check(8, 'generator', {
        prompt: 'At which position of the rotating coil of an AC generator is the induced emf greatest?',
        options: [
          { id: 'a', text: 'When the plane of the coil is parallel to the magnetic field' },
          { id: 'b', text: 'When the plane of the coil is perpendicular to the magnetic field' },
          { id: 'c', text: 'When the coil’s normal makes 45° with the field' },
          { id: 'd', text: 'The emf is the same at every position' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['ε = NBAω sin θ, θ between the normal and B.'],
        working: [{ title: 'Greatest', text: 'sin θ = 1 at θ = 90°: the normal is at right angles to B, so the plane lies along B.' }],
        explanation: 'There the flux is zero but changing fastest.',
        errors: [
          { value: 'b', mistake: 'Linked the emf to the size of the flux', why: 'The emf depends on how fast the flux changes; that is fastest where the flux is zero.', misconceptionId: 'gen-max-at-max-flux', key: true },
          { value: 'c', mistake: 'Split the difference', why: 'sin 45° is less than 1.', misconceptionId: 'gen-plane-normal' },
          { value: 'd', mistake: 'Thought the emf is steady', why: 'The emf alternates as sin ωt.', misconceptionId: 'gen-max-at-max-flux' },
        ],
      }),
      { type: 'exam', md: 'CBSE asks the AC generator in this chapter: principle (electromagnetic induction, 1 line), labelled diagram (1 mark), and the derivation of $\\varepsilon = NBA\\omega\\sin\\omega t$ with the meaning of each symbol. Say where the emf is greatest and where it is zero.' },
    ],
  },
  {
    conceptId: 'transformer',
    blocks: [
      {
        type: 'text',
        md: 'A **transformer** has two coils wound on one laminated soft-iron core: the **primary** ($N_p$ turns, on the supply) and the **secondary** ($N_s$ turns, on the load). It works by **mutual induction**: the alternating primary current sets up an alternating flux in the core; that flux threads every turn of the secondary as well, and its change drives an emf there.\n\nFor an ideal transformer, $$\\dfrac{V_s}{V_p} = \\dfrac{N_s}{N_p}, \\qquad I_pV_p = I_sV_s \\;\\Rightarrow\\; \\dfrac{I_s}{I_p} = \\dfrac{N_p}{N_s}$$ $N_s > N_p$: **step-up** (the voltage rises and the current falls); $N_s < N_p$: **step-down**.',
      },
      {
        type: 'storyboard',
        id: 'sb-transformer',
        title: 'The turns ratio of an ideal transformer',
        steps: [
          { md: 'Let Φ be the flux through each turn of the core. All of it links both coils (no leakage).', changed: ['core flux'], marks: 0.5 },
          { md: 'The secondary emf is $\\varepsilon_s = -N_s\\dfrac{d\\Phi}{dt}$; with a small secondary current, $v_s = \\varepsilon_s$.', changed: ['secondary'], marks: 0.5 },
          { md: 'The primary has a back emf $\\varepsilon_p = -N_p\\dfrac{d\\Phi}{dt}$, which balances the applied voltage: $v_p = \\varepsilon_p$ (its resistance is negligible).', changed: ['primary'], marks: 0.5 },
          { md: 'Divide: $\\dfrac{v_s}{v_p} = \\dfrac{N_s}{N_p}$. With no losses, $i_pv_p = i_sv_s$, so $\\dfrac{i_s}{i_p} = \\dfrac{N_p}{N_s}$; the same ratios hold for rms values.', changed: ['ratios'], marks: 0.5 },
        ],
      },
      {
        type: 'table',
        caption: 'Energy losses in a real transformer',
        head: ['Loss', 'Cause', 'Remedy'],
        rows: [
          ['Flux leakage', 'Not all the primary flux links the secondary', 'Wind the coils one over the other'],
          ['Copper (I²R)', 'Resistance of the windings', 'Thick wire for the high-current coil'],
          ['Eddy currents', 'Currents induced in the iron core', 'A laminated core'],
          ['Hysteresis', 'The core’s magnetisation reversed every cycle', 'A core material with low hysteresis loss'],
        ],
      },
      {
        type: 'why',
        md: 'Power is sent across the country at a high voltage. For a power P sent at voltage V, the line current is $P/V$ and the heat lost is $(P/V)^2r$: stepping the voltage up 20 times cuts the current 20 times and the loss **400** times. Near the town it is stepped down in stages to 230 V. A transformer does nothing with DC, since a steady current gives no changing flux.',
      },
      { type: 'lab', labId: LAB, mode: 'transformer' },
      { type: 'exam', md: 'The 2026-27 sample paper’s 5-mark AC question asks for a **neat labelled diagram** of a step-up transformer. A full answer gives that diagram (core, primary, secondary, input and output), the principle (mutual induction), the derivation of $V_s/V_p = N_s/N_p$ and $I_s/I_p = N_p/N_s$, and, when asked, causes of energy loss with their remedies. A step-up transformer does not create energy: the current falls as the voltage rises.' },
    ],
  },
  {
    conceptId: 'sharpness',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.lcr`, mode: 'lcr' },
      {
        type: 'text',
        md: '**Entrance extra.** The 2026-27 text names the quality factor only in its summary table, so CBSE does not test it; JEE and NEET do. Near resonance the current falls to $1/\\sqrt{2}$ of its peak (the power to half) at two frequencies $\\omega_1$ and $\\omega_2$, where $|X_L - X_C| = R$. For a series LCR circuit $$\\Delta\\omega = \\omega_2 - \\omega_1 = \\dfrac{R}{L}, \\qquad Q = \\dfrac{\\omega_0}{\\Delta\\omega} = \\dfrac{\\omega_0L}{R} = \\dfrac{1}{R}\\sqrt{\\dfrac{L}{C}}$$',
      },
      {
        type: 'why',
        md: 'A smaller R gives a taller peak (the current at resonance is V/R) and a narrower one (Δω = R/L): a **sharper** resonance and a more selective radio. At resonance the voltage across L (or C) is $Q$ times the supply voltage.',
      },
      {
        type: 'example',
        title: 'A sharp tuning circuit',
        md: 'L = 0.1 H, C = 10 µF and R = 10 Ω: $\\omega_0 = 1/\\sqrt{10^{-6}} = 1000$ rad/s, $\\Delta\\omega = R/L = 100$ rad/s, so $Q = 1000/100 = 10$.',
      },
      check(9, 'sharpness', {
        prompt: 'Which change makes the resonance of a series LCR circuit sharper, without moving its resonant frequency?',
        options: [
          { id: 'a', text: 'Reducing R' },
          { id: 'b', text: 'Increasing R' },
          { id: 'c', text: 'Increasing C alone' },
          { id: 'd', text: 'Raising the supply voltage' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Q = ω₀L/R; ω₀ depends only on L and C.'],
        working: [{ title: 'Q', text: 'A smaller R gives a larger Q = ω₀L/R and a narrower band Δω = R/L.' }],
        explanation: 'R sets the sharpness; L and C set where the peak is.',
        errors: [
          { value: 'b', mistake: 'Thought more resistance sharpens the peak', why: 'More R flattens and widens it.', misconceptionId: 'larger-r-sharper', key: true },
          { value: 'c', mistake: 'Changed C', why: 'Changing C moves ω₀ = 1/√(LC).', misconceptionId: 'q-uses-c' },
          { value: 'd', mistake: 'Raised the voltage', why: 'The current rises in proportion everywhere; the shape of the peak is unchanged.', misconceptionId: 'larger-r-sharper' },
        ],
      }, true),
      { type: 'exam', md: 'Entrance form only: remember Δω = R/L (rad/s), Δf = R/(2πL) (Hz) and Q = ω₀L/R. A CBSE answer does not need them.' },
    ],
  },
  {
    conceptId: 'lc-oscillations',
    blocks: [
      {
        type: 'text',
        md: '**JEE Advanced extra.** The 2026-27 text has no section on this; one of its end-of-chapter exercises asks only for the angular frequency of the free oscillations, which is the same $\\omega_0 = 1/\\sqrt{LC}$ as the resonant angular frequency. A capacitor charged to $q_0$ is joined across an ideal coil at t = 0. The loop rule gives $L\\dfrac{d^2q}{dt^2} + \\dfrac{q}{C} = 0$, the equation of simple harmonic motion, so $$q = q_0\\cos\\omega_0t, \\qquad i = -\\dfrac{dq}{dt} = q_0\\omega_0\\sin\\omega_0t, \\qquad \\omega_0 = \\dfrac{1}{\\sqrt{LC}}$$',
      },
      {
        type: 'table',
        caption: 'An LC circuit and a mass on a spring',
        head: ['LC circuit', 'Mass on a spring'],
        rows: [
          ['Charge q', 'Displacement x'],
          ['Current i (the rate of change of q)', 'Velocity v (the rate of change of x)'],
          ['Inductance L', 'Mass m'],
          ['1/C', 'Spring constant k'],
          ['Electric energy q²/2C', 'Potential energy kx²/2'],
          ['Magnetic energy Li²/2', 'Kinetic energy mv²/2'],
        ],
      },
      {
        type: 'why',
        md: 'With no resistance the total energy $\\dfrac{q^2}{2C} + \\dfrac{Li^2}{2} = \\dfrac{q_0^2}{2C}$ never changes; it moves back and forth between the capacitor and the coil twice each period. So the current is greatest, $i_{\\max} = q_0\\omega_0$, when the capacitor is empty. A real circuit has some resistance, and the oscillations die away.',
      },
      { type: 'lab', labId: LAB, mode: 'lc' },
      { type: 'exam', md: 'Entrance form only. Use energy conservation for the current at a given charge: $i = \\omega_0\\sqrt{q_0^2 - q^2}$.' },
    ],
  },
];
