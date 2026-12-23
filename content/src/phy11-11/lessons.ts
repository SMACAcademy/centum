import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-11 Thermodynamics: the teaching blocks and one check per concept. Each opens on a lab mode
 * (docs/chapters/physics-11-11.md lists them). The isothermal work, the adiabatic work and Cp − Cv = R are storyboards of 3
 * marks each, as their exam notes, long answers and ordering item have them. No number here is a case, or the ratio of a
 * case, that a generator can draw or a hand-written question sets. Checked against the 2026-27 reprint, whose wording,
 * examples and figures are not used (ADR 0005).
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const IDS = ['a', 'b', 'c', 'd'] as const;
const ALL: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
/** Thermal equilibrium and the zeroth law: not named by JEE Advanced. */
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
/** Engines, refrigerators and the Carnot engine: JEE Advanced alone. */
const ADVANCED: ExamTag[] = ['jee-adv'];

/** A check is written with the right answer first; it is moved to position k mod 4, so answers are spread over a to d. */
const check = (k: number, conceptId: string, q: CheckBody, exams: ExamTag[] = ALL): { type: 'check'; question: McqQuestion } => {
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

/** Two ways from (5 litres, 240 kPa) to (15 litres, 80 kPa). */
const TWO_WAYS: GraphFigure = {
  type: 'graph',
  xLabel: 'volume V',
  yLabel: 'pressure P',
  xUnit: 'litres',
  yUnit: 'kPa',
  x: [0, 16],
  y: [0, 280],
  gridStep: [5, 40],
  series: [
    { label: 'way 1: straight line', points: [[5, 240], [15, 80]], style: 'solid' },
    { label: 'way 2: first cool, then expand', points: [[5, 240], [5, 80], [15, 80]], style: 'dashed' },
  ],
  ariaSummary: 'Pressure against volume. Way 1 is a straight line from 240 kPa at 5 litres down to 80 kPa at 15 litres. Way 2 first goes straight down to 80 kPa at 5 litres and then along 80 kPa to 15 litres. The area under way 1 is larger.',
};

const curve = (P: (V: number) => number): [number, number][] => [5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20].map((V) => [V, Number(P(V).toFixed(1))]);
/** From one state, 300 kPa and 5 litres: an isotherm and an adiabat with γ = 1.4. */
const TWO_CURVES: GraphFigure = {
  type: 'graph',
  xLabel: 'volume V',
  yLabel: 'pressure P',
  xUnit: 'litres',
  yUnit: 'kPa',
  x: [0, 21],
  y: [0, 320],
  gridStep: [5, 40],
  series: [
    { label: 'isothermal', points: curve((V) => 1500 / V), style: 'solid' },
    { label: 'adiabatic', points: curve((V) => 300 * (5 / V) ** 1.4), style: 'dashed' },
  ],
  ariaSummary: 'Pressure against volume for one gas that expands from 300 kPa at 5 litres. Along the isotherm the pressure is 150 kPa at 10 litres and 75 kPa at 20 litres. The adiabat falls faster: 114 kPa at 10 litres and 43 kPa at 20 litres.',
};

/** A clockwise rectangle, 5 to 11 litres and 80 to 230 kPa. */
const CYCLE: GraphFigure = {
  type: 'graph',
  xLabel: 'volume V',
  yLabel: 'pressure P',
  xUnit: 'litres',
  yUnit: 'kPa',
  x: [0, 12],
  y: [0, 280],
  gridStep: [1, 40],
  series: [{ label: 'one cycle, clockwise', points: [[5, 80], [5, 230], [11, 230], [11, 80], [5, 80]], style: 'solid' }],
  ariaSummary: 'Pressure against volume: a rectangle. From 80 kPa at 5 litres the gas goes up to 230 kPa, then along 230 kPa to 11 litres, down to 80 kPa, and back along 80 kPa to 5 litres.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'thermal-equilibrium',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gas`, mode: 'contact' },
      {
        type: 'text',
        md: 'Put a hot vessel of gas next to a cold one. The wall between them decides what happens.\n\n- A wall that **lets heat pass** (a thin metal sheet) is called **diathermic**. The two gases change until nothing changes any more. They are then in **thermal equilibrium**.\n- A wall that **lets no heat pass** (an ideal insulator) is called **adiabatic**. Each gas keeps its own state, whatever the other one does.\n\nWhat has become equal at the end? Not the pressure, not the volume, not the energy: these can differ. It is the **temperature**. Heat passes by itself from the higher temperature to the lower one, and stops when both are equal.',
      },
      {
        type: 'why',
        md: '**The zeroth law.** If A is in thermal equilibrium with C, and B is in thermal equilibrium with C, then A and B are in thermal equilibrium with each other. This sounds obvious, but it is a law of experience, and it is what makes a **thermometer** possible. C is the thermometer: if it shows the same for A and for B, no heat will pass when A and B touch, although they have never met before.\n\nSo temperature can be **defined** by it: it is the quantity that is equal for all systems in thermal equilibrium with one another. The law got its number late, after the first and the second one, because it has to stand before them.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Which way?** A block at 310 K stands in a room at 36 °C. The room has 36 + 273 = 309 K, so heat passes from the block to the room. Compare only after both are in one unit.\n\n**What temperature at the end?** Gas A with a heat capacity of 2 kJ/K is at 95 °C, gas B with 8 kJ/K is at 45 °C. They share heat through a metal wall, and nothing is lost: $2\\,(95 - T) = 8\\,(T - 45)$, so $T = \\dfrac{190 + 360}{10} = 55\\ ^\\circ\\text{C}$. This is nearer to the temperature of B, the one with the larger heat capacity; the plain average, 70 °C, is wrong.',
      },
      check(
        1,
        'thermal-equilibrium',
        {
          prompt: 'A thermometer shows the same reading in a glass of juice and in a bucket of water. Then the glass is put into the bucket. What happens?',
          conventions: ['Before each reading the thermometer was left in the liquid long enough.'],
          options: [
            { id: 'a', text: 'No heat passes between the juice and the water.' },
            { id: 'b', text: 'Heat passes from the bucket to the glass, because the bucket holds more energy.' },
            { id: 'c', text: 'Nobody can tell, because the juice and the water have not touched before.' },
            { id: 'd', text: 'Heat passes until both have the same amount of internal energy.' },
          ],
          answer: 'a',
          hints: ['Which law speaks about two systems and a third one?'],
          working: [{ title: 'Zeroth law', text: 'The juice and the water are each in thermal equilibrium with the thermometer in the same state. So they are in thermal equilibrium with each other, and no heat passes.' }],
          explanation: 'Every use of a thermometer relies on this law.',
          errors: [
            { value: 'b', mistake: 'Let the amount of energy decide', why: 'The bucket does hold more internal energy, but only a difference of temperature makes heat pass.', misconceptionId: 'heat-by-energy', key: true },
            { value: 'c', mistake: 'Took contact as necessary for thermal equilibrium', why: 'Equal temperatures are enough. The zeroth law tells it in advance.', misconceptionId: 'equilibrium-misjudged' },
            { value: 'd', mistake: 'Made the energies equal, not the temperatures', why: 'In equilibrium the temperatures are equal. The internal energies may be very different.', misconceptionId: 'heat-by-energy' },
          ],
        },
        NO_ADVANCED,
      ),
      { type: 'exam', md: 'The zeroth law is worth **1 mark**: name three systems, and say “each separately with the third”. If the meaning of temperature is asked, add that it is what systems in thermal equilibrium have in common. “Same temperature”, not “same heat”. The board, JEE Main and NEET name this topic; JEE Advanced does not.' },
    ],
  },
  {
    conceptId: 'internal-energy',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gas`, mode: 'process' },
      {
        type: 'text',
        md: 'The **internal energy** U of a gas is the energy of the random motion of its molecules, together with the energy of the forces between them. The motion of the gas **as a whole** does not belong to it: a gas bottle in a fast car is not hotter for that.\n\nU can be changed in two ways. **Heat** is energy that passes because of a difference of temperature. **Work** is energy that passes in another way, for example when a piston moves. Both are energy **on its way**. Once inside, it is internal energy, and nobody can tell how it came in. So a gas does not “contain heat” or “contain work”.\n\nIn a state of equilibrium P, V, T, μ and U each have one value, however the gas got there. They are **state variables**. An **equation of state** links them; for an ideal gas it is $$PV = \\mu RT.$$ With no forces between its molecules, an **ideal gas** has an internal energy that depends on its **temperature only** (for a fixed amount): $\\Delta U = \\mu C_v\\,\\Delta T$ on **every** path.',
      },
      {
        type: 'table',
        caption: 'Divide a gas in equilibrium into two equal halves by a thin wall',
        head: ['Kind of variable', 'In each half', 'Examples'],
        rows: [
          ['Extensive', 'half as large', 'U, V, mass, number of moles μ'],
          ['Intensive', 'the same', 'P, T, density'],
          ['Not a state variable', 'the question has no meaning', 'heat ΔQ, work ΔW'],
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Equation of state.** 6 mol of a gas fill 90 litres at −3 °C. T = 270 K and V = 0.090 m³, so $P = \\dfrac{6\\times8.31\\times270}{0.090} = 1.50\\times10^5$ Pa.\n\n**Change of U.** 6 mol of carbon dioxide (Cₚ = 37.0, Cᵥ = 28.5 J/(mol K)) get warmer by 10 K at a constant pressure. $\\Delta U = 6\\times28.5\\times10 = 1710$ J. It is Cᵥ, although the volume changes: U does not know the path.\n\n**Two paths.** From A to B a gas takes in 480 J of heat and does 130 J of work, so U grows by 350 J. On another way from A to B it takes in only 380 J. U grows by 350 J again, so the work is 30 J.',
      },
      check(2, 'internal-energy', {
        prompt: 'A gas has taken in 90 J of heat and has done 90 J of work. What is true of the gas now?',
        conventions: [],
        options: [
          { id: 'a', text: 'It has the same internal energy as before.' },
          { id: 'b', text: 'It contains 90 J more heat than before.' },
          { id: 'c', text: 'It contains 90 J more heat and 90 J less work than before.' },
          { id: 'd', text: 'Its internal energy has grown by 180 J.' },
        ],
        answer: 'a',
        hints: ['How much energy went in, and how much went out?'],
        working: [{ title: 'Count the energy', text: '90 J went in as heat and 90 J went out as work, so the internal energy is what it was.' }],
        explanation: 'Heat and work are names for energy on its way. They are not stored under these names.',
        errors: [
          { value: 'b', mistake: 'Took heat as something stored in the gas', why: 'After the transfer there is only internal energy. The gas gave just as much away as work.', misconceptionId: 'heat-in-body', key: true },
          { value: 'c', mistake: 'Took heat and work for state variables', why: 'A state has no amount of heat and no amount of work. It has an internal energy.', misconceptionId: 'heat-in-body' },
          { value: 'd', mistake: 'Added the work that the gas did', why: 'This work took energy out of the gas, so it is subtracted.', misconceptionId: 'sign-of-work' },
        ],
      }),
      { type: 'exam', md: '“Internal energy is a state variable; heat and work are not” earns **1 mark** with a reason: ΔU depends on the two states only, ΔQ and ΔW also on the path. Write T in kelvin and V in m³ on a line of their own before you use PV = μRT. Our questions take R = 8.31 J/(mol K); the labs work with 8.314, so their last figure may differ a little.' },
    ],
  },
  {
    conceptId: 'first-law',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gas`, mode: 'process' },
      {
        type: 'text',
        md: 'Give the heat ΔQ to a gas. A part stays in it as internal energy, the rest leaves it as work: $$\\Delta Q = \\Delta U + \\Delta W.$$ This is the **first law of thermodynamics**. It is the conservation of energy, with heat counted as energy.\n\nIf the gas pushes a piston at the pressure P, its work is PΔV, so $\\Delta Q = \\Delta U + P\\,\\Delta V$. ΔQ and ΔW each depend on the path, but their **difference** ΔQ − ΔW = ΔU does not.\n\nThe law also says that heat is not the only way to warm something. If work is done on a body and little heat escapes, it gets warmer: rubbed hands, a drill bit, stirred oil.',
      },
      {
        type: 'table',
        caption: 'The signs in physics: W is the work done by the gas',
        head: ['Quantity', 'Positive when', 'Negative when'],
        rows: [
          ['ΔQ', 'the gas takes in heat', 'the gas gives out heat'],
          ['ΔW', 'the gas does work (it expands)', 'work is done on the gas (it is compressed)'],
          ['ΔU', 'the internal energy grows', 'the internal energy falls'],
        ],
      },
      {
        type: 'why',
        md: '**Physics and chemistry.** Your chemistry book writes ΔU = q + w. There w is the work done **on** the system, so it has the opposite sign: w = −ΔW. Both say the same: heat that goes in raises U, and work that the gas does lowers it. In physics answers use ΔQ = ΔU + ΔW.\n\n**Changes of state.** While a liquid boils, its temperature stays the same, but U grows a lot, because the molecules are pulled apart. A small part of the latent heat leaves at once as work, because the vapour pushes the air away.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Signs.** A piston does 85 J of work on a gas, and the gas gives out 35 J of heat. ΔQ = −35 J and ΔW = −85 J, so ΔU = −35 + 85 = **+50 J**.\n\n**A missing term.** A gas takes in 9.2 kJ, and U grows by 5.5 kJ. It does 9.2 − 5.5 = 3.7 kJ of work.\n\n**Stirring.** A paddle does 75 J of work on water in every second, and 25 J of heat escape. In 6 minutes U grows by 50 × 360 = 18 000 J = 18 kJ.\n\n**Boiling.** 0.8 kg of a liquid with L = 3.0 × 10⁵ J/kg turns into 0.3 m³ of vapour at 1.0 × 10⁵ Pa. ΔQ = 240 kJ, ΔW = 30 kJ, so U grows by 210 kJ.',
      },
      check(3, 'first-law', {
        prompt: 'A closed, well-insulated bottle is half full of water. It is shaken hard for ten minutes. What happens to the temperature of the water?',
        conventions: ['No heat passes through the wall of the bottle.'],
        options: [
          { id: 'a', text: 'It rises a little, because work is done on the water.' },
          { id: 'b', text: 'It stays the same, because no heat passes in.' },
          { id: 'c', text: 'It falls a little, because the water does work while it moves.' },
          { id: 'd', text: 'It rises, because shaking gives heat to the water.' },
        ],
        answer: 'a',
        hints: ['ΔQ = 0. What is the sign of ΔW?'],
        working: [{ title: 'First law', text: 'ΔQ = 0, and the hand does work on the water, so ΔW is negative. ΔU = −ΔW is positive: the water gets warmer.' }],
        explanation: 'The rise is far too small to feel, but a good thermometer shows it.',
        errors: [
          { value: 'b', mistake: 'Thought that only heat can warm a body', why: 'U can also grow by work. Here friction inside the water spreads this energy over the molecules.', misconceptionId: 'only-heat-warms', key: true },
          { value: 'c', mistake: 'Took the work for work done by the water', why: 'The hand moves the bottle, so the work is done on the water.', misconceptionId: 'sign-of-work' },
          { value: 'd', mistake: 'Called the work heat', why: 'Heat passes because of a difference of temperature. There is none here, and the wall lets no heat pass.', misconceptionId: 'only-heat-warms' },
        ],
      }),
      { type: 'exam', md: 'For “state the first law” (**1 mark**, **3** with its special cases) write the equation **and** what each sign means. In a numerical write ΔQ and ΔW with their signs on the first line; most lost marks here are lost signs. Physics papers want ΔQ = ΔU + ΔW, chemistry papers ΔU = q + w.' },
    ],
  },
  {
    conceptId: 'work-pv',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gas`, mode: 'process' },
      {
        type: 'text',
        md: 'A gas at the pressure P pushes a piston of area A out by the small distance Δx. The force is PA, so the work is $PA\\,\\Delta x = P\\,\\Delta V$. For the whole way add up all the small parts: $$W = \\int_{V_1}^{V_2} P\\,dV.$$ In a P–V diagram this is the **area under the curve**, down to P = 0.\n\n- **Expansion** (to the right): the gas does positive work.\n- **Compression** (to the left): the work done by the gas is negative; the surroundings do the work.\n- **Constant volume** (straight up or down): no area, no work, however much the pressure changes.\n- **Constant pressure**: a rectangle, W = P(V₂ − V₁).\n- **Straight line**: a trapezium, the mean of the two pressures times the change of the volume.',
      },
      { type: 'figure', figure: TWO_WAYS },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Constant pressure.** At 1.6 × 10⁵ Pa a gas grows from 10 to 16 litres: $W = 1.6\\times10^5\\times6\\times10^{-3} = 960$ J.\n\n**A piston.** At 1.4 × 10⁵ Pa a gas moves a piston of 30 cm² by 10 cm. The force is $1.4\\times10^5\\times30\\times10^{-4} = 420$ N, the work $420\\times0.10 = 42$ J.\n\n**The two ways in the graph above.** Way 1: $\\dfrac{240 + 80}{2}\\times10 = 1600$ J, since 1 kPa × 1 litre = 1 J. Way 2: 0 while the gas cools, then $80\\times10 = 800$ J. The two states are the same, the works are not: **work depends on the path**.',
      },
      check(4, 'work-pv', {
        prompt: 'A gas is heated in a rigid steel bottle until its pressure is twice as large. How much work does the gas do on the bottle?',
        conventions: ['The bottle does not expand. P is the first pressure and V the volume.'],
        options: [
          { id: 'a', text: 'None' },
          { id: 'b', text: 'PV' },
          { id: 'c', text: '2PV' },
          { id: 'd', text: '1.5PV' },
        ],
        answer: 'a',
        hints: ['Does the wall of the bottle move?'],
        working: [{ title: 'Area', text: 'In the P–V diagram the gas moves straight up. ΔV = 0, so there is no area under the way, and no work.' }],
        explanation: 'The gas pushes hard, but a force does work only if something moves. All the heat becomes internal energy.',
        errors: [
          { value: 'b', mistake: 'Used VΔP for the work', why: 'Work is P times a change of the volume. Here the pressure changes, not the volume.', misconceptionId: 'work-at-constant-volume', key: true },
          { value: 'c', mistake: 'Took the final product PV for the work', why: 'PV belongs to a state. Work needs a change of the volume.', misconceptionId: 'product-as-work' },
          { value: 'd', mistake: 'Took the mean pressure times the volume', why: 'The mean pressure must be multiplied by the change of the volume, and this is zero.', misconceptionId: 'work-at-constant-volume' },
        ],
      }),
      { type: 'exam', md: '“Work done by a gas = area under the P–V curve” is a sure **1 mark** with a sketch: label the axes, mark both volumes, shade down to the V-axis. Say **by** the gas or **on** the gas. Shortcuts that save time: 1 litre = 10⁻³ m³ and 1 kPa × 1 litre = 1 J.' },
    ],
  },
  {
    conceptId: 'isothermal',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gas`, mode: 'process' },
      {
        type: 'text',
        md: '**Isothermal** means: at a constant temperature. Put the gas into a thin metal cylinder, stand it in a large water bath, and move the piston **slowly**. Whenever the gas starts to get colder or warmer, heat passes and makes up for it.\n\nFor a fixed amount of an ideal gas $PV = \\mu RT$ is then constant: P goes with 1/V. In the P–V diagram this is a falling curve, an **isotherm**; a higher temperature gives a curve farther from the origin.\n\nU of an ideal gas depends on T only, so ΔU = 0 and the first law gives **ΔQ = ΔW**:\n\n- in an expansion the gas takes in heat, and all of it becomes work;\n- in a compression all the work done on the gas leaves it as heat.\n\nSo “the temperature stays the same” does **not** mean “no heat passes”.',
      },
      {
        type: 'storyboard',
        id: 'sb-isothermal',
        title: 'Work done in an isothermal expansion',
        steps: [
          { md: '**Start.** μ moles of an ideal gas go slowly from V₁ to V₂ at the constant temperature T. We look for the work W done by the gas.', changed: ['μ', 'T', 'V₁', 'V₂'] },
          { md: '**Add up** the small works PΔV: $W = \\displaystyle\\int_{V_1}^{V_2} P\\,dV$.', changed: ['W = ∫P dV'], marks: 1 },
          { md: '**Replace P** by the equation of state, $P = \\dfrac{\\mu RT}{V}$. μ, R and T are constant, so they go in front: $W = \\mu RT\\displaystyle\\int_{V_1}^{V_2}\\dfrac{dV}{V}$.', changed: ['P = μRT/V'], marks: 1 },
          { md: '**Integrate**: $W = \\mu RT\\,\\ln\\dfrac{V_2}{V_1}$. With PV constant this is also $P_1V_1\\ln\\dfrac{V_2}{V_1} = \\mu RT\\,\\ln\\dfrac{P_1}{P_2}$.', changed: ['W = μRT ln(V₂/V₁)'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Expansion.** 1.5 mol at 177 °C (450 K) expand isothermally to 6 times the volume, ln 6 = 1.79. $W = 1.5\\times8.31\\times450\\times1.79 = 1.00\\times10^4$ J, and the bath gives just as much heat.\n\n**Compression.** 9 litres at 200 kPa are pressed together isothermally to 3 litres. The pressure becomes $200\\times\\dfrac{9}{3} = 600$ kPa. The work done on the gas is $200\\times9\\times\\ln3 = 1800\\times1.10 = 1980$ J, and 1980 J of heat go to the bath.\n\n**Only the ratio counts.** From 2 to 14 litres a gas does the same isothermal work as from 14 to 98 litres: both times the volume becomes 7 times as large.',
      },
      check(5, 'isothermal', {
        prompt: 'An ideal gas is compressed isothermally. Which of these does not change?',
        conventions: ['No gas escapes.'],
        options: [
          { id: 'a', text: 'Its internal energy' },
          { id: 'b', text: 'Its pressure' },
          { id: 'c', text: 'Its density' },
          { id: 'd', text: 'None of its properties stays the same, because work is done on it.' },
        ],
        answer: 'a',
        hints: ['On what does the internal energy of an ideal gas depend?'],
        working: [{ title: 'Constant temperature', text: 'U of a fixed amount of an ideal gas depends on T only, and T does not change. P and the density grow as the volume shrinks.' }],
        explanation: 'The work done on the gas does not stay in it: it leaves as heat.',
        errors: [
          { value: 'd', mistake: 'Let the work raise the internal energy', why: 'It would, if no heat could leave. Here just as much heat goes out as work goes in.', misconceptionId: 'energy-changes', key: true },
          { value: 'b', mistake: 'Kept the pressure constant', why: 'PV is constant, so a smaller volume has a higher pressure.', misconceptionId: 'inverse-as-linear' },
          { value: 'c', mistake: 'Kept the density constant', why: 'The same mass sits in a smaller volume, so the density grows.', misconceptionId: 'inverse-as-linear' },
        ],
      }),
      { type: 'exam', md: 'The derivation of W = μRT ln(V₂/V₁) earns **3 marks**: the integral, P from the equation of state, the logarithm. Say why T may go in front of the integral. In numericals use kelvin, and take the **natural** logarithm, 2.303 times the common one. Then add the sentence “ΔU = 0, so ΔQ = W”.' },
    ],
  },
  {
    conceptId: 'adiabatic',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gas`, mode: 'compare' },
      {
        type: 'text',
        md: '**Adiabatic** means: no heat passes. The gas is well insulated, or the change is so quick that there is no time for heat. With ΔQ = 0 the first law gives **ΔU = −ΔW**:\n\n- a gas that expands and pushes a piston pays with its own energy: it **cools**;\n- a gas that is compressed keeps the work: it gets **warmer**. In a diesel engine the air gets so hot that the fuel burns without a spark.\n\nSo adiabatic does **not** mean “at a constant temperature”.\n\nIf the gas is also in equilibrium all the way, an ideal gas follows $$PV^\\gamma = \\text{constant}, \\qquad TV^{\\gamma - 1} = \\text{constant}, \\qquad \\gamma = \\dfrac{C_p}{C_v}.$$ γ is above 1: 5/3 for gases with single atoms such as helium, and about 1.4 for air. The second form follows from the first with P = μRT/V.',
      },
      { type: 'figure', figure: TWO_CURVES },
      {
        type: 'storyboard',
        id: 'sb-adiabatic',
        title: 'Work done in an adiabatic expansion',
        steps: [
          { md: '**Start.** An ideal gas goes slowly from P₁, V₁, T₁ to P₂, V₂, T₂, and no heat passes. So $PV^\\gamma = K$ all the way, with a constant K.', changed: ['PV^γ = K'] },
          { md: '**Replace P** in the integral: $W = \\displaystyle\\int_{V_1}^{V_2}P\\,dV = K\\displaystyle\\int_{V_1}^{V_2}\\dfrac{dV}{V^\\gamma}$.', changed: ['P = K/V^γ'], marks: 1 },
          { md: '**Integrate**: $W = \\dfrac{K}{1 - \\gamma}\\left[\\dfrac{1}{V_2^{\\gamma - 1}} - \\dfrac{1}{V_1^{\\gamma - 1}}\\right]$.', changed: ['the integral'], marks: 1 },
          { md: '**Put K back**: $K = P_2V_2^\\gamma$ in the first term and $K = P_1V_1^\\gamma$ in the second. $W = \\dfrac{P_2V_2 - P_1V_1}{1 - \\gamma} = \\dfrac{P_1V_1 - P_2V_2}{\\gamma - 1} = \\dfrac{\\mu R\\,(T_1 - T_2)}{\\gamma - 1}$.', changed: ['W = μR(T₁ − T₂)/(γ − 1)'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Without powers.** 0.8 mol of helium (Cᵥ = 12.5 J/(mol K)) expands adiabatically and does 300 J of work: $\\Delta T = -\\dfrac{300}{0.8\\times12.5} = -30$ K.\n\n**Compression.** Air (γ = 1.4) at 90 kPa and 7 °C is pressed adiabatically into 1/6 of its volume; $6^{0.4} = 2.05$. $T_2 = 280\\times2.05 = 574$ K, and $P_2 = 90\\times6\\times2.05 = 1110$ kPa. At a constant temperature the pressure would be only 540 kPa.\n\n**Work from the temperatures.** 1.5 mol with γ = 5/3 cool from 60 °C to −40 °C: $W = \\dfrac{1.5\\times8.31\\times100}{2/3} = 1870$ J.\n\n**Work from P and V.** 4 litres at 700 kPa (γ = 1.4) expand adiabatically to 6 times the volume. PV falls from 2800 J to $\\dfrac{2800}{2.05} = 1366$ J, so $W = \\dfrac{2800 - 1366}{0.4} = 3590$ J.',
      },
      check(6, 'adiabatic', {
        prompt: 'A gas in a well-insulated cylinder is pressed together. What happens to its temperature?',
        conventions: ['The gas behaves as an ideal gas, and no heat passes.'],
        options: [
          { id: 'a', text: 'It rises, because the work done on the gas stays in it.' },
          { id: 'b', text: 'It stays the same, because no heat passes.' },
          { id: 'c', text: 'It stays the same, because PV is constant.' },
          { id: 'd', text: 'It falls, because the gas has less room.' },
        ],
        answer: 'a',
        hints: ['First law with ΔQ = 0.'],
        working: [{ title: 'First law', text: 'ΔU = −ΔW. The piston does work on the gas, so ΔW is negative and ΔU positive. For an ideal gas a larger U means a higher T.' }],
        explanation: 'Its pressure therefore grows for two reasons: less room, and a higher temperature.',
        errors: [
          { value: 'b', mistake: 'Thought that without heat the temperature cannot change', why: 'Work changes the internal energy just as heat does.', misconceptionId: 'temperature-constant', key: true },
          { value: 'c', mistake: 'Used PV = constant', why: 'This holds at a constant temperature. Without heat the gas follows PV^γ = constant.', misconceptionId: 'boyle-used' },
          { value: 'd', mistake: 'Let a compression cool the gas', why: 'TV^(γ − 1) is constant, so a smaller volume means a higher temperature.', misconceptionId: 'ratio-inverted' },
        ],
      }),
      { type: 'exam', md: 'The derivation of W = μR(T₁ − T₂)/(γ − 1) earns **3 marks**: P = K/V^γ in the integral, the integration, K put back. PV^γ = constant may be quoted. **Steeper curve**: where they cross, the adiabat has γ times the slope of the isotherm. JEE Advanced also asks for the bulk modulus of a gas: P at a constant temperature, γP when no heat passes.' },
    ],
  },
  {
    conceptId: 'isobaric-isochoric',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gas`, mode: 'process' },
      {
        type: 'text',
        md: '**Isochoric**: the volume is constant, as in a rigid bottle. No work is done, so all the heat warms the gas: $\\Delta Q = \\Delta U = \\mu C_v\\,\\Delta T$.\n\n**Isobaric**: the pressure is constant, as under a piston that can move freely. The gas gets warmer **and** does work: $\\Delta Q = \\mu C_p\\,\\Delta T$, $\\Delta W = P\\,\\Delta V = \\mu R\\,\\Delta T$.\n\nThe same warming needs more heat at a constant pressure, so **Cₚ is larger than Cᵥ**. For an ideal gas the difference is just the work of one mole for one kelvin: $$C_p - C_v = R.$$ With γ = Cₚ/Cᵥ this gives $C_v = \\dfrac{R}{\\gamma - 1}$ and $C_p = \\dfrac{\\gamma R}{\\gamma - 1}$. At a constant pressure the share 1/γ of the heat stays in the gas; the share 1 − 1/γ becomes work.',
      },
      {
        type: 'storyboard',
        id: 'sb-cp-cv',
        title: 'Why Cₚ − Cᵥ = R',
        steps: [
          { md: '**Start.** Warm one mole of an ideal gas by ΔT, once at a constant volume and once at a constant pressure. The first law: $\\Delta Q = \\Delta U + P\\,\\Delta V$.', changed: ['1 mol', 'ΔT'] },
          { md: '**Constant volume**: ΔV = 0, so $C_v = \\left(\\dfrac{\\Delta Q}{\\Delta T}\\right)_v = \\dfrac{\\Delta U}{\\Delta T}$. U depends on T only, so this holds for every path.', changed: ['Cᵥ = ΔU/ΔT'], marks: 1 },
          { md: '**Constant pressure**: $C_p = \\left(\\dfrac{\\Delta Q}{\\Delta T}\\right)_p = \\dfrac{\\Delta U}{\\Delta T} + P\\,\\dfrac{\\Delta V}{\\Delta T}$.', changed: ['Cₚ = ΔU/ΔT + PΔV/ΔT'], marks: 1 },
          { md: '**Equation of state** for one mole, PV = RT: at a constant pressure $P\\,\\Delta V = R\\,\\Delta T$. So $C_p = C_v + R$.', changed: ['Cₚ − Cᵥ = R'], marks: 1 },
        ],
      },
      {
        type: 'table',
        caption: 'Four processes of an ideal gas',
        head: ['Process', 'Constant', 'Work done by the gas', 'Heat taken in'],
        rows: [
          ['isothermal', 'T, so PV', 'μRT ln(V₂/V₁)', 'equal to the work'],
          ['adiabatic', 'PV^γ (no heat)', 'μR(T₁ − T₂)/(γ − 1)', '0'],
          ['isochoric', 'V', '0', 'μCᵥΔT'],
          ['isobaric', 'P', 'PΔV = μRΔT', 'μCₚΔT'],
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Heat capacities.** A gas has Cᵥ = 24.9 J/(mol K). Then Cₚ = 24.9 + 8.31 = 33.2 J/(mol K), and γ = 33.2/24.9 = 1.33.\n\n**Shares of the heat (entrance).** 650 J go into a gas with γ = 1.3 at a constant pressure. The part that warms it is $\\dfrac{650}{1.3} = 500$ J; the other 150 J become work.\n\n**A rigid tank (entrance).** 15 litres of a gas with γ = 1.3 are heated from 100 kPa to 220 kPa. $\\Delta Q = \\mu C_v\\Delta T = \\dfrac{V\\,\\Delta P}{\\gamma - 1} = \\dfrac{15\\times120}{0.3} = 6000$ J.',
      },
      check(7, 'isobaric-isochoric', {
        prompt: 'Why does a gas need more heat for a warming of 1 K at a constant pressure than at a constant volume?',
        conventions: ['One mole of an ideal gas.'],
        options: [
          { id: 'a', text: 'At a constant pressure it also does work, because it expands.' },
          { id: 'b', text: 'At a constant pressure its internal energy grows more.' },
          { id: 'c', text: 'It does not: the heat for one kelvin is the same.' },
          { id: 'd', text: 'At a constant volume the gas does work on the wall, which warms it.' },
        ],
        answer: 'a',
        hints: ['Compare ΔU and ΔW in the two cases.'],
        working: [{ title: 'First law', text: 'ΔT is the same, so ΔU is the same. At a constant pressure ΔW = PΔV comes on top.' }],
        explanation: 'For one mole and one kelvin this work is 8.31 J, whatever the ideal gas.',
        errors: [
          { value: 'b', mistake: 'Let the internal energy depend on the path', why: 'U of an ideal gas depends on T only. The same ΔT means the same ΔU.', misconceptionId: 'all-heat-warms', key: true },
          { value: 'c', mistake: 'Took the two heat capacities as equal', why: 'They differ by R, which for air is 2/5 of Cᵥ.', misconceptionId: 'cp-cv-equal' },
          { value: 'd', mistake: 'Let the gas do work at a constant volume', why: 'The wall does not move, so no work is done.', misconceptionId: 'work-at-constant-volume' },
        ],
      }),
      { type: 'exam', md: 'The proof of Cₚ − Cᵥ = R earns **3 marks**: Cᵥ = ΔU/ΔT, Cₚ with the extra term, and PΔV = RΔT from the equation of state. Name the first law at the start. CBSE names Cₚ and Cᵥ in the chapter before this one. Isobaric and isochoric processes are in the textbook, but in no CBSE theory line, so numericals on them are entrance questions.' },
    ],
  },
  {
    conceptId: 'cyclic',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.engine`, mode: 'cycle' },
      {
        type: 'text',
        md: 'In a **cyclic process** the system comes back to its first state. Then P, V, T and also U have their first values again: **ΔU = 0** for the whole cycle. The first law gives $$\\text{net heat taken in} = \\text{net work done by the gas}.$$ Neither of them is zero as a rule, because heat and work are not state variables.\n\nIn a P–V diagram a cycle is a **closed curve**. On the way to larger volumes the gas does work, on the way back work is done on it. The difference is the **area inside** the curve.\n\n- **Clockwise**: the gas expands at the higher pressures, so its net work is positive. Heat turns into work: an engine.\n- **Anticlockwise**: net work is done on the gas, and it gives out more heat than it takes in: a refrigerator.',
      },
      { type: 'figure', figure: CYCLE },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**The rectangle above.** The gas does 230 × 6 = 1380 J on the upper side, and 80 × 6 = 480 J are done on it on the lower side. Net work: 900 J, which is the area inside, (230 − 80) × (11 − 5). A triangle over the same sides would give half of it, 450 J.\n\n**From the heats.** In one cycle a gas takes in 1000 J and gives out 750 J, so it does 250 J of net work.\n\n**Step by step.** A to B: 900 J of heat in, 500 J of work done, so ΔU = +400 J. B to C at a constant volume: 640 J of heat out, ΔU = −640 J. C to A without heat: ΔU must be +240 J to close the cycle, so 240 J of work are done on the gas.',
      },
      check(8, 'cyclic', {
        prompt: 'In one cycle a gas takes in a net heat of 35 J. What is true after the cycle?',
        conventions: [],
        options: [
          { id: 'a', text: 'The gas has done a net work of 35 J, and its internal energy is as before.' },
          { id: 'b', text: 'The gas has done no net work, because it is back in its first state.' },
          { id: 'c', text: 'The internal energy of the gas is larger by 35 J.' },
          { id: 'd', text: 'A net work of 35 J has been done on the gas.' },
        ],
        answer: 'a',
        hints: ['Which of ΔQ, ΔW and ΔU must be zero?'],
        working: [{ title: 'First law for the cycle', text: 'U is a state variable, so ΔU = 0 and ΔW = ΔQ = 35 J.' }],
        explanation: 'This is how an engine turns heat into work, again and again.',
        errors: [
          { value: 'b', mistake: 'Let the net work vanish together with ΔU', why: 'Work is not a state variable. It is the area inside the closed curve.', misconceptionId: 'no-net-work', key: true },
          { value: 'c', mistake: 'Left the heat in the gas', why: 'After a full cycle U has its first value. The energy has left the gas as work.', misconceptionId: 'no-net-work' },
          { value: 'd', mistake: 'Gave the work the wrong sign', why: 'Work done on the gas would bring in more energy, and then the gas could not be back at its first U.', misconceptionId: 'direction-ignored' },
        ],
      }),
      { type: 'exam', md: 'Write first: “cyclic, so ΔU = 0 and ΔQ = ΔW”; with the reason, that U is a state variable, this earns up to **2 marks**. In a graph question read the corners into a small table, say clockwise or anticlockwise, and give the sign of the work in words.' },
    ],
  },
  {
    conceptId: 'second-law',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.engine`, mode: 'fridge' },
      {
        type: 'text',
        md: 'A stone on the ground could cool a little and jump up with this energy. The first law would allow it, and yet it never happens. The **second law of thermodynamics** says which processes that keep the energy are possible. It has two classical forms.\n\n**Kelvin and Planck.** No process is possible whose **only result** is that heat is taken from one reservoir and turned **completely** into work.\n\n**Clausius.** No process is possible whose **only result** is that heat passes from a colder body to a hotter one.\n\nThe words “only result” matter. A refrigerator does move heat from cold to hot, but it also uses up work. And work may be turned completely into heat: friction does it all the time.',
      },
      {
        type: 'table',
        caption: 'Which law speaks?',
        head: ['Plan', 'First law', 'Second law'],
        rows: [
          ['An engine that does more work than the heat it takes in', 'forbids it', 'need not be asked'],
          ['A ship’s engine that turns heat of the sea completely into work', 'allows it', 'forbids it (Kelvin and Planck)'],
          ['A cold drink that by itself gives heat to the warm room', 'allows it', 'forbids it (Clausius)'],
          ['A refrigerator with a motor', 'allows it', 'allows it'],
        ],
      },
      {
        type: 'why',
        md: '**The two forms say the same.** Suppose heat could pass from cold to hot by itself. Let an ordinary engine run beside this process: it takes Q₁ from the hot body, does work, and gives Q₂ to the cold one. Now let Q₂ go back to the hot body by itself. The cold body is as before, and Q₁ − Q₂ of the hot body’s heat has become work, with no other result: against Kelvin and Planck. In the same way, whoever breaks the first form can break the second.\n\n**A slow isothermal expansion** turns all its heat into work. Does it break the law? No: the gas is left with a larger volume, so this is not the only result. An engine must bring the gas back, and for that it has to give heat to something colder.',
      },
      {
        type: 'example',
        title: 'Worked example',
        md: '**Judge three plans.** (a) An engine takes in 1500 J per cycle, does 400 J of work and gives 1100 J to the air. 400 + 1100 = 1500, and some heat goes to a colder body: both laws allow it. (b) An engine takes in 1500 J and does 1500 J of work, cycle after cycle. The energy balances, but the second law forbids it. (c) An engine takes in 1500 J, does 600 J of work and gives out 1100 J. 1700 J out of 1500 J: this breaks the first law.\n\nAlways count the energy first, then ask about the direction.',
      },
      check(9, 'second-law', {
        prompt: 'The sea holds a huge amount of internal energy. Why can no ship be driven by an engine that only takes heat from the sea and turns all of it into work?',
        conventions: ['The engine works in cycles, and nothing colder than the sea is available.'],
        options: [
          { id: 'a', text: 'The second law forbids it, although the energy would balance.' },
          { id: 'b', text: 'The first law forbids it, because work would come from nothing.' },
          { id: 'c', text: 'It could be done, but a suitable working gas has not been found.' },
          { id: 'd', text: 'Heat can never be turned into work.' },
        ],
        answer: 'a',
        hints: ['Would any energy be made or lost?'],
        working: [{ title: 'Two laws', text: 'The work would equal the heat, so the first law is satisfied. But the only result of a cycle would be that heat of one reservoir is turned completely into work. The Kelvin–Planck statement forbids this.' }],
        explanation: 'An engine needs two reservoirs, a hot one and a colder one.',
        errors: [
          { value: 'b', mistake: 'Took the wrong law', why: 'The energy comes from the sea, which would cool a little. Nothing comes from nothing here.', misconceptionId: 'laws-mixed-up', key: true },
          { value: 'c', mistake: 'Let the working substance decide', why: 'The second law holds for every substance.', misconceptionId: 'substance-decides' },
          { value: 'd', mistake: 'Forbade too much', why: 'Every engine turns a part of its heat into work. Only a complete change in a cycle is forbidden.', misconceptionId: 'work-heat-ban' },
        ],
      }),
      { type: 'exam', md: 'Learn both statements with the words **only result** and **completely**; without them the sentence is false and the mark is lost. The statements and one example make a **3-mark** answer. No CBSE theory line names engines or refrigerators; here they only serve as examples of the law. Their efficiency is an entrance extra, for JEE Advanced.' },
    ],
  },
  {
    conceptId: 'reversible',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gas`, mode: 'free' },
      {
        type: 'text',
        md: 'A process is **reversible** if it can be turned back so that the system **and its surroundings** are both exactly as they were, with no other change anywhere. Otherwise it is **irreversible**.\n\nA reversible process has to satisfy two conditions.\n\n1. It is **quasi-static**: so slow that the system is always as good as in equilibrium. Its pressure and temperature then differ hardly at all from those outside, and a tiny change outside turns it round.\n2. There is **no friction** and no other loss of this kind.\n\nReal processes only come near to this. All processes that run by themselves are irreversible: heat that passes from hot to cold, two gases that mix, a pendulum that comes to rest. This follows from the second law.',
      },
      {
        type: 'why',
        md: '**Free expansion.** A gas is let into an empty vessel, and the whole is insulated. The gas pushes nothing away, so **W = 0**; no heat passes, so Q = 0; so **ΔU = 0**, and the temperature of an ideal gas is the same in the end. Then P₁V₁ = P₂V₂ for the first and the last state.\n\nThis process is adiabatic, yet PV^γ = constant does **not** hold. That law is made for a gas in equilibrium at every moment, which pushes a piston. Here the gas rushes and whirls. The two end states can be drawn in a P–V diagram, but there is no curve between them.\n\n**Slow is not enough.** Rub two blocks together as slowly as you like: they still get warm, and never cold again when you move them back.',
      },
      {
        type: 'table',
        caption: 'Reversible or not?',
        head: ['Process', 'Judgement', 'Reason'],
        rows: [
          ['Very slow compression without friction in a metal cylinder in a bath', 'nearly reversible', 'always close to equilibrium'],
          ['The same with a piston that rubs', 'irreversible', 'friction turns work into heat'],
          ['A sudden push', 'irreversible', 'no equilibrium on the way'],
          ['Tea that cools in a room', 'irreversible', 'heat across a real difference of temperature'],
          ['Free expansion', 'irreversible', 'no equilibrium, no work done'],
        ],
      },
      {
        type: 'example',
        title: 'Worked example',
        md: '**Two flasks.** An insulated flask of 7 litres holds an ideal gas at 320 kPa. It is joined to an empty, insulated flask of 9 litres. In the end the gas fills 16 litres at the old temperature, so $P = 320\\times\\dfrac{7}{16} = 140$ kPa.\n\n**Back again?** The gas can be pressed back into the 7 litres, for example by a slow isothermal compression. But this takes work, and heat goes to the surroundings. The gas is as before, the surroundings are not: the free expansion was irreversible.',
      },
      check(10, 'reversible', {
        prompt: 'A heavy box is pulled very slowly across a rough floor and then very slowly back to its first place. Was the process reversible?',
        conventions: [],
        options: [
          { id: 'a', text: 'No: friction has turned work into heat both ways.' },
          { id: 'b', text: 'Yes, because it was very slow.' },
          { id: 'c', text: 'Yes, because the box is back in its first place.' },
          { id: 'd', text: 'The way there was irreversible, and the way back has undone it.' },
        ],
        answer: 'a',
        hints: ['Are the surroundings as they were too?'],
        working: [{ title: 'Look at the surroundings', text: 'On both ways work was done against friction, and the floor and the box got warmer. This energy does not come back as work by itself.' }],
        explanation: 'Slow and without friction: both conditions are needed.',
        errors: [
          { value: 'b', mistake: 'Took slowness as sufficient', why: 'Quasi-static is only the first condition. Friction must be absent as well.', misconceptionId: 'slow-is-enough', key: true },
          { value: 'c', mistake: 'Looked only at the system', why: 'The surroundings must also be as they were. The hand has done work, and the floor is warmer.', misconceptionId: 'system-only' },
          { value: 'd', mistake: 'Let the way back undo the friction', why: 'Friction acts against the motion on the way back too, and turns still more work into heat.', misconceptionId: 'system-only' },
        ],
      }),
      { type: 'exam', md: 'A full definition of a reversible process names the system **and the surroundings**. The two conditions (quasi-static, no friction) and two irreversible examples make a **3-mark** answer. In a free expansion write “W = 0, Q = 0, so ΔU = 0 and T is constant” before you touch P and V, and never use PV^γ there.' },
    ],
  },
  {
    conceptId: 'heat-engine',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.engine`, mode: 'cycle' },
      {
        type: 'text',
        md: 'A **heat engine** has three parts: a hot **source**, a **working substance** that goes through a cycle, and a cold **sink**. In each cycle the substance takes the heat Q₁ from the source, does the work W, and gives the heat Q₂ to the sink. Over a cycle ΔU = 0, so **Q₁ = W + Q₂**.\n\nThe **efficiency** is what we get divided by what we pay for: $$\\eta = \\dfrac{W}{Q_1} = 1 - \\dfrac{Q_2}{Q_1}.$$ By the second law Q₂ cannot be zero, so η is always below 1.\n\nA **refrigerator** is an engine run backwards. The work W moves the heat Q₂ out of a cold space, and Q₁ = Q₂ + W goes to the room. Its **coefficient of performance** is $$\\alpha = \\dfrac{Q_2}{W} = \\dfrac{Q_2}{Q_1 - Q_2}.$$ α may be above 1, and usually is. A **heat pump** is the same machine used for the heat Q₁ that it gives to a warm room.',
      },
      {
        type: 'table',
        caption: 'Engine and refrigerator, for one cycle',
        head: ['', 'Engine', 'Refrigerator'],
        rows: [
          ['Hot side', 'takes in Q₁ there', 'gives out Q₁ there'],
          ['Cold side', 'gives out Q₂ there', 'takes in Q₂ there'],
          ['Work', 'done by the substance', 'done on the substance'],
          ['Energy', 'Q₁ = W + Q₂', 'Q₁ = Q₂ + W'],
          ['Judged by', 'η = W/Q₁, below 1', 'α = Q₂/W, may be above 1'],
        ],
      },
      {
        type: 'example',
        title: 'Worked examples (entrance extra)',
        md: '**Efficiency.** An engine does 7 kJ of work per cycle and gives 33 kJ to the air. It takes in 40 kJ, so η = 7/40 = 17.5%.\n\n**Waste heat.** An engine with a power of 50 kW has η = 32%. In each second it takes in $\\dfrac{50}{0.32} = 156$ kJ and gives 156 − 50 = 106 kJ to the surroundings.\n\n**A refrigerator.** With α = 3.5 a refrigerator takes 70 kJ out of its food. The work is $\\dfrac{70}{3.5} = 20$ kJ, and the kitchen gets 90 kJ.',
      },
      check(
        11,
        'heat-engine',
        {
          prompt: 'A refrigerator has a coefficient of performance of 3. Does this break the first law, because 3 J of heat are moved for 1 J of work?',
          conventions: [],
          options: [
            { id: 'a', text: 'No: 4 J go to the room, 3 J from the cold space and 1 J from the work.' },
            { id: 'b', text: 'Yes: no machine can give more energy than it gets.' },
            { id: 'c', text: 'No: 2 J go to the room, the difference of the two.' },
            { id: 'd', text: 'No: 3 J go to the room, and the work is used up in the machine.' },
          ],
          answer: 'a',
          hints: ['Write down all energies that go in and all that come out.'],
          working: [{ title: 'Energy per cycle', text: 'In: Q₂ = 3 J from the cold space and W = 1 J. Out: Q₁ = 4 J to the room. The account balances.' }],
          explanation: 'The work does not turn into the 3 J of heat. It only moves them.',
          errors: [
            { value: 'b', mistake: 'Took α for an efficiency', why: 'The 3 J are not made from the work. They were already in the cold space.', misconceptionId: 'heat-balance', key: true },
            { value: 'c', mistake: 'Subtracted the work', why: 'Both the heat and the work go into the machine, so both come out: 3 + 1.', misconceptionId: 'heat-balance' },
            { value: 'd', mistake: 'Let the work disappear', why: 'After a cycle U is as before, so the work must come out again, as heat.', misconceptionId: 'heat-balance' },
          ],
        },
        ADVANCED,
      ),
      { type: 'exam', md: '**Entrance extra.** The textbook has engines and refrigerators, but no CBSE theory line, nor JEE Main or NEET, names them. JEE Advanced names the Carnot engine and its efficiency, so questions on efficiency belong there. Draw source, engine and sink with three arrows Q₁, W, Q₂ before you calculate. Watch which heat is given: the one taken in or the one thrown away.' },
    ],
  },
  {
    conceptId: 'carnot',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.engine`, mode: 'carnot' },
      {
        type: 'text',
        md: 'How good can an engine between a source at T₁ and a sink at T₂ be? The best one is reversible, so heat may pass only while the gas has just the temperature of the source or of the sink, and between the two temperatures no heat may pass at all. This gives the **Carnot cycle**, all of it slow and without friction:\n\n1. **isothermal expansion** at T₁: the gas takes in Q₁;\n2. **adiabatic expansion**: it cools from T₁ to T₂;\n3. **isothermal compression** at T₂: it gives out Q₂;\n4. **adiabatic compression**: it gets warmer from T₂ to T₁, and the cycle is closed.\n\n$$\\eta = 1 - \\dfrac{T_2}{T_1}, \\qquad \\dfrac{Q_2}{Q_1} = \\dfrac{T_2}{T_1}, \\qquad T \\text{ in kelvin}.$$ Run backwards it is the best refrigerator, with $\\alpha = \\dfrac{T_2}{T_1 - T_2}$.',
      },
      {
        type: 'steps',
        title: 'Where η = 1 − T₂/T₁ comes from',
        steps: [
          { title: 'Heat', md: 'The two isothermal steps, for an ideal gas: $Q_1 = \\mu RT_1\\ln\\dfrac{V_2}{V_1}$ and $Q_2 = \\mu RT_2\\ln\\dfrac{V_3}{V_4}$.' },
          { title: 'Temperatures', md: 'The two adiabatic steps: $T_1V_2^{\\gamma - 1} = T_2V_3^{\\gamma - 1}$ and $T_1V_1^{\\gamma - 1} = T_2V_4^{\\gamma - 1}$.' },
          { title: 'Volumes', md: 'Divide the last two equations: $\\dfrac{V_2}{V_1} = \\dfrac{V_3}{V_4}$, so both logarithms are equal.' },
          { title: 'Efficiency', md: 'So $\\dfrac{Q_2}{Q_1} = \\dfrac{T_2}{T_1}$ and $\\eta = 1 - \\dfrac{Q_2}{Q_1} = 1 - \\dfrac{T_2}{T_1}$.' },
        ],
      },
      {
        type: 'why',
        md: '**Carnot’s theorem.** No engine between T₁ and T₂ is better than a reversible one, and all reversible engines between them are equally good, with any working substance. Suppose an engine X were better. Let it drive a Carnot engine that runs backwards. X would need less heat from the source than the Carnot machine gives back to it, and there would be no work left over. The only result would be heat that passes from cold to hot, and Clausius’ statement forbids that.\n\nSo better oil or another gas can bring a real engine **nearer** to 1 − T₂/T₁, but never above it. To raise the limit, change the temperatures.',
      },
      {
        type: 'example',
        title: 'Worked examples (entrance extra)',
        md: '**Limit.** Source at 477 °C, sink at −3 °C: 750 K and 270 K. $\\eta = 1 - \\dfrac{270}{750} = 64\\%$. With °C the formula would give a number above 100%, which is nonsense.\n\n**Heat and work.** If this engine takes in 1000 J, it gives $1000\\times\\dfrac{270}{750} = 360$ J to the sink and does 640 J of work.\n\n**A hotter source.** With the sink at 320 K, η = 50% needs $\\dfrac{320}{0.5} = 640$ K and η = 60% needs $\\dfrac{320}{0.4} = 800$ K, so the source must get hotter by 160 K.\n\n**A freezer.** Inside −18 °C (255 K), outside 33 °C (306 K): α is at most 255/51 = 5. To pump out 400 J in each second takes at least 80 W.',
      },
      check(
        12,
        'carnot',
        {
          prompt: 'An inventor offers an engine that works between 1000 K and 350 K with an efficiency of 70%. It uses a new gas and has almost no friction. What do you say?',
          conventions: [],
          options: [
            { id: 'a', text: 'Impossible: no engine between these temperatures can reach more than 65%.' },
            { id: 'b', text: 'Possible, because the new gas may be better than the one Carnot used.' },
            { id: 'c', text: 'Possible, because without friction every efficiency below 100% can be reached.' },
            { id: 'd', text: 'Impossible: no engine between these temperatures can reach more than 35%.' },
          ],
          answer: 'a',
          hints: ['Find the efficiency of a Carnot engine between the two temperatures.'],
          working: [{ title: 'Limit', text: '$1 - \\dfrac{350}{1000} = 0.65$. The claim of 70% is above it.' }],
          explanation: 'The limit depends on the two temperatures and on nothing else.',
          errors: [
            { value: 'b', mistake: 'Let the working substance lift the limit', why: 'All reversible engines between the same temperatures are equally good, whatever the substance.', misconceptionId: 'beats-carnot', key: true },
            { value: 'c', mistake: 'Took friction for the only limit', why: 'Even the ideal engine without friction must give the part T₂/T₁ of its heat to the sink.', misconceptionId: 'beats-carnot' },
            { value: 'd', mistake: 'Took T₂/T₁ for the efficiency', why: '35% is the part of the heat that goes to the sink. The rest, 65%, can become work.', misconceptionId: 'ratio-as-efficiency' },
          ],
        },
        ADVANCED,
      ),
      { type: 'exam', md: '**Entrance extra.** **JEE Advanced** names the Carnot engine and its efficiency; no CBSE theory line, nor JEE Main or NEET, does. Write both temperatures in kelvin first. A difference T₁ − T₂ is the same in °C, but the T below the line is not. For the four steps give the name **and** the place: “isothermal expansion at T₁”. Efficiency: T₁ below the line; refrigerator: T₂ on top.' },
    ],
  },
];
