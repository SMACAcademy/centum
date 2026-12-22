import type { ChapterPack, ExamTag, Figure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XII-11 (plan 2D Task 4): 3–6 teaching blocks per concept, each with an exam note, and the two board
 * derivations as storyboards with marks on every step. Original wording (ADR 0005); facts checked against the
 * 2026-27 reprint, whose wording, examples and figures are not used.
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const check = (k: number, conceptId: string, q: CheckBody, exams: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet']): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: {
    id: `chk:${CH}:${String(k).padStart(2, '0')}`,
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

/** Photocurrent against collector potential at one frequency, for two intensities. */
export const PHOTOCURRENT_INTENSITY: Figure = {
  type: 'curve',
  scene: 'photocurrent-intensity',
  params: { V0: 2, Isat1: 1, Isat2: 0.5 },
  labels: { x: 'collector potential V', y: 'photocurrent i', O: 'O', V0: '−V₀', Isat1: 'i₁', Isat2: 'i₂', curve1: 'higher intensity', curve2: 'lower intensity' },
  ariaSummary: 'Photocurrent against collector potential for two intensities of light of one frequency: both curves start from zero at the same −V₀ and rise to a steady saturation current, i₁ for the higher intensity and the smaller i₂ for the lower.',
};

/** Photocurrent against collector potential at one intensity, for two frequencies. */
export const PHOTOCURRENT_FREQUENCY: Figure = {
  type: 'curve',
  scene: 'photocurrent-frequency',
  params: { V01: 1.2, V02: 2.4, Isat: 1 },
  labels: { x: 'collector potential V', y: 'photocurrent i', O: 'O', V01: '−V₀₁', V02: '−V₀₂', Isat: 'saturation current', curve1: 'ν₁', curve2: 'ν₂ > ν₁' },
  ariaSummary: 'Photocurrent against collector potential for two frequencies of light at one intensity: both curves rise to the same saturation current, but the higher frequency ν₂ needs the larger retarding potential to stop it, so its curve starts further left, at −V₀₂, than the curve for ν₁ at −V₀₁.',
};

/** Stopping potential against frequency for two metals: parallel lines, the larger work function to the right. */
export const STOPPING_TWO_METALS: Figure = {
  type: 'curve',
  scene: 'stopping-frequency',
  params: { nu0: 5, nu0b: 7 },
  labels: { x: 'ν', y: 'V₀', O: 'O', nu0: 'ν₀', nu0b: 'ν₀′', curve1: 'smaller φ₀', curve2: 'larger φ₀', intercept: '−φ₀/e' },
  ariaSummary: 'Stopping potential against frequency for two metals: two parallel straight lines of slope h/e, meeting the frequency axis at the thresholds ν₀ and ν₀′; the line for the larger work function starts further right, at ν₀′. The first line, extended back, meets the V₀ axis at −φ₀/e.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'electron-emission',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.photoelectric`, mode: 'photocell' },
      {
        type: 'text',
        md: 'A metal is full of free electrons, yet they do not drift out of its surface on their own. Near the surface the positive ions pull any escaping electron back, so an electron must be **given energy** to leave. The least energy that frees an electron from a particular surface is its **work function** $\\phi_0$. It depends on the metal and on the state of its surface, and it is usually quoted in **electronvolts**.\n\nOne electronvolt is the energy an electron gains when it moves through a potential difference of one volt: $$1\\ \\text{eV} = (1.6\\times10^{-19}\\ \\text{C})(1\\ \\text{V}) = 1.6\\times10^{-19}\\ \\text{J}$$ (more precisely $1.602\\times10^{-19}$ J).',
      },
      {
        type: 'table',
        caption: 'Three ways to give the electrons the energy they need',
        head: ['Emission', 'Energy comes from', 'Example'],
        rows: [
          ['Thermionic', 'Heating the metal, so the electrons’ thermal energy is enough', 'A hot filament in an old valve or a cathode ray tube'],
          ['Field', 'A very strong electric field (of order $10^8$ V/m) pulling electrons out', 'A sharp metal tip at a high potential'],
          ['Photoelectric', 'Light of high enough frequency falling on the surface', 'A photocell, a light meter'],
        ],
      },
      {
        type: 'why',
        md: 'The electronvolt is a unit of **energy**, not of potential. It suits this chapter because the energies involved, a few eV for a photon of visible light or for a work function, would be awkward numbers like $3\\times10^{-19}$ J. A particle of charge $q$ moving through $V$ gains $qV$; for an electron that is $V$ electronvolts.',
      },
      check(1, 'electron-emission', {
        prompt: 'An electron is accelerated from rest through 20 V. Which statement about the energy it gains is right?',
        options: [
          { id: 'a', text: 'It gains 20 eV, which is 3.2 × 10⁻¹⁸ J' },
          { id: 'b', text: 'It gains 20 J' },
          { id: 'c', text: 'It gains 20 eV, which is 1.25 × 10²⁰ J' },
          { id: 'd', text: 'It gains 40 eV' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The energy gained is charge × potential difference.'],
        working: [{ title: 'Energy', text: '$eV = 20$ eV $= 20\\times1.6\\times10^{-19}$ J $= 3.2\\times10^{-18}$ J.' }],
        explanation: 'Each volt gives an electron 1 eV of energy.',
        errors: [
          { value: 'b', mistake: 'Left out the charge', why: 'The energy is eV, not V.', misconceptionId: 'ke-forgot-charge', key: true },
          { value: 'c', mistake: 'Divided by 1.6 × 10⁻¹⁹', why: 'From eV to joules, multiply.', misconceptionId: 'ev-divided' },
          { value: 'd', mistake: 'Doubled the energy', why: 'There is no factor 2 in qV.', misconceptionId: 'ke-doubled' },
        ],
      }),
      { type: 'exam', md: 'Define the work function as the least energy that must be given to an electron to free it from the metal’s surface, name the three kinds of emission with their energy sources, and define 1 eV with its value in joules. These are 1-mark answers that are often asked together.' },
    ],
  },
  {
    conceptId: 'photoelectric-observations',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.photoelectric`, mode: 'photocell' },
      {
        type: 'text',
        md: 'In 1887 Hertz, then working on electromagnetic waves, saw that the sparks across a detector gap jumped more easily when the gap was lit by the **ultraviolet** part of an arc lamp’s glow. Light was somehow helping charges to leave the metal.\n\nHallwachs and Lenard looked into it closely over the years 1886 to 1902:\n- With two metal plates sealed in a vacuum tube, shining ultraviolet light on one plate set up a current; it stopped the moment the light was cut off.\n- A **negatively** charged zinc plate on an electroscope lost its charge in ultraviolet light.\n- An **uncharged** zinc plate became **positively** charged; a positive plate became more positive.\n- So the light knocks **negative** particles, later identified as electrons, out of the metal.',
      },
      {
        type: 'text',
        md: 'They also found a **threshold**: below a certain frequency of light no electrons came out at all, however bright the light. The threshold depends on the metal. Zinc, cadmium and magnesium respond only to ultraviolet light, while the alkali metals lithium, sodium, potassium, caesium and rubidium respond even to visible light. The electrons freed this way are called **photoelectrons**, and the effect the **photoelectric effect**.',
      },
      {
        type: 'why',
        md: 'The electroscope tells you the sign of what leaves. If the light pushed out positive charge, a neutral plate would turn negative and a negative plate would charge up further. The plate turns positive, so electrons are leaving.',
      },
      check(2, 'photoelectric-observations', {
        prompt: 'A clean, uncharged zinc plate on an electroscope is lit with ultraviolet light. What happens?',
        options: [
          { id: 'a', text: 'The plate becomes positively charged' },
          { id: 'b', text: 'The plate becomes negatively charged' },
          { id: 'c', text: 'The plate stays uncharged' },
          { id: 'd', text: 'The plate becomes charged only if the light is visible' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['What leaves the plate, and with which sign of charge?'],
        working: [{ title: 'Reason', text: 'Ultraviolet light frees electrons from zinc; losing negative charge leaves the plate positive.' }],
        explanation: 'This was one of the observations that showed the light frees negative particles.',
        errors: [
          { value: 'b', mistake: 'Thought positive particles leave', why: 'The particles freed are electrons.', misconceptionId: 'positive-emitted', key: true },
          { value: 'c', mistake: 'Thought a neutral plate cannot change', why: 'Losing electrons leaves a net positive charge.', misconceptionId: 'uncharged-stays-neutral' },
          { value: 'd', mistake: 'Thought visible light works on zinc', why: 'Zinc responds only to ultraviolet light.', misconceptionId: 'all-metals-visible' },
        ],
      }),
      { type: 'exam', md: 'Recall the order: Hertz (1887) saw the effect; Hallwachs and Lenard (1886–1902) showed what leaves is negative and found the threshold frequency. A 2-mark answer names the observation and what it shows.' },
    ],
  },
  {
    conceptId: 'photocurrent',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.photoelectric`, mode: 'photocell' },
      {
        type: 'text',
        md: 'The standard set-up is an evacuated glass tube with a photosensitive plate C (the **emitter**) and a second plate A (the **collector**). Light enters through a quartz window, which lets ultraviolet through. A battery with a reversing switch (a commutator) makes A positive or negative with respect to C, a voltmeter reads the potential, and a microammeter reads the **photocurrent**.',
      },
      {
        type: 'steps',
        title: 'What the photocell shows',
        steps: [
          { title: 'Intensity', md: 'With A positive and the frequency fixed, the photocurrent is **proportional to the intensity** of the light: more photons a second free more electrons a second.' },
          { title: 'Saturation', md: 'Raising the collector’s potential increases the current until every freed electron is collected; beyond that the current stays at its **saturation** value.' },
          { title: 'Zero potential', md: 'With A at the same potential as C, some current still flows: the electrons leave with kinetic energy of their own.' },
          { title: 'Stopping', md: 'Making A negative repels the electrons. At one particular retarding potential, the **stopping potential** $V_0$, even the fastest electrons are turned back and the current is zero: $$K_{\\max} = eV_0$$' },
          { title: 'Intensity again', md: 'For one frequency, curves at different intensities have different saturation currents but the **same** stopping potential: $K_{\\max}$ does not depend on the intensity.' },
        ],
      },
      { type: 'figure', figure: PHOTOCURRENT_INTENSITY },
      {
        type: 'why',
        md: 'The electrons leave with a spread of kinetic energies, from zero up to $K_{\\max}$, because those deeper in the metal lose some energy on the way out. A small retarding potential stops the slow ones, so the current falls gradually as the collector is made more negative, reaching zero only when the fastest are stopped.',
      },
      check(3, 'photocurrent', {
        prompt: 'The intensity of light on a photocell is doubled, its frequency unchanged. Which pair of statements is right?',
        options: [
          { id: 'a', text: 'The saturation current doubles; the stopping potential is unchanged' },
          { id: 'b', text: 'The saturation current doubles; the stopping potential doubles' },
          { id: 'c', text: 'The saturation current is unchanged; the stopping potential doubles' },
          { id: 'd', text: 'Neither changes' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which one counts electrons, and which one measures the energy of one electron?'],
        working: [{ title: 'Reason', text: 'Twice the photons free twice the electrons; each still gets its energy from one photon of the same frequency.' }],
        explanation: 'Intensity sets the current; frequency sets the stopping potential.',
        errors: [
          { value: 'b', mistake: 'Thought brighter light gives faster electrons', why: 'K_max = eV₀ does not depend on the intensity.', misconceptionId: 'stopping-depends-intensity', key: true },
          { value: 'c', mistake: 'Swapped the two effects', why: 'The current follows the intensity; V₀ follows the frequency.', misconceptionId: 'intensity-no-current-effect' },
          { value: 'd', mistake: 'Thought the current is fixed', why: 'More photons a second free more electrons a second.', misconceptionId: 'intensity-no-current-effect' },
        ],
      }),
      { type: 'exam', md: 'Draw the photocurrent against the collector potential for two intensities at one frequency: two saturation levels, one cut-off at $-V_0$. Label the axes, the saturation currents and the stopping potential. State $K_{\\max} = eV_0$.' },
    ],
  },
  {
    conceptId: 'frequency-effect',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.photoelectric`, mode: 'millikan' },
      {
        type: 'text',
        md: 'Now keep the intensity fixed and change the frequency. The saturation current is the same for each frequency, but the stopping potential is **larger for higher frequencies**. Plotting $V_0$ against $\\nu$ for one metal gives a **straight line**. It meets the frequency axis at the **threshold frequency** $\\nu_0$: below $\\nu_0$ there is no emission at all, however intense the light or however long it shines.',
      },
      { type: 'figure', figure: PHOTOCURRENT_FREQUENCY },
      {
        type: 'table',
        caption: 'The experimental facts in one place',
        head: ['Change', 'Saturation current', 'Stopping potential'],
        rows: [
          ['Intensity up, frequency fixed', 'Rises in proportion', 'Unchanged'],
          ['Frequency up, intensity fixed', 'Unchanged', 'Rises (linearly with ν)'],
          ['Frequency below ν₀', 'Zero', 'No emission, so nothing to stop'],
        ],
      },
      {
        type: 'why',
        md: 'The emission is also **instantaneous**: electrons appear within about $10^{-9}$ s of the light being switched on, even when the light is very dim. Together with the threshold and the dependence of $K_{\\max}$ on frequency alone, this is what any theory of light must explain.',
      },
      check(4, 'frequency-effect', {
        prompt: 'Light just below the threshold frequency of a metal falls on it. What happens if it is made much more intense?',
        options: [
          { id: 'a', text: 'Still no electrons are emitted' },
          { id: 'b', text: 'Electrons are emitted once the light is bright enough' },
          { id: 'c', text: 'Electrons are emitted after the light has shone for some time' },
          { id: 'd', text: 'Electrons are emitted with zero speed' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Is the threshold about the brightness or about the frequency?'],
        working: [{ title: 'Reason', text: 'Below ν₀ no single photon carries enough energy; more photons do not help.' }],
        explanation: 'The threshold is a frequency, not an intensity.',
        errors: [
          { value: 'b', mistake: 'Thought enough brightness frees electrons', why: 'Intensity only changes how many photons arrive.', misconceptionId: 'bright-enough-emits', key: true },
          { value: 'c', mistake: 'Thought energy can build up over time', why: 'An electron takes one photon at a time; it cannot store up energy from several.', misconceptionId: 'long-exposure-emits' },
          { value: 'd', mistake: 'Thought a dim threshold gives slow electrons', why: 'Below ν₀ no electrons leave at all.', misconceptionId: 'bright-enough-emits' },
        ],
      }),
      { type: 'exam', md: 'Draw the photocurrent against collector potential for two or three frequencies at the same intensity: one saturation level, a separate cut-off for each, the largest $V_0$ for the highest frequency. List the four observations: current ∝ intensity; $K_{\\max}$ depends on frequency not intensity; a threshold frequency; no time lag.' },
    ],
  },
  {
    conceptId: 'wave-theory-failure',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.photoelectric`, mode: 'photons' },
      {
        type: 'text',
        md: 'In the wave picture, light is a continuous wave whose energy is spread evenly over the wavefront, with intensity set by the amplitude. Each electron would soak up energy from the wave continuously. That predicts:\n- **Brighter light** should give **faster** electrons, since each electron absorbs more energy a second.\n- **Any frequency** should work if the light is intense enough or shines for long enough, so there should be **no threshold**.\n- In **dim light** an electron would need a long time (hours, by estimate) to gather enough energy, so there should be a **time lag**.',
      },
      {
        type: 'table',
        caption: 'Wave picture against experiment',
        head: ['Question', 'Wave picture predicts', 'Experiment shows'],
        rows: [
          ['Does K_max depend on intensity?', 'Yes', 'No'],
          ['Is there a threshold frequency?', 'No', 'Yes'],
          ['Is there a delay in dim light?', 'Yes, a long one', 'No, under 10⁻⁹ s'],
        ],
      },
      {
        type: 'why',
        md: 'The rise of the current with intensity is **not** the problem: the wave picture explains that too. The failures are the three in the table, all of which point to light giving its energy to an electron in one go, in a lump that depends on the frequency.',
      },
      check(5, 'wave-theory-failure', {
        prompt: 'Which observation can the wave picture of light explain?',
        options: [
          { id: 'a', text: 'The photocurrent rises with the intensity of the light' },
          { id: 'b', text: 'There is a threshold frequency' },
          { id: 'c', text: 'Emission starts at once even in very dim light' },
          { id: 'd', text: 'K_max rises with frequency and not with intensity' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['A brighter wave carries more energy a second in total.'],
        working: [{ title: 'Reason', text: 'More energy a second could free more electrons a second; the other three facts contradict the wave picture.' }],
        explanation: 'Only the photon picture explains all four observations.',
        errors: [
          { value: 'b', mistake: 'Thought waves predict a threshold', why: 'A wave of any frequency would deliver enough energy given time.', misconceptionId: 'wave-explains-threshold', key: true },
          { value: 'c', mistake: 'Thought waves predict instant emission', why: 'Spread-out energy would take a long time to collect in dim light.', misconceptionId: 'wave-explains-instant' },
          { value: 'd', mistake: 'Thought waves link K_max to frequency', why: 'In the wave picture, energy depends on the amplitude (intensity).', misconceptionId: 'wave-kmax-frequency' },
        ],
      }),
      { type: 'exam', md: 'A 3-mark answer gives three failures, each with the wave prediction and what is observed. Do not offer “current increases with intensity” as a failure: the wave picture predicts it.' },
    ],
  },
  {
    conceptId: 'einstein-equation',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.photoelectric`, mode: 'photocell' },
      {
        type: 'text',
        md: 'In 1905 Einstein proposed that light energy comes in **quanta** of energy $h\\nu$, now called photons. An electron absorbs **one whole photon** at a time. Part of that energy, $\\phi_0$, frees the electron; the rest is its kinetic energy. The most an electron can have (one from the very surface) is $$K_{\\max} = h\\nu - \\phi_0$$ Emission needs $h\\nu \\ge \\phi_0$, so the **threshold frequency** is $\\nu_0 = \\phi_0/h$ and the threshold wavelength $\\lambda_0 = hc/\\phi_0$.',
      },
      {
        type: 'steps',
        title: 'How the equation explains every observation',
        steps: [
          { title: 'Threshold', md: 'If $h\\nu < \\phi_0$, no single photon can free an electron, so there is no emission however many photons arrive.' },
          { title: 'Frequency', md: '$K_{\\max}$ rises linearly with $\\nu$ and does not contain the intensity.' },
          { title: 'Intensity', md: 'More intense light means more photons a second, so more electrons a second: a larger current.' },
          { title: 'No lag', md: 'Absorbing a photon is a single event, so the electron leaves at once.' },
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'Light of wavelength 300 nm falls on a metal of work function 2.5 eV. Take $hc = 6.63\\times10^{-34}\\times3\\times10^{8}$ J m and 1 eV = $1.6\\times10^{-19}$ J.\n\nPhoton energy: $E = \\dfrac{hc}{\\lambda} = \\dfrac{1.989\\times10^{-25}}{300\\times10^{-9}}$ J $= 6.63\\times10^{-19}$ J $= 4.14$ eV.\n\n$K_{\\max} = 4.14 - 2.5 = 1.64$ eV, and the stopping potential is 1.64 V.\n\nWith 600 nm light instead, $E = 2.07$ eV, less than 2.5 eV: **no photoelectrons are emitted**. There is no kinetic energy to calculate; it is not “0 eV”.',
      },
      {
        type: 'why',
        md: 'A handy check: $hc \\approx 1240$ eV nm, so a photon of wavelength $\\lambda$ (in nm) carries about $1240/\\lambda$ eV. A larger work function means a **shorter** threshold wavelength.',
      },
      check(6, 'einstein-equation', {
        prompt: 'Metal P has a larger work function than metal Q. How do their threshold wavelengths compare?',
        options: [
          { id: 'a', text: 'P has the shorter threshold wavelength' },
          { id: 'b', text: 'P has the longer threshold wavelength' },
          { id: 'c', text: 'They are equal, since λ₀ does not depend on the metal' },
          { id: 'd', text: 'It depends on the intensity of the light' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['λ₀ = hc/φ₀.'],
        working: [{ title: 'Reason', text: 'A larger φ₀ needs a more energetic photon, which has a shorter wavelength.' }],
        explanation: 'λ₀ is inversely proportional to φ₀.',
        errors: [
          { value: 'b', mistake: 'Took λ₀ to grow with φ₀', why: 'λ₀ = hc/φ₀.', misconceptionId: 'bigger-phi-longer-threshold', key: true },
          { value: 'c', mistake: 'Thought every metal has the same threshold', why: 'The threshold depends on φ₀, which depends on the metal.', misconceptionId: 'bigger-phi-longer-threshold' },
          { value: 'd', mistake: 'Brought in the intensity', why: 'The threshold is set by the photon energy alone.', misconceptionId: 'brighter-faster' },
        ],
      }),
      { type: 'exam', md: 'Write the equation as $K_{\\max} = h\\nu - \\phi_0$ (or $eV_0 = h\\nu - \\phi_0$) and say in words what each term is. In numericals, put $\\phi_0$ and $h\\nu$ in the same unit before subtracting, and below the threshold write “no emission”, never a zero or negative energy.' },
    ],
  },
  {
    conceptId: 'stopping-line',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.photoelectric`, mode: 'millikan' },
      {
        type: 'text',
        md: 'Since $K_{\\max} = eV_0$, Einstein’s equation gives $$V_0 = \\frac{h}{e}\\,\\nu - \\frac{\\phi_0}{e}$$ This is a straight line on a graph of $V_0$ against $\\nu$:\n- its **slope** is $h/e$, the same for every metal;\n- it meets the $\\nu$ axis at the threshold $\\nu_0 = \\phi_0/h$;\n- extended back, it meets the $V_0$ axis at $-\\phi_0/e$.\n\nLines for different metals are **parallel**, shifted along the frequency axis.',
      },
      {
        type: 'storyboard',
        id: 'sb-stopping-line',
        title: 'From Einstein’s equation to the V₀–ν line',
        steps: [
          { md: 'A photon of energy $h\\nu$ is absorbed by one electron. Energy conservation for the fastest electron: $h\\nu = \\phi_0 + K_{\\max}$.', changed: ['hν', 'φ₀', 'K_max'], marks: 0.5 },
          { md: 'The stopping potential just stops the fastest electron: $K_{\\max} = eV_0$.', changed: ['eV₀'], marks: 0.5 },
          { md: 'Substitute: $eV_0 = h\\nu - \\phi_0$, so $V_0 = \\dfrac{h}{e}\\nu - \\dfrac{\\phi_0}{e}$.', changed: ['V₀'], marks: 0.5 },
          { md: 'Compare with $y = mx + c$: a straight line of slope $h/e$ and intercept $-\\phi_0/e$ on the $V_0$ axis.', changed: ['slope', 'intercept'], marks: 0.5 },
          { md: 'At $V_0 = 0$: $\\nu_0 = \\phi_0/h$, the threshold frequency, where the line meets the $\\nu$ axis.', changed: ['ν₀'], marks: 0.5 },
          { md: 'The slope $h/e$ contains no property of the metal, so lines for all metals are parallel.', changed: ['parallel'], marks: 0.5 },
        ],
      },
      {
        type: 'why',
        md: 'Millikan set out to disprove Einstein’s equation and instead confirmed it (1906–1916). Measuring the slope of the line, using sodium, and multiplying by $e$ gave a value of $h$ that agreed with Planck’s. Einstein received the 1921 Nobel Prize for this work on the photoelectric effect, Millikan the 1923 prize.',
      },
      check(7, 'stopping-line', {
        prompt: 'V₀–ν lines are drawn for two different metals. How do they compare?',
        options: [
          { id: 'a', text: 'Parallel, meeting the frequency axis at different points' },
          { id: 'b', text: 'Different slopes, meeting the frequency axis at the same point' },
          { id: 'c', text: 'Both pass through the origin' },
          { id: 'd', text: 'Different slopes, each equal to the metal’s work function' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which term in V₀ = (h/e)ν − φ₀/e depends on the metal?'],
        working: [{ title: 'Reason', text: 'The slope h/e is a universal constant; only φ₀/e, and so ν₀, changes from metal to metal.' }],
        explanation: 'This is how the experiment tests Einstein’s equation.',
        errors: [
          { value: 'b', mistake: 'Thought the slope depends on the metal', why: 'The slope is h/e for every metal.', misconceptionId: 'slope-depends-metal', key: true },
          { value: 'c', mistake: 'Thought the lines start at the origin', why: 'They meet the ν axis at the threshold frequency.', misconceptionId: 'line-through-origin' },
          { value: 'd', mistake: 'Confused slope and intercept', why: 'φ₀ sets the intercept, not the slope.', misconceptionId: 'intercept-sign' },
        ],
      }),
      { type: 'exam', md: 'The derivation earns 3 marks: Einstein’s equation, $K_{\\max} = eV_0$, the line in slope–intercept form, with a sketch showing $\\nu_0$ and the intercept $-\\phi_0/e$. Say how $h$ is found from the slope: $h = e \\times$ slope.' },
    ],
  },
  {
    conceptId: 'photon',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.photoelectric`, mode: 'photons' },
      {
        type: 'text',
        md: 'The photoelectric effect shows that light, when it gives up energy to matter, acts as a stream of **photons**. Compton’s work (1924) on X-rays scattered by electrons showed the photon also carries **momentum**. For light of frequency $\\nu$ and wavelength $\\lambda$: $$E = h\\nu = \\frac{hc}{\\lambda}, \\qquad p = \\frac{h\\nu}{c} = \\frac{h}{\\lambda}$$',
      },
      {
        type: 'steps',
        title: 'What we know about photons',
        steps: [
          { title: 'Energy and momentum', md: 'All photons of one frequency have the same energy $h\\nu$ and momentum $h\\nu/c$, whatever the intensity.' },
          { title: 'Intensity', md: 'Brighter light of one frequency means **more photons** crossing an area each second, not bigger photons.' },
          { title: 'Speed', md: 'Every photon travels at $c$ in a vacuum.' },
          { title: 'Charge', md: 'Photons are electrically neutral, so electric and magnetic fields do not deflect them.' },
          { title: 'Collisions', md: 'In a photon–particle collision, energy and momentum are conserved, but the number of photons need not be: photons can be absorbed or created.' },
        ],
      },
      {
        type: 'example',
        title: 'Counting photons',
        md: 'A laser module gives out 3.0 mW of light of wavelength 500 nm. Take $h = 6.63\\times10^{-34}$ J s and $c = 3\\times10^8$ m/s. One photon has $E = \\dfrac{hc}{\\lambda} = \\dfrac{6.63\\times10^{-34}\\times3\\times10^8}{5.0\\times10^{-7}} = 3.98\\times10^{-19}$ J. Photons a second: $N = \\dfrac{P}{E} = \\dfrac{3.0\\times10^{-3}}{3.98\\times10^{-19}} = 7.5\\times10^{15}$ per second.',
      },
      check(8, 'photon', {
        prompt: 'A beam of light passes between two charged plates. What happens to its photons?',
        options: [
          { id: 'a', text: 'They pass straight through, undeflected' },
          { id: 'b', text: 'They bend towards the positive plate' },
          { id: 'c', text: 'They bend towards the negative plate' },
          { id: 'd', text: 'They slow down' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Do photons carry charge?'],
        working: [{ title: 'Reason', text: 'Photons are neutral, so an electric field exerts no force on them.' }],
        explanation: 'This distinguishes photons from electrons, which a field does deflect.',
        errors: [
          { value: 'b', mistake: 'Treated photons as negative', why: 'Photons carry no charge.', misconceptionId: 'photon-charged', key: true },
          { value: 'c', mistake: 'Treated photons as positive', why: 'Photons carry no charge.', misconceptionId: 'photon-charged' },
          { value: 'd', mistake: 'Thought a field changes a photon’s speed', why: 'In a vacuum every photon moves at c.', misconceptionId: 'photon-charged' },
        ],
      }),
      { type: 'exam', md: 'List the photon’s properties as separate points: energy $h\\nu$, momentum $h/\\lambda$, speed $c$, no charge, intensity = photon flux, energy and momentum conserved in collisions but not the number of photons.' },
    ],
  },
  {
    conceptId: 'matter-waves',
    blocks: [
      {
        type: 'text',
        md: 'If light, a wave, can act as particles, can particles act as waves? In 1924 de Broglie proposed that a moving particle of momentum $p$ has a wavelength $$\\lambda = \\frac{h}{p} = \\frac{h}{mv}$$ the **de Broglie wavelength**. For a photon, $p = h\\nu/c$ gives back $\\lambda = c/\\nu$, so the relation is consistent with light.',
      },
      {
        type: 'table',
        caption: 'How big is λ?',
        head: ['Object', 'Mass and speed', 'λ = h/mv'],
        rows: [
          ['A ball', '0.10 kg at 10 m/s', 'about 6.6 × 10⁻³⁴ m'],
          ['An electron', '9.1 × 10⁻³¹ kg at 2.0 × 10⁶ m/s', 'about 0.36 nm'],
        ],
      },
      {
        type: 'why',
        md: 'Everything that moves has a de Broglie wavelength, but for everyday objects it is far smaller than any opening or obstacle, so no wave effect can be seen. An electron’s wavelength is comparable with the spacing of atoms in a crystal, which is why electron beams show wave behaviour. Light and matter both have a **dual nature**: in any one experiment the wave or the particle picture describes what is seen, and the two do not contradict each other.',
      },
      check(9, 'matter-waves', {
        prompt: 'A proton and an electron move at the same speed. Which has the longer de Broglie wavelength?',
        options: [
          { id: 'a', text: 'The electron' },
          { id: 'b', text: 'The proton' },
          { id: 'c', text: 'Neither: their wavelengths are equal' },
          { id: 'd', text: 'Neither has a wavelength, as both are particles' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['λ = h/(mv).'],
        working: [{ title: 'Reason', text: 'At the same speed the lighter electron has less momentum, so a longer wavelength.' }],
        explanation: 'λ is inversely proportional to the momentum.',
        errors: [
          { value: 'b', mistake: 'Took the heavier particle to have the longer λ', why: 'λ = h/(mv): more mass, less λ.', misconceptionId: 'heavier-longer', key: true },
          { value: 'c', mistake: 'Ignored the mass', why: 'The momentum depends on the mass as well as the speed.', misconceptionId: 'heavier-longer' },
          { value: 'd', mistake: 'Thought particles have no wavelength', why: 'Every moving particle has a de Broglie wavelength.', misconceptionId: 'dual-either-or' },
        ],
      }),
      { type: 'exam', md: 'State de Broglie’s relation with each symbol named. A favourite 1-mark question asks why a moving ball shows no wave nature: its wavelength is far too small to detect.' },
    ],
  },
  {
    conceptId: 'debroglie-energy',
    blocks: [
      {
        type: 'text',
        md: 'For a particle of mass $m$ with kinetic energy $K$: $K = \\tfrac12mv^2 = \\dfrac{p^2}{2m}$, so $p = \\sqrt{2mK}$ and $$\\lambda = \\frac{h}{\\sqrt{2mK}}$$ A particle of charge $q$ accelerated from rest through $V$ gains $K = qV$, so $$\\lambda = \\frac{h}{\\sqrt{2mqV}}$$ For an electron, $q = e$ and $m = m_e$.',
      },
      {
        type: 'storyboard',
        id: 'sb-debroglie-voltage',
        title: 'λ of an electron accelerated through V',
        steps: [
          { md: 'An electron starting from rest gains kinetic energy $K = eV$ across the potential difference $V$.', changed: ['K = eV'], marks: 0.5 },
          { md: 'Write the kinetic energy in terms of momentum: $K = \\tfrac12m_ev^2 = \\dfrac{p^2}{2m_e}$.', changed: ['p²/2m'], marks: 0.5 },
          { md: 'So $p = \\sqrt{2m_eK} = \\sqrt{2m_eeV}$.', changed: ['p'], marks: 0.5 },
          { md: 'de Broglie: $\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2m_eeV}}$, falling as $1/\\sqrt{V}$.', changed: ['λ'], marks: 0.5 },
        ],
      },
      {
        type: 'why',
        md: 'Comparing two particles is easier with ratios than with numbers. Through the same $V$, $\\lambda \\propto 1/\\sqrt{mq}$; at the same kinetic energy, $\\lambda \\propto 1/\\sqrt{m}$; at the same speed, $\\lambda \\propto 1/m$. A photon and an electron of the same wavelength have the same momentum but very different energies: $pc$ for the photon, $p^2/2m$ for the electron.',
      },
      check(10, 'debroglie-energy', {
        prompt: 'The potential difference accelerating an electron from rest is made four times as large. What happens to its de Broglie wavelength?',
        options: [
          { id: 'a', text: 'It halves' },
          { id: 'b', text: 'It doubles' },
          { id: 'c', text: 'It falls to a quarter' },
          { id: 'd', text: 'It stays the same' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['λ = h/√(2meV).'],
        working: [{ title: 'Reason', text: 'λ ∝ 1/√V, and √4 = 2.' }],
        explanation: 'A faster electron has a shorter wavelength.',
        errors: [
          { value: 'b', mistake: 'Took λ to grow with V', why: 'More V means more momentum and a shorter λ.', misconceptionId: 'lambda-grows-with-v', key: true },
          { value: 'c', mistake: 'Left out the square root', why: 'p = √(2meV), so λ ∝ 1/√V.', misconceptionId: 'no-square-root' },
          { value: 'd', mistake: 'Thought λ is fixed for an electron', why: 'λ depends on the electron’s momentum.', misconceptionId: 'lambda-grows-with-v' },
        ],
      }),
      { type: 'exam', md: 'Derive $\\lambda = h/\\sqrt{2meV}$ in steps, each worth a part of the marks: $K = eV$, $p = \\sqrt{2mK}$, $\\lambda = h/p$. In a numerical, put the energy in joules before taking the root.' },
    ],
  },
  {
    conceptId: 'radiation-pressure',
    blocks: [
      {
        type: 'text',
        md: '**Entrance extra.** A beam of power $P$ carries $P/(h\\nu)$ photons a second, each with momentum $h\\nu/c$, so it carries momentum $P/c$ each second. A surface that **absorbs** the beam takes all of it, so the force is $F = P/c$. A surface that **reflects** it straight back reverses each photon’s momentum, a change of $2h\\nu/c$, so $F = 2P/c$.',
      },
      {
        type: 'why',
        md: 'Dividing by the area gives the **radiation pressure**: $I/c$ for an absorber and $2I/c$ for a perfect reflector, with $I$ the intensity. The forces are tiny because $c$ is so large: 3 W of light pushes with only $10^{-8}$ N.',
      },
      check(
        11,
        'radiation-pressure',
        {
          prompt: 'The same beam falls normally first on a black surface that absorbs it all, then on a mirror that reflects it all. How do the forces compare?',
          options: [
            { id: 'a', text: 'The force on the mirror is twice the force on the black surface' },
            { id: 'b', text: 'The forces are equal' },
            { id: 'c', text: 'The force on the black surface is twice the force on the mirror' },
            { id: 'd', text: 'There is no force on the mirror' },
          ],
          answer: 'a',
          conventions: [],
          hints: ['Compare the change in each photon’s momentum.'],
          working: [{ title: 'Reason', text: 'Absorbed: momentum change h/λ. Reflected: from +h/λ to −h/λ, a change of 2h/λ.' }],
          explanation: 'F = P/c for an absorber and 2P/c for a perfect reflector.',
          errors: [
            { value: 'b', mistake: 'Ignored the reversal', why: 'Reflection reverses each photon’s momentum.', misconceptionId: 'reflect-no-double', key: true },
            { value: 'c', mistake: 'Doubled the wrong case', why: 'The momentum change is larger for the reflected photon.', misconceptionId: 'absorb-double' },
            { value: 'd', mistake: 'Thought reflection takes no momentum', why: 'The mirror must reverse the photons’ momentum, so it is pushed.', misconceptionId: 'reflect-no-double' },
          ],
        },
        ['jee-main', 'jee-adv'],
      ),
      { type: 'exam', md: 'Not in the CBSE syllabus. For JEE, start from momentum per second $P/c$ and decide the change of momentum per photon from what the surface does.' },
    ],
  },
];
