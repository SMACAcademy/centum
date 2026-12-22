import type { ChapterPack, ExamTag, Figure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XII-13 (plan 2D Task 4): 3–6 teaching blocks per concept, each with an exam note; the board derivations
 * (nuclear density, binding energy, energy from fission) as storyboards with marks on every step; the binding-energy
 * curve and the nucleon-pair potential-energy graph as figures. Radioactivity (13.6) and controlled fusion (13.7.3)
 * are taught for the entrance exams, with entrance-only checks. Original wording (ADR 0005); facts checked against the
 * 2026-27 reprint, whose wording, examples and figures are not used. Helium is `\text{He}` in TeX like any symbol (the
 * harness's pronoun rule reads prose only: examiner ruling R2-01).
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
const NCERT_ONLY: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>;
const check = (k: number, conceptId: string, q: CheckBody, exams: ExamTag[] = CBSE): { type: 'check'; question: McqQuestion } => ({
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
    conventions: [],
    ...q,
    // The first listed mistake is the key one.
    errors: q.errors.map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
  },
});

const LAB = `${CH}.lab.nucleus`;

/** The curve of binding energy per nucleon, with the peak and the two regions named. */
export const BINDING_CURVE: Figure = {
  type: 'curve',
  scene: 'binding-energy',
  params: { xMax: 240 },
  labels: { x: 'A', y: 'Eb/A (MeV)', O: 'O', peak: 'peak near A = 56', fusion: 'fusion', fission: 'fission' },
  ariaSummary: 'Binding energy per nucleon against mass number: a steep rise for the lightest nuclei, a broad maximum near A = 56, then a slow fall to the heaviest; the light end is marked fusion and the heavy end fission.',
};

/** The potential energy of a pair of nucleons against their separation. */
export const PAIR_POTENTIAL: Figure = {
  type: 'curve',
  scene: 'nuclear-potential',
  params: { r0: 0.8, depth: 100, xMax: 3 },
  labels: { x: 'r (fm)', y: 'U (MeV)', O: 'O', r0: 'r₀', repulsive: 'repulsive', attractive: 'attractive' },
  ariaSummary: 'Potential energy of two nucleons against their separation: very large and positive at small separation, falling to a minimum at r₀, then rising towards zero within a few femtometres.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'composition',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.nucleus`, mode: 'size' },
      {
        type: 'text',
        md: 'Nearly all of an atom’s mass sits in its tiny nucleus, made of **protons** and **neutrons** (together, **nucleons**). Nuclear masses are measured in the **atomic mass unit**, one twelfth of the mass of a carbon-12 atom: $$1\\ \\text{u} = 1.660539\\times10^{-27}\\ \\text{kg}$$ On this scale a proton is 1.00727 u, a neutron 1.00866 u and an electron only 0.00055 u. Atomic masses of elements are not whole numbers of u because most elements are mixtures of **isotopes**.\n\nA nucleus is described by its **atomic number** $Z$ (protons), **neutron number** $N$ and **mass number** $A = Z + N$, and written $^{A}_{Z}\\text{X}$.',
      },
      {
        type: 'table',
        caption: 'Families of nuclides',
        head: ['Name', 'What is the same', 'Example'],
        rows: [
          ['Isotopes', 'Z (same element, different N)', '$^{12}_{6}\\text{C}$ and $^{13}_{6}\\text{C}$'],
          ['Isobars', 'A', '$^{14}_{6}\\text{C}$ and $^{14}_{7}\\text{N}$'],
          ['Isotones', 'N', '$^{13}_{6}\\text{C}$ and $^{14}_{7}\\text{N}$ (N = 7)'],
        ],
      },
      {
        type: 'why',
        md: 'Why was the **neutron** found so late (1932)? It has no charge, so it leaves no track and is not turned by fields. It showed itself when beryllium bombarded with alpha particles gave out a neutral radiation that knocked protons out of paraffin. A photon could not have given the protons that much energy; a neutral particle of about the proton’s mass could. A free neutron is unstable (mean life about 1000 s), but inside a nucleus it is stable.',
      },
      check(1, 'composition', {
        prompt: 'Which pair are isotones?',
        options: [
          { id: 'a', text: '$^{13}_{6}\\text{C}$ and $^{14}_{7}\\text{N}$' },
          { id: 'b', text: '$^{12}_{6}\\text{C}$ and $^{13}_{6}\\text{C}$' },
          { id: 'c', text: '$^{14}_{6}\\text{C}$ and $^{14}_{7}\\text{N}$' },
          { id: 'd', text: '$^{12}_{6}\\text{C}$ and $^{14}_{7}\\text{N}$' },
        ],
        answer: 'a',
        hints: ['Find N = A − Z for each.'],
        working: [{ title: 'Neutrons', text: 'Carbon-13: N = 7. Nitrogen-14: N = 7. Same N: isotones.' }],
        explanation: 'Isotopes share Z, isobars share A, isotones share N.',
        errors: [
          { value: 'b', mistake: 'Chose isotopes', why: 'These share Z, not N.', misconceptionId: 'isotope-same-a' },
          { value: 'c', mistake: 'Chose isobars', why: 'These share A; their N values are 8 and 7.', misconceptionId: 'isobar-same-z' },
          { value: 'd', mistake: 'Chose a pair that shares nothing', why: 'N = 6 and N = 7.', misconceptionId: 'isotone-same-a' },
        ],
      }),
      { type: 'exam', md: 'Define the atomic mass unit (1/12 of the mass of a carbon-12 atom) and give $Z$, $N$ and $A$ for a nuclide. One-mark questions ask you to tell isotopes, isobars and isotones apart: say which number is the same.' },
    ],
  },
  {
    conceptId: 'nuclear-size',
    blocks: [
      {
        type: 'text',
        md: 'Scattering experiments show that the radius of a nucleus grows with its nucleon count $A$ as $$R = R_0A^{1/3},\\qquad R_0 = 1.2\\ \\text{fm} = 1.2\\times10^{-15}\\ \\text{m}$$ So the **volume** $\\tfrac{4}{3}\\pi R^3$ is proportional to $A$: every nucleon takes up about the same room, like marbles packed in a bag. Nuclei are about $10^4$ times smaller than atoms.',
      },
      {
        type: 'storyboard',
        id: 'sb-nuclear-density',
        title: 'Why every nucleus has the same density',
        steps: [
          { md: 'Mass of a nucleus of mass number $A$: about $m = A\\,m_u$, where $m_u$ is the mass of one nucleon (about 1 u).', changed: ['m'], marks: 0.5 },
          { md: 'Radius: $R = R_0A^{1/3}$.', changed: ['R'], marks: 0.5 },
          { md: 'Volume: $V = \\tfrac{4}{3}\\pi R^3 = \\tfrac{4}{3}\\pi R_0^3A$.', changed: ['V'], marks: 0.5 },
          { md: 'Density: $\\rho = \\dfrac{m}{V} = \\dfrac{A\\,m_u}{\\tfrac{4}{3}\\pi R_0^3A} = \\dfrac{3m_u}{4\\pi R_0^3}$: $A$ cancels, so $\\rho$ is the same for all nuclei.', changed: ['ρ'], marks: 0.5 },
          { md: 'Value: $\\rho \\approx \\dfrac{3\\times1.66\\times10^{-27}}{4\\pi(1.2\\times10^{-15})^3} \\approx 2.3\\times10^{17}$ kg/m³, about $10^{14}$ times the density of water.', changed: ['ρ'], marks: 1 },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'size' },
      check(2, 'nuclear-size', {
        prompt: 'Nucleus Y has 27 times as many nucleons as nucleus X. How do their radii and densities compare?',
        options: [
          { id: 'a', text: 'Y has 3 times the radius and the same density' },
          { id: 'b', text: 'Y has 27 times the radius and the same density' },
          { id: 'c', text: 'Y has 3 times the radius and 27 times the density' },
          { id: 'd', text: 'Y has 9 times the radius and one third of the density' },
        ],
        answer: 'a',
        hints: ['R ∝ A^(1/3); and ρ?'],
        working: [{ title: 'Ratios', text: '$R_Y/R_X = 27^{1/3} = 3$. Density does not depend on A.' }],
        explanation: 'The volume grows as A, exactly as the mass does.',
        errors: [
          { value: 'b', mistake: 'Took R proportional to A', why: 'R grows as the cube root of A.', misconceptionId: 'radius-proportional-a' },
          { value: 'c', mistake: 'Let the density grow with A', why: 'Mass and volume both grow as A.', misconceptionId: 'density-grows-a' },
          { value: 'd', mistake: 'Took R proportional to A^(2/3)', why: 'The power is 1/3.', misconceptionId: 'ratio-not-cube-rooted' },
        ],
      }),
      { type: 'exam', md: 'The density proof is a favourite 2- or 3-mark question: write $m = Am_u$, $V = \\tfrac{4}{3}\\pi R_0^3A$, cancel $A$, and give the value (about $2.3\\times10^{17}$ kg/m³). In numericals convert fm to m ($10^{-15}$) and u to kg before dividing.' },
    ],
  },
  {
    conceptId: 'mass-energy',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.nucleus`, mode: 'binding' },
      {
        type: 'text',
        md: 'Einstein showed that mass is a form of energy: $$E = mc^2$$ Because $c^2 = 9\\times10^{16}$ m²/s², a tiny mass is a huge energy: one milligram would be $9\\times10^{10}$ J. In every reaction, chemical or nuclear, it is the **total energy, rest-mass energy included**, that is conserved. Chemical changes alter the mass by far too little to measure; nuclear changes alter it by about a thousandth of a per cent or more, which is easily measured.',
      },
      {
        type: 'example',
        title: 'The energy of 1 u',
        md: 'Take $1\\ \\text{u} = 1.660539\\times10^{-27}$ kg, $c = 2.9979\\times10^{8}$ m/s and 1 MeV $= 1.602\\times10^{-13}$ J.\n\n$E = mc^2 = 1.660539\\times10^{-27}\\times(2.9979\\times10^{8})^2$ J $= 1.4924\\times10^{-10}$ J.\n\nIn MeV: $1.4924\\times10^{-10}/1.602\\times10^{-13} \\approx 931.5$ MeV. So $$1\\ \\text{u} = 931.5\\ \\text{MeV}/c^2$$ and any mass difference in u becomes an energy in MeV by multiplying by 931.5.',
      },
      check(3, 'mass-energy', {
        prompt: 'A nuclear reaction loses 0.002 u of mass. About how much energy is released? (1 u = 931.5 MeV/c²)',
        options: [
          { id: 'a', text: 'About 1.9 MeV' },
          { id: 'b', text: 'About 0.002 MeV' },
          { id: 'c', text: 'About 2.1 × 10⁻⁶ MeV' },
          { id: 'd', text: 'Nothing: mass is conserved' },
        ],
        answer: 'a',
        hints: ['Multiply the mass in u by 931.5 MeV.'],
        working: [{ title: 'Energy', text: '$0.002\\times931.5 = 1.86$ MeV.' }],
        explanation: 'Lost mass reappears as energy.',
        errors: [
          { value: 'b', mistake: 'Left out the 931.5', why: 'Each u is 931.5 MeV.', misconceptionId: 'u-as-mev' },
          { value: 'c', mistake: 'Divided by 931.5', why: 'Multiply: 1 u = 931.5 MeV.', misconceptionId: 'mev-divided' },
          { value: 'd', mistake: 'Took rest mass to be conserved', why: 'Only total energy, rest-mass energy included, is conserved.', misconceptionId: 'mass-conserved-separately' },
        ],
      }),
      { type: 'exam', md: 'State $E = mc^2$ and that 1 u is equivalent to 931.5 MeV. With the mass in kg and $c = 3\\times10^8$ m/s you get joules; with the mass in u and 931.5 you get MeV. Write which you are using.' },
    ],
  },
  {
    conceptId: 'mass-defect',
    blocks: [
      {
        type: 'text',
        md: 'Weigh a nucleus and weigh its protons and neutrons apart: the nucleus is **lighter**. The difference is the **mass defect** $$\\Delta M = [Zm_p + (A - Z)m_n] - M$$ It is the mass equivalent of the energy given out when the nucleons came together. The same energy must be supplied to pull the nucleus apart again: the **binding energy** $$E_b = \\Delta M\\,c^2$$ The binding energy **per nucleon**, $E_{bn} = E_b/A$, measures how tightly each nucleon is held.\n\nTables give **atomic** masses, which include $Z$ electrons. Using $m(^1\\text{H})$ (a proton plus an electron) in place of $m_p$ makes the electron masses cancel.',
      },
      {
        type: 'storyboard',
        id: 'sb-binding-energy',
        title: 'Binding energy of aluminium-27, step by step',
        steps: [
          { md: 'Count: $^{27}_{13}\\text{Al}$ has $Z = 13$ protons and $N = 14$ neutrons. Atomic mass $M = 26.981538$ u.', changed: ['Z', 'N'], marks: 0.5 },
          { md: 'Mass of the parts: $13\\times1.007825 + 14\\times1.008665 = 13.101725 + 14.12131 = 27.223035$ u.', changed: ['parts'], marks: 0.5 },
          { md: 'Mass defect: $\\Delta M = 27.223035 - 26.981538 = 0.241497$ u.', changed: ['ΔM'], marks: 1 },
          { md: 'Binding energy: $E_b = 0.241497\\times931.5 = 224.95$ MeV.', changed: ['E_b'], marks: 1 },
          { md: 'Per nucleon: $E_{bn} = 224.95/27 = 8.33$ MeV.', changed: ['E_bn'], marks: 1 },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'binding' },
      check(4, 'mass-defect', {
        prompt: 'Which statement about the binding energy of a nucleus is right?',
        options: [
          { id: 'a', text: 'It is the energy needed to separate the nucleus into its free protons and neutrons' },
          { id: 'b', text: 'It is energy stored in the nucleus that it gives out when it is formed and keeps' },
          { id: 'c', text: 'It is the energy holding the electrons in their orbits' },
          { id: 'd', text: 'It is largest per nucleon for the heaviest nuclei' },
        ],
        answer: 'a',
        hints: ['What must be supplied to pull the nucleus apart?'],
        working: [{ title: 'Meaning', text: 'The nucleus is lighter than its parts by ΔM; ΔMc² must be supplied to free them.' }],
        explanation: 'The energy was given out when the nucleus formed; that is why the nucleus is lighter.',
        errors: [
          { value: 'b', mistake: 'Thought the nucleus holds the binding energy', why: 'It is energy the nucleus lacks, compared with its free parts.', misconceptionId: 'binding-is-energy-held' },
          { value: 'c', mistake: 'Mixed it up with the electrons’ binding', why: 'Nuclear binding energy concerns the nucleons.', misconceptionId: 'binding-electrons' },
          { value: 'd', mistake: 'Took the largest nucleus as the most tightly bound', why: 'Per nucleon, the peak is near A = 56.', misconceptionId: 'most-total-most-stable' },
        ],
      }),
      { type: 'exam', md: 'The board numerical (3 marks) gives the masses and 1 u = 931.5 MeV/c²: one mark for the mass defect, one for the binding energy, one for the energy per nucleon. Write the formula, substitute with units, and check that $\\Delta M$ comes out positive. Use $m(^1\\text{H})$ with atomic masses and $m_p$ with a nucleus’s own mass.' },
    ],
  },
  {
    conceptId: 'binding-curve',
    blocks: [
      {
        type: 'text',
        md: 'Plot $E_{bn}$ against $A$ for all stable nuclei and a striking shape appears. It rises steeply for the lightest nuclei, is **nearly flat at about 8 MeV** for $30 < A < 170$, reaches a **maximum of about 8.75 MeV near $A = 56$** (iron), and falls slowly to about 7.6 MeV at $A = 238$. Helium-4, carbon-12 and oxygen-16 stand out above their neighbours.',
      },
      { type: 'figure', figure: BINDING_CURVE },
      {
        type: 'steps',
        title: 'What the curve tells us',
        steps: [
          { title: 'Short range', md: 'The flat middle means each nucleon binds only to its few nearest neighbours: the nuclear force **saturates**. A long-range force would make $E_{bn}$ grow with $A$.' },
          { title: 'Fission', md: 'A heavy nucleus ($A \\approx 236$) splitting into two middle-mass nuclei moves its nucleons from about 7.6 to about 8.4 MeV each: energy is released.' },
          { title: 'Fusion', md: 'Two very light nuclei joining move their nucleons up the steep left side: energy is released.' },
          { title: 'The peak', md: 'Near $A = 56$ the nucleons are most tightly bound, so neither splitting nor joining can release more energy.' },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'curve' },
      check(5, 'binding-curve', {
        prompt: 'Why can both the splitting of a very heavy nucleus and the joining of two very light nuclei release energy?',
        options: [
          { id: 'a', text: 'In both, the nucleons end up nearer the peak of the curve, more tightly bound' },
          { id: 'b', text: 'In both, the total number of nucleons falls' },
          { id: 'c', text: 'Heavy nuclei are more tightly bound than middle ones, and light ones even more' },
          { id: 'd', text: 'The curve rises all the way to uranium' },
        ],
        answer: 'a',
        hints: ['Where is E_bn largest?'],
        working: [{ title: 'Curve', text: 'E_bn peaks in the middle, so moving from either end towards A ≈ 56 raises the binding of every nucleon.' }],
        explanation: 'The extra binding energy is released, and the products are lighter by E/c².',
        errors: [
          { value: 'b', mistake: 'Thought nucleons are destroyed', why: 'The nucleon number is the same before and after.', misconceptionId: 'nucleons-destroyed' },
          { value: 'c', mistake: 'Read the curve the wrong way', why: 'Middle-mass nuclei are the most tightly bound.', misconceptionId: 'peak-at-uranium' },
          { value: 'd', mistake: 'Thought the curve rises forever', why: 'It peaks near A = 56 and then falls.', misconceptionId: 'curve-rises-forever' },
        ],
      }),
      { type: 'exam', md: 'Sketch the curve with the axes labelled, the peak near $A = 56$ (about 8.75 MeV), the flat region and the value at $A = 238$ (about 7.6 MeV). Two conclusions earn marks: the flat region shows saturation (short range); the shape explains why fission of heavy and fusion of light nuclei release energy.' },
    ],
  },
  {
    conceptId: 'nuclear-force',
    blocks: [
      {
        type: 'text',
        md: 'Protons in a nucleus repel one another strongly, yet the nucleus holds together. A third force, the **nuclear force**, does it. Its main properties:\n\n- It is **much stronger** than the Coulomb force at nuclear distances.\n- It has a **short range**: it falls to zero beyond a few femtometres, so a nucleon feels only its nearest neighbours (saturation).\n- It is **charge independent**: about the same between two neutrons, two protons or a neutron and a proton.\n- There is no simple formula for it, unlike Coulomb’s law.',
      },
      { type: 'figure', figure: PAIR_POTENTIAL },
      {
        type: 'why',
        md: 'Read the graph from right to left. Far apart, the energy is zero: no force. As the nucleons approach, the energy falls: the force is **attractive** for $r > r_0$. It reaches a **minimum at $r_0 \\approx 0.8$ fm**, where the force is zero. Closer than $r_0$ the energy rises steeply: a strong **repulsion** that keeps the nucleons from being squeezed together. The force is the negative slope of this curve.',
      },
      check(6, 'nuclear-force', {
        prompt: 'Two nucleons are 0.5 fm apart, closer than the separation at which their potential energy is least (about 0.8 fm). What force do they exert on each other?',
        figure: PAIR_POTENTIAL,
        options: [
          { id: 'a', text: 'A strong repulsion' },
          { id: 'b', text: 'A strong attraction' },
          { id: 'c', text: 'No force: the nuclear force acts only at 0.8 fm' },
          { id: 'd', text: 'Only the Coulomb force, if both are protons' },
        ],
        answer: 'a',
        hints: ['Which way does the curve slope for r < r₀?'],
        working: [{ title: 'Slope', text: 'For r < r₀ the energy falls as r grows, so the force pushes the nucleons apart.' }],
        explanation: 'Beyond r₀ the force attracts; inside r₀ it repels.',
        errors: [
          { value: 'b', mistake: 'Took the nuclear force as always attractive', why: 'Inside r₀ it is strongly repulsive.', misconceptionId: 'nuclear-force-always-attractive' },
          { value: 'c', mistake: 'Read the minimum as the only place with a force', why: 'At the minimum the force is zero; elsewhere it is not.', misconceptionId: 'pe-min-is-zero-force' },
          { value: 'd', mistake: 'Ignored the nuclear force', why: 'At 0.5 fm the nuclear force far outweighs the Coulomb force.', misconceptionId: 'nuclear-force-weaker' },
        ],
      }),
      { type: 'exam', md: 'Draw the potential energy of a pair of nucleons against their separation: label the axes, mark $r_0 \\approx 0.8$ fm at the minimum, and label the repulsive ($r < r_0$) and attractive ($r > r_0$) parts. Then state two properties of the nuclear force (short range, charge independence, much stronger than Coulomb). This graph is asked in the board exam.' },
    ],
  },
  {
    conceptId: 'radioactivity',
    blocks: [
      {
        type: 'text',
        md: '**For JEE and NEET; not in the CBSE 2026-27 theory syllabus.** Some nuclei are unstable and change on their own, giving out radiation; this was discovered by Becquerel in 1896. There are three kinds:\n\n- **α decay**: a helium-4 nucleus leaves, so $A$ falls by 4 and $Z$ by 2.\n- **β decay**: an electron (β⁻, $Z$ rises by 1) or a positron (β⁺, $Z$ falls by 1) leaves; $A$ does not change. The electron is made in the nucleus as a neutron turns into a proton.\n- **γ decay**: a nucleus in an excited state gives out a high-energy photon; $A$ and $Z$ do not change.',
      },
      {
        type: 'example',
        title: 'Balancing a decay',
        md: 'Polonium-210 gives out an α particle: $$^{210}_{84}\\text{Po} \\to\\ ^{206}_{82}\\text{Pb} +\\ ^{4}_{2}\\text{He}$$ Top numbers: $210 = 206 + 4$. Bottom numbers: $84 = 82 + 2$. Both balance.',
      },
      check(7, 'radioactivity', {
        prompt: 'Phosphorus-32 ($Z = 15$) undergoes β⁻ decay. What are Z and A of the product?',
        options: [
          { id: 'a', text: 'Z = 16, A = 32' },
          { id: 'b', text: 'Z = 14, A = 32' },
          { id: 'c', text: 'Z = 16, A = 31' },
          { id: 'd', text: 'Z = 13, A = 28' },
        ],
        answer: 'a',
        hints: ['A neutron becomes a proton; an electron leaves.'],
        working: [{ title: 'Balance', text: 'Charge: 15 = Z − 1, so Z = 16. A: unchanged, 32.' }],
        explanation: 'β⁻ decay raises Z by 1 and leaves A alone.',
        errors: [
          { value: 'b', mistake: 'Lowered Z', why: 'An electron leaving raises the nuclear charge.', misconceptionId: 'beta-lowers-z' },
          { value: 'c', mistake: 'Lowered A', why: 'The electron carries no nucleons.', misconceptionId: 'beta-changes-a' },
          { value: 'd', mistake: 'Treated it as α decay', why: 'That is the rule for an α particle, not an electron.', misconceptionId: 'alpha-a-minus-2' },
        ],
      }, NCERT_ONLY),
      { type: 'exam', md: 'Entrance papers ask for the product of a decay or a chain of decays: balance the top numbers ($A$) and the bottom numbers ($Z$), with α = $^{4}_{2}\\text{He}$, β⁻ = $^{0}_{-1}\\text{e}$, β⁺ = $^{0}_{+1}\\text{e}$. The CBSE board does not examine this section in 2026-27.' },
    ],
  },
  {
    conceptId: 'q-value',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.nucleus`, mode: 'curve' },
      {
        type: 'text',
        md: 'In a nuclear reaction the numbers of protons and neutrons are the same on both sides, so $Z$ and $A$ balance. The rest masses do not: the difference becomes energy. The **Q-value** is $$Q = (\\Sigma m_{\\text{initial}} - \\Sigma m_{\\text{final}})\\,c^2$$ If $Q > 0$ the products are lighter and energy is released (**exothermic**). If $Q < 0$ energy must be supplied (**endothermic**). Atomic masses may be used throughout, because the electrons balance when $Z$ does.',
      },
      {
        type: 'example',
        title: 'Lithium-7 struck by a proton',
        md: '$$^{7}_{3}\\text{Li} +\\ ^{1}_{1}\\text{H} \\to 2\\,^{4}_{2}\\text{He}$$ Atomic masses: lithium-7 7.016003 u, hydrogen-1 1.007825 u, helium-4 4.002603 u.\n\nBefore: $7.016003 + 1.007825 = 8.023828$ u. After: $2\\times4.002603 = 8.005206$ u.\n\n$Q = (8.023828 - 8.005206)\\times931.5 = 0.018622\\times931.5 = 17.35$ MeV, released as the kinetic energy of the two alpha particles.',
      },
      check(8, 'q-value', {
        prompt: 'In a nuclear reaction the products have more rest mass than the particles that went in. What follows?',
        options: [
          { id: 'a', text: 'Q is negative: energy must be supplied for the reaction to happen' },
          { id: 'b', text: 'Q is positive: energy is released' },
          { id: 'c', text: 'The reaction is impossible, because mass must be conserved' },
          { id: 'd', text: 'Q is zero, because the nucleon number is conserved' },
        ],
        answer: 'a',
        hints: ['Q = (initial − final) c².'],
        working: [{ title: 'Sign', text: 'Initial mass < final mass, so Q < 0.' }],
        explanation: 'The incoming particles must bring at least |Q| of kinetic energy.',
        errors: [
          { value: 'b', mistake: 'Flipped the sign of Q', why: 'Energy is released only when mass is lost.', misconceptionId: 'endothermic-releases' },
          { value: 'c', mistake: 'Took rest mass to be conserved', why: 'Energy, rest-mass energy included, is conserved; rest mass alone is not.', misconceptionId: 'rest-mass-conserved' },
          { value: 'd', mistake: 'Confused nucleon number with mass', why: 'Same nucleons, different binding, different mass.', misconceptionId: 'nucleons-fix-mass' },
        ],
      }),
      { type: 'exam', md: 'Write $Q = (\\Sigma m_i - \\Sigma m_f)\\times931.5$ MeV, add up each side carefully (count every neutron), and give the sign with a word: “energy released” or “energy absorbed”. Check that $A$ and $Z$ balance before you start.' },
    ],
  },
  {
    conceptId: 'fission',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.nucleus`, mode: 'curve' },
      {
        type: 'text',
        md: 'A slow neutron absorbed by uranium-235 makes an unstable uranium-236 nucleus, which splits into two middle-mass fragments and two or three neutrons, for example $$^{1}_{0}\\text{n} +\\ ^{235}_{92}\\text{U} \\to\\ ^{141}_{56}\\text{Ba} +\\ ^{92}_{36}\\text{Kr} + 3\\,^{1}_{0}\\text{n}$$ Many pairs of fragments are possible, and they are not usually equal. Each fission releases about **200 MeV**, most of it as the kinetic energy of the fragments; the fragments are radioactive and give out more energy as they decay. The freed neutrons can cause more fissions: the basis of nuclear reactors (controlled) and of the atom bomb (uncontrolled).',
      },
      {
        type: 'storyboard',
        id: 'sb-fission-energy',
        title: 'Estimating the energy of one fission from the curve',
        steps: [
          { md: 'Parent: about 236 nucleons bound at about 7.6 MeV each: total binding $\\approx 236\\times7.6 = 1794$ MeV.', changed: ['E_before'], marks: 1 },
          { md: 'Fragments: middle-mass nuclei, bound at about 8.4 MeV each. Take about 233 nucleons in them (a few neutrons are freed): $233\\times8.4 = 1957$ MeV.', changed: ['E_after'], marks: 1 },
          { md: 'Energy released = gain in binding energy $\\approx 1957 - 1794 \\approx 160$ MeV, the same order as the measured 200 MeV.', changed: ['Q'], marks: 1 },
        ],
      },
      check(9, 'fission', {
        prompt: 'About how much energy does one fission of uranium-235 release, compared with burning one carbon atom (a few eV)?',
        options: [
          { id: 'a', text: 'About 200 MeV: some ten million times more' },
          { id: 'b', text: 'About 200 eV: about a hundred times more' },
          { id: 'c', text: 'About 2 MeV: about the same order' },
          { id: 'd', text: 'About 200 keV: about ten times more' },
        ],
        answer: 'a',
        hints: ['Nuclear energies are MeV per nucleus.'],
        working: [{ title: 'Scale', text: '200 MeV ÷ a few eV ≈ 10⁷ to 10⁸.' }],
        explanation: 'That is why a few kilograms of uranium replace thousands of tonnes of coal.',
        errors: [
          { value: 'b', mistake: 'Used chemical-scale energies', why: 'Nuclear energies are MeV per nucleus.', misconceptionId: 'fission-energy-small' },
          { value: 'c', mistake: 'Underestimated by a hundred', why: 'About 0.2 u of mass is lost: 0.2 × 931.5 ≈ 190 MeV.', misconceptionId: 'fission-energy-small' },
          { value: 'd', mistake: 'Underestimated by a thousand', why: 'It is about 200 MeV.', misconceptionId: 'fission-energy-small' },
        ],
      }),
      { type: 'exam', md: 'Write a balanced fission equation, state that about 200 MeV is released per fission, and explain it from the binding-energy curve: the fragments are more tightly bound per nucleon than uranium. In numericals, include every neutron on both sides.' },
    ],
  },
  {
    conceptId: 'fusion',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.nucleus`, mode: 'curve' },
      {
        type: 'text',
        md: 'When two light nuclei join to make a heavier one, the product is more tightly bound and energy is released: **nuclear fusion**. But the nuclei repel each other: two protons must overcome a Coulomb barrier of about 400 keV to come within range of the nuclear force. Heating the gas to millions of kelvin gives enough nuclei enough energy; this is **thermonuclear fusion**.\n\nIn the Sun’s core, at about $1.5\\times10^7$ K, the **proton–proton cycle** turns four protons into one helium-4 nucleus, releasing 26.7 MeV in all. The average particle there has far less than the barrier energy: only the fastest few in the spread of energies fuse, and that is enough.',
      },
      {
        type: 'table',
        caption: 'Fusion in the Sun and in older stars',
        head: ['Stage', 'Where', 'What happens'],
        rows: [
          ['Hydrogen burning', 'Core of the Sun now, about $1.5\\times10^7$ K', 'Four hydrogen atoms → one helium-4 atom, by way of 2 positrons (which annihilate) and 2 neutrinos: 26.7 MeV in all'],
          ['Helium burning', 'Core of an old star, about $10^8$ K', 'Helium fuses to carbon'],
          ['Limit', 'Near the peak of the curve', 'No fusion beyond iron releases energy'],
        ],
      },
      check(10, 'fusion', {
        prompt: 'Why does fusion need temperatures of millions of kelvin?',
        options: [
          { id: 'a', text: 'The nuclei repel each other, so they need large kinetic energies to get close enough for the nuclear force to act' },
          { id: 'b', text: 'The nuclear force is weak, so heat must add to it' },
          { id: 'c', text: 'Heat breaks the nuclei into protons first' },
          { id: 'd', text: 'Fusion is a chemical burning that needs a flame' },
        ],
        answer: 'a',
        hints: ['Both nuclei are positive.'],
        working: [{ title: 'Barrier', text: 'The Coulomb repulsion keeps them apart unless they are moving very fast.' }],
        explanation: 'High temperature means high average kinetic energy, and a tail of faster nuclei.',
        errors: [
          { value: 'b', mistake: 'Called the nuclear force weak', why: 'It is very strong, but only at short range.', misconceptionId: 'fusion-easy' },
          { value: 'c', mistake: 'Thought heat splits the nuclei', why: 'Heat gives the nuclei speed to meet, not to split.', misconceptionId: 'heat-splits-nuclei' },
          { value: 'd', mistake: 'Called it chemical burning', why: 'Fusion is a nuclear change: MeV, not eV.', misconceptionId: 'sun-burns-chemically' },
        ],
      }),
      { type: 'exam', md: 'A 3-mark answer: define fusion; explain why it needs a very high temperature (Coulomb barrier); state that the Sun shines by fusing hydrogen into helium (26.7 MeV for each helium nucleus). Use the binding-energy curve to explain why fusion of light nuclei releases energy.' },
    ],
  },
  {
    conceptId: 'controlled-fusion',
    blocks: [
      {
        type: 'text',
        md: '**For JEE and NEET; not in the CBSE 2026-27 theory syllabus.** A fusion power station would use light, plentiful fuel and leave little long-lived waste. The difficulty is the temperature: the fuel must be heated to about $10^8$ K, where it is a **plasma** of bare nuclei and electrons, and held together long enough to fuse. No material wall can touch such a plasma, so it is held by magnetic fields. Several countries, India among them, are developing such reactors; none yet produces power commercially.',
      },
      {
        type: 'why',
        md: 'Why not simply copy the Sun? The Sun holds its plasma by its own enormous gravity, and burns slowly over billions of years. On Earth the plasma must be confined by fields and heated far hotter than the Sun’s core to make fusion fast enough to be useful.',
      },
      check(11, 'controlled-fusion', {
        prompt: 'Why is the fuel in a fusion reactor held by magnetic fields rather than in a container?',
        options: [
          { id: 'a', text: 'At about 10⁸ K any material wall would cool the fuel and be destroyed' },
          { id: 'b', text: 'The fuel is made of neutral atoms that fields hold best' },
          { id: 'c', text: 'Containers absorb the neutrons that cause fusion' },
          { id: 'd', text: 'Fusion reactors already run inside steel vessels; fields only steer the beam' },
        ],
        answer: 'a',
        hints: ['How hot is the fuel?'],
        working: [{ title: 'Confinement', text: 'At 10⁸ K the fuel is a plasma of charged particles; fields can hold charged particles, walls cannot survive.' }],
        explanation: 'A plasma is charged, which is why fields can hold it.',
        errors: [
          { value: 'b', mistake: 'Thought the fuel stays as neutral atoms', why: 'At that temperature the atoms are fully ionised.', misconceptionId: 'plasma-neutral-atoms' },
          { value: 'c', mistake: 'Took fusion to be driven by neutrons', why: 'Fusion needs fast nuclei, not neutrons.', misconceptionId: 'fusion-chain-reaction' },
          { value: 'd', mistake: 'Thought working fusion power stations exist', why: 'They are still being developed.', misconceptionId: 'fusion-reactors-working' },
        ],
      }, NCERT_ONLY),
      { type: 'exam', md: 'Entrance papers may ask why controlled fusion is hard: the temperature (about $10^8$ K), the plasma state and confinement by fields. The CBSE board does not examine this section in 2026-27.' },
    ],
  },
];
