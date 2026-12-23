import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-12 Kinetic Theory: the teaching blocks and one check per concept. Each opens on a lab mode
 * (docs/chapters/physics-11-12.md lists them). The pressure of a gas is a storyboard of 5 marks and the meaning of temperature
 * one of 3 marks, as their exam notes, the long answer and the ordering item have them. The law of equipartition is stated,
 * not proved. No number here is a case, or the ratio of a case, that a generator can draw or a hand-written question sets.
 * Checked against the 2026-27 reprint, whose wording, examples and figures are not used (ADR 0005).
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const IDS = ['a', 'b', 'c', 'd'] as const;
const ALL: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
/** What JEE Advanced does not name: Avogadro's number and everything on the motion of the molecules. */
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

/** One gas at two constant pressures, 50 and 150 kPa: volume against temperature. */
const TWO_ISOBARS: GraphFigure = {
  type: 'graph',
  xLabel: 'temperature T',
  yLabel: 'volume V',
  xUnit: 'K',
  yUnit: 'litres',
  x: [0, 500],
  y: [0, 14],
  gridStep: [100, 2],
  series: [
    { label: '50 kPa', points: [[150, 4.5], [420, 12.6]], style: 'solid' },
    { label: '150 kPa', points: [[150, 1.5], [420, 4.2]], style: 'dashed' },
  ],
  ariaSummary: 'Volume against absolute temperature for one gas at two pressures. Both graphs are straight lines that point to zero volume at 0 K. At 50 kPa the volume is 9 litres at 300 K, at 150 kPa it is 3 litres at 300 K.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'molecular-nature',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.box`, mode: 'box' },
      {
        type: 'text',
        md: 'Everything around us consists of **molecules**, and these of atoms. They are never at rest. They attract each other when they are a little apart, and repel each other when they are pressed together.\n\nHow large are they? An atom measures about $10^{-10}$ m. In a solid and in a liquid the molecules lie side by side. In a gas under ordinary conditions they are about **ten times their own size apart**, so they hardly feel each other, except when they collide. That is why a gas is so simple to describe, and why its laws are almost the same for all gases.',
      },
      {
        type: 'table',
        caption: 'The same molecules in three states',
        head: ['State', 'Distance of neighbours', 'Motion'],
        rows: [
          ['Solid', 'about one diameter', 'each one trembles about a fixed place'],
          ['Liquid', 'about one diameter', 'they slip past one another'],
          ['Gas', 'about ten diameters', 'free flight, with collisions now and then'],
        ],
      },
      {
        type: 'why',
        md: '**Avogadro’s number** joins the world of molecules to the world of balances. One **mole** of any substance has $N_A = 6.02\\times10^{23}$ molecules. The number is chosen so that a mole has a mass of as many **grams** as its molecule has in atomic mass units: a molecule of nitrogen has 28 u, a mole of nitrogen 28 g. For a mass m of a substance with the molar mass M $$\\mu = \\dfrac{m}{M}, \\qquad N = \\mu N_A.$$',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**How many?** 7 g of nitrogen (28 g/mol) are $\\dfrac{7}{28} = 0.25$ mol, so $0.25\\times6.02\\times10^{23} = 1.505\\times10^{23}$ molecules. Each has two atoms, so there are twice as many atoms.\n\n**How large is an atom?** A mole of aluminium has 27 g, and its density is 2700 kg/m³. The mole fills $\\dfrac{0.027}{2700} = 1.0\\times10^{-5}\\ \\text{m}^3$. One atom has $\\dfrac{1.0\\times10^{-5}}{6.02\\times10^{23}} = 1.66\\times10^{-29}\\ \\text{m}^3$ for itself. That is a cube with a side of about $2.6\\times10^{-10}$ m.',
      },
      check(1, 'molecular-nature', NO_ADVANCED, {
        prompt: 'A piece of dry ice (solid carbon dioxide) lies in a closed, empty plastic bag. It turns into gas, and the bag swells up. What has become larger?',
        conventions: ['Nothing escapes from the bag.'],
        options: [
          { id: 'a', text: 'The distances between the molecules' },
          { id: 'b', text: 'The molecules themselves' },
          { id: 'c', text: 'The number of the molecules' },
          { id: 'd', text: 'The mass of the carbon dioxide' },
        ],
        answer: 'a',
        hints: ['How far apart are neighbours in a solid, and how far in a gas?'],
        working: [{ title: 'What changes', text: 'The bag is closed, so the number of the molecules and the mass are as before. A molecule of the gas is just as large as one of the solid. Only the space between them has grown.' }],
        explanation: 'About ten times the distance in each direction makes about a thousand times the volume.',
        errors: [
          { value: 'b', mistake: 'Let the molecules swell', why: 'Molecules keep their size when a substance melts, boils or is heated.', misconceptionId: 'molecules-change-size', key: true },
          { value: 'c', mistake: 'Let new molecules appear', why: 'Turning into a gas does not make molecules. It only sets them free.', misconceptionId: 'molecules-change-size' },
          { value: 'd', mistake: 'Took a larger volume for a larger mass', why: 'The bag is closed. The same molecules have the same mass.', misconceptionId: 'molecules-change-size' },
        ],
      }),
      { type: 'exam', md: 'Avogadro’s number is worth **1 mark** as a definition: the number of molecules in one mole. CBSE, JEE Main and NEET name it; JEE Advanced does not. In numericals look at the units of the molar mass: g/mol when you count moles from grams, kg/mol when the density is in kg/m³.' },
    ],
  },
  {
    conceptId: 'gas-laws',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.box`, mode: 'laws' },
      {
        type: 'text',
        md: 'The gas laws were found long before anybody could count molecules. For a **fixed amount** of a thin gas:\n\n- **Boyle’s law**: at a constant temperature **PV is constant**.\n- **Charles’s law**: at a constant pressure **V/T is constant**, with T in kelvin.\n- At a constant volume **P/T is constant**.\n\nAll three are special cases of one line: $$\\dfrac{P_1V_1}{T_1} = \\dfrac{P_2V_2}{T_2}.$$\n\n**Avogadro’s law** compares different gases: equal volumes at the same temperature and pressure hold **equally many molecules**, whether they are light or heavy.',
      },
      { type: 'figure', figure: TWO_ISOBARS },
      {
        type: 'why',
        md: '**Reading the graph.** On a vertical line T is the same for both curves, so PV is the same too. The **lower** line has the smaller volume, so it belongs to the **higher** pressure.\n\n**Why do the lines end?** Drawn on, both would reach zero volume at 0 K, −273 °C. That is where the lines of an **ideal** gas point to. A real gas turns liquid long before, and its molecules need room even then. So absolute zero is found by drawing the line on, not by cooling a gas until it is gone.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Three quantities change.** 9 litres of air at 200 kPa and −3 °C go over to 90 kPa and 87 °C. In kelvin: 270 K and 360 K. $V_2 = 9\\times\\dfrac{200}{90}\\times\\dfrac{360}{270} = 26.7$ litres. Both changes make the volume grow, so both fractions are larger than 1. This is a good test.\n\n**Constant pressure.** 3.0 litres of air at 22 °C (295 K) are brought into a cold store at −14 °C (259 K): $V_2 = 3.0\\times\\dfrac{259}{295} = 2.63$ litres.',
      },
      check(2, 'gas-laws', NO_ADVANCED, {
        prompt: 'Two equal flasks stand side by side in a room. One is filled with hydrogen, the other with oxygen, both at the pressure of the air outside. What is equal in the two flasks?',
        conventions: ['Both behave as ideal gases. Molar masses: hydrogen 2 g/mol, oxygen 32 g/mol.'],
        options: [
          { id: 'a', text: 'The number of molecules' },
          { id: 'b', text: 'The mass of the gas' },
          { id: 'c', text: 'The density of the gas' },
          { id: 'd', text: 'Nothing: oxygen molecules are heavier, so fewer of them make the same pressure.' },
        ],
        answer: 'a',
        hints: ['Same volume, same temperature, same pressure. Which law speaks of this?'],
        working: [{ title: 'Avogadro’s law', text: 'Equal volumes of ideal gases at the same T and P hold equally many molecules. The oxygen has 16 times the mass of the hydrogen, and 16 times its density.' }],
        explanation: 'This is how the masses of molecules were first compared: weigh equal volumes of two gases.',
        errors: [
          { value: 'd', mistake: 'Let the heavy molecules make more pressure', why: 'At the same temperature the heavy molecules are slower, and this just makes up for their mass.', misconceptionId: 'gas-decides', key: true },
          { value: 'b', mistake: 'Took equal numbers for equal masses', why: 'The numbers are equal, but each molecule of oxygen is 16 times as heavy.', misconceptionId: 'gas-decides' },
          { value: 'c', mistake: 'Took equal numbers for equal densities', why: 'Density is mass per volume. The volumes are equal, the masses are not.', misconceptionId: 'gas-decides' },
        ],
      }),
      { type: 'exam', md: 'Say which quantities are held fixed: a gas law without “for a fixed amount at constant temperature” is incomplete and loses its **1 mark**. In graphs draw one vertical or horizontal line and compare the points on it. All exams use the gas laws, JEE Advanced too. Avogadro’s law belongs to CBSE, JEE Main and NEET.' },
    ],
  },
  {
    conceptId: 'ideal-gas-equation',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.box`, mode: 'box' },
      {
        type: 'text',
        md: 'Put all gas laws together. For a thin gas PV/T is a constant that grows with the amount of gas, and Avogadro’s law says that only the **number** of the molecules counts: $$PV = Nk_BT = \\mu RT.$$ The first form counts molecules, the second one moles. As $N = \\mu N_A$, the two constants belong together: $$k_B = \\dfrac{R}{N_A} = \\dfrac{8.31}{6.02\\times10^{23}} = 1.38\\times10^{-23}\\ \\text{J/K}.$$\n\n$k_B$ is **Boltzmann’s constant**. An **ideal gas** is one that follows this equation at all pressures and temperatures.',
      },
      {
        type: 'table',
        caption: 'One equation in four forms',
        head: ['What is known or asked', 'Form', 'Note'],
        rows: [
          ['moles μ', '$PV = \\mu RT$', 'R = 8.31 J/(mol K)'],
          ['number N of molecules', '$PV = Nk_BT$', 'k_B, not R'],
          ['number density n = N/V', '$P = nk_BT$', 'n in m⁻³'],
          ['mass m or density ρ', '$P = \\dfrac{\\rho RT}{M}$', 'M in kg/mol'],
        ],
      },
      {
        type: 'why',
        md: '**When is a real gas nearly ideal?** The equation leaves out two things: the room that the molecules themselves take up, and the forces between them. Both matter little when the molecules are **far apart** and **fast**. So a real gas comes close to the ideal one at **low pressure** and at a **temperature well above** the one at which it turns liquid. No real gas is exactly ideal, and none is so “by nature”: helium in a bottle at very high pressure is not.\n\nThe work done when a gas expands or is compressed follows from this equation too. You have met it in the last chapter. The work done **by** the gas is $\\mu RT\\ln(V_2/V_1)$ at a constant temperature and PΔV at a constant pressure. In a compression it is negative: then the same amount of work is done **on** the gas.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Number density.** At $2.0\\times10^5$ Pa and −3 °C (270 K) a gas has $n = \\dfrac{P}{k_BT} = \\dfrac{2.0\\times10^5}{1.38\\times10^{-23}\\times270} = 5.37\\times10^{25}$ molecules in a cubic metre. Which gas it is does not matter.\n\n**Mass.** 12 litres of neon (20 g/mol) at $3.0\\times10^5$ Pa and 22 °C: $\\mu = \\dfrac{3.0\\times10^5\\times0.012}{8.31\\times295} = 1.469$ mol, so the mass is 29.4 g.\n\n**Which gas?** At 102 °C (375 K) and $1.8\\times10^5$ Pa a gas has a density of 2.55 kg/m³: $M = \\dfrac{\\rho RT}{P} = \\dfrac{2.55\\times8.31\\times375}{1.8\\times10^5} = 0.0441$ kg/mol. It could be carbon dioxide.',
      },
      check(3, 'ideal-gas-equation', ALL, {
        prompt: 'Under which conditions does a real gas follow PV = μRT best?',
        conventions: [],
        options: [
          { id: 'a', text: 'Low pressure and high temperature' },
          { id: 'b', text: 'High pressure and low temperature' },
          { id: 'c', text: 'High pressure and high temperature' },
          { id: 'd', text: 'Under all conditions, if its molecules are single atoms' },
        ],
        answer: 'a',
        hints: ['When do the molecules feel each other least?'],
        working: [{ title: 'Far apart and fast', text: 'At a low pressure the molecules are far apart, so their own size and the forces between them hardly matter. At a high temperature they are fast, and the weak attraction can hardly change their paths.' }],
        explanation: 'The equation is the limit that all gases come near to as their pressure becomes smaller and smaller.',
        errors: [
          { value: 'b', mistake: 'Turned the conditions round', why: 'High pressure and low temperature bring the molecules close together. Then a gas may even turn liquid.', misconceptionId: 'always-ideal', key: true },
          { value: 'c', mistake: 'Forgot the room that the molecules take up', why: 'At a high pressure their own volume is no longer small beside the volume of the vessel.', misconceptionId: 'always-ideal' },
          { value: 'd', mistake: 'Took some gases for ideal by nature', why: 'Helium and argon also turn liquid when they are cold enough. Every real gas is only nearly ideal.', misconceptionId: 'always-ideal' },
        ],
      }),
      { type: 'exam', md: 'First line of every numerical: T in kelvin, V in m³, and which form you use. R goes with moles, k_B with molecules. “Two conditions under which a real gas behaves like an ideal one” is a regular **1–2 mark** question: name both, and give the reason (molecules far apart, forces negligible). Our questions take R = 8.31 J/(mol K); the labs work with 8.314, so their last figure may differ a little. In the same way N_A is printed as 6.02 or 6.022 × 10²³. An answer with either value is accepted. The labs write k for k_B.' },
    ],
  },
  {
    conceptId: 'partial-pressures',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.box`, mode: 'mix' },
      {
        type: 'text',
        md: 'The equation of state asks **how many** molecules there are, not which ones. So for a mixture of ideal gases that do not react $$PV = (\\mu_1 + \\mu_2)RT, \\qquad P = \\dfrac{\\mu_1RT}{V} + \\dfrac{\\mu_2RT}{V} = P_1 + P_2.$$\n\n$P_1$ is the **partial pressure** of the first gas: the pressure that it would make if it had the **whole vessel to itself** at the same temperature. The total pressure is the sum of the partial pressures. This is **Dalton’s law**.',
      },
      {
        type: 'why',
        md: '**What decides the share?** T and V are the same for all gases in the vessel. So the pressures share out as the **moles** do: $$\\dfrac{P_1}{P} = \\dfrac{\\mu_1}{\\mu_1 + \\mu_2}.$$ Masses do not count. If masses are given, turn each into moles first, with its own molar mass.\n\n**Two vessels joined.** When a tap is opened, each gas spreads through both vessels. Follow one gas at a time: its volume has grown, so its partial pressure has fallen. Then add.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Shares.** A vessel holds 10 g of hydrogen (2 g/mol) and 32 g of oxygen (32 g/mol) at 180 kPa. This is 5 mol and 1 mol. Hydrogen has $\\tfrac{5}{6}\\times180 = 150$ kPa, oxygen 30 kPa, although the oxygen has the larger mass.\n\n**A tap.** 3 litres of a gas at 220 kPa and 5 litres of another gas at 100 kPa have the same temperature. The tap is opened. First gas: $220\\times\\dfrac{3}{8} = 82.5$ kPa. Second gas: $100\\times\\dfrac{5}{8} = 62.5$ kPa. Together 145 kPa. The plain mean, 160 kPa, is wrong, because the vessels differ in size.',
      },
      check(4, 'partial-pressures', ALL, {
        prompt: 'In a tank nitrogen has a partial pressure of 60 kPa and oxygen one of 30 kPa. What does this say about the numbers of the molecules?',
        conventions: ['Both behave as ideal gases and have the same temperature. A molecule of oxygen is a little heavier than one of nitrogen.'],
        options: [
          { id: 'a', text: 'There are twice as many molecules of nitrogen as of oxygen.' },
          { id: 'b', text: 'There are equally many of both, because they share one tank.' },
          { id: 'c', text: 'Nothing, unless the molar masses are known' },
          { id: 'd', text: 'There are more than twice as many of nitrogen, because its molecules are lighter.' },
        ],
        answer: 'a',
        hints: ['P₁V = N₁k_BT, and P₂V = N₂k_BT.'],
        working: [{ title: 'Same V and T', text: 'Both gases fill the whole tank at one temperature. So their pressures are in the ratio of the numbers of their molecules: 60 : 30 = 2 : 1.' }],
        explanation: 'A partial pressure counts molecules, whatever each of them weighs.',
        errors: [
          { value: 'd', mistake: 'Let the lighter molecules press less', why: 'Lighter molecules are faster at the same temperature, and this just makes up for their mass.', misconceptionId: 'shared-by-mass', key: true },
          { value: 'b', mistake: 'Took equal volumes for equal numbers', why: 'Equal numbers would need equal pressures as well.', misconceptionId: 'plain-mean' },
          { value: 'c', mistake: 'Let the masses decide', why: 'The molar mass does not stand in PV = Nk_BT. It is needed only to turn a mass into moles.', misconceptionId: 'shared-by-mass' },
        ],
      }),
      { type: 'exam', md: '**Extra**: partial pressures are in the textbook, but in no physics syllabus line. Still, the equation of state is enough for every numerical on a mixture, and CBSE, JEE Main, JEE Advanced and NEET all name it. Write a small table with one line for each gas: mass, molar mass, moles, partial pressure. For “state Dalton’s law” (**1 mark**) add “gases that do not react with each other”.' },
    ],
  },
  {
    conceptId: 'kinetic-pressure',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.box`, mode: 'box' },
      {
        type: 'text',
        md: '**The assumptions of kinetic theory** for an ideal gas:\n\n1. A gas consists of a very large number of molecules. All molecules of one gas are alike.\n2. They move **at random**, in all directions and with many speeds.\n3. They are very **small** compared with the distances between them.\n4. They exert **no forces** on each other or on the walls, except during a collision. Between collisions they fly straight on.\n5. All collisions are **elastic**, and they last a very short time compared with the free flight.\n\nThe **pressure** of a gas is nothing but the hits of its molecules on the wall. Each hit is tiny, but there are so many that the push is perfectly steady.',
      },
      {
        type: 'storyboard',
        id: 'sb-gas-pressure',
        title: 'Pressure of an ideal gas',
        steps: [
          { md: '**Model.** Very many small molecules of mass m, n in each cubic metre, move at random. Forces act only in the short, **elastic** collisions. The wall has the area A and stands at right angles to the x-axis.', changed: ['m', 'n', 'A'], marks: 1 },
          { md: '**One hit.** A molecule with the velocity $(v_x, v_y, v_z)$ comes back with $(-v_x, v_y, v_z)$. Its momentum changes by $-2mv_x$, so the wall gets the momentum $2mv_x$.', changed: ['2mv_x'], marks: 1 },
          { md: '**Number of hits.** In the time Δt the molecules within the distance $v_x\\Delta t$ can reach the wall. They fill the volume $Av_x\\Delta t$, and on average one half of them flies towards the wall: $\\tfrac{1}{2}nAv_x\\Delta t$ hits.', changed: ['½nAv_xΔt'], marks: 1 },
          { md: '**Force and pressure.** Momentum given: $\\tfrac{1}{2}nAv_x\\Delta t\\times2mv_x = nmv_x^2A\\,\\Delta t$. Divide by Δt for the force and by A for the pressure, and take the mean over all molecules: $P = nm\\,\\overline{v_x^2}$.', changed: ['P = nm·mean(v_x²)'], marks: 1 },
          { md: '**Three directions.** No direction is preferred, so $\\overline{v_x^2} = \\overline{v_y^2} = \\overline{v_z^2} = \\tfrac{1}{3}\\overline{v^2}$. Hence $$P = \\tfrac{1}{3}\\,nm\\,\\overline{v^2}.$$', changed: ['P = ⅓nm·mean(v²)'], marks: 1 },
        ],
      },
      {
        type: 'why',
        md: '**What the formula says.** $nm$ is the mass in a cubic metre, the density ρ, so $P = \\tfrac{1}{3}\\rho\\,\\overline{v^2}$. The speed counts **twice**: faster molecules hit harder, and they also come more often.\n\n**Do collisions between molecules spoil it?** No. When two equal molecules collide, momentum is only handed on, and in a gas in equilibrium as many molecules get a given velocity as lose it. **Does the shape of the vessel matter?** No. By Pascal’s law the pressure is the same everywhere in the gas, so a small flat piece of any wall is enough.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**One hit.** A molecule of $5.0\\times10^{-26}$ kg hits a wall head-on with 600 m/s and bounces back. It gives $2\\times5.0\\times10^{-26}\\times600 = 6.0\\times10^{-23}$ kg m/s to the wall.\n\n**Pressure from density.** A gas has a density of 1.25 kg/m³, and the mean square speed of its molecules is $480^2 = 2.304\\times10^5\\ \\text{m}^2/\\text{s}^2$. Its pressure is $\\tfrac{1}{3}\\times1.25\\times2.304\\times10^5 = 9.60\\times10^4$ Pa.',
      },
      check(5, 'kinetic-pressure', NO_ADVANCED, {
        prompt: 'A gas is pressed into one third of its volume at a constant temperature, and its pressure becomes three times as high. What do the molecules do differently?',
        conventions: ['The gas behaves as an ideal gas.'],
        options: [
          { id: 'a', text: 'They hit each piece of the wall 3 times as often, each time just as hard as before.' },
          { id: 'b', text: 'They fly faster, so they hit the wall harder.' },
          { id: 'c', text: 'They repel each other more strongly and push one another against the wall.' },
          { id: 'd', text: 'They collide more often with one another, and these collisions push the wall.' },
        ],
        answer: 'a',
        hints: ['The temperature is the same. What does this say about the speeds?'],
        working: [{ title: 'Number density', text: 'Three times as many molecules are in each cubic metre, so three times as many arrive at a square metre of the wall in a second. At the same temperature they are just as fast on average, so each hit is as hard as before.' }],
        explanation: 'This is Boyle’s law, seen from inside the gas.',
        errors: [
          { value: 'b', mistake: 'Let the smaller room make the molecules faster', why: 'The average speed depends on the temperature, and this is the same.', misconceptionId: 'faster-in-less-room', key: true },
          { value: 'c', mistake: 'Explained the pressure by forces between the molecules', why: 'In an ideal gas the molecules exert no forces on each other between collisions.', misconceptionId: 'collisions-make-pressure' },
          { value: 'd', mistake: 'Took collisions between molecules for hits on the wall', why: 'They do collide more often, but only hits on the wall push the wall.', misconceptionId: 'collisions-make-pressure' },
        ],
      }),
      { type: 'exam', md: 'The derivation of P = ⅓nm × (mean square speed) earns **5 marks**: the assumptions, 2mv_x, the number of hits, the pressure along x, the three directions. Say **why** the factor ½ comes in (half of them fly towards the wall) and why ⅓ (no direction is preferred). Without a proof, any three assumptions are worth **2–3 marks**. CBSE, JEE Main and NEET name this topic; JEE Advanced does not.' },
    ],
  },
  {
    conceptId: 'kinetic-temperature',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.box`, mode: 'box' },
      {
        type: 'text',
        md: 'We now have two equations for the same pressure. One comes from **experiments**: $PV = Nk_BT$. The other one comes from the **motion of the molecules**: $PV = \\tfrac{1}{3}Nm\\,\\overline{v^2}$. If both are right, they tell us what **temperature** is.',
      },
      {
        type: 'storyboard',
        id: 'sb-temperature',
        title: 'What temperature means',
        steps: [
          { md: '**Bring in the kinetic energy.** With $n = N/V$ the formula for the pressure reads $PV = \\tfrac{1}{3}Nm\\,\\overline{v^2} = \\tfrac{2}{3}N\\left(\\tfrac{1}{2}m\\,\\overline{v^2}\\right)$.', changed: ['PV = ⅔N·(½m·mean(v²))'], marks: 1 },
          { md: '**Compare** with the equation of state $PV = Nk_BT$: $\\ \\tfrac{2}{3}N\\left(\\tfrac{1}{2}m\\,\\overline{v^2}\\right) = Nk_BT$.', changed: ['PV = Nk_BT'], marks: 1 },
          { md: '**Result.** $$\\tfrac{1}{2}m\\,\\overline{v^2} = \\tfrac{3}{2}k_BT.$$ The average translational kinetic energy of a molecule is proportional to the absolute temperature. It does not depend on the pressure, the volume or the kind of gas.', changed: ['½m·mean(v²) = (3/2)k_BT'], marks: 1 },
        ],
      },
      {
        type: 'why',
        md: '**Temperature is a measure of the average kinetic energy** with which the molecules move about at random. So in a mixture heavy and light molecules have the **same average translational kinetic energy**. The heavy ones are slower.\n\nTake care with three words. **Average**: at any moment some molecules are fast and others slow. **Translational**: molecules of several atoms also turn, and this energy comes on top. **Same energy, not same speed.**\n\nFor the whole gas the translational kinetic energy is $E = \\tfrac{3}{2}Nk_BT = \\tfrac{3}{2}PV$. For single atoms this is all the internal energy.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**One molecule.** At −3 °C (270 K) a molecule of any ideal gas has on average $\\tfrac{3}{2}\\times1.38\\times10^{-23}\\times270 = 5.59\\times10^{-21}$ J of translational kinetic energy.\n\n**A whole gas.** 10 litres of a gas at $2.0\\times10^5$ Pa: $PV = 2000$ J, so all molecules together have 3000 J of it. Nobody has to know T or N.\n\n**°C will not do.** From 1 °C to 2 °C the energy does not double. It grows from 274 to 275 parts, by about 0.4%.',
      },
      check(6, 'kinetic-temperature', NO_ADVANCED, {
        prompt: 'A flask holds a mixture of hydrogen and oxygen in thermal equilibrium. Compare the average translational kinetic energy of a hydrogen molecule with that of an oxygen molecule.',
        conventions: ['Both behave as ideal gases. An oxygen molecule is 16 times as heavy as a hydrogen molecule.'],
        options: [
          { id: 'a', text: 'They are equal.' },
          { id: 'b', text: 'It is larger for oxygen, because its molecules are heavier.' },
          { id: 'c', text: 'It is larger for hydrogen, because its molecules are faster.' },
          { id: 'd', text: 'It is larger for the gas with the larger partial pressure.' },
        ],
        answer: 'a',
        hints: ['Both gases have the same temperature.'],
        working: [{ title: 'Same T', text: 'The average is (3/2)k_BT for every ideal gas, and in equilibrium T is the same for both.' }],
        explanation: 'Hydrogen is faster and lighter, oxygen slower and heavier. In ½mv² both effects just cancel.',
        errors: [
          { value: 'b', mistake: 'Looked at the mass only', why: 'The heavier molecules are slower at the same temperature.', misconceptionId: 'energy-by-mass', key: true },
          { value: 'c', mistake: 'Looked at the speed only', why: 'The faster molecules are lighter. Both m and v² stand in the kinetic energy.', misconceptionId: 'energy-by-mass' },
          { value: 'd', mistake: 'Let the pressure decide', why: 'The pressure also depends on how many molecules there are. The energy of one of them depends on T only.', misconceptionId: 'energy-by-mass' },
        ],
      }),
      { type: 'exam', md: 'The kinetic interpretation of temperature earns **3 marks**: PV with the kinetic energy, the comparison with Nk_BT, the result with its meaning. It may follow the 5-mark derivation as a second part. Write “average **translational** kinetic energy” and “**absolute** temperature”; both words are looked for. CBSE, JEE Main and NEET name this topic; JEE Advanced does not.' },
    ],
  },
  {
    conceptId: 'rms-speed',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.molecules`, mode: 'speeds' },
      {
        type: 'text',
        md: 'The molecules of a gas do not all have the same speed, and each one changes its speed at every collision. But the **spread** of the speeds stays the same as long as T does. One number that describes it is the **rms speed**, the **r**oot of the **m**ean of the **s**quares: $$v_{rms} = \\sqrt{\\overline{v^2}}.$$ From $\\tfrac{1}{2}m\\,\\overline{v^2} = \\tfrac{3}{2}k_BT$ follows $$v_{rms} = \\sqrt{\\dfrac{3k_BT}{m}} = \\sqrt{\\dfrac{3RT}{M}},$$ with the molar mass M in **kg/mol**.',
      },
      {
        type: 'table',
        caption: 'Three averages in a gas at rest',
        head: ['Average', 'Value', 'Why'],
        rows: [
          ['velocity', 'zero', 'all directions are equally likely, so the vectors cancel'],
          ['speed', 'a little less than v_rms (about 92% of it)', 'speeds are never negative, so they do not cancel'],
          ['rms speed', '$\\sqrt{3RT/M}$', 'it belongs to the kinetic energy; squares favour the fast ones'],
        ],
      },
      {
        type: 'why',
        md: '**Two rules.** $v_{rms}\\propto\\sqrt{T}$: for three times the speed the gas needs nine times the absolute temperature. $v_{rms}\\propto\\dfrac{1}{\\sqrt{M}}$: at the same temperature a molecule 25 times as heavy is only 5 times as slow.\n\n**Extra**: no syllabus line names the average speed. It is enough to know that it is not the rms speed.\n\nThe second rule is one reason why our air has hardly any hydrogen: its light molecules are so fast that, high up, some of them escape from the Earth.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Three molecules** have the speeds 100, 500 and 700 m/s. Mean of the squares: $\\dfrac{1 + 25 + 49}{3}\\times10^4 = 25\\times10^4$, so $v_{rms} = 500$ m/s. The average speed is only 433 m/s.\n\n**Oxygen at 102 °C** (375 K, M = 0.032 kg/mol): $\\overline{v^2} = \\dfrac{3\\times8.31\\times375}{0.032} = 2.92\\times10^5\\ \\text{m}^2/\\text{s}^2$, so $v_{rms} = 540$ m/s, with √29.2 = 5.40.',
      },
      check(7, 'rms-speed', NO_ADVANCED, {
        prompt: 'A closed bottle of air lies on a table. What is true of its molecules?',
        conventions: ['The air in the bottle is at rest as a whole.'],
        options: [
          { id: 'a', text: 'Their average velocity is zero, but their average speed is not.' },
          { id: 'b', text: 'Their average velocity and their average speed are both zero.' },
          { id: 'c', text: 'Their average velocity equals their rms speed.' },
          { id: 'd', text: 'Their average speed is zero, but their rms speed is not.' },
        ],
        answer: 'a',
        hints: ['Velocity has a direction, speed has none.'],
        working: [{ title: 'Two averages', text: 'As many molecules fly to the left as to the right, so the velocities cancel. Speeds are never negative, so they cannot cancel.' }],
        explanation: 'If the average velocity were not zero, there would be a wind in the bottle.',
        errors: [
          { value: 'b', mistake: 'Took “at rest as a whole” for “every molecule at rest”', why: 'The molecules fly at some hundred metres per second. Only their vectors add up to zero.', misconceptionId: 'velocity-for-speed', key: true },
          { value: 'c', mistake: 'Left out the directions', why: 'The rms speed is made of squares, which cannot cancel. The velocities do cancel.', misconceptionId: 'velocity-for-speed' },
          { value: 'd', mistake: 'Mixed up speed and velocity', why: 'The average speed is only a little smaller than the rms speed.', misconceptionId: 'average-for-rms' },
        ],
      }),
      { type: 'exam', md: 'A numerical on the rms speed is worth **2–3 marks**. Two lines earn them: T in kelvin and **M in kg/mol**. With M in grams the answer is about 32 times too small, and a gas with 15 m/s should make you look again. For ratios do not calculate the speeds: write √(T₁M₂/T₂M₁). CBSE, JEE Main and NEET name the rms speed; JEE Advanced does not.' },
    ],
  },
  {
    conceptId: 'degrees-of-freedom',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.molecules`, mode: 'freedom' },
      {
        type: 'text',
        md: 'A bead on a wire can move in one way only, a coin on a table in two directions, a fly in a room in three. The **degrees of freedom** of a molecule are the **independent ways in which it can move** and so take up energy.\n\n- **Translation**: every molecule can move along x, y and z. That makes **3**.\n- **Rotation**: a molecule of more than one atom can also turn.\n- **Vibration**: the atoms can swing against each other, as if joined by a spring. Many molecules do so only when the gas is hot.',
      },
      {
        type: 'table',
        caption: 'Rigid molecules (no vibration)',
        head: ['Molecule', 'Translations', 'Rotations', 'Total f'],
        rows: [
          ['a single atom: He, Ne, Ar', '3', '0', '3'],
          ['two atoms: H₂, N₂, O₂, CO', '3', '2', '5'],
          ['three or more atoms, not on one line: H₂O, NH₃, CH₄', '3', '3', '6'],
        ],
      },
      {
        type: 'why',
        md: '**Why only two rotations for two atoms?** Think of a pencil. It can turn end over end about two axes at right angles to it. It can also spin about its own length, but in a molecule this turn does not count. The masses of the atoms sit in their tiny nuclei, on the axis itself, so the moment of inertia about this axis is practically zero. For the same reason a single atom has no rotation that counts. Quantum theory explains why such a turn takes up no energy at ordinary temperatures.\n\n**It is the shape that decides, not the number of atoms.** A rigid molecule whose atoms all lie on one line behaves like a pencil too.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: '**All molecules together.** 0.10 mol of ammonia, a rigid pyramid: each molecule has f = 3 + 3 = 6. There are $0.10\\times6.02\\times10^{23} = 6.02\\times10^{22}$ molecules, so $6\\times6.02\\times10^{22} = 3.61\\times10^{23}$ degrees of freedom in all.',
      },
      check(8, 'degrees-of-freedom', NO_ADVANCED, {
        prompt: 'In a molecule of acetylene the four atoms lie on one straight line. How many degrees of freedom has it, if it does not vibrate?',
        conventions: [],
        options: [
          { id: 'a', text: '5' },
          { id: 'b', text: '6' },
          { id: 'c', text: '3' },
          { id: 'd', text: '12' },
        ],
        answer: 'a',
        hints: ['Is its shape that of a pencil or that of a wide body?'],
        working: [{ title: 'Count', text: '3 translations, and 2 rotations about the axes at right angles to the line. The turn about the line itself does not count. So 3 + 2 = 5.' }],
        explanation: 'Ammonia also has four atoms, but they form a pyramid, so it has 6.',
        errors: [
          { value: 'b', mistake: 'Counted the turn about the line of the atoms', why: 'About this axis the molecule has practically no moment of inertia.', misconceptionId: 'rotation-miscounted', key: true },
          { value: 'c', mistake: 'Left out the rotations', why: 'A row of atoms can turn end over end, about two axes.', misconceptionId: 'rotation-left-out' },
          { value: 'd', mistake: 'Gave each of the four atoms three directions of its own', why: 'The atoms are tied to each other. In a rigid molecule they move together.', misconceptionId: 'directions-miscounted' },
        ],
      }),
      { type: 'exam', md: '“How many degrees of freedom …” is worth **1 mark**. Show the sum: 3 + 2 = 5. Say “rigid” or “no vibration at this temperature”, for the number depends on it. No syllabus line names vibration; leave it out unless the question says that the molecule vibrates. CBSE, JEE Main and NEET name degrees of freedom; JEE Advanced does not.' },
    ],
  },
  {
    conceptId: 'equipartition',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.molecules`, mode: 'freedom' },
      {
        type: 'text',
        md: 'The average translational energy of a molecule is $\\tfrac{3}{2}k_BT$, and it has three translations. As no direction is preferred, each of them has $\\tfrac{1}{2}k_BT$. This holds for rotations as well.\n\n**Law of equipartition of energy.** In thermal equilibrium at the absolute temperature T the energy is shared **equally** among all ways in which a molecule can hold it. Each has on average $\\tfrac{1}{2}k_BT$.\n\nThe law belongs to classical physics, and it has a limit. In ordinary gases translation and rotation have their full share. A **vibration** has it only when the gas is hot enough.',
      },
      {
        type: 'table',
        caption: 'Average energy of one molecule',
        head: ['Kind of motion', 'Each has', 'Reason'],
        rows: [
          ['translation', '½k_BT', 'kinetic energy only'],
          ['rotation', '½k_BT', 'kinetic energy only'],
          ['vibration', '2 × ½k_BT = k_BT', 'kinetic energy and potential energy of the bond'],
        ],
      },
      {
        type: 'why',
        md: '**How does the energy get shared?** By collisions. A molecule that flies fast but does not turn is hit off-centre sooner or later, and starts to turn. A fast spinning one gives some of its energy away. After very many collisions no way of moving is preferred.\n\nThe law speaks of **averages over very many molecules**. At a given moment one molecule may have ten times the average and another one nearly nothing.\n\nFor a mole of molecules with f degrees of freedom (translations and rotations) $$U = \\dfrac{f}{2}\\,N_Ak_BT = \\dfrac{f}{2}\\,RT.$$',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**One molecule.** Oxygen at −3 °C (270 K), rigid: $\\tfrac{5}{2}k_BT = \\tfrac{5}{2}\\times1.38\\times10^{-23}\\times270 = 9.32\\times10^{-21}$ J. Of this $5.59\\times10^{-21}$ J is translation and $3.73\\times10^{-21}$ J is rotation.\n\n**A gas.** 1.6 mol of argon at 22 °C (295 K), single atoms: $U = \\tfrac{3}{2}\\times1.6\\times8.31\\times295 = 5.88\\times10^3$ J.',
      },
      check(9, 'equipartition', NO_ADVANCED, {
        prompt: 'Helium and nitrogen have the same temperature. The molecules of nitrogen are rigid. Which average energies of a molecule are equal in the two gases?',
        conventions: ['Both behave as ideal gases. A molecule of helium is a single atom.'],
        options: [
          { id: 'a', text: 'Only the translational energies' },
          { id: 'b', text: 'Only the whole energies, with the rotation' },
          { id: 'c', text: 'Both the translational and the whole energies' },
          { id: 'd', text: 'Neither, because nitrogen molecules are heavier' },
        ],
        answer: 'a',
        hints: ['How many degrees of freedom has each molecule?'],
        working: [{ title: 'Count shares', text: 'Each degree of freedom has ½k_BT. Both molecules have three translations: (3/2)k_BT. Nitrogen has two rotations besides, so its whole energy is (5/2)k_BT.' }],
        explanation: 'So a mole of nitrogen holds more internal energy than a mole of helium at the same temperature.',
        errors: [
          { value: 'c', mistake: 'Left out the rotations of nitrogen', why: 'Two rotations add 2 × ½k_BT to the energy of a nitrogen molecule.', misconceptionId: 'rotation-energy-left-out', key: true },
          { value: 'b', mistake: 'Shared one fixed amount among more ways of moving', why: 'It is the share of each degree of freedom that is fixed by T, not the whole.', misconceptionId: 'rotation-energy-left-out' },
          { value: 'd', mistake: 'Let the mass decide', why: 'The mass does not stand in ½k_BT. Heavier molecules are slower.', misconceptionId: 'mass-decides' },
        ],
      }),
      { type: 'exam', md: 'CBSE asks for the **statement only**, without a proof (**1–2 marks**): “in thermal equilibrium”, “equally among all degrees of freedom”, “on average ½k_BT each”. Then comes its use for the heat capacities of gases. JEE Main and NEET name the law as well; JEE Advanced does not. **Extra**: no syllabus line names vibration. If an entrance question says that the molecule vibrates, give the vibration k_BT, not ½k_BT.' },
    ],
  },
  {
    conceptId: 'gas-heat-capacities',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.molecules`, mode: 'freedom' },
      {
        type: 'text',
        md: 'In the last two chapters $C_V$ and $C_P$ were measured values. Now they can be **counted**. A mole of a gas with f active degrees of freedom has $U = \\tfrac{f}{2}RT$. At a constant volume all the heat goes into U, so $$C_V = \\dfrac{f}{2}R, \\qquad C_P = C_V + R = \\dfrac{f + 2}{2}R, \\qquad \\gamma = \\dfrac{C_P}{C_V} = 1 + \\dfrac{2}{f}.$$ Here f counts translations and rotations. $C_P - C_V = R$ holds for **every** ideal gas, whatever its molecules are.',
      },
      {
        type: 'table',
        caption: 'Rigid molecules; values in J/(mol K) with R = 8.31',
        head: ['Molecule', 'f', 'Cᵥ', 'Cₚ', 'γ'],
        rows: [
          ['a single atom', '3', '(3/2)R = 12.5', '(5/2)R = 20.8', '5/3 = 1.67'],
          ['two atoms', '5', '(5/2)R = 20.8', '(7/2)R = 29.1', '7/5 = 1.40'],
          ['several atoms, not on one line', '6', '3R = 24.9', '4R = 33.2', '4/3 = 1.33'],
        ],
      },
      {
        type: 'why',
        md: '**How good is this?** For helium, argon, hydrogen, nitrogen and oxygen at room temperature the measured values lie within a few per cent of the table. For larger molecules they are higher, because these molecules also **vibrate**. A vibration that is fully active has the energy k_BT, so it adds **R** to $C_V$. In a cool gas it adds much less. As a gas gets hotter, more and more vibrations join in, and its heat capacity grows. The formula with f is right only for the ways of moving that are **active** at the given temperature. (The lab counts an active vibration as 2 in f, one for each ½k_BT.)\n\n**Solids.** An atom in a solid does not travel; it swings about its place in three directions. Three vibrations with k_BT each make $U = 3RT$ for a mole, so $C\\approx3R$. Most metals come close to this at room temperature; carbon as diamond stays far below. This is in the textbook, but no syllabus line names it.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Heat.** 0.50 mol of neon is warmed by 55 °C at a constant pressure: $Q = 0.50\\times\\tfrac{5}{2}\\times8.31\\times55 = 571$ J.\n\n**A mixture** (for the entrance papers). 3 mol of helium and 5 mol of nitrogen. The heats add up, so average the heat capacities over the moles: $C_V = \\dfrac{3\\times\\tfrac{3}{2}R + 5\\times\\tfrac{5}{2}R}{8} = 2.125\\,R$. Then $C_P = 3.125\\,R$ and $\\gamma = \\dfrac{3.125}{2.125} = 1.47$. Never average γ itself.',
      },
      check(10, 'gas-heat-capacities', ALL, {
        prompt: 'One mole of helium and one mole of nitrogen are in two rigid vessels at the same temperature. Both get the same small amount of heat. Which gas becomes hotter?',
        conventions: ['Both behave as ideal gases. A molecule of helium is a single atom. A molecule of nitrogen has two atoms and does not vibrate.'],
        options: [
          { id: 'a', text: 'Helium' },
          { id: 'b', text: 'Nitrogen' },
          { id: 'c', text: 'Both become equally hot, because the moles and the heat are equal.' },
          { id: 'd', text: 'Both become equally hot, because Cₚ − Cᵥ is R for both.' },
        ],
        answer: 'a',
        hints: ['Into how many ways of moving does the heat go in each gas?'],
        working: [{ title: 'Heat capacities', text: 'Helium has Cᵥ = (3/2)R, nitrogen (5/2)R. ΔT = Q/(μCᵥ) is larger for the smaller heat capacity.' }],
        explanation: 'In nitrogen a part of the heat goes into rotation, and only the translation counts for the temperature.',
        errors: [
          { value: 'c', mistake: 'Left out the kind of molecule', why: 'A mole of nitrogen has two more degrees of freedom, and each of them takes its share of the heat.', misconceptionId: 'wrong-freedom', key: true },
          { value: 'b', mistake: 'Took the larger heat capacity for the larger rise', why: 'A gas with a larger heat capacity needs more heat for each degree, so it warms less.', misconceptionId: 'wrong-freedom' },
          { value: 'd', mistake: 'Took the difference of the heat capacities for the heat capacity', why: 'At a constant volume Cᵥ counts, and it is not the same for both gases.', misconceptionId: 'cp-cv-swapped' },
        ],
      }),
      { type: 'exam', md: '“Use the law of equipartition to find Cᵥ, Cₚ and γ of a monatomic gas and of a rigid diatomic gas” is a regular **3-mark** question: the law, then one line for each gas. Start from U = (f/2)RT, not from the result. JEE Advanced names Cᵥ and Cₚ of monatomic and diatomic gases, so this table is needed there too. A mixture of two gases is an entrance question; so is an active vibration, which no syllabus line names (**extra**).' },
    ],
  },
  {
    conceptId: 'mean-free-path',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.molecules`, mode: 'path' },
      {
        type: 'text',
        md: 'Molecules of air fly about as fast as a bullet. Still, the smell from the kitchen takes minutes to reach you, and far longer if the air is quite still. The reason: a molecule never gets far. It hits another one, flies off in a new direction, hits the next one. Its path is a long zigzag.\n\nThe **mean free path** l is the average distance that a molecule flies **between two collisions**: $$l = \\dfrac{1}{\\sqrt{2}\\,\\pi\\,n\\,d^2},$$ where n is the number of molecules in a cubic metre and d the diameter of a molecule. The lab writes λ for l.',
      },
      {
        type: 'steps',
        title: 'Where the formula comes from',
        steps: [
          { title: 'When do two balls touch?', md: 'When their centres are one diameter d apart. So a flying molecule hits every molecule whose centre lies within the distance d of its path.' },
          { title: 'The tube', md: 'In the time t, with the average speed v, it sweeps a tube with the cross-section $\\pi d^2$ and the length $vt$. In it are $n\\pi d^2vt$ molecules, and it hits each of them.' },
          { title: 'Path for one hit', md: 'Way divided by number of hits: $\\dfrac{vt}{n\\pi d^2vt} = \\dfrac{1}{n\\pi d^2}$.' },
          { title: 'The others move too', md: 'On average the speed relative to the other molecules is √2 times v, so there are √2 times as many hits. This brings in the factor √2.' },
        ],
      },
      {
        type: 'why',
        md: '**What changes l?** Only the crowd, n, and the size, d. Ask first what happens to **n = P/(k_BT)**:\n\n- **Sealed rigid vessel**, heated: the same molecules in the same volume, so n and **l stay the same**. The molecules are faster, so they collide **more often**, but the way between two hits is as long as before.\n- **Constant pressure**, heated: the gas expands, n falls as 1/T, so **l grows with T**.\n- **Constant temperature**, higher pressure: n grows with P, so **l falls as 1/P**.\n\nThe number of collisions of a molecule in a second is v/l, and the time between two of them is l/v.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: 'A gas has $n = 3.0\\times10^{25}$ molecules in a cubic metre, with a diameter of $2.4\\times10^{-10}$ m and an average speed of 460 m/s. With √2 π = 4.44: $l = \\dfrac{1}{4.44\\times3.0\\times10^{25}\\times5.76\\times10^{-20}} = 1.30\\times10^{-7}$ m. This is more than 500 diameters. A molecule makes $\\dfrac{460}{1.30\\times10^{-7}} = 3.5\\times10^9$ collisions in a second.',
      },
      check(11, 'mean-free-path', NO_ADVANCED, {
        prompt: 'A pump takes gas out of a rigid flask until only one thousandth of the molecules is left. The temperature stays the same. What happens to the mean free path?',
        conventions: ['The formula for the mean free path of a large amount of gas is used. The size of the flask is left out.'],
        options: [
          { id: 'a', text: 'It becomes 1000 times as long.' },
          { id: 'b', text: 'It becomes one thousandth as long.' },
          { id: 'c', text: 'It stays the same, because the temperature stays the same.' },
          { id: 'd', text: 'It becomes about 32 times as long, the square root of 1000.' },
        ],
        answer: 'a',
        hints: ['What happens to the number of molecules in a cubic metre?'],
        working: [{ title: 'Number density', text: 'The volume is the same, so n falls to one thousandth. l goes with 1/n, so it becomes 1000 times as long.' }],
        explanation: 'In a very good vacuum the calculated path is longer than the flask. Then a molecule flies from wall to wall.',
        errors: [
          { value: 'c', mistake: 'Let the temperature decide', why: 'The temperature counts only through n, and here n changes although T does not.', misconceptionId: 'path-with-temperature', key: true },
          { value: 'b', mistake: 'Turned the ratio upside down', why: 'With fewer molecules in the way each one flies farther.', misconceptionId: 'density-inverted' },
          { value: 'd', mistake: 'Took a root as for the speed', why: 'The root belongs to the rms speed and T. The free path goes with 1/n itself.', misconceptionId: 'path-with-speed' },
        ],
      }),
      { type: 'exam', md: 'Definition with formula: **2 marks**. Say what n and d mean, and do not take d for a radius. For “how does l change?” write n = P/(k_BT) first; the answer depends on what is held fixed, so say “at constant volume” or “at constant pressure”. CBSE, JEE Main and NEET name the mean free path; JEE Advanced does not.' },
    ],
  },
];
