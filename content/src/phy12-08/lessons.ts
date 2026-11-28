import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/** Lessons for XII-8: 3–6 teaching blocks per concept, each with an exam note. Original wording (ADR 0005). */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const check = (n: number, conceptId: string, q: CheckBody, exams: ExamTag[] = ['cbse12', 'jee-main', 'neet']): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: {
    id: `chk:${CH}:${String(n).padStart(2, '0')}`,
    templateId: null,
    chapterId: CH,
    conceptId,
    kind: 'mcq',
    difficulty: 'easy',
    learningStage: exams.includes('cbse12') ? 'foundation' : 'entrance',
    exams,
    marks: 1,
    ...q,
  },
});

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'displacement-current',
    blocks: [
      {
        type: 'text',
        md: 'Ampère’s circuital law says the magnetic field round a closed loop is set by the current through **any** surface that has the loop as its edge: $$\\oint \\mathbf{B}\\cdot d\\mathbf{l} = \\mu_0 i$$ While a capacitor charges, current flows in the leads but **no charge crosses the gap** between the plates. Choose a surface that passes through the gap and the law seems to give a zero field, even though a compass beside the lead shows a field. Something is missing.',
      },
      {
        type: 'storyboard',
        id: 'sb-displacement-current',
        title: 'Why Ampère’s law needs a second term',
        steps: [
          { md: 'Draw and label the figure: a charging capacitor, a circular loop of radius $r$ round one lead, a flat surface on the loop that the lead crosses, and a pouch on the same loop whose bottom lies between the plates.', changed: ['capacitor', 'loop', 'flat surface', 'pouch surface'], marks: 0.5 },
          { md: 'The lead’s current $i$ crosses the flat surface, so $B(2\\pi r) = \\mu_0 i$. No conduction current crosses the pouch, so the old law gives $B(2\\pi r) = 0$. One loop, two answers: the law is inconsistent.', changed: ['B', 'contradiction'], marks: 0.5 },
          { md: 'What does cross the pouch is the electric field between the plates, $E = \\dfrac{Q}{\\varepsilon_0A}$. Its flux through the pouch is $\\Phi_E = EA = \\dfrac{Q}{\\varepsilon_0}$.', changed: ['E', 'Φ_E'], marks: 0.5 },
          { md: 'As the plates charge, $Q$ changes at the rate $i = \\dfrac{dQ}{dt}$, so $\\dfrac{d\\Phi_E}{dt} = \\dfrac{1}{\\varepsilon_0}\\dfrac{dQ}{dt}$, that is $$\\varepsilon_0\\dfrac{d\\Phi_E}{dt} = i$$ This is the **displacement current** $i_d$.', changed: ['dΦ_E/dt', 'i_d'], marks: 0.5 },
          { md: 'Add it to the conduction current $i_c$: $$\\oint \\mathbf{B}\\cdot d\\mathbf{l} = \\mu_0\\left(i_c + \\varepsilon_0\\dfrac{d\\Phi_E}{dt}\\right)$$ This is the **Ampère–Maxwell law**. Every surface on the loop now carries the same total current.', changed: ['Ampère–Maxwell law'], marks: 0.5 },
          { md: 'Outside the plates the total is all $i_c$; between them it is all $i_d$, and the two are equal. So a changing electric field produces a magnetic field, the partner of Faraday’s law, and this is what makes electromagnetic waves possible.', changed: ['i_c = i_d', 'consequence'], marks: 0.5 },
        ],
      },
      {
        type: 'why',
        md: 'The displacement current is **not** a flow of charge. It is the name for the changing electric field, which acts as a source of magnetic field exactly as a current does. A field between the plates can be measured, and it matches the field just outside them. A steady field, as in a wire carrying a steady current, has $d\\Phi_E/dt = 0$ and so no displacement current.',
      },
      check(1, 'displacement-current', {
        prompt: 'A capacitor is being charged. What is the source of the magnetic field at a point between its plates?',
        options: [
          { id: 'a', text: 'The changing electric field between the plates' },
          { id: 'b', text: 'Charges jumping across the gap' },
          { id: 'c', text: 'Nothing: there is no magnetic field between the plates' },
          { id: 'd', text: 'The steady charge already on the plates' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Does any charge cross the gap? What does change there?'],
        working: [{ title: 'Ampère–Maxwell', text: 'No conduction current crosses the gap, but $\\Phi_E$ is changing, so $i_d = \\varepsilon_0\\,d\\Phi_E/dt$ is the source of B there.' }],
        explanation: 'The displacement current equals the charging current and makes the same field.',
        errors: [
          { value: 'b', mistake: 'Thought charge crosses the gap', why: 'The gap is an insulator; the displacement current is a changing field, not moving charge.', misconceptionId: 'id-is-charge-flow', key: true },
          { value: 'c', mistake: 'Thought no current means no field', why: 'The changing electric field makes a magnetic field; it can be measured between the plates.', misconceptionId: 'no-b-between-plates' },
          { value: 'd', mistake: 'Used the charge instead of its rate of change', why: 'A steady charge gives a steady field and no displacement current; only a changing flux counts.', misconceptionId: 'flux-not-rate' },
        ],
      }),
      { type: 'exam', md: 'For “why is displacement current needed?” write three points: the old law gives two answers for one loop (draw the two surfaces); the missing term is $\\varepsilon_0\\,d\\Phi_E/dt$; with it, $\\oint \\mathbf{B}\\cdot d\\mathbf{l} = \\mu_0(i_c + i_d)$ holds for every surface. Say that $i_d = i_c$ between the plates. For the 3-mark “explain how Maxwell modified the law”, the six steps above earn ½ each, the labelled figure among them.' },
    ],
  },
  {
    conceptId: 'displacement-current-calc',
    blocks: [
      {
        type: 'text',
        md: 'For parallel plates of area $A$ and separation $d$, $\\Phi_E = EA$ and $E = V/d$, so $$i_d = \\varepsilon_0A\\dfrac{dE}{dt} = \\dfrac{\\varepsilon_0A}{d}\\dfrac{dV}{dt} = C\\dfrac{dV}{dt}$$ It always equals the conduction current in the leads, $i = dQ/dt$.',
      },
      {
        type: 'example',
        title: 'A capacitor on a steady charging current',
        md: 'Square plates of area $0.020\\,\\text{m}^2$ have the field between them rising at $5.0\\times10^{12}\\,\\text{V m}^{-1}\\text{s}^{-1}$. Then $i_d = \\varepsilon_0A\\,\\dfrac{dE}{dt} = 8.854\\times10^{-12}\\times0.020\\times5.0\\times10^{12} = 0.89\\,\\text{A}$.',
      },
      {
        type: 'why',
        md: 'Inside circular plates of radius $R$, the displacement current is spread evenly over the area. A loop of radius $r < R$ encloses only the fraction $r^2/R^2$ of it, so $$B(2\\pi r) = \\mu_0 i\\dfrac{r^2}{R^2} \\;\\Rightarrow\\; B = \\dfrac{\\mu_0 i r}{2\\pi R^2}$$ B grows in proportion to $r$ inside the plates and falls as $1/r$ outside them, as round a wire.',
      },
      check(2, 'displacement-current-calc', {
        prompt: 'A capacitor with circular plates of radius R is charged by a current i. How does the magnetic field between the plates depend on the distance r from the axis, for r < R?',
        options: [
          { id: 'a', text: 'It is proportional to r' },
          { id: 'b', text: 'It is proportional to 1/r' },
          { id: 'c', text: 'It is the same at every r' },
          { id: 'd', text: 'It is zero' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['What fraction of the displacement current passes through a loop of radius r?'],
        working: [{ title: 'Enclosed current', text: '$B(2\\pi r) = \\mu_0 i\\,r^2/R^2$, so $B = \\mu_0 i r/(2\\pi R^2)$, proportional to r.' }],
        explanation: 'Inside the plates B rises linearly from zero on the axis to its largest value at the edge.',
        errors: [
          { value: 'b', mistake: 'Used the whole current for the inner loop', why: 'Only the fraction r²/R² of i_d passes through a loop inside the plates.', misconceptionId: 'full-current-inside', key: true },
          { value: 'c', mistake: 'Took the fraction as r/R', why: 'The current is spread over an area, so the fraction is r²/R²; with r/R, B would come out the same everywhere.', misconceptionId: 'inside-ratio-not-squared' },
          { value: 'd', mistake: 'Ignored the displacement current', why: 'The changing field between the plates is a source of B.', misconceptionId: 'full-current-inside' },
        ],
      }, ['jee-main', 'jee-adv', 'neet']),
      { type: 'exam', md: 'Entrance numericals: write $i_d = \\varepsilon_0A\\,dE/dt$ or $C\\,dV/dt$, convert cm² and mm to SI first, and give $i_d$ with its unit. For B inside the plates, show the enclosed fraction $r^2/R^2$. A calculator is allowed in JEE Advanced.' },
    ],
  },
  {
    conceptId: 'em-sources',
    blocks: [
      {
        type: 'text',
        md: 'A charge at rest has only an electric field. A charge moving at a steady velocity (a steady current) adds a magnetic field that does not change with time. Neither radiates. **An accelerated charge** radiates: an oscillating charge sets up a changing E, which makes a changing B, which makes a changing E, and the disturbance travels outwards. The wave has the **same frequency** as the oscillating charge, and its energy comes from the source.',
      },
      {
        type: 'table',
        caption: 'Which charges radiate',
        head: ['Charge', 'Accelerated?', 'Radiates?'],
        rows: [
          ['At rest', 'No', 'No'],
          ['Moving in a straight line at constant speed', 'No', 'No'],
          ['Going round a circle at constant speed', 'Yes (its direction changes)', 'Yes'],
          ['Oscillating to and fro in an aerial', 'Yes', 'Yes, at the oscillation frequency'],
        ],
      },
      {
        type: 'why',
        md: 'Testing the idea with visible light needs charges oscillating near $10^{14}\\,\\text{Hz}$, far beyond any circuit, which reaches only about $10^{11}\\,\\text{Hz}$. So the first laboratory proof came with radio waves of wavelength a few metres, made by sparks across a gap. Later work in Kolkata produced much shorter waves, from about two and a half centimetres down to a few millimetres, and other work sent radio signals over many kilometres.',
      },
      { type: 'exam', md: 'A one-mark favourite: “Can a charge moving with uniform velocity radiate?” Answer no, with the reason: only an accelerated charge produces a time-varying field that radiates. Remember that uniform circular motion is accelerated.' },
    ],
  },
  {
    conceptId: 'em-wave-nature',
    blocks: [
      {
        type: 'text',
        md: 'In a plane electromagnetic wave travelling along $+z$, the electric field might point along $x$ and the magnetic field along $y$. The two fields are **perpendicular to each other and to the direction of travel**, so the wave is **transverse**. They rise and fall together (in phase), and the direction of travel is the direction of $\\mathbf{E}\\times\\mathbf{B}$.',
      },
      {
        type: 'table',
        caption: 'Directions in a plane wave (E × B along the travel)',
        head: ['Travels along', 'E along', 'B along'],
        rows: [
          ['+z', '+x', '+y'],
          ['+x', '+y', '+z'],
          ['+y', '+z', '+x'],
          ['−z', '+x', '−y'],
        ],
      },
      {
        type: 'why',
        md: 'The fields regenerate each other as they go, so no material medium is needed: light reaches us across empty space. Between capacitor plates the changing E is perpendicular to the plates while the B it makes circles round the axis, so they are perpendicular there too. That is the general pattern.',
      },
      check(3, 'em-wave-nature', {
        prompt: 'A plane electromagnetic wave travels along +x with its electric field along +y. Along which direction is its magnetic field?',
        options: [
          { id: 'a', text: '+z' },
          { id: 'b', text: '−z' },
          { id: 'c', text: '+x' },
          { id: 'd', text: '+y' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['E × B points along the direction of travel.', 'ĵ × k̂ = î.'],
        working: [{ title: 'Cross product', text: '$\\hat{j}\\times\\hat{k} = \\hat{i}$, so with E along +y, B along +z makes E × B point along +x.' }],
        explanation: 'B is perpendicular to both E and the direction of travel, with E × B along the travel.',
        errors: [
          { value: 'b', mistake: 'Took B × E as the direction of travel', why: 'It is E × B; ĵ × (−k̂) = −î would send the wave along −x.', misconceptionId: 'cross-reversed', key: true },
          { value: 'c', mistake: 'Put B along the direction of travel', why: 'The wave is transverse: neither field points along the travel.', misconceptionId: 'longitudinal' },
          { value: 'd', mistake: 'Made B parallel to E', why: 'E and B are perpendicular to each other.', misconceptionId: 'e-parallel-b' },
        ],
      }),
      { type: 'exam', md: 'Draw the wave as two sine curves on perpendicular axes, in phase, and label E, B and the direction of travel: an unlabelled sketch earns nothing. Then state that the three are mutually perpendicular and that E and B are in phase. For directions, write $\\hat{n} \\propto \\mathbf{E}\\times\\mathbf{B}$.' },
    ],
  },
  {
    conceptId: 'em-wave-speed',
    blocks: [
      {
        type: 'text',
        md: 'Maxwell’s equations give the speed of the wave in vacuum: $$c = \\dfrac{1}{\\sqrt{\\mu_0\\varepsilon_0}} = 3\\times10^{8}\\,\\text{m s}^{-1}$$ This matched the measured speed of light, which showed light is an electromagnetic wave. For every wave $$c = \\nu\\lambda$$ and all electromagnetic waves, radio to gamma, have this same speed in vacuum.',
      },
      {
        type: 'example',
        title: 'From frequency to wavelength',
        md: 'A short-wave transmitter works at $15\\,\\text{MHz}$. Then $\\lambda = \\dfrac{c}{\\nu} = \\dfrac{3\\times10^8}{15\\times10^6} = 20\\,\\text{m}$. Write the mega as $10^6$ before dividing.',
      },
      {
        type: 'why',
        md: 'In a material, $\\mu_0$ and $\\varepsilon_0$ are replaced by $\\mu = \\mu_r\\mu_0$ and $\\varepsilon = \\varepsilon_r\\varepsilon_0$, so $$v = \\dfrac{1}{\\sqrt{\\mu\\varepsilon}} = \\dfrac{c}{\\sqrt{\\mu_r\\varepsilon_r}}$$ The wave slows down; the ratio $c/v$ is the refractive index met in the next chapter. The speed in vacuum is known so well that it is now used to define the metre.',
      },
      {
        type: 'table',
        caption: 'Prefixes that turn up in this chapter',
        head: ['Prefix', 'Power of ten', 'Example'],
        rows: [
          ['kilo (k)', '10³', '600 kHz = 6 × 10⁵ Hz'],
          ['mega (M)', '10⁶', '100 MHz = 10⁸ Hz'],
          ['giga (G)', '10⁹', '10 GHz = 10¹⁰ Hz'],
          ['micro (µ)', '10⁻⁶', '10 µm = 10⁻⁵ m'],
          ['nano (n)', '10⁻⁹', '500 nm = 5 × 10⁻⁷ m'],
        ],
      },
      { type: 'exam', md: 'Write $c = \\nu\\lambda$, substitute with the prefix turned into a power of ten, and give the answer with its unit. When asked what X-rays, light and radio waves have in common, the answer is the speed in vacuum, $c$.' },
    ],
  },
  {
    conceptId: 'field-amplitudes',
    blocks: [
      {
        type: 'text',
        md: 'For a wave along $z$: $$E_x = E_0\\sin(kz - \\omega t), \\qquad B_y = B_0\\sin(kz - \\omega t)$$ Here $k = \\dfrac{2\\pi}{\\lambda}$ is the wave number, $\\omega = 2\\pi\\nu$ is the angular frequency, and $\\omega = ck$. The amplitudes are linked by $$E_0 = cB_0$$',
      },
      {
        type: 'example',
        title: 'Reading a wave equation',
        md: 'Suppose $E_x = 40\\sin(\\pi\\times10^{6}z - 3\\pi\\times10^{14}t)\\,\\text{V m}^{-1}$. Then $k = \\pi\\times10^6\\,\\text{m}^{-1}$, so $\\lambda = 2\\pi/k = 2\\times10^{-6}\\,\\text{m}$ (infrared); $\\omega = 3\\pi\\times10^{14}\\,\\text{rad s}^{-1}$, so $\\nu = \\omega/2\\pi = 1.5\\times10^{14}\\,\\text{Hz}$. Check: $\\nu\\lambda = 3\\times10^8\\,\\text{m s}^{-1}$. And $B_0 = 40/(3\\times10^8) = 1.3\\times10^{-7}\\,\\text{T}$.',
      },
      {
        type: 'why',
        md: 'B₀ is tiny in tesla only because c is so large. The magnetic field is just as much a part of the wave: it carries exactly half of the energy, and it is what pushes on the charges in a loop aerial.',
      },
      { type: 'exam', md: 'Quote $E_0/B_0 = c$, substitute with units (V m⁻¹ and T), and give B₀ in tesla. From a wave equation, read $k$ and $\\omega$, then use $\\lambda = 2\\pi/k$ and $\\nu = \\omega/2\\pi$.' },
    ],
  },
  {
    conceptId: 'em-spectrum',
    blocks: [
      {
        type: 'text',
        md: 'Sorted by wavelength, longest first: **radio waves, microwaves, infrared, visible light, ultraviolet, X-rays, gamma rays**. Frequency runs the other way. The names come from how each kind is produced or detected; the bands overlap and have no sharp edges. Visible light is only a narrow strip, about 400 nm to 700 nm.',
      },
      {
        type: 'table',
        caption: 'Rough wavelength ranges (the edges overlap)',
        head: ['Band', 'Wavelength', 'Frequency'],
        rows: [
          ['Radio', 'above 0.1 m', 'below about 3 × 10⁹ Hz'],
          ['Microwaves', '0.1 m to 1 mm', 'about 3 × 10⁹ to 3 × 10¹¹ Hz'],
          ['Infrared', '1 mm to 700 nm', 'about 3 × 10¹¹ to 4 × 10¹⁴ Hz'],
          ['Visible', '700 nm to 400 nm', 'about 4 × 10¹⁴ to 7 × 10¹⁴ Hz'],
          ['Ultraviolet', '400 nm to 1 nm', 'about 7 × 10¹⁴ to 3 × 10¹⁷ Hz'],
          ['X-rays', '1 nm to 10⁻³ nm', 'about 3 × 10¹⁷ to 3 × 10²⁰ Hz'],
          ['Gamma rays', 'below 10⁻³ nm', 'above about 3 × 10²⁰ Hz'],
        ],
      },
      {
        type: 'why',
        md: 'All the bands travel at $c$ in vacuum, so they differ only in wavelength and frequency, and therefore in how they interact with matter. The wavelength often matches the size of what makes it: gamma rays come from nuclei, X-rays from the inner electrons of heavy atoms, radio waves from aerials about as long as the wave.',
      },
      {
        type: 'steps',
        title: 'Remembering the order',
        steps: [
          { title: 'Start long', md: 'Radio, Microwave, Infrared: the “long” side, from aerials and warm things.' },
          { title: 'The middle', md: 'Visible: red (about 700 nm) to violet (about 400 nm).' },
          { title: 'End short', md: 'Ultraviolet, X-rays, Gamma: shorter and shorter, more and more energetic.' },
        ],
      },
      { type: 'exam', md: 'Asked to arrange bands, say which way you are ordering (“in increasing wavelength” or “in increasing frequency”), because the two orders are reversed. Give approximate ranges in metres or nanometres with units.' },
    ],
  },
  {
    conceptId: 'spectrum-uses',
    blocks: [
      {
        type: 'table',
        caption: 'How each band is produced and used',
        head: ['Band', 'Produced by', 'Some uses'],
        rows: [
          ['Radio', 'accelerated charges in conducting wires (aerials)', 'AM and FM radio, television, mobile phones'],
          ['Microwaves', 'special vacuum tubes (klystron, magnetron) and Gunn diodes', 'radar for aircraft, speed guns, microwave ovens'],
          ['Infrared', 'hot bodies and vibrating molecules; LEDs', 'remote controls, physiotherapy lamps, satellite crop surveys'],
          ['Visible', 'electrons in atoms dropping to lower levels', 'seeing; the eye is the detector'],
          ['Ultraviolet', 'special lamps, very hot bodies, the sun (in atoms, inner electrons dropping to lower levels)', 'killing germs in water purifiers, precise eye surgery'],
          ['X-rays', 'fast electrons striking a metal target', 'medical imaging, treating some cancers'],
          ['Gamma rays', 'nuclear reactions and radioactive nuclei', 'destroying cancer cells'],
        ],
      },
      {
        type: 'why',
        md: 'A microwave oven uses a frequency that water molecules absorb strongly, so the energy goes into their motion and the food warms. Infrared is called heat radiation because water and many other molecules absorb it and warm up; it also keeps the earth warm, since the ground re-emits sunlight as infrared that carbon dioxide and water vapour trap (the greenhouse effect).',
      },
      {
        type: 'why',
        md: 'Most of the sun’s ultraviolet is absorbed by the ozone layer, 40 to 50 km up, which is why its loss matters. Ordinary glass also absorbs UV, so you cannot get a tan through a window, and welders look through glass goggles. X-rays and gamma rays damage living tissue, so exposure is kept as small as possible.',
      },
      check(4, 'spectrum-uses', {
        prompt: 'A television remote control sends its signal to the set using',
        options: [
          { id: 'a', text: 'infrared waves' },
          { id: 'b', text: 'radio waves' },
          { id: 'c', text: 'ultraviolet rays' },
          { id: 'd', text: 'X-rays' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['A small light-emitting diode at the front of the remote sends the signal.'],
        working: [{ title: 'Band', text: 'The LED in the remote emits infrared, which the set’s detector picks up.' }],
        explanation: 'That is why the remote has to point roughly at the set: infrared travels in straight lines like light.',
        errors: [
          { value: 'b', mistake: 'Chose radio waves', why: 'Radio carries broadcasts; the household remote uses an infrared LED.', misconceptionId: 'ir-radio-remote', key: true },
          { value: 'c', mistake: 'Chose ultraviolet', why: 'UV is used to kill germs, not for remote signals.', misconceptionId: 'uv-x-confused' },
          { value: 'd', mistake: 'Chose X-rays', why: 'X-rays are for imaging and would be harmful in a home device.', misconceptionId: 'all-harmless' },
        ],
      }),
      { type: 'exam', md: 'For “name the waves used for …” give the band, then one line of reason (how it is produced or why it suits the job). “Write two uses” means exactly two.' },
    ],
  },
  {
    conceptId: 'em-energy',
    blocks: [
      {
        type: 'text',
        md: 'An electromagnetic wave carries energy. Per unit volume, $$u = \\tfrac{1}{2}\\varepsilon_0E^2 + \\dfrac{B^2}{2\\mu_0}$$ With $B = E/c$ and $c^2 = 1/(\\mu_0\\varepsilon_0)$ the two terms are **equal**. Averaging $\\sin^2$ over a cycle gives ½, so $$\\langle u\\rangle = \\tfrac{1}{2}\\varepsilon_0E_0^2$$',
      },
      {
        type: 'text',
        md: 'The energy moves at $c$, so the power crossing each square metre, the **intensity**, is $$I = \\langle u\\rangle c = \\tfrac{1}{2}c\\varepsilon_0E_0^2$$ in W m⁻². Sunlight at the earth is about $1.4\\,\\text{kW m}^{-2}$ above the atmosphere.',
      },
      {
        type: 'example',
        title: 'Field in a laser beam',
        md: 'A beam has $E_0 = 300\\,\\text{V m}^{-1}$. Then $\\langle u\\rangle = \\tfrac{1}{2}\\times8.854\\times10^{-12}\\times300^2 = 4.0\\times10^{-7}\\,\\text{J m}^{-3}$ and $I = 4.0\\times10^{-7}\\times3\\times10^8 = 1.2\\times10^{2}\\,\\text{W m}^{-2}$.',
      },
      { type: 'exam', md: 'Entrance problems: say whether u is instantaneous or averaged, and whether it counts both fields. State ½ε₀E₀² for the average total, and multiply by c for the intensity.' },
    ],
  },
];
