import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XII-12 (plan 2D Task 4): 3–6 teaching blocks per concept, each with an exam note, and the board
 * derivations (the radius and speed of the nth orbit, its energy, de Broglie’s standing waves and the closest approach)
 * as storyboards with marks on every step. Line spectra are taught qualitatively; the Rydberg formula is the Entrance
 * lesson only. Original wording (ADR 0005); facts checked against the 2026-27 reprint, whose wording, examples and
 * figures are not used.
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

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'alpha-scattering',
    blocks: [
      {
        type: 'text',
        md: 'By 1897 J. J. Thomson’s work on electric discharges in gases had shown that every atom holds identical, negatively charged **electrons**. A whole atom is neutral, so it must also hold an equal amount of positive charge. Thomson’s own picture (1898) spread that positive charge **evenly through the whole volume** of the atom, with the electrons sitting in it, the arrangement nicknamed the plum pudding model.\n\nTo test it, Ernest Rutherford proposed firing **alpha particles** (helium nuclei, charge $+2e$) at atoms and watching how they were deflected. Hans Geiger and Ernest Marsden carried out the experiment around 1911.',
      },
      {
        type: 'steps',
        title: 'The Geiger–Marsden set-up',
        steps: [
          { title: 'Source', md: 'A radioactive source of bismuth-214 gives alpha particles of about 5.5 MeV. Lead bricks with a narrow channel let through only a thin beam.' },
          { title: 'Target', md: 'The beam strikes a very thin **gold foil**, about $2.1\\times10^{-7}$ m thick, so each alpha particle meets at most one nucleus closely.' },
          { title: 'Detector', md: 'A zinc sulphide screen gives a tiny flash (a scintillation) wherever an alpha particle hits it. A microscope on a rotating arm counts the flashes at each angle of scattering θ.' },
          { title: 'Vacuum', md: 'Everything sits in an evacuated chamber, so the alpha particles are not stopped by air.' },
        ],
      },
      {
        type: 'table',
        caption: 'What was seen, and what it means',
        head: ['Observation', 'Conclusion'],
        rows: [
          ['Most alpha particles went straight through the foil, or nearly so', 'Most of the atom is empty space'],
          ['About 0.14% were turned by more than 1°', 'A few pass close to something that pushes hard'],
          ['About 1 in 8000 were turned by more than 90°, some almost straight back', 'The positive charge and nearly all the mass are packed into a tiny, dense centre: the **nucleus**'],
        ],
      },
      {
        type: 'why',
        md: 'Spread over a whole atom, Thomson’s positive charge makes only a weak field anywhere, far too weak to turn a fast, heavy alpha particle back. The atom’s electrons are thousands of times lighter than an alpha particle, so they hardly deflect it at all. A large deflection needs a very strong repulsion, and that needs the positive charge squeezed into a very small region. Gold was used because it can be beaten into extremely thin foil and its nucleus is heavy (Z = 79), so it stays put.',
      },
      check(1, 'alpha-scattering', {
        prompt: 'In the Geiger–Marsden experiment, what did the alpha particles turned through more than 90° show?',
        options: [
          { id: 'a', text: 'All the positive charge and nearly all the mass sit in a tiny region at the centre' },
          { id: 'b', text: 'The positive charge is spread evenly through the whole atom' },
          { id: 'c', text: 'The electrons of the atom repel the alpha particles strongly' },
          { id: 'd', text: 'Most of the alpha particles bounce back from the foil' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['What kind of force can turn a heavy, fast particle round?'],
        working: [{ title: 'Reason', text: 'Only a very strong repulsion turns an alpha particle back, and only charge packed into a tiny region gives such a strong field close to it.' }],
        explanation: 'This is how Rutherford came to be credited with discovering the nucleus.',
        errors: [
          { value: 'b', mistake: 'Kept Thomson’s picture', why: 'Charge spread through the atom gives too weak a field to turn an alpha particle back.', misconceptionId: 'thomson-backscatter', key: true },
          { value: 'c', mistake: 'Blamed the electrons', why: 'Electrons are far too light to deflect an alpha particle much.', misconceptionId: 'electrons-deflect' },
          { value: 'd', mistake: 'Thought most bounce back', why: 'Only about 1 in 8000 were turned by more than 90°.', misconceptionId: 'most-deflected' },
        ],
      }),
      { type: 'exam', md: 'Describe the set-up in a labelled sketch (source, lead collimator, gold foil, rotatable zinc sulphide detector with microscope, vacuum), give the three observations with their numbers, and draw the conclusion: a small, massive, positive nucleus and an atom that is mostly empty. A 2–3 mark answer.' },
    ],
  },
  {
    conceptId: 'alpha-trajectory',
    blocks: [
      {
        type: 'text',
        md: 'Treat one alpha particle and one gold nucleus. The foil is thin, so each alpha particle is scattered by at most one nucleus, and the gold nucleus is about 50 times heavier, so it stays at rest. The alpha particle moves under the Coulomb repulsion $$F = \\dfrac{1}{4\\pi\\varepsilon_0}\\dfrac{(2e)(Ze)}{r^2}$$ along the line joining them.\n\nIts path depends on the **impact parameter** $b$: the perpendicular distance from the centre of the nucleus to the line along which the alpha particle was first moving. A large $b$ gives a small deflection; a small $b$ a large one; a head-on shot ($b = 0$) comes straight back ($\\theta \\approx 180°$).',
      },
      {
        type: 'storyboard',
        id: 'sb-closest-approach',
        title: 'The distance of closest approach',
        steps: [
          { md: 'Aimed head-on, the alpha particle slows down as it climbs the potential hill, stops for an instant at distance $d$, and comes back.', changed: ['d'], marks: 0.5 },
          { md: 'Mechanical energy is conserved. Far away all the energy is kinetic: $E_i = K$.', changed: ['K'], marks: 0.5 },
          { md: 'At the turning point all of it is potential: $E_f = U = \\dfrac{1}{4\\pi\\varepsilon_0}\\dfrac{(2e)(Ze)}{d}$.', changed: ['U'], marks: 0.5 },
          { md: 'Equate: $d = \\dfrac{2Ze^2}{4\\pi\\varepsilon_0 K}$. The nucleus must be smaller than $d$.', changed: ['d'], marks: 0.5 },
        ],
      },
      {
        type: 'example',
        title: 'A 6.0 MeV alpha particle and a silver nucleus',
        md: 'Silver has $Z = 47$. With $\\tfrac{1}{4\\pi\\varepsilon_0} = 9\\times10^9$ N m² C⁻² and $K = 6.0\\times1.6\\times10^{-13} = 9.6\\times10^{-13}$ J: $$d = \\dfrac{2\\times47\\times9\\times10^9\\times(1.6\\times10^{-19})^2}{9.6\\times10^{-13}} = 2.3\\times10^{-14}\\ \\text{m} \\approx 23\\ \\text{fm}.$$ A handy short cut: $\\tfrac{e^2}{4\\pi\\varepsilon_0} \\approx 1.44$ MeV fm, so $d \\approx 2\\times47\\times1.44/6.0$ fm.',
      },
      {
        type: 'why',
        md: 'Only a small fraction of alpha particles come back, so only a few have a very small impact parameter: the target is tiny. And because the alpha particle turns back before reaching the nucleus, $d$ is an **upper limit** on the nuclear size, not the size itself. Doubling $K$ halves $d$; a nucleus with twice the charge doubles it.',
      },
      check(2, 'alpha-trajectory', {
        prompt: 'Two alpha particles of the same energy approach a gold nucleus, one with a smaller impact parameter than the other. Which is deflected more?',
        options: [
          { id: 'a', text: 'The one with the smaller impact parameter' },
          { id: 'b', text: 'The one with the larger impact parameter' },
          { id: 'c', text: 'Both are deflected through the same angle' },
          { id: 'd', text: 'Neither is deflected, as the nucleus is too small' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which one passes closer to the nucleus, where the repulsion is strongest?'],
        working: [{ title: 'Reason', text: 'A smaller impact parameter takes the alpha particle closer to the nucleus, into a stronger repulsion, so it is turned more.' }],
        explanation: 'A head-on alpha particle, with b = 0, is turned right back.',
        errors: [
          { value: 'b', mistake: 'Reversed the trend', why: 'The force is stronger closer to the nucleus.', misconceptionId: 'small-b-small-angle', key: true },
          { value: 'c', mistake: 'Ignored the impact parameter', why: 'The deflection depends on how close the path passes.', misconceptionId: 'small-b-small-angle' },
          { value: 'd', mistake: 'Took the nucleus to have no effect', why: 'A small nucleus still has a very strong field close to it.', misconceptionId: 'closest-is-radius' },
        ],
      }),
      { type: 'exam', md: 'For the closest-approach numerical, write the energy balance $K = \\dfrac{1}{4\\pi\\varepsilon_0}\\dfrac{2Ze^2}{d}$, put $K$ in joules (1 MeV = $1.6\\times10^{-13}$ J), remember the alpha particle’s charge is $2e$, and give $d$ in m or fm. Define the impact parameter and sketch the paths for large and small $b$.' },
    ],
  },
  {
    conceptId: 'nuclear-model',
    blocks: [
      {
        type: 'text',
        md: 'In Rutherford’s **nuclear model** the whole positive charge and nearly all the mass are in the nucleus, with the electrons moving round it like planets round the Sun. The scattering data put the nucleus at about $10^{-15}$ to $10^{-14}$ m, while atoms were known to be about $10^{-10}$ m across: the electrons are 10 000 to 100 000 nuclear radii away, and the atom is mostly empty.',
      },
      {
        type: 'steps',
        title: 'The electron’s orbit in a hydrogen atom',
        steps: [
          { title: 'Force balance', md: 'The Coulomb pull supplies the centripetal force: $\\dfrac{1}{4\\pi\\varepsilon_0}\\dfrac{e^2}{r^2} = \\dfrac{mv^2}{r}$, so $r = \\dfrac{e^2}{4\\pi\\varepsilon_0 mv^2}$.' },
          { title: 'Kinetic energy', md: '$K = \\tfrac12mv^2 = \\dfrac{e^2}{8\\pi\\varepsilon_0 r}$.' },
          { title: 'Potential energy', md: '$U = -\\dfrac{e^2}{4\\pi\\varepsilon_0 r}$, taking zero with the electron far away.' },
          { title: 'Total energy', md: '$E = K + U = -\\dfrac{e^2}{8\\pi\\varepsilon_0 r}$: negative, and $U = -2K$, $E = -K$.' },
        ],
      },
      {
        type: 'example',
        title: 'Orbit size from the energy needed to free the electron',
        md: 'Suppose 3.4 eV frees the electron from some orbit, so $E = -3.4\\times1.6\\times10^{-19} = -5.44\\times10^{-19}$ J. Then $$r = -\\dfrac{e^2}{8\\pi\\varepsilon_0E} = \\dfrac{9\\times10^9\\times(1.6\\times10^{-19})^2}{2\\times5.44\\times10^{-19}} = 2.1\\times10^{-10}\\ \\text{m}.$$ A smaller binding energy means a larger orbit.',
      },
      {
        type: 'why',
        md: 'A negative total energy means the electron is **bound**: energy must be supplied to pull it away to rest at infinity (where $E = 0$). If $E$ were positive the electron would not stay on a closed orbit. The electrons are far too light to matter in scattering; the nucleus does all the deflecting.',
      },
      check(3, 'nuclear-model', {
        prompt: 'In Rutherford’s model, the electron of a hydrogen atom circles the nucleus. How does its total energy E compare with its kinetic energy K?',
        options: [
          { id: 'a', text: 'E = −K' },
          { id: 'b', text: 'E = K' },
          { id: 'c', text: 'E = 3K' },
          { id: 'd', text: 'E = −2K' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['U = −2K for an orbit held by an inverse-square force.'],
        working: [{ title: 'Add', text: 'E = K + U = K − 2K = −K.' }],
        explanation: 'The total energy is negative and equal in size to the kinetic energy.',
        errors: [
          { value: 'b', mistake: 'Dropped the minus sign', why: 'The electron is bound, so E is negative.', misconceptionId: 'bound-energy-positive', key: true },
          { value: 'd', mistake: 'Gave U instead of E', why: 'U = −2K; adding K gives E = −K.', misconceptionId: 'ke-pe-equal' },
          { value: 'c', mistake: 'Added the sizes of K and U', why: 'U = −2K is negative: K + U = K − 2K, not K + 2K = 3K.', misconceptionId: 'bound-energy-positive' },
        ],
      }),
      { type: 'exam', md: 'State the nuclear model in two lines (nucleus size about $10^{-15}$ m, atom about $10^{-10}$ m, mostly empty space). Derive $E = -e^2/(8\\pi\\varepsilon_0 r)$ from the force balance, and explain what its minus sign means.' },
    ],
  },
  {
    conceptId: 'line-spectra',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.atom`, mode: 'spectrum' },
      {
        type: 'text',
        md: 'A hot solid or a dense gas glows with a **continuous** spread of wavelengths. A gas at low pressure, excited by a flame or an electric discharge (a neon sign, a mercury lamp), gives only a few sharp wavelengths: a **line spectrum**, bright lines on a dark background. Its atoms are far apart, so each line comes from single atoms, and every element has its own set, a fingerprint that identifies the gas.\n\nSend white light through the same cool gas and the spectrum shows **dark lines** at exactly the wavelengths the gas emits: its **absorption spectrum**.',
      },
      {
        type: 'text',
        md: 'Hydrogen’s lines fall into groups. One group lies in the **ultraviolet** (the Lyman series), one partly in the **visible** (the Balmer series, whose red, blue-green and violet lines Balmer fitted with an empirical formula in 1885), and one in the **infrared** (the Paschen series). In each group the lines crowd closer and closer together towards its short-wavelength end.',
      },
      {
        type: 'figure',
        figure: {
          type: 'levels',
          scene: 'hydrogen',
          params: { levels: 4, inf: 1, t1from: 2, t1to: 1, t2from: 3, t2to: 2, t3from: 4, t3to: 3 },
          labels: { n1: 'n = 1', n2: 'n = 2', n3: 'n = 3', n4: 'n = 4', ninf: 'n = ∞', t1: 'ends on n = 1', t2: 'ends on n = 2', t3: 'ends on n = 3' },
          ariaSummary: 'Hydrogen’s energy levels from n = 1 to n = 4 and n = ∞, with one downward jump ending on each of n = 1, n = 2 and n = 3.',
        },
      },
      {
        type: 'why',
        md: 'Bohr’s third postulate explains the lines: each jump between two levels gives one photon with $h\\nu = E_i - E_f$, and only certain levels exist, so only certain frequencies appear. One atom makes one jump at a time, but a gas has countless atoms making every possible jump, so the whole set of lines shows at once. An atom absorbs only a photon whose energy matches a gap, which is why the dark lines sit where the bright ones do.',
      },
      check(4, 'line-spectra', {
        prompt: 'White light passes through cool hydrogen gas. Where do the dark lines of its absorption spectrum appear?',
        options: [
          { id: 'a', text: 'At the same wavelengths as the bright lines hydrogen emits when excited' },
          { id: 'b', text: 'At wavelengths that hydrogen never emits' },
          { id: 'c', text: 'Nowhere: a gas gives a continuous absorption band' },
          { id: 'd', text: 'Only in the infrared' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which photons can a hydrogen atom take in?'],
        working: [{ title: 'Reason', text: 'An atom absorbs only photons whose energy equals the gap between two of its levels: the same gaps that give its emission lines.' }],
        explanation: 'This is why stars’ dark lines reveal the elements in their outer layers.',
        errors: [
          { value: 'b', mistake: 'Thought absorption and emission differ', why: 'The same gaps between levels set both.', misconceptionId: 'absorption-different-lines', key: true },
          { value: 'c', mistake: 'Thought a gas absorbs continuously', why: 'A rarefied gas absorbs only at its own discrete wavelengths.', misconceptionId: 'gas-continuous' },
          { value: 'd', mistake: 'Restricted the lines to one region', why: 'Hydrogen’s lines lie in the ultraviolet, visible and infrared.', misconceptionId: 'gas-continuous' },
        ],
      }),
      { type: 'exam', md: 'Line spectra are **qualitative only** for CBSE: explain emission and absorption lines, why they are discrete ($h\\nu = E_i - E_f$ with discrete levels) and the idea of a fingerprint. You will not be asked to calculate a series wavelength.' },
    ],
  },
  {
    conceptId: 'rutherford-failure',
    blocks: [
      {
        type: 'text',
        md: 'Rutherford’s atom looks like a small solar system, but the two differ in one vital way. A planet is held by gravity; the electron is a **charge** held by the Coulomb force. Moving in a circle, the electron is always **accelerating** (towards the centre), and classical electromagnetism says an accelerated charge sends out electromagnetic waves.',
      },
      {
        type: 'steps',
        title: 'What classical physics predicts',
        steps: [
          { title: 'Losing energy', md: 'Radiating, the electron loses energy continuously and its orbit shrinks.' },
          { title: 'Collapse', md: 'It spirals inwards into the nucleus in a tiny fraction of a second: the atom would not be **stable**.' },
          { title: 'Continuous spectrum', md: 'The light given out has the frequency of revolution, which rises steadily as the orbit shrinks, so the atom would emit a **continuous** spectrum, not lines.' },
        ],
      },
      {
        type: 'why',
        md: 'Both predictions are wrong: matter is stable and atoms emit sharp lines. The nuclear model was right about where the charge is, but classical mechanics and electromagnetism cannot describe how the electron behaves on the scale of an atom. That is the gap Bohr filled.',
      },
      check(5, 'rutherford-failure', {
        prompt: 'Why should the electron in Rutherford’s atom radiate energy, according to classical electromagnetism?',
        options: [
          { id: 'a', text: 'It is accelerating towards the nucleus as it moves in a circle' },
          { id: 'b', text: 'It moves at a constant speed, so it cannot radiate' },
          { id: 'c', text: 'Gravity pulls it towards the nucleus' },
          { id: 'd', text: 'It collides with the nucleus once each orbit' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Is circular motion at constant speed accelerated motion?'],
        working: [{ title: 'Reason', text: 'Its velocity keeps changing direction, so it has a centripetal acceleration, and an accelerated charge radiates.' }],
        explanation: 'Losing energy this way, it would spiral into the nucleus.',
        errors: [
          { value: 'b', mistake: 'Thought constant speed means no acceleration', why: 'The direction of the velocity changes all the time: that is an acceleration.', misconceptionId: 'uniform-speed-no-radiation', key: true },
          { value: 'c', mistake: 'Used the solar-system picture', why: 'The electron is held by the electric force, and the problem is that it is a charge.', misconceptionId: 'planet-analogy-stable' },
          { value: 'd', mistake: 'Invented collisions', why: 'In the orbit picture the electron never reaches the nucleus.', misconceptionId: 'planet-analogy-stable' },
        ],
      }),
      { type: 'exam', md: 'Two difficulties, one mark each: (a) an accelerated electron radiates and would spiral into the nucleus, so the atom would be unstable; (b) its changing frequency would give a continuous spectrum, not the observed lines.' },
    ],
  },
  {
    conceptId: 'bohr-postulates',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.atom`, mode: 'atom' },
      {
        type: 'text',
        md: 'Niels Bohr worked in Rutherford’s laboratory in 1912 and was convinced the nuclear model was right. In 1913 he kept it, but decided that classical electromagnetism does not apply to electrons inside atoms. He mixed classical ideas with the new quantum ideas of Planck and Einstein in three postulates.',
      },
      {
        type: 'steps',
        title: 'Bohr’s postulates',
        steps: [
          { title: 'Stationary orbits', md: 'The electron can move in certain orbits **without radiating**. Each such stationary state has a definite total energy.' },
          { title: 'Quantised angular momentum', md: 'The allowed orbits are those in which the angular momentum is a whole-number multiple of $h/2\\pi$: $$L = mvr = \\dfrac{nh}{2\\pi},\\quad n = 1, 2, 3, \\ldots$$' },
          { title: 'Jumps and photons', md: 'The electron can jump from one stationary orbit to another of lower energy, emitting one photon: $$h\\nu = E_i - E_f.$$ Absorbing a photon of exactly that energy takes it the other way.' },
        ],
      },
      {
        type: 'why',
        md: 'Why angular momentum? Planck’s constant $h$ has the units of angular momentum (J s), and for a circular orbit angular momentum is the natural quantity to restrict. Note what the third postulate changes: the frequency of the light is set by the **energy difference** between two orbits, not by how often the electron goes round.',
      },
      check(6, 'bohr-postulates', {
        prompt: 'Which quantity does Bohr’s second postulate say comes only in whole-number multiples of h/2π?',
        options: [
          { id: 'a', text: 'The electron’s angular momentum' },
          { id: 'b', text: 'The electron’s total energy' },
          { id: 'c', text: 'The frequency of the emitted light' },
          { id: 'd', text: 'The radius of the orbit' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which quantity has the units of h, J s?'],
        working: [{ title: 'Recall', text: 'L = mvr = nh/2π.' }],
        explanation: 'The energies and radii being quantised follows from this condition.',
        errors: [
          { value: 'b', mistake: 'Quantised the energy directly', why: 'The energy levels follow from the condition on angular momentum.', misconceptionId: 'quantised-energy-postulate', key: true },
          { value: 'c', mistake: 'Confused the second and third postulates', why: 'The third gives the photon’s frequency from an energy difference.', misconceptionId: 'photon-orbit-frequency' },
          { value: 'd', mistake: 'Quantised the radius directly', why: 'The radius follows from L = nh/2π; it is not n times anything.', misconceptionId: 'any-orbit' },
        ],
      }),
      { type: 'exam', md: 'State all three postulates in full sentences, with $L = nh/2\\pi$ and $h\\nu = E_i - E_f$ written out. Each postulate is usually worth one mark.' },
    ],
  },
  {
    conceptId: 'bohr-orbits',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.atom`, mode: 'atom' },
      {
        type: 'storyboard',
        id: 'sb-bohr-radius',
        title: 'Radius and speed of the nth orbit',
        steps: [
          { md: 'The Coulomb pull provides the centripetal force: $\\dfrac{mv_n^2}{r_n} = \\dfrac{1}{4\\pi\\varepsilon_0}\\dfrac{e^2}{r_n^2}$, so $mv_n^2r_n = \\dfrac{e^2}{4\\pi\\varepsilon_0}$. (1)', changed: ['force balance'], marks: 1 },
          { md: 'Bohr’s second postulate: $mv_nr_n = \\dfrac{nh}{2\\pi}$. (2)', changed: ['L = nh/2π'], marks: 0.5 },
          { md: 'Divide (1) by (2): $v_n = \\dfrac{e^2}{4\\pi\\varepsilon_0}\\cdot\\dfrac{2\\pi}{nh} = \\dfrac{e^2}{2\\varepsilon_0 nh}$, so $v_n \\propto \\dfrac{1}{n}$.', changed: ['vₙ'], marks: 1 },
          { md: 'Put $v_n$ into (2): $r_n = \\dfrac{nh}{2\\pi m v_n} = \\dfrac{\\varepsilon_0 n^2h^2}{\\pi me^2}$, so $r_n \\propto n^2$.', changed: ['rₙ'], marks: 1 },
          { md: 'For $n = 1$: $r_1 = a_0 \\approx 5.3\\times10^{-11}$ m, the Bohr radius, and $r_n = n^2a_0$.', changed: ['a₀'], marks: 0.5 },
        ],
      },
      {
        type: 'example',
        title: 'The orbit n = 3',
        md: 'With $r_1 = 5.3\\times10^{-11}$ m and $v_1 = 2.2\\times10^6$ m/s: $r_3 = 9r_1 = 4.8\\times10^{-10}$ m and $v_3 = v_1/3 = 7.3\\times10^5$ m/s. Its angular momentum is $3h/2\\pi = 3.2\\times10^{-34}$ J s.',
      },
      {
        type: 'table',
        caption: 'How the orbit changes with n',
        head: ['Quantity', 'Depends on n as', 'From n = 1 to n = 2'],
        rows: [
          ['Radius $r_n$', '$n^2$', '4 times as large'],
          ['Speed $v_n$', '$1/n$', 'halved'],
          ['Angular momentum $L$', '$n$', 'doubled'],
          ['Time for one orbit $2\\pi r_n/v_n$', '$n^3$', '8 times as long'],
        ],
      },
      {
        type: 'why',
        md: 'In the ground state $v_1 \\approx 2.2\\times10^6$ m/s, under 1% of the speed of light, so the electron can be treated with ordinary mechanics. A larger $n$ means a weaker pull farther out and a slower electron, but more angular momentum because the orbit is so much larger.',
      },
      check(7, 'bohr-orbits', {
        prompt: 'The electron of a hydrogen atom moves from the orbit n = 1 to the orbit n = 3. By what factor does the radius of its orbit change?',
        options: [
          { id: 'a', text: 'It becomes 9 times as large' },
          { id: 'b', text: 'It becomes 3 times as large' },
          { id: 'c', text: 'It falls to 1/9 of its value' },
          { id: 'd', text: 'It becomes 27 times as large' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['rₙ ∝ n².'],
        working: [{ title: 'Ratio', text: 'r₃/r₁ = 3² = 9.' }],
        explanation: 'Radii go 1, 4, 9, 16, … times the Bohr radius.',
        errors: [
          { value: 'b', mistake: 'Took r ∝ n', why: 'rₙ = n²r₁.', misconceptionId: 'radius-proportional-n', key: true },
          { value: 'c', mistake: 'Took higher orbits to be smaller', why: 'Higher orbits are larger.', misconceptionId: 'radius-inverse-n' },
          { value: 'd', mistake: 'Used n³', why: 'n³ is how the time for one orbit changes.', misconceptionId: 'radius-period-confused' },
        ],
      }),
      { type: 'exam', md: 'The derivation of $r_n$ is a common 3-mark question: force balance (1), quantum condition (½), eliminate $v$ (1), result and $r_n \\propto n^2$ (½). The same two equations give $v_n = e^2/(2\\varepsilon_0nh)$. In numericals state which values you use ($r_1 = 5.3\\times10^{-11}$ m, $v_1 = 2.2\\times10^6$ m/s).' },
    ],
  },
  {
    conceptId: 'bohr-energy',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.atom`, mode: 'levels' },
      {
        type: 'storyboard',
        id: 'sb-bohr-energy',
        title: 'Energy of the electron in the nth orbit',
        steps: [
          { md: 'Kinetic energy from the force balance: $K = \\tfrac12mv_n^2 = \\dfrac{e^2}{8\\pi\\varepsilon_0 r_n}$.', changed: ['K'], marks: 0.5 },
          { md: 'Potential energy: $U = -\\dfrac{e^2}{4\\pi\\varepsilon_0 r_n}$.', changed: ['U'], marks: 0.5 },
          { md: 'Total: $E_n = K + U = -\\dfrac{e^2}{8\\pi\\varepsilon_0 r_n}$.', changed: ['Eₙ'], marks: 0.5 },
          { md: 'Put in $r_n = \\dfrac{\\varepsilon_0 n^2h^2}{\\pi me^2}$: $E_n = -\\dfrac{me^4}{8n^2\\varepsilon_0^2h^2}$.', changed: ['Eₙ'], marks: 1 },
          { md: 'Numbers: $E_n = -\\dfrac{2.18\\times10^{-18}}{n^2}$ J $= -\\dfrac{13.6}{n^2}$ eV.', changed: ['−13.6/n² eV'], marks: 0.5 },
        ],
      },
      {
        type: 'table',
        caption: 'Energies in the orbit n (hydrogen)',
        head: ['Energy', 'In terms of $E_n$', 'Ground state'],
        rows: [
          ['Total $E_n$', '$-13.6/n^2$ eV', '−13.6 eV'],
          ['Kinetic $K$', '$-E_n$', '+13.6 eV'],
          ['Potential $U$', '$2E_n$', '−27.2 eV'],
          ['To free the electron', '$-E_n = 13.6/n^2$ eV', '13.6 eV (the ionisation energy)'],
        ],
      },
      {
        type: 'text',
        md: 'The minus sign means the electron is **bound**. The energy is lowest (most negative) for $n = 1$ and rises towards 0 as $n$ grows. The value 13.6 eV agrees closely with the measured energy needed to ionise hydrogen, which was one of the model’s first successes.',
      },
      check(8, 'bohr-energy', {
        prompt: 'The kinetic energy of the electron in some orbit of a hydrogen atom is 3.4 eV. What is its total energy?',
        options: [
          { id: 'a', text: '−3.4 eV' },
          { id: 'b', text: '+3.4 eV' },
          { id: 'c', text: '−6.8 eV' },
          { id: 'd', text: '−1.7 eV' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['E = −K in every Bohr orbit.'],
        working: [{ title: 'Relation', text: 'E = −K = −3.4 eV (and U = 2E = −6.8 eV).' }],
        explanation: 'This is the orbit n = 2.',
        errors: [
          { value: 'b', mistake: 'Took E equal to K', why: 'E = K + U, and U = −2K.', misconceptionId: 'ke-equals-e', key: true },
          { value: 'c', mistake: 'Gave the potential energy', why: 'U = −2K; the total is −K.', misconceptionId: 'pe-equals-e' },
          { value: 'd', mistake: 'Halved K', why: 'E = −K exactly.', misconceptionId: 'ke-half' },
        ],
      }),
      { type: 'exam', md: 'The energy derivation (3 marks) builds on the radius: write $K$, $U$, their sum, then substitute $r_n$. Know the three relations $K = -E$, $U = 2E$, and $E_n = -13.6/n^2$ eV; in a numerical, state the value of 13.6 eV you use.' },
    ],
  },
  {
    conceptId: 'energy-levels',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.atom`, mode: 'levels' },
      {
        type: 'figure',
        figure: {
          type: 'levels',
          scene: 'hydrogen',
          params: { levels: 5, inf: 1 },
          labels: { n1: 'n = 1 (ground state)', n2: 'n = 2', n3: 'n = 3', n4: 'n = 4', n5: 'n = 5', ninf: 'n = ∞', E1: '−13.6 eV', E2: '−3.40 eV', E3: '−1.51 eV', E4: '−0.85 eV', E5: '−0.54 eV', Einf: '0 eV' },
          ariaSummary: 'Hydrogen’s energy levels: −13.6 eV for n = 1, −3.40 eV for n = 2, −1.51 eV for n = 3, −0.85 eV for n = 4, −0.54 eV for n = 5, crowding towards 0 eV at n = ∞.',
        },
      },
      {
        type: 'text',
        md: 'An **energy-level diagram** draws each stationary state as a horizontal line at its energy. The lowest, $n = 1$, is the **ground state**; the others are **excited states**. Above $E = 0$ the electron is free and can have any energy at all.\n\nAt room temperature nearly every hydrogen atom is in its ground state. A collision with a fast electron, or a photon of the right energy, can lift it to a higher level; it then falls back, giving out one photon per jump.',
      },
      {
        type: 'steps',
        title: 'Reading the diagram',
        steps: [
          { title: 'Excitation', md: 'From the ground state to $n = 2$: $E_2 - E_1 = -3.40 - (-13.6) = 10.2$ eV. To $n = 3$: $-1.51 - (-13.6) = 12.09$ eV.' },
          { title: 'Ionisation', md: 'From the ground state to $n = \\infty$: 13.6 eV. From $n = 2$ only 3.40 eV: an excited atom is easier to ionise.' },
          { title: 'Emission', md: 'A fall from $n = 3$ to $n = 2$ gives a photon of $-1.51 - (-3.40) = 1.89$ eV; its frequency is $\\nu = \\Delta E/h$.' },
          { title: 'Absorption', md: 'A ground-state atom takes in a photon only if its energy matches a gap: 10.2 eV, 12.09 eV, …, or anything above 13.6 eV, which frees the electron.' },
        ],
      },
      { type: 'lab', labId: `${CH}.lab.atom`, mode: 'levels' },
      check(9, 'energy-levels', {
        prompt: 'Using Eₙ = −13.6/n² eV, how much energy must a ground-state hydrogen atom take in to reach its first excited state?',
        options: [
          { id: 'a', text: '10.2 eV' },
          { id: 'b', text: '3.40 eV' },
          { id: 'c', text: '13.6 eV' },
          { id: 'd', text: '−10.2 eV' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The first excited state is n = 2.'],
        working: [{ title: 'Difference', text: 'E₂ − E₁ = −3.40 − (−13.6) = 10.2 eV.' }],
        explanation: 'This is the smallest energy a ground-state hydrogen atom can absorb.',
        errors: [
          { value: 'b', mistake: 'Gave the size of E₂', why: 'The energy needed is the gap E₂ − E₁.', misconceptionId: 'excitation-final-only', key: true },
          { value: 'c', mistake: 'Gave the ionisation energy', why: '13.6 eV frees the electron; reaching n = 2 needs less.', misconceptionId: 'excitation-final-only' },
          { value: 'd', mistake: 'Subtracted the wrong way round', why: 'Going up takes in energy: the answer is positive.', misconceptionId: 'excitation-negative' },
        ],
      }),
      { type: 'exam', md: 'Draw the level diagram with $n$ on the left and energies on the right (−13.6, −3.40, −1.51, −0.85 eV, 0 at ∞), mark the ground state and ionisation. Photon numericals use $h\\nu = E_i - E_f$: subtract, convert eV to J (× $1.6\\times10^{-19}$), then divide by $h$ for the frequency.' },
    ],
  },
  {
    conceptId: 'debroglie-orbits',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.atom`, mode: 'atom' },
      {
        type: 'text',
        md: 'Bohr’s second postulate looked arbitrary: why should $L$ come only in multiples of $h/2\\pi$? In 1923, ten years later, de Broglie answered it with his idea that a moving electron has a wavelength $\\lambda = h/mv$.\n\nA plucked string shows only the wavelengths that fit it as **standing waves**; the others interfere with their own reflections and die away. Likewise, an electron wave running round an orbit survives only if it joins up with itself after one trip: a whole number of wavelengths must fit the circumference.',
      },
      {
        type: 'storyboard',
        id: 'sb-debroglie-orbit',
        title: 'From standing waves to L = nh/2π',
        steps: [
          { md: 'The electron in orbit is a wave of wavelength $\\lambda = \\dfrac{h}{mv_n}$ (de Broglie).', changed: ['λ = h/mv'], marks: 0.5 },
          { md: 'A standing wave on the circular orbit needs a whole number of wavelengths round the circumference: $2\\pi r_n = n\\lambda$, $n = 1, 2, 3, \\ldots$', changed: ['2πrₙ = nλ'], marks: 0.5 },
          { md: 'Substitute: $2\\pi r_n = \\dfrac{nh}{mv_n}$.', changed: ['substitute'], marks: 0.5 },
          { md: 'Rearrange: $mv_nr_n = \\dfrac{nh}{2\\pi}$: Bohr’s quantum condition.', changed: ['L = nh/2π'], marks: 0.5 },
        ],
      },
      {
        type: 'why',
        md: 'So the quantised orbits and energies come from the **wave nature of the electron**: only resonant standing waves can last. The nth orbit holds exactly n wavelengths, so the ground-state orbit holds one, and λ itself grows with n (λ = 2πrₙ/n ∝ n).',
      },
      check(10, 'debroglie-orbits', {
        prompt: 'In de Broglie’s picture, how many electron wavelengths fit round the orbit n = 4 of a hydrogen atom?',
        options: [
          { id: 'a', text: '4' },
          { id: 'b', text: '1' },
          { id: 'c', text: '16' },
          { id: 'd', text: '2' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['2πrₙ = nλ.'],
        working: [{ title: 'Condition', text: 'The nth orbit holds n wavelengths: 4.' }],
        explanation: 'This whole number is Bohr’s n.',
        errors: [
          { value: 'b', mistake: 'Fitted one wavelength to every orbit', why: 'The nth orbit holds n wavelengths.', misconceptionId: 'debroglie-one-wave', key: true },
          { value: 'c', mistake: 'Used n²', why: 'n² is how the radius grows; the number of waves is n.', misconceptionId: 'debroglie-one-wave' },
          { value: 'd', mistake: 'Fitted the waves into the radius', why: 'They fit round the circumference, 2πrₙ.', misconceptionId: 'debroglie-radius-not-circumference' },
        ],
      }),
      { type: 'exam', md: 'This was asked in the 2026-27 sample paper. For 2 marks: λ = h/mv (½), standing waves need $2\\pi r_n = n\\lambda$ (½), substitute (½), arrive at $mvr = nh/2\\pi$ (½). A sketch of a standing wave with four wavelengths round a circle helps.' },
    ],
  },
  {
    conceptId: 'bohr-limitations',
    blocks: [
      {
        type: 'text',
        md: 'Picture the electron circling like a planet, add Bohr’s three postulates, and out come the right frequencies for the light emitted and absorbed by hydrogen, and by any atom left with a single electron. That success on so simple a basis is why it is still taught. But it is not the true picture of the atom, which needs quantum mechanics.',
      },
      {
        type: 'table',
        caption: 'Where Bohr’s model works and where it fails',
        head: ['Works', 'Fails'],
        rows: [
          ['Line frequencies of hydrogen and other one-electron atoms', 'Atoms with two or more electrons, even helium'],
          ['The ionisation energy of hydrogen, 13.6 eV', 'The relative brightness (intensity) of the lines'],
          ['Why atoms are stable and give discrete lines', 'A consistent picture: the orbits are classical paths, which quantum mechanics replaces with regions of high probability'],
        ],
      },
      {
        type: 'why',
        md: 'In the solar system the Sun’s pull on each planet dwarfs the planets’ pulls on each other. In an atom the electrons’ forces on each other are of the **same order** as the nucleus’s pull, since the charges and distances are similar. Bohr’s model includes only the electron–nucleus force, so it cannot handle several electrons.',
      },
      check(11, 'bohr-limitations', {
        prompt: 'Which of these can Bohr’s model NOT explain?',
        options: [
          { id: 'a', text: 'Why some lines of hydrogen’s spectrum are brighter than others' },
          { id: 'b', text: 'Why hydrogen gives a line spectrum' },
          { id: 'c', text: 'The energy needed to ionise a hydrogen atom' },
          { id: 'd', text: 'Why a hydrogen atom in a stationary state does not collapse' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The model gives frequencies; does it give how often each jump happens?'],
        working: [{ title: 'Reason', text: 'Bohr’s model predicts which frequencies occur but not how favoured each transition is, so not the intensities.' }],
        explanation: 'Its other big failure is atoms with more than one electron.',
        errors: [
          { value: 'b', mistake: 'Forgot what the model explains', why: 'Discrete levels give discrete lines: that is its main success.', misconceptionId: 'bohr-intensities', key: true },
          { value: 'c', mistake: 'Forgot the 13.6 eV result', why: 'The model predicts 13.6 eV, in excellent agreement with experiment.', misconceptionId: 'bohr-intensities' },
          { value: 'd', mistake: 'Forgot the first postulate', why: 'Stationary orbits do not radiate, by postulate.', misconceptionId: 'bohr-intensities' },
        ],
      }),
      { type: 'exam', md: 'Two limitations for 2 marks: it applies only to one-electron atoms (it leaves out the forces between electrons), and it cannot explain the relative intensities of the lines.' },
    ],
  },
  {
    conceptId: 'rydberg-series',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.atom`, mode: 'spectrum' },
      {
        type: 'text',
        md: '**Entrance only (JEE Main, JEE Advanced, NEET).** Put $E_n = -13.6/n^2$ eV into $h\\nu = hc/\\lambda = E_{n_i} - E_{n_f}$ and every line of hydrogen follows from one formula: $$\\dfrac{1}{\\lambda} = R\\left(\\dfrac{1}{n_f^2} - \\dfrac{1}{n_i^2}\\right),\\qquad R = 1.097\\times10^7\\ \\text{m}^{-1}.$$ The series is named by the level the electron lands on.',
      },
      {
        type: 'table',
        caption: 'Hydrogen’s series (Entrance)',
        head: ['Ends on', 'Series', 'Region', 'Longest line', 'Limit'],
        rows: [
          ['n = 1', 'Lyman', 'ultraviolet', '122 nm', '91 nm'],
          ['n = 2', 'Balmer', 'visible and near ultraviolet', '656 nm', '365 nm'],
          ['n = 3', 'Paschen', 'infrared', '1875 nm', '820 nm'],
          ['n = 4, 5', 'Brackett, Pfund', 'far infrared', '—', '—'],
        ],
      },
      {
        type: 'why',
        md: 'The **series limit** is the jump from $n_i = \\infty$: $\\lambda = n_f^2/R$. For one electron round a nucleus of charge $Ze$ (singly ionised helium, doubly ionised lithium) the pull is Z times as strong: $r_n = n^2r_1/Z$ and $E_n = -13.6Z^2/n^2$ eV, so every line is $Z^2$ times as energetic.',
      },
      check(12, 'rydberg-series', {
        prompt: 'Which series of hydrogen contains the lines that end on n = 2?',
        options: [
          { id: 'a', text: 'Balmer' },
          { id: 'b', text: 'Lyman' },
          { id: 'c', text: 'Paschen' },
          { id: 'd', text: 'Brackett' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Its first lines are the visible red and blue-green ones.'],
        working: [{ title: 'Recall', text: 'Lyman ends on 1, Balmer on 2, Paschen on 3.' }],
        explanation: 'The series is named by the landing level.',
        errors: [
          { value: 'b', mistake: 'Took the first series', why: 'Lyman lines end on n = 1.', misconceptionId: 'region-reversed', key: true },
          { value: 'c', mistake: 'Named it by the level above', why: 'Paschen lines end on n = 3.', misconceptionId: 'region-reversed' },
          { value: 'd', mistake: 'Picked a far-infrared series', why: 'Brackett lines end on n = 4.', misconceptionId: 'all-lines-visible' },
        ],
      }, ['jee-main', 'jee-adv', 'neet']),
      { type: 'exam', md: 'Entrance questions ask series wavelengths, limits, ratios of wavelengths and the Z² scaling for hydrogen-like ions. None of this is examined by CBSE, where line spectra are qualitative only.' },
    ],
  },
];
