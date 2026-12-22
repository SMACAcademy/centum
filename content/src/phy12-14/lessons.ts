import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XII-14 (plan 2D Task 4): 3–6 teaching blocks per concept, each with an exam note, and the two rectifier
 * workings as storyboards with marks on every step. Original wording (ADR 0005); facts checked against the 2026-27
 * reprint, whose wording, examples and figures are not used. Energy bands stay qualitative, and no device beyond the
 * junction diode appears.
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const check = (k: number, conceptId: string, q: CheckBody, exams: ExamTag[] = ['cbse12', 'jee-main', 'neet']): { type: 'check'; question: McqQuestion } => ({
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

const LAB = `${CH}.lab.semiconductor`;

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'classification',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.semiconductor`, mode: 'bands' },
      {
        type: 'text',
        md: 'Every electronic gadget you own, from a phone charger to a calculator, works because of a handful of materials that are neither good conductors nor good insulators. Sorting solids by their **resistivity** $\\rho$ gives three groups:\n- **Metals** conduct very well: $\\rho \\approx 10^{-2}$ to $10^{-8}\\ \\Omega$ m.\n- **Semiconductors** sit in between: $\\rho \\approx 10^{-5}$ to $10^{6}\\ \\Omega$ m.\n- **Insulators** hardly conduct: $\\rho \\approx 10^{11}$ to $10^{19}\\ \\Omega$ m.\n\nSemiconductors come as **elements** (silicon Si and germanium Ge), **inorganic compounds** (CdS, GaAs, CdSe, InP and others) and **organic** materials, small molecules such as anthracene and some polymers.',
      },
      {
        type: 'table',
        caption: 'The three groups side by side',
        head: ['', 'Metal', 'Semiconductor', 'Insulator'],
        rows: [
          ['Resistivity (Ω m)', '10⁻² to 10⁻⁸', '10⁻⁵ to 10⁶', '10¹¹ to 10¹⁹'],
          ['Free charge carriers', 'Very many, fixed in number', 'Few; the number can be changed', 'Almost none'],
          ['When warmed, resistance', 'Rises a little', 'Falls, often sharply', 'Stays very high'],
          ['Examples', 'Copper, aluminium', 'Si, Ge, GaAs, CdS', 'Glass, diamond, rubber'],
        ],
      },
      {
        type: 'why',
        md: 'Resistivity alone does not explain why silicon is special. What matters is that the number of carriers in a semiconductor can be **controlled**: by temperature, by adding a trace of another element, or by an applied voltage. A metal’s carriers are fixed in number, and an insulator has almost none to control. The next section explains the difference using energy bands.',
      },
      check(1, 'classification', {
        prompt: 'Which of these is a semiconductor?',
        options: [
          { id: 'a', text: 'Aluminium' },
          { id: 'b', text: 'Diamond' },
          { id: 'c', text: 'Gallium arsenide' },
          { id: 'd', text: 'Glass' },
        ],
        answer: 'c',
        conventions: [],
        hints: ['Semiconductors include compounds as well as the elements silicon and germanium.'],
        working: [{ title: 'Reason', text: 'GaAs is an inorganic compound semiconductor; aluminium is a metal, and diamond and glass are insulators.' }],
        explanation: 'Many compounds are semiconductors, not only silicon and germanium.',
        errors: [
          { value: 'b', mistake: 'Picked diamond because it is carbon, like silicon in its group', why: 'Diamond has a gap of over 5 eV: it is an insulator.', misconceptionId: 'compound-not-semiconductor', key: true },
          { value: 'a', mistake: 'Picked a metal', why: 'Aluminium’s resistivity is that of a metal, about 10⁻⁸ Ω m.', misconceptionId: 'resistivity-order' },
          { value: 'd', mistake: 'Picked an insulator', why: 'Glass has a resistivity above 10¹¹ Ω m.', misconceptionId: 'resistivity-order' },
        ],
      }),
      { type: 'exam', md: 'Quote the three resistivity ranges, name two elemental and two compound semiconductors, and say what happens to a semiconductor’s resistance on heating (it falls). Classification questions are 1-mark MCQs or part of an assertion–reason item.' },
    ],
  },
  {
    conceptId: 'energy-bands',
    blocks: [
      {
        type: 'text',
        md: 'In a single atom an electron can have only certain energies, the **energy levels**. Bring many atoms close together in a crystal and each level spreads out into a **band** of very closely spaced levels, because every electron now feels its neighbours too.\n\nTwo bands decide how a solid conducts:\n- the **valence band**, holding the valence electrons, completely filled at absolute zero;\n- the **conduction band** above it. An electron that reaches it is free to move through the crystal.\n\nThe gap between the top of the valence band and the bottom of the conduction band is the **energy gap** $E_g$. No electron in a perfect crystal can have an energy inside it.',
      },
      {
        type: 'table',
        caption: 'Bands and conduction: a qualitative picture',
        head: ['Solid', 'Band picture', 'Energy gap', 'At room temperature'],
        rows: [
          ['Metal', 'Conduction band partly filled, or overlapping the valence band', 'None', 'Many free electrons: conducts well'],
          ['Insulator', 'Valence band full, conduction band empty', 'Large, above 3 eV (diamond about 5.4 eV)', 'Thermal energy cannot lift electrons across: no conduction'],
          ['Semiconductor', 'Valence band full and conduction band empty at 0 K', 'Small, below 3 eV (Si about 1.1 eV, Ge about 0.7 eV)', 'A few electrons are lifted into the conduction band: conducts a little'],
        ],
      },
      {
        type: 'why',
        md: 'Why do C, Si and Ge, with the same structure of four valence electrons, behave so differently? Their gaps differ: diamond’s is the widest and germanium’s the narrowest, so at room temperature germanium has the most electrons in its conduction band. Tin, below them in the same group, has no gap at all and is a metal. You need this only as a picture: CBSE asks for energy bands **qualitatively**, with no calculations.',
      },
      { type: 'lab', labId: LAB, mode: 'bands' },
      check(2, 'energy-bands', {
        prompt: 'A solid has a completely filled valence band and an empty conduction band separated by a gap of 6 eV. How does it behave at room temperature?',
        options: [
          { id: 'a', text: 'As a metal, because the conduction band is there to be used' },
          { id: 'b', text: 'As a semiconductor, because it has a gap' },
          { id: 'c', text: 'As a conductor, because its valence band is full' },
          { id: 'd', text: 'As an insulator, because thermal energy cannot lift electrons across so wide a gap' },
        ],
        answer: 'd',
        conventions: [],
        hints: ['Compare the gap with 3 eV.'],
        working: [{ title: 'Reason', text: 'A gap above 3 eV is too wide for thermal energy at room temperature: the conduction band stays empty, so the solid is an insulator.' }],
        explanation: 'It is the size of the gap, not merely having one, that decides.',
        errors: [
          { value: 'b', mistake: 'Called every solid with a gap a semiconductor', why: 'Semiconductors have small gaps, below 3 eV; 6 eV is an insulator’s.', misconceptionId: 'gap-size-classification', key: true },
          { value: 'a', mistake: 'Said an empty conduction band conducts', why: 'An empty band has no electrons to move.', misconceptionId: 'gap-in-metal' },
          { value: 'c', mistake: 'Said a full valence band conducts', why: 'In a completely full band no electron can change its state, so there is no net flow.', misconceptionId: 'insulator-no-electrons' },
        ],
      }),
      { type: 'exam', md: 'Draw the three band diagrams side by side (valence band, conduction band, gap or overlap) and label them; state the gap sizes in words (metal: none or overlap; semiconductor: small, below 3 eV; insulator: large, above 3 eV). This is a 2- or 3-mark answer; no calculation is asked.' },
    ],
  },
  {
    conceptId: 'intrinsic',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.semiconductor`, mode: 'bands' },
      {
        type: 'text',
        md: 'Pure silicon or germanium is an **intrinsic** semiconductor. Each atom has four valence electrons and shares one with each of four neighbours, so every atom is held by four **covalent bonds**.\n\nAt absolute zero every electron is locked in a bond and the crystal is an **insulator**. At room temperature a few bonds are broken by thermal energy. Each break frees an electron to wander through the crystal and leaves a vacancy in the bond, called a **hole**. A hole behaves like a carrier with charge $+e$.\n\nBecause the electrons and holes are made in pairs, in an intrinsic semiconductor $$n_e = n_h = n_i$$ where $n_i$ is the **intrinsic carrier concentration**.',
      },
      {
        type: 'steps',
        title: 'How a hole moves',
        steps: [
          { title: 'A vacancy', md: 'A bond at site 1 has lost its electron: there is a hole at site 1.' },
          { title: 'A neighbour jumps', md: 'An electron from a bond at site 2 next door jumps into the vacancy at site 1.' },
          { title: 'The hole has moved', md: 'Now the vacancy is at site 2: the hole has moved from 1 to 2, the opposite way to the bound electron.' },
          { title: 'In a field', md: 'Free electrons drift toward the positive end; holes, passed from bond to bond, drift toward the **negative** end. Both carry current the same way, so the total is $I = I_e + I_h$.' },
        ],
      },
      {
        type: 'why',
        md: 'Electrons and holes are also always meeting and **recombining**: a free electron drops back into a hole. At a steady temperature the rate of pair making equals the rate of recombination, so $n_i$ stays constant. Warm the crystal and more bonds break, so $n_i$ rises and the resistance falls.',
      },
      check(3, 'intrinsic', {
        prompt: 'A field is applied across a piece of pure silicon at room temperature. In which direction do the holes drift?',
        options: [
          { id: 'a', text: 'Toward the positive end, with the free electrons' },
          { id: 'b', text: 'Toward the negative end, opposite to the free electrons' },
          { id: 'c', text: 'They do not drift: holes are fixed vacancies' },
          { id: 'd', text: 'At right angles to the field' },
        ],
        answer: 'b',
        conventions: [],
        hints: ['A hole behaves like a charge of +e.'],
        working: [{ title: 'Reason', text: 'Bound electrons hop into vacancies toward the positive end, so the vacancies move toward the negative end, like positive charges.' }],
        explanation: 'Holes and electrons move opposite ways but carry current the same way.',
        errors: [
          { value: 'a', mistake: 'Moved the holes with the electrons', why: 'A hole moves the opposite way to the electron that fills it.', misconceptionId: 'hole-moves-with-electron', key: true },
          { value: 'c', mistake: 'Thought holes cannot move', why: 'Bound electrons hopping into it move the hole from bond to bond.', misconceptionId: 'current-electrons-only' },
          { value: 'd', mistake: 'Sent the holes sideways', why: 'A +e carrier drifts along the field.', misconceptionId: 'hole-is-particle' },
        ],
      }),
      { type: 'exam', md: 'Draw a two-dimensional sketch of the silicon lattice with one broken bond, mark the free electron and the hole, and state $n_e = n_h = n_i$. Say why pure silicon is an insulator at 0 K. A common 2-mark question.' },
    ],
  },
  {
    conceptId: 'extrinsic',
    blocks: [
      {
        type: 'text',
        md: 'An intrinsic semiconductor has far too few carriers to be useful. Adding a tiny, controlled amount of a suitable impurity, a few parts per million, is called **doping**, and makes an **extrinsic** semiconductor. The impurity atom must be about the size of the host atom, so that it can sit in the lattice without distorting it.\n- A **pentavalent** atom (arsenic As, antimony Sb, phosphorus P) uses four of its five valence electrons in bonds. The fifth is very loosely held (about 0.01 eV in Ge, 0.05 eV in Si) and is freed at room temperature. The impurity **donates** an electron: it is a **donor**, and the crystal is **n-type**.\n- A **trivalent** atom (indium In, boron B, aluminium Al) has only three electrons for four bonds. The gap is filled by an electron from a neighbouring bond, leaving a hole there. The impurity **accepts** an electron: it is an **acceptor**, and the crystal is **p-type**.',
      },
      {
        type: 'table',
        caption: 'n-type and p-type compared',
        head: ['', 'n-type', 'p-type'],
        rows: [
          ['Dopant', 'Pentavalent: As, Sb, P', 'Trivalent: In, B, Al'],
          ['Dopant called', 'Donor', 'Acceptor'],
          ['Majority carriers', 'Electrons', 'Holes'],
          ['Minority carriers', 'Holes', 'Electrons'],
          ['Fixed ion left behind', 'Positive donor ion', 'Negative acceptor ion'],
          ['Net charge of the crystal', 'None', 'None'],
          ['New level in the gap', 'Donor level just below the conduction band', 'Acceptor level just above the valence band'],
        ],
      },
      {
        type: 'text',
        md: 'Doping does not leave the minority carriers alone. The extra majority carriers recombine with many of the minority ones, so in n-type the number of holes falls **below** $n_i$. At a given temperature $$n_e\\,n_h = n_i^2$$ This holds for intrinsic and extrinsic crystals alike, and with it one concentration gives the other.\n\nThe crystal as a whole is **neutral**: every extra electron is matched by a fixed positive donor ion, and every hole by a fixed negative acceptor ion.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A silicon crystal has $n_i = 1.0\\times10^{16}\\ \\text{m}^{-3}$ at room temperature. It is doped with $4.0\\times10^{21}$ donor atoms per m³, each giving one free electron.\n\nMajority carriers: $n_e \\approx 4.0\\times10^{21}\\ \\text{m}^{-3}$ (the thermally made electrons, about $10^{16}$, are negligible beside this).\n\nMinority carriers: $n_h = \\dfrac{n_i^2}{n_e} = \\dfrac{(1.0\\times10^{16})^2}{4.0\\times10^{21}} = 2.5\\times10^{10}\\ \\text{m}^{-3}$.\n\nThe crystal is n-type, with about $10^{11}$ times as many electrons as holes.',
      },
      { type: 'lab', labId: LAB, mode: 'doping' },
      check(4, 'extrinsic', {
        prompt: 'Germanium is doped with arsenic. Which statement is right?',
        options: [
          { id: 'a', text: 'It becomes p-type, because arsenic accepts electrons' },
          { id: 'b', text: 'It carries a net negative charge, because it has extra electrons' },
          { id: 'c', text: 'It becomes n-type and stays electrically neutral' },
          { id: 'd', text: 'Its holes become more numerous than in pure germanium' },
        ],
        answer: 'c',
        conventions: [],
        hints: ['Arsenic has five valence electrons.', 'Count the charge of the donor ions too.'],
        working: [{ title: 'Reason', text: 'Arsenic is pentavalent: a donor, so the crystal is n-type. Each freed electron leaves a positive donor ion, so the crystal stays neutral.' }],
        explanation: 'n-type means the majority carriers are negative, not that the crystal is charged.',
        errors: [
          { value: 'b', mistake: 'Took n-type to mean negatively charged', why: 'Every free electron is balanced by a fixed positive donor ion.', misconceptionId: 'n-type-negative', key: true },
          { value: 'a', mistake: 'Mixed up donors and acceptors', why: 'A pentavalent atom has an electron to spare: it donates.', misconceptionId: 'donor-trivalent' },
          { value: 'd', mistake: 'Thought doping adds holes too', why: 'Extra electrons recombine with holes: n_h falls below n_i.', misconceptionId: 'doping-adds-minority' },
        ],
      }),
      { type: 'exam', md: 'Distinguish n-type from p-type in a table (dopant, valency, majority carrier, ion left behind, level in the gap). Use $n_e n_h = n_i^2$ for a 2- or 3-mark numerical, and say the crystal stays neutral. Draw the lattice with the donor or acceptor atom marked.' },
    ],
  },
  {
    conceptId: 'pn-junction',
    blocks: [
      {
        type: 'text',
        md: 'A **p-n junction** is made inside one crystal: for example a thin p-type wafer has a pentavalent impurity diffused into part of it, turning that part n-type. (Pressing a p-type crystal against an n-type one does not work: the surfaces are far too rough on the atomic scale.)\n\nTwo processes then act at the junction:\n- **Diffusion**: electrons, plentiful on the n side, spread into the p side, and holes spread from p into n. Each crossing carrier leaves behind a fixed ion: positive donor ions on the n side, negative acceptor ions on the p side.\n- **Drift**: the layers of fixed charge set up an electric field from the n side to the p side, which sweeps minority carriers back across.',
      },
      {
        type: 'steps',
        title: 'How the junction settles',
        steps: [
          { title: 'Start', md: 'Diffusion current from p to n (holes one way, electrons the other) is large at first.' },
          { title: 'Ions uncovered', md: 'A layer of + ions builds up on the n side and of − ions on the p side, with no free carriers: the **depletion layer**, about a tenth of a micrometre thick.' },
          { title: 'Field grows', md: 'The field across the layer, from n to p, grows, and so does the drift current it drives the other way.' },
          { title: 'Balance', md: 'When drift equals diffusion there is no net current. The n side is now at a higher potential than the p side by the **barrier potential** $V_0$, which opposes further diffusion of majority carriers.' },
        ],
      },
      {
        type: 'why',
        md: 'The barrier is what makes the junction useful. Carriers still cross in both directions, but the two currents cancel. Anything that changes the barrier upsets the balance, and that is exactly what an external battery does to a diode.',
      },
      { type: 'lab', labId: LAB, mode: 'junction' },
      check(5, 'pn-junction', {
        prompt: 'In an unbiased p-n junction at equilibrium, which statement is right?',
        options: [
          { id: 'a', text: 'The depletion layer is rich in free electrons and holes' },
          { id: 'b', text: 'The field in the depletion layer points from the p side to the n side' },
          { id: 'c', text: 'No carriers cross the junction at all' },
          { id: 'd', text: 'The diffusion current and the drift current are equal and opposite' },
        ],
        answer: 'd',
        conventions: [],
        hints: ['Think about the two processes at the junction.'],
        working: [{ title: 'Reason', text: 'At equilibrium diffusion still goes on, but the drift driven by the junction field cancels it: there is no net current.' }],
        explanation: 'Equilibrium is a balance, not a standstill.',
        errors: [
          { value: 'c', mistake: 'Thought nothing crosses', why: 'Carriers still diffuse and drift; the two currents cancel.', misconceptionId: 'junction-no-current', key: true },
          { value: 'a', mistake: 'Filled the depletion layer with carriers', why: 'It is depleted: only fixed ions are left.', misconceptionId: 'depletion-has-carriers' },
          { value: 'b', mistake: 'Pointed the field the wrong way', why: 'The + ions are on the n side, so the field points from n to p.', misconceptionId: 'field-p-to-n' },
        ],
      }),
      { type: 'exam', md: 'Explain the formation of the depletion layer and the barrier potential, naming diffusion and drift and the charges of the ions on each side; draw the junction with the layer of ions and the direction of the field. A 3-mark answer; the 5-mark version adds forward and reverse bias.' },
    ],
  },
  {
    conceptId: 'diode-bias',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.semiconductor`, mode: 'junction' },
      {
        type: 'text',
        md: 'A **semiconductor diode** is a p-n junction with a metal contact at each end. Its symbol is an arrow from the p side (anode) to the n side (cathode), pointing the way conventional current passes easily.\n\n**Forward bias**: the p side is joined to the positive terminal of a battery. The applied voltage $V$ opposes the barrier, which falls to $V_0 - V$, and the depletion layer becomes thinner. Majority carriers cross in large numbers: holes are injected into the n side and electrons into the p side, where they become minority carriers. Once $V$ approaches the barrier, the current rises steeply: **milliamperes**.\n\n**Reverse bias**: the p side is joined to the negative terminal. The barrier rises to $V_0 + V$ and the depletion layer becomes wider. Majority carriers are held back; only minority carriers that wander near the junction are swept across, giving a **reverse current** of about a **microampere**.',
      },
      {
        type: 'table',
        caption: 'Forward and reverse bias compared',
        head: ['', 'Forward bias', 'Reverse bias'],
        rows: [
          ['Connection', 'p to +, n to −', 'p to −, n to +'],
          ['Barrier height', 'Falls to V₀ − V', 'Rises to V₀ + V'],
          ['Depletion layer', 'Thinner', 'Wider'],
          ['Current carried by', 'Majority carriers (by diffusion)', 'Minority carriers (by drift)'],
          ['Size of current', 'Milliamperes', 'Microamperes'],
          ['Diode behaves like', 'A small resistance', 'A very large resistance'],
        ],
      },
      {
        type: 'figure',
        figure: { type: 'circuit', scene: 'diode-forward', params: {}, labels: { E: 'E', D: 'D', R: 'R', I: 'I' }, ariaSummary: 'A cell E with its positive terminal toward the p side of a diode D, a resistor R, and the current I round the loop: forward bias.' },
      },
      {
        type: 'why',
        md: 'The reverse current hardly changes with the reverse voltage: it is limited by how many minority carriers there are, not by the voltage that sweeps them. At a large enough reverse voltage, the **breakdown voltage**, the reverse current suddenly rises; an ordinary diode carrying that current would overheat and be destroyed, so it must be used below its rated reverse voltage.',
      },
      check(6, 'diode-bias', {
        prompt: 'The reverse bias on a junction diode is raised from 2 V to 8 V, well below breakdown. What happens to the depletion layer and to the reverse current?',
        options: [
          { id: 'a', text: 'The layer widens; the reverse current stays almost the same' },
          { id: 'b', text: 'The layer widens; the reverse current becomes four times as large' },
          { id: 'c', text: 'The layer thins; the reverse current falls' },
          { id: 'd', text: 'The layer thins; the reverse current stays the same' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Reverse bias adds to the barrier.', 'What limits the reverse current?'],
        working: [{ title: 'Reason', text: 'A larger reverse voltage raises the barrier and widens the layer, but the reverse current depends on the supply of minority carriers, so it barely changes.' }],
        explanation: 'Below breakdown, a diode’s reverse current is nearly independent of the reverse voltage.',
        errors: [
          { value: 'b', mistake: 'Treated the reverse current as ohmic', why: 'It is limited by the number of minority carriers, not by the voltage.', misconceptionId: 'reverse-current-grows', key: true },
          { value: 'c', mistake: 'Thinned the layer under reverse bias', why: 'Reverse bias raises the barrier and widens the layer.', misconceptionId: 'reverse-widens-thins' },
          { value: 'd', mistake: 'Thinned the layer under reverse bias', why: 'Thinning happens in forward bias.', misconceptionId: 'reverse-widens-thins' },
        ],
      }),
      { type: 'exam', md: 'For each bias, draw the circuit, then state what happens to the barrier ($V_0 \\mp V$), to the depletion layer and to the current, and which carriers carry it. Say why the reverse current is nearly independent of the voltage. Asked as a 3-mark answer or inside a 5-mark one.' },
    ],
  },
  {
    conceptId: 'diode-iv',
    blocks: [
      {
        type: 'text',
        md: 'To draw a diode’s **I–V characteristic**, the voltage across it is varied with a potentiometer (rheostat) and battery, read on a voltmeter, and the current read on a meter in series.\n- **Forward**: a **milliammeter**. The current is very small until the voltage reaches the **threshold**, **cut-in** or **knee** voltage, about **0.2 V for germanium** and **0.7 V for silicon**; beyond it the current rises steeply for a small rise in voltage.\n- **Reverse**: a **microammeter**. The current is microamperes and almost constant, the **reverse saturation current**, until breakdown.\n\nThe graph is not a straight line through the origin: a diode is **not ohmic**.',
      },
      {
        type: 'figure',
        figure: { type: 'curve', scene: 'diode-iv', params: { Vk: 0.7, Vmax: 1, Imax: 30 }, labels: { x: 'V (V)', y: 'I (mA)', O: 'O', Vk: 'knee', Is: 'reverse current', forward: 'forward bias', reverse: 'reverse bias' }, ariaSummary: 'A diode characteristic: in forward bias almost no current until the knee, then a steep rise; in reverse bias a tiny, nearly constant current.' },
      },
      {
        type: 'text',
        md: 'Because the graph curves, a diode has no single resistance. Beyond the knee, its **dynamic resistance** is the ratio of a small change in voltage to the change in current it causes: $$r_d = \\dfrac{\\Delta V}{\\Delta I}$$\nFor example, if the current through a silicon diode rises from 8 mA to 20 mA as the voltage rises from 0.74 V to 0.80 V, then $r_d = \\dfrac{0.06\\ \\text{V}}{12\\times10^{-3}\\ \\text{A}} = 5\\ \\Omega$. In reverse bias the same ratio gives megaohms or more.',
      },
      { type: 'lab', labId: LAB, mode: 'curve' },
      { type: 'exam', md: 'Draw the circuit for each bias, naming the meter (milliammeter forward, microammeter reverse), then sketch the full characteristic with the knee and the reverse current marked. Define dynamic resistance as ΔV/ΔI and work it out from two points. A 3-mark answer, and a practical.' },
    ],
  },
  {
    conceptId: 'diode-circuits',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.semiconductor`, mode: 'rectifier' },
      {
        type: 'text',
        md: 'Any DC circuit with diodes can be solved in two steps.\n1. **Decide** which diodes are forward biased: a diode conducts when its p side would be at the higher potential.\n2. **Replace** each conducting diode by its forward voltage (0 for an ideal diode, about 0.7 V for silicon, 0.2 V for germanium) and each reverse-biased diode by a **break**. Then use Kirchhoff’s rules.\n\nFor one diode and a resistor in series with a cell, the loop rule gives $$I = \\dfrac{E - V_D}{R}$$ and if the diode is reverse biased, $I = 0$ and the whole emf is across the diode.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A 9 V cell is in series with a 600 Ω resistor and two silicon diodes, both forward biased, each with 0.7 V across it when conducting.\n\n$I = \\dfrac{9 - 0.7 - 0.7}{600}$ A $= \\dfrac{7.6}{600}$ A $\\approx 12.7$ mA.\n\nTurn one diode round and it is reverse biased: the current is 0, the resistor has no voltage across it, and the reversed diode takes the whole 9 V.',
      },
      {
        type: 'why',
        md: 'Beyond the knee a diode’s current rises so steeply that a small rise in voltage can destroy it. A resistor in series fixes the current: choose $R = \\dfrac{E - V_D}{I}$ for the current you want. This is why a diode is never put straight across a battery.',
      },
      { type: 'exam', md: 'Show the decision first (“D₁ is forward biased because …”), then the loop equation with values, then the answer with its unit. State the diode model the question uses: ideal, or a fixed forward voltage.' },
    ],
  },
  {
    conceptId: 'half-wave',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.semiconductor`, mode: 'rectifier' },
      {
        type: 'text',
        md: 'A diode passes current only when forward biased, so it can turn alternating voltage into a one-way voltage: **rectification**. In the **half-wave rectifier**, a transformer’s secondary, one diode and a load resistor $R_L$ are in series, and the output is taken across $R_L$.',
      },
      {
        type: 'figure',
        figure: { type: 'circuit', scene: 'half-wave', params: { reversed: 0 }, labels: { Vin: 'AC input', D: 'D', RL: 'R_L', X: 'X', Y: 'Y', Vout: 'Output', I: 'I' }, ariaSummary: 'A transformer whose secondary feeds a diode D and a load resistor R_L in series; the output is taken across R_L between X and Y.' },
      },
      {
        type: 'storyboard',
        id: 'sb-half-wave',
        title: 'The half-wave rectifier, in order',
        steps: [
          { md: '**Circuit**: the secondary, a diode D and the load $R_L$ in series; the output is taken across $R_L$.', changed: ['circuit'], marks: 0.5 },
          { md: '**First half-cycle**: the end of the secondary joined to the p side of D is positive. D is **forward biased** and conducts, so current passes through $R_L$ from X to Y and the output follows the input.', changed: ['D on', 'X positive'], marks: 1 },
          { md: '**Second half-cycle**: that end is negative. D is **reverse biased** and does not conduct: no current, and the output is zero. The whole secondary voltage is across D.', changed: ['D off', 'output 0'], marks: 1 },
          { md: '**Output**: one pulse each cycle, always the same way through $R_L$: a pulsating direct voltage at the input frequency.', changed: ['pulses'], marks: 0.5 },
          { md: '**Waveforms**: draw the input sine and, below it on the same time axis, the output as positive half-sine pulses with gaps between them.', changed: ['waveforms'], marks: 1 },
        ],
      },
      {
        type: 'why',
        md: 'In the half-cycle when the diode blocks, the whole secondary voltage is across it. The diode’s reverse breakdown voltage must be more than the peak of the secondary voltage, or the diode would conduct backwards and be damaged.',
      },
      { type: 'exam', md: 'Draw the circuit with the transformer, the diode and $R_L$; explain what the diode does in each half-cycle; draw the input and output waveforms on the same time axis. Usually 2 or 3 marks.' },
    ],
  },
  {
    conceptId: 'full-wave',
    blocks: [
      {
        type: 'text',
        md: 'The half-wave rectifier wastes every other half-cycle. The **full-wave rectifier** uses both. Its transformer has a **centre-tapped** secondary: a lead from the middle of the coil. The p sides of two diodes D₁ and D₂ go to the two ends A and B, their n sides are joined, and the load $R_L$ goes from that common point to the centre tap.',
      },
      {
        type: 'figure',
        figure: { type: 'circuit', scene: 'full-wave', params: { reversed: 0 }, labels: { Vin: 'AC input', A: 'A', B: 'B', CT: 'Centre tap', D1: 'D₁', D2: 'D₂', RL: 'R_L', X: 'X', Y: 'Y', Vout: 'Output', I: 'I' }, ariaSummary: 'A centre-tapped secondary with ends A and B feeds diodes D₁ and D₂, whose n sides join at X; the load R_L is between X and the centre tap Y.' },
      },
      {
        type: 'storyboard',
        id: 'sb-full-wave',
        title: 'The centre-tap full-wave rectifier, in order',
        steps: [
          { md: '**Circuit**: centre-tapped secondary with ends A and B; D₁ from A and D₂ from B, their n sides joined at X; $R_L$ from X to the centre tap.', changed: ['circuit'], marks: 0.5 },
          { md: '**Half-cycle 1**: A is positive with respect to the centre tap, B negative. **D₁ is forward biased and conducts**; D₂ is reverse biased. Current passes from A through D₁ and through $R_L$ from X to the centre tap.', changed: ['D₁ on', 'D₂ off'], marks: 1 },
          { md: '**Half-cycle 2**: B is positive with respect to the centre tap, A negative. **D₂ conducts**, D₁ is reverse biased. Current passes from B through D₂ and through $R_L$, again from X to the centre tap.', changed: ['D₂ on', 'D₁ off'], marks: 1 },
          { md: '**Output**: the current through $R_L$ is the same way in both halves: two pulses a cycle, a pulsating direct voltage at **twice** the input frequency.', changed: ['two pulses'], marks: 0.5 },
          { md: '**Waveforms**: draw the input, then the output as a train of positive half-sine pulses with no gaps, marking which diode gives each pulse.', changed: ['waveforms'], marks: 1 },
        ],
      },
      {
        type: 'table',
        caption: 'Half-wave and full-wave rectifiers compared',
        head: ['', 'Half-wave', 'Full-wave (centre-tap)'],
        rows: [
          ['Diodes', 'One', 'Two'],
          ['Transformer', 'Any secondary', 'Centre-tapped secondary'],
          ['Pulses per cycle', 'One', 'Two'],
          ['Output pulse frequency', 'f', '2f'],
          ['Voltage driving each pulse', 'The whole secondary', 'Half the secondary'],
          ['Use of the input', 'Wastes every other half-cycle', 'Uses both half-cycles'],
        ],
      },
      { type: 'lab', labId: LAB, mode: 'rectifier' },
      { type: 'exam', md: 'The 5-mark answer: labelled circuit with the centre tap, the working half-cycle by half-cycle naming the diode that conducts, and input and output waveforms. Each diode rectifies only half the secondary. The output pulse frequency is twice the input frequency.' },
    ],
  },
  {
    conceptId: 'filter',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.semiconductor`, mode: 'rectifier' },
      {
        type: 'text',
        md: 'A rectifier’s output is one-way but far from steady: it rises and falls with every pulse. It is direct voltage with a large **ripple**. To smooth it, a **filter** is added: most simply a capacitor connected **across** (in parallel with) the load. (An inductor in series with the load can also be used.)',
      },
      {
        type: 'steps',
        title: 'How the capacitor smooths the output',
        steps: [
          { title: 'Charging', md: 'While a diode conducts and the input rises, the capacitor charges to the peak voltage.' },
          { title: 'Discharging', md: 'As the input falls, the diode stops conducting; the capacitor now supplies the load, discharging slowly through $R_L$.' },
          { title: 'Next pulse', md: 'Before the voltage has fallen far, the next pulse tops the capacitor up again.' },
          { title: 'Result', md: 'The output stays close to the peak voltage, with only a small ripple.' },
        ],
      },
      {
        type: 'why',
        md: 'The capacitor discharges slowly when the time constant $CR_L$ is large compared with the time between pulses. So a **larger capacitor** (or a larger load resistance) gives a smaller ripple. A full-wave output is easier to smooth than a half-wave one, because its pulses come twice as often.',
      },
      { type: 'exam', md: 'Draw the capacitor across $R_L$ and sketch the smoothed output over the rectified pulses. Say why a large capacitor works better. Qualitative only: 1 or 2 marks.' },
    ],
  },
  {
    conceptId: 'rectifier-values',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.semiconductor`, mode: 'rectifier' },
      {
        type: 'text',
        md: 'Entrance examinations also ask for two numbers that describe a rectifier with ideal diodes and peak output $V_m$.\n- **Average (dc) output**: the mean of a half-sine over its own half-cycle is $2V_m/\\pi$. A full-wave output is a train of such pulses, so $V_{dc} = \\dfrac{2V_m}{\\pi}$. A half-wave output is zero for half of each cycle, so $V_{dc} = \\dfrac{V_m}{\\pi}$.\n- **Peak inverse voltage** (PIV), the largest reverse voltage across a blocking diode: $V_m$ for a half-wave rectifier. In the centre-tap circuit the blocking diode has the output ($+V_m$) on one side and the far end of the secondary ($-V_m$) on the other: PIV $= 2V_m$, the whole secondary.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'Ideal diodes give output pulses of peak 18 V. Full-wave: $V_{dc} = \\dfrac{2\\times18}{\\pi} = 11.5$ V, and each centre-tap diode must withstand 36 V. Half-wave: $V_{dc} = \\dfrac{18}{\\pi} = 5.73$ V, and the diode must withstand 18 V.',
      },
      { type: 'exam', md: 'JEE only: quote $V_m/\\pi$ and $2V_m/\\pi$, and the peak inverse voltages $V_m$ (half-wave) and $2V_m$ (centre-tap). Not asked in the CBSE board paper.' },
    ],
  },
];
