import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-10 Thermal Properties of Matter: the teaching blocks and one check per concept. Each opens on a lab
 * mode (docs/chapters/physics-11-10.md lists them). The expansion of a gas, γ = 3α, the thermal stress and
 * the junction of two rods are storyboards whose marks equal their exam notes' and their long answers' or ordering item's.
 * No number here is a case, or the ratio of a case, that a generator can draw or a hand-written question sets. Checked
 * against the 2026-27 reprint, whose wording, examples and figures are not used (ADR 0005).
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const IDS = ['a', 'b', 'c', 'd'] as const;
const ALL: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
/** Temperature scales: not named by JEE Advanced. */
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
/** Wien's law and Newton's law of cooling: named by CBSE (in words, or for its practicals) and by JEE Advanced. */
const LAWS: ExamTag[] = ['cbse11', 'jee-adv'];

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

/** 1 kg of water, from the density of air-free water at 1 atm (Tanaka and others, 2001). */
const WATER: GraphFigure = {
  type: 'graph',
  xLabel: 'temperature',
  yLabel: 'volume of 1 kg of water above 1000 cm³',
  xUnit: '°C',
  yUnit: 'cm³',
  x: [0, 12],
  y: [0, 0.6],
  gridStep: [2, 0.1],
  series: [{ label: 'water', points: [[0, 0.157], [1, 0.1], [2, 0.057], [3, 0.033], [4, 0.025], [5, 0.033], [6, 0.057], [7, 0.097], [8, 0.149], [9, 0.217], [10, 0.297], [11, 0.392], [12, 0.5]], style: 'solid' }],
  ariaSummary: 'Volume of one kilogram of water against temperature from 0 to 12 °C. The curve falls from 1000.16 cm³ at 0 °C to its lowest point, 1000.03 cm³, at 4 °C, and then rises faster and faster to 1000.50 cm³ at 12 °C.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'temperature',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.expansion`, mode: 'scales' },
      {
        type: 'text',
        md: '**Temperature** tells how hot a body is. Put a hot body and a cold one together: energy passes from the hot one to the cold one until both have the same temperature. This energy, **on its way because of a difference of temperature**, is called **heat**. Its SI unit is the joule (J); the unit of temperature is the kelvin (K), and °C is in daily use.\n\nThe direction is decided by the temperatures alone, not by the sizes of the bodies. A red-hot needle gives heat to a bath full of warm water, although the bath has far more internal energy. So we do not say that a body “contains heat”: it contains internal energy, and heat is what passes from one body to another.\n\nA **thermometer** uses a property that changes evenly with temperature: the length of a liquid thread, the pressure of a gas, the resistance of a wire.',
      },
      {
        type: 'table',
        caption: 'Two fixed points at 1 atm mark a scale',
        head: ['Scale', 'Pure ice melts', 'Water boils', 'Steps between them'],
        rows: [
          ['Celsius', '0 °C', '100 °C', '100'],
          ['Fahrenheit', '32 °F', '212 °F', '180'],
          ['Kelvin (absolute)', '273.15 K', '373.15 K', '100'],
        ],
      },
      {
        type: 'why',
        md: '**One idea for every scale.** A temperature lies at the same **fraction of the way** from the ice point to the steam point on every scale that is marked evenly: $$\\dfrac{t_C - 0}{100} = \\dfrac{t_F - 32}{180}, \\qquad t_F = \\dfrac{9}{5}\\,t_C + 32.$$ This also works for a thermometer with wrong marks. If it reads L in melting ice and U in steam, a reading r means $$\\dfrac{t}{100} = \\dfrac{r - L}{U - L}.$$\n\n**A difference is simpler.** The zeros of the scales cancel, only the size of the degrees counts: a rise of 100 °C is a rise of 180 °F and of 100 K. So a change of temperature has the same number in °C and in K. Never add 273 or 32 to a difference.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**From °C to °F.** A hot spring has 45 °C: $\\dfrac{9}{5}\\times45 + 32 = 81 + 32 = 113$ °F.\n\n**From °F to °C.** A cold store has 14 °F: $\\dfrac{5}{9}\\times(14 - 32) = \\dfrac{5}{9}\\times(-18) = -10$ °C.\n\n**A difference.** Water that gets warmer by 50 °C gets warmer by $\\dfrac{180}{100}\\times50 = 90$ °F, and by 50 K.\n\n**Wrong marks.** A thermometer reads 6 °C in melting ice and 86 °C in steam at 1 atm. It has only 80 steps between the fixed points. When it reads 50 °C, the true temperature is $100\\times\\dfrac{50 - 6}{80} = 55$ °C.',
      },
      check(
        1,
        'temperature',
        {
          prompt: 'A new temperature scale has equal steps. Melting ice has 20 degrees on it, and steam at 1 atm has 170 degrees. What does this scale show at 40 °C?',
          conventions: [],
          options: [
            { id: 'a', text: '80 degrees' },
            { id: 'b', text: '60 degrees' },
            { id: 'c', text: '88 degrees' },
            { id: 'd', text: '68 degrees' },
          ],
          answer: 'a',
          hints: ['How many steps does the new scale have between ice and steam?'],
          working: [{ title: 'Same fraction', text: '40 °C is 40/100 of the way from ice to steam. The new scale has 170 − 20 = 150 steps, so it shows 20 + 0.4 × 150 = 80.' }],
          explanation: 'Start at the reading in ice, then go the same fraction of the way.',
          errors: [
            { value: 'b', mistake: 'Left out the reading in ice', why: '0.4 × 150 = 60 counts only the steps above the ice point. The scale starts there with 20.', misconceptionId: 'offset-forgotten', key: true },
            { value: 'c', mistake: 'Took 170 steps between the fixed points', why: '20 + 0.4 × 170 = 88 uses the reading in steam. The number of steps is 170 − 20.', misconceptionId: 'zero-only' },
            { value: 'd', mistake: 'Took 170 steps and left out the reading in ice', why: '0.4 × 170 = 68. Both the start of the scale and the number of its steps matter.', misconceptionId: 'offset-forgotten' },
          ],
        },
        NO_ADVANCED,
      ),
      { type: 'exam', md: 'Define heat with the words “energy transferred because of a **difference of temperature**”. In a numerical write the relation between the scales first, then the numbers. For a wrongly marked thermometer correct both the zero **and** the size of the degrees. CBSE wants the ideas; JEE Main and NEET like the wrong marks.' },
    ],
  },
  {
    conceptId: 'gas-temperature',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.expansion`, mode: 'scales' },
      {
        type: 'text',
        md: 'Liquids in glass disagree a little between the fixed points, because each liquid expands in its own way. Gases that are thin enough all behave **alike**. That is why a gas thermometer serves as the standard.\n\nKeep the volume of a gas constant and plot its pressure against the temperature: a straight line. Different gases, or different amounts, give different slopes, but all the lines, continued backwards, meet the axis at one temperature: **−273.15 °C**. This is the **absolute zero**. Counting from there gives the absolute scale: $$T\\ \\text{(in K)} = t\\ \\text{(in °C)} + 273.15.$$ In numericals 273 is good enough. A real gas turns liquid before it gets there, so only the continued line reaches the zero.',
      },
      {
        type: 'text',
        md: '**The ideal-gas equation.** For μ moles of a thin gas $$PV = \\mu RT, \\qquad R = 8.31\\ \\text{J mol}^{-1}\\,\\text{K}^{-1}.$$ For a fixed amount of gas this means $$\\dfrac{P_1V_1}{T_1} = \\dfrac{P_2V_2}{T_2}.$$ Special cases: at constant T, PV is constant (Boyle); at constant P, V ∝ T (Charles); at constant V, P ∝ T. The units of P and of V cancel in the ratios, so litres and kilopascals may stay. The **temperature may not**: it must be in kelvin, because its zero counts. P is the absolute pressure.',
      },
      {
        type: 'storyboard',
        id: 'sb-gas',
        title: 'The coefficient of volume expansion of a gas is 1/T',
        steps: [
          { md: '**What is asked.** The coefficient of volume expansion is the fraction by which the volume grows, for each kelvin: $\\gamma = \\dfrac{1}{V}\\,\\dfrac{\\Delta V}{\\Delta T}$. For a gas we keep the pressure constant.', changed: ['γ', 'ΔV', 'ΔT'] },
          { md: '**Two states at one pressure**: $PV = \\mu RT$ and $P(V + \\Delta V) = \\mu R(T + \\Delta T)$. Subtract: $P\\,\\Delta V = \\mu R\\,\\Delta T$.', changed: ['PΔV'], marks: 1 },
          { md: '**Divide by the first equation**: $\\dfrac{\\Delta V}{V} = \\dfrac{\\Delta T}{T}$, so $\\gamma = \\dfrac{1}{T}$. It is the same for all thin gases, and it gets smaller when the gas is hotter.', changed: ['γ = 1/T'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Pressure and temperature.** A closed can holds air at 17 °C and 250 kPa. When does the pressure reach 275 kPa? $T_1 = 290$ K, so $T_2 = 290\\times\\dfrac{275}{250} = 319$ K, which is 46 °C.\n\n**All three change.** 4 litres of air at 17 °C and 100 kPa are pressed into 2.5 litres and warm up to 75 °C. $$P_2 = 100\\times\\dfrac{4}{2.5}\\times\\dfrac{348}{290} = 192\\ \\text{kPa}.$$\n\n**How strongly a gas expands.** At 0 °C, T = 273 K and $\\gamma = \\dfrac{1}{273} = 3.7\\times10^{-3}$ per K. That is about 20 times the value of mercury and 100 times that of iron.',
      },
      check(2, 'gas-temperature', {
        prompt: 'A gas has the volume V at 50 °C. It is heated to 100 °C at a constant pressure. What is its volume then?',
        conventions: ['Take T (in K) = t (in °C) + 273.'],
        options: [
          { id: 'a', text: '1.15V' },
          { id: 'b', text: '2V' },
          { id: 'c', text: '0.866V' },
          { id: 'd', text: 'V, as before' },
        ],
        answer: 'a',
        hints: ['Which temperature is proportional to the volume?'],
        working: [{ title: 'In kelvin', text: '$\\dfrac{V_2}{V} = \\dfrac{373}{323} = 1.15$' }],
        explanation: '100 °C is not “twice as hot” as 50 °C: the absolute temperature grows only from 323 K to 373 K.',
        errors: [
          { value: 'b', mistake: 'Used the ratio of the temperatures in °C', why: '100/50 = 2 compares numbers that are counted from the ice point. V is proportional to the absolute temperature.', misconceptionId: 'celsius-in-gas-law', key: true },
          { value: 'c', mistake: 'Turned the ratio upside down', why: '323/373 = 0.866 would mean that the gas shrinks when it is heated.', misconceptionId: 'temperature-ratio-inverted' },
          { value: 'd', mistake: 'Left out the change of the temperature', why: 'Only the pressure stays the same. The gas gets warmer, so its volume grows.', misconceptionId: 'temperature-ignored' },
        ],
      }),
      { type: 'exam', md: 'The proof of γ = 1/T earns **2 marks**: the subtraction at constant pressure, and the division. In every gas numerical write the temperatures in kelvin on a line of their own, before any ratio. “Absolute zero” in one line: the temperature at which the pressure of an ideal gas would become zero, 0 K = −273.15 °C.' },
    ],
  },
  {
    conceptId: 'solid-expansion',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.expansion`, mode: 'bar' },
      {
        type: 'text',
        md: 'When a solid gets warmer, its atoms swing more widely and sit a little farther apart on average. So **every length** in the body grows by the same small fraction: $$\\dfrac{\\Delta L}{L} = \\alpha\\,\\Delta T, \\qquad \\Delta L = \\alpha L\\,\\Delta T.$$ α is the **coefficient of linear expansion**, in K⁻¹. It belongs to the material. Average values between 0 °C and 100 °C, in 10⁻⁵ per K: aluminium 2.5, brass 1.8, copper 1.7, iron and steel 1.2, ordinary glass 0.8 to 0.9, pyrex glass only 0.32.\n\nThe thickness of a rod does not appear: a wire and a thick bar of one metal, equally long, grow by the same length. Each metre grows, so twice the length gives twice the growth.\n\nTwo strips of different metals joined face to face (a **bimetallic strip**) bend when they are heated, because one side gets longer than the other. Many thermostats use this.',
      },
      {
        type: 'storyboard',
        id: 'sb-gamma',
        title: 'Why γ = 3α',
        steps: [
          { md: '**Take a cube** of edge l and volume V = l³, and warm it by ΔT. The coefficient of volume expansion is $\\gamma = \\dfrac{1}{V}\\,\\dfrac{\\Delta V}{\\Delta T}$.', changed: ['l', 'V', 'γ'] },
          { md: '**Each edge grows** from l to l + Δl, with $\\Delta l = \\alpha l\\,\\Delta T$. The new volume is $(l + \\Delta l)^3$.', changed: ['Δl'], marks: 1 },
          { md: '**Multiply out**: $(l + \\Delta l)^3 = l^3 + 3l^2\\Delta l + 3l(\\Delta l)^2 + (\\Delta l)^3$. Δl is far smaller than l, so the last two terms can be left out: $\\Delta V\\approx 3l^2\\Delta l$.', changed: ['ΔV ≈ 3l²Δl'], marks: 1 },
          { md: '**Divide** by V = l³: $\\dfrac{\\Delta V}{V} = 3\\,\\dfrac{\\Delta l}{l} = 3\\alpha\\,\\Delta T$, so $\\gamma = 3\\alpha$. In the same way an area has the coefficient 2α.', changed: ['γ = 3α'], marks: 1 },
        ],
      },
      {
        type: 'text',
        md: '**Holes.** Draw a circle on a plate and heat it: the disc inside the circle grows. Now cut the disc out: the plate around it grows just as before. So a hole grows **as if it were filled** with the material, and so does the space inside a ring, a pipe or a bottle.\n\n**Two rods with a constant difference.** The difference of their lengths stays the same if both grow equally: $\\alpha_1L_1 = \\alpha_2L_2$. The metal with the smaller α must be the longer one.\n\n**Pendulum clocks.** The period goes as √l, so for small changes it grows by half the fraction of the length: $\\dfrac{\\Delta T_p}{T_p} = \\tfrac{1}{2}\\alpha\\,\\Delta T$. In a day (86 400 s) the clock loses $\\tfrac{1}{2}\\alpha\\,\\Delta T\\times86400$ s when it is too warm, and gains as much when it is too cold.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A rod.** An aluminium rail of 4 m gets warmer by 40 K: $\\Delta L = 2.5\\times10^{-5}\\times4\\times40 = 4\\times10^{-3}$ m = 4 mm.\n\n**An area.** A copper sheet of 300 cm² is heated by 100 K: $\\Delta A = 2\\times1.7\\times10^{-5}\\times300\\times100 = 1.02\\ \\text{cm}^2$.\n\n**Fitting a ring.** A steel ring 75 cm wide at 25 °C must grow by 0.99 mm: $\\Delta T = \\dfrac{0.99\\times10^{-3}}{1.2\\times10^{-5}\\times0.75} = 110$ K, so heat it to 135 °C.\n\n**Constant difference (entrance).** A brass rod (α = 1.8 × 10⁻⁵) and a glass rod (0.8 × 10⁻⁵) shall always differ by 5 cm: $1.8L_b = 0.8L_g$ and $L_g - L_b = 5$ cm give 4 cm and 9 cm.\n\n**A clock (entrance).** A steel pendulum clock that is 30 K too warm loses $\\tfrac{1}{2}\\times1.2\\times10^{-5}\\times30\\times86400 = 15.6$ s a day.',
      },
      check(3, 'solid-expansion', {
        prompt: 'A steel tape measure is correct at 20 °C. On a hot day, at 45 °C, it is used to measure a wooden beam. What is true of the reading?',
        conventions: ['The expansion of the wood is ignored.'],
        options: [
          { id: 'a', text: 'It is a little smaller than the true length.' },
          { id: 'b', text: 'It is a little larger than the true length.' },
          { id: 'c', text: 'It is correct, because the marks move together with the steel.' },
          { id: 'd', text: 'It is correct only if the tape is thin.' },
        ],
        answer: 'a',
        hints: ['What happens to the distance between two marks?'],
        working: [{ title: 'The marks', text: 'The tape has grown, so its marks lie farther apart than they should. Fewer of them fit along the beam, and the reading is too small.' }],
        explanation: 'The error is only about 0.03%, but surveyors correct for it.',
        errors: [
          { value: 'b', mistake: 'Let a longer tape give a larger reading', why: 'The number read is how many steps fit along the beam. Longer steps: a smaller number.', misconceptionId: 'scale-direction', key: true },
          { value: 'c', mistake: 'Thought that moving marks do no harm', why: 'Just because the marks move, a “millimetre” on the tape is now longer than a millimetre.', misconceptionId: 'scale-direction' },
          { value: 'd', mistake: 'Let the thickness decide', why: 'The growth in length depends on α, L and ΔT only.', misconceptionId: 'thickness-counts' },
        ],
      }),
      { type: 'exam', md: 'The proof of γ = 3α earns **3 marks**: the new edge, the small terms left out, the division. Say why the small terms may go. ΔT is a difference: write “rise = … K”. If a final temperature is asked, add the rise to the first temperature. Use α for a length or a diameter, 2α for an area, 3α for a volume.' },
    ],
  },
  {
    conceptId: 'liquid-expansion',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.expansion`, mode: 'water' },
      {
        type: 'text',
        md: 'A liquid has no length of its own, so only its **volume** counts: $$\\Delta V = \\gamma V\\,\\Delta T.$$ In 10⁻⁵ per K: mercury 18.2, glycerine 49, alcohol 110. Solids have less: iron 3.55, ordinary glass about 2.5, pyrex 1.\n\nA liquid is always in a vessel, and the vessel grows as well. The space inside it grows like a solid body of the same material, with $\\gamma_v = 3\\alpha$. What we see is the **difference**: $$\\Delta V_{seen} = V(\\gamma_l - \\gamma_v)\\,\\Delta T.$$ So much runs over from a full flask, or climbs into the tube of a thermometer.\n\nPrinted tables differ a little, because γ and α change with the temperature and with the kind of glass. For aluminium one table has γ = 7 × 10⁻⁵, while 3 × 2.5 gives 7.5. Use the value that the question prints.',
      },
      { type: 'figure', figure: WATER },
      {
        type: 'why',
        md: '**Water is the exception.** Warmed from 0 °C, water first **shrinks**. At **4 °C** 1 kg of it has the smallest volume, so there its **density is largest**. Only above 4 °C does it expand like other liquids. Near 0 °C small groups of molecules still keep the open structure of ice; as they break up, the molecules fit more closely. When water freezes, it expands a lot: ice has only about 0.92 of the density of water, so it floats.\n\n**A lake in winter.** The surface cools first. Down to 4 °C the cooled water is denser and sinks, and warmer water comes up. Below 4 °C the colder water is **lighter**: it stays on top, freezes there, and the ice then shields the water below. So fish can live through the winter.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A full flask.** A flask of 600 cm³ (α = 0.9 × 10⁻⁵ per K) is full of glycerine and gets warmer by 10 K. $\\gamma_v = 2.7\\times10^{-5}$, so $600\\times(49 - 2.7)\\times10^{-5}\\times10 = 2.78\\ \\text{cm}^3$ runs over.\n\n**A thermometer.** The bulb holds 250 mm³ of mercury, the tube has 0.05 mm², the glass is the same as above. For 40 K the extra volume is $250\\times(18.2 - 2.7)\\times10^{-5}\\times40 = 1.55\\ \\text{mm}^3$, and the thread gets longer by $\\dfrac{1.55}{0.05} = 31$ mm.\n\n**A constant empty space (entrance).** The space above the mercury stays the same if the mercury and the whole vessel gain equal volumes: $V_m\\gamma_m = V\\cdot3\\alpha$. For a 1000 cm³ vessel of glass with α = 0.3 × 10⁻⁵, and γ = 18 × 10⁻⁵ for mercury, $V_m = 1000\\times\\dfrac{0.9}{18} = 50\\ \\text{cm}^3$.',
      },
      check(4, 'liquid-expansion', {
        prompt: 'A pupil builds a thermometer with coloured water instead of alcohol and uses it between 0 °C and 10 °C. What goes wrong?',
        conventions: ['The expansion of the glass is ignored.'],
        options: [
          { id: 'a', text: 'Two different temperatures can give the same height of the water.' },
          { id: 'b', text: 'The water climbs evenly, but too far for a short tube.' },
          { id: 'c', text: 'The water does not move at all in this range.' },
          { id: 'd', text: 'The water falls all the way from 0 °C to 10 °C.' },
        ],
        answer: 'a',
        hints: ['Follow the volume of the water from 0 °C upwards.'],
        working: [{ title: 'Down, then up', text: 'From 0 °C to 4 °C the volume shrinks, then it grows again. So a height just above the lowest one is met twice, once below 4 °C and once above it.' }],
        explanation: 'A thermometer needs a property that changes in one direction only.',
        errors: [
          { value: 'b', mistake: 'Let the water expand at every temperature', why: 'That is how most liquids behave. Water shrinks when it is warmed from 0 °C to 4 °C.', misconceptionId: 'water-regular', key: true },
          { value: 'c', mistake: 'Thought that the volume of water is constant here', why: 'The changes are small, but a narrow tube shows them.', misconceptionId: 'water-regular' },
          { value: 'd', mistake: 'Let the water shrink over the whole range', why: 'The shrinking ends at 4 °C, where the density is largest.', misconceptionId: 'water-regular' },
        ],
      }),
      { type: 'exam', md: 'For “why does a lake freeze from the top?” give the chain: densest at 4 °C, cooled water sinks only down to 4 °C, colder water stays on top, ice floats and shields. In numericals the vessel counts unless the question says “ignore the expansion of the vessel”. A **linear** coefficient given for glass must be multiplied by 3.' },
    ],
  },
  {
    conceptId: 'thermal-stress',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.expansion`, mode: 'bar' },
      {
        type: 'text',
        md: 'A free rod that is warmed gets longer, and there is no stress in it. Now fix it between two rigid walls. It cannot grow, so the walls push on it and keep it shorter than it wants to be. The rod is **compressed**, although its length has not changed: its natural length at the new temperature would be larger. This stress is the **thermal stress**.\n\nWhen a clamped rod is cooled, it wants to be shorter. The walls hold it stretched, so the stress is a tension, and the rod pulls on the walls.\n\nThe forces are huge. Rails can bend, and thick glass can crack when hot water is poured into it: the inner side grows before the outer side gets warm.',
      },
      {
        type: 'storyboard',
        id: 'sb-stress',
        title: 'The stress in a clamped rod',
        steps: [
          { md: '**Let it grow in thought.** A rod of length L, cross-section A and Young’s modulus Y is warmed by ΔT between rigid walls. First imagine that one wall is absent.', changed: ['L', 'A', 'Y', 'ΔT'] },
          { md: '**Free growth**: $\\Delta L = \\alpha L\\,\\Delta T$. The walls prevent just this growth, so the strain is $\\dfrac{\\Delta L}{L} = \\alpha\\,\\Delta T$.', changed: ['strain αΔT'], marks: 1 },
          { md: '**Hooke’s law**: stress = Y × strain, so the stress is $Y\\alpha\\,\\Delta T$.', changed: ['YαΔT'], marks: 1 },
          { md: '**Force** on each wall: stress × area, $F = YA\\alpha\\,\\Delta T$. The length L has cancelled.', changed: ['F = YAαΔT'], marks: 1 },
        ],
      },
      {
        type: 'text',
        md: '**With a gap.** Rails and bridges are laid with gaps. If a gap g is left, the rod first grows freely until it has closed the gap. Only the rest of the growth is prevented: $$\\text{strain} = \\dfrac{\\alpha L\\,\\Delta T - g}{L}, \\qquad \\text{stress} = Y\\left(\\alpha\\,\\Delta T - \\dfrac{g}{L}\\right).$$ If αLΔT is smaller than g, the rod never touches the wall, and the stress is zero. Here the length does matter, because the same gap helps a long rod less.\n\n**Stress or force?** The stress depends on the metal and on ΔT. The force also depends on the thickness, F = stress × A.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A clamped bar.** A copper bar (Y = 1.1 × 10¹¹ N/m², α = 1.7 × 10⁻⁵ per K) with a cross-section of 2 cm² sits between rigid walls and is warmed by 50 K. The strain is $1.7\\times10^{-5}\\times50 = 8.5\\times10^{-4}$, the stress $1.1\\times10^{11}\\times8.5\\times10^{-4} = 9.35\\times10^7\\ \\text{N/m}^2$ = 93.5 MPa. The force on each wall is $9.35\\times10^7\\times2\\times10^{-4} = 1.87\\times10^4$ N = 18.7 kN, the weight of almost two tonnes.\n\n**With a gap.** An aluminium rod of 4 m (Y = 0.7 × 10¹¹ N/m², α = 2.5 × 10⁻⁵ per K) has a gap of 1 mm and is warmed by 30 K. Free growth: $2.5\\times10^{-5}\\times4\\times30$ m = 3 mm. Prevented: 2 mm in 4 m, a strain of $5\\times10^{-4}$. Stress: $0.7\\times10^{11}\\times5\\times10^{-4} = 3.5\\times10^7\\ \\text{N/m}^2$ = 35 MPa.',
      },
      check(5, 'thermal-stress', {
        prompt: 'Two steel rods are fixed between rigid walls. They are equally long, but the second is three times as wide in diameter. Both are warmed by the same amount. Compare the second rod with the first.',
        conventions: ['The rods do not bend.'],
        options: [
          { id: 'a', text: 'The same stress, and 9 times the force on the walls' },
          { id: 'b', text: 'The same stress, and the same force on the walls' },
          { id: 'c', text: '9 times the stress, and 9 times the force on the walls' },
          { id: 'd', text: '1/9 of the stress, and the same force on the walls' },
        ],
        answer: 'a',
        hints: ['Which of the two contains the area, YαΔT or YAαΔT?'],
        working: [
          { title: 'Stress', text: 'YαΔT: the same metal and the same ΔT, so the same stress.' },
          { title: 'Force', text: 'F = stress × A, and 3 times the diameter has 3² = 9 times the area.' },
        ],
        explanation: 'A thick rod is no safer from thermal stress, and it pushes harder on the walls.',
        errors: [
          { value: 'b', mistake: 'Let the force be independent of the area', why: 'Each square centimetre pushes with the same stress. The thick rod has more of them.', misconceptionId: 'thickness-changes-stress', key: true },
          { value: 'c', mistake: 'Let the stress grow with the area', why: 'The strain αΔT is the same in both rods, and so is the stress. Only the force contains the area.', misconceptionId: 'thickness-changes-stress' },
          { value: 'd', mistake: 'Kept the force equal and divided it by the area', why: 'That is right for rods with the same load. Here the strain is the same, not the force.', misconceptionId: 'thickness-changes-stress' },
        ],
      }),
      { type: 'exam', md: 'The derivation of $F = YA\\alpha\\,\\Delta T$ earns **3 marks**: strain, stress, force. Write “the length does not matter” if both the length and the area are given. Change cm² with 10⁻⁴. With a gap, first find the free growth and compare it with the gap.' },
    ],
  },
  {
    conceptId: 'specific-heat',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.heating`, mode: 'curve' },
      {
        type: 'text',
        md: 'To warm a body by ΔT takes more heat if its mass is larger, if ΔT is larger, and for some materials more than for others: $$Q = ms\\,\\Delta T.$$ s is the **specific heat capacity**: the heat for 1 kg and 1 K, in J kg⁻¹ K⁻¹. It belongs to the **material**. The product S = ms is the **heat capacity** of the whole body, in J K⁻¹. When a body cools by ΔT, it gives out the same heat.\n\n**The same heat for two bodies** warms the one with the smaller heat capacity more: $m_1s_1\\Delta T_1 = m_2s_2\\Delta T_2$. In a graph of temperature against heat the slope is 1/(ms): a large heat capacity gives a flat line.\n\n**A heater** of power P gives the energy Pt in the time t. If only a part of it reaches the body, use that part: $\\eta Pt = ms\\,\\Delta T$.',
      },
      {
        type: 'table',
        caption: 'Specific heat capacities near room temperature, in J/(kg K)',
        head: ['Solid', 's', 'Liquid or ice', 's'],
        rows: [
          ['Aluminium', '900', 'Water', '4186'],
          ['Glass', '840', 'Kerosene', '2118'],
          ['Iron', '450', 'Edible oil', '1965'],
          ['Copper', '386', 'Ice', '2060'],
          ['Lead', '128', 'Mercury', '140'],
        ],
      },
      {
        type: 'text',
        md: '**Why tables differ.** s changes a little with the temperature, and authors round it. Water has 4186 in one table, 4200 in many numericals (easy to use by hand); ice has 2060 or 2100. Use what the question prints.\n\n**Water is special**: its s is about ten times that of iron. It takes in much heat with a small rise of temperature. So it is a good coolant, it keeps a hot-water bag warm for long, and the sea makes the climate on the coast mild.\n\n**Gases** are counted in moles: $Q = \\mu C\\,\\Delta T$, with the **molar** specific heat capacity C in J mol⁻¹ K⁻¹. A gas has two of them. At a **constant volume** all the heat warms the gas: Cᵥ. At a **constant pressure** the gas expands and does work on the piston as well, so the same rise needs more heat: Cₚ is larger than Cᵥ. Nitrogen: 29.1 and 20.8.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Copper.** 0.5 kg of copper (390 J/(kg K)) is warmed from 20 °C to 100 °C: $Q = 0.5\\times390\\times80 = 15600$ J = 15.6 kJ.\n\n**A water heater.** A heater of 1250 W passes 84% of its energy to 3 kg of water (4200 J/(kg K)). From 25 °C to 75 °C the water needs $3\\times4200\\times50 = 6.3\\times10^5$ J. The useful power is $0.84\\times1250 = 1050$ W, so it takes $\\dfrac{6.3\\times10^5}{1050} = 600$ s.\n\n**A gas.** 0.5 mol of carbon dioxide (Cₚ = 37.0, Cᵥ = 28.5 J/(mol K)) is warmed by 60 K. At constant pressure: $0.5\\times37.0\\times60 = 1110$ J. In a closed bottle: $0.5\\times28.5\\times60 = 855$ J. The difference, 255 J, is the work done on the piston.',
      },
      check(6, 'specific-heat', {
        prompt: 'The same heat is given to 2 kg of lead, to 0.6 kg of aluminium and to 0.1 kg of water. Which of them warms least?',
        conventions: ['Specific heat capacities in J/(kg K): lead 128, aluminium 900, water 4200.'],
        options: [
          { id: 'a', text: 'The aluminium' },
          { id: 'b', text: 'The water' },
          { id: 'c', text: 'The lead' },
          { id: 'd', text: 'All three warm equally, because the heat is the same.' },
        ],
        answer: 'a',
        hints: ['Find ms for each of the three.'],
        working: [
          { title: 'Heat capacities', text: 'Lead 2 × 128 = 256 J/K; aluminium 0.6 × 900 = 540 J/K; water 0.1 × 4200 = 420 J/K.' },
          { title: 'Smallest rise', text: 'ΔT = Q/(ms) is smallest for the largest ms, the aluminium.' },
        ],
        explanation: 'Neither the mass alone nor the material alone decides, but their product.',
        errors: [
          { value: 'b', mistake: 'Looked at the specific heat capacity alone', why: 'Water has the largest s, but there is very little of it here.', misconceptionId: 'one-factor-only', key: true },
          { value: 'c', mistake: 'Looked at the mass alone', why: 'Lead has the largest mass, but the smallest s. In fact it warms most.', misconceptionId: 'one-factor-only' },
          { value: 'd', mistake: 'Took equal heats as equal rises of temperature', why: 'Heat and temperature are different things: ΔT = Q/(ms).', misconceptionId: 'quantities-mixed' },
        ],
      }),
      { type: 'exam', md: 'Learn the two units: J kg⁻¹ K⁻¹ for s, J K⁻¹ for the heat capacity ms. “Why is Cₚ larger than Cᵥ?” is a favourite 2-mark question: at a constant pressure the gas also does work when it expands. For the uses of water name the property (high specific heat capacity) **and** its effect.' },
    ],
  },
  {
    conceptId: 'calorimetry',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.heating`, mode: 'mix' },
      {
        type: 'text',
        md: 'Put a hot body into cold water in a well-insulated vessel. Heat passes until all have one temperature T. If nothing is lost to the surroundings, energy is conserved: $$\\text{heat lost by the hot bodies} = \\text{heat gained by the cold bodies},$$ $$m_1s_1(T_1 - T) = m_2s_2(T - T_2).$$ This is the principle of the **method of mixtures**. Both differences are written so that they are positive, and T is the same on both sides.\n\nThe instrument is the **calorimeter**: a metal cup with a stirrer, set in an insulating jacket, with a thermometer. It warms together with the water, so it belongs on the side of the heat gained.',
      },
      {
        type: 'why',
        md: '**The final temperature is an average with weights.** Solve the balance for T: $$T = \\dfrac{m_1s_1T_1 + m_2s_2T_2}{m_1s_1 + m_2s_2}.$$ The weights are the **heat capacities** ms. For two amounts of water s cancels, and the masses are the weights. The plain average is right only when both heat capacities are equal. T always lies between T₁ and T₂: use this to check your answer.\n\n**Water equivalent.** A calorimeter of mass $m_c$ and specific heat capacity $s_c$ takes in as much heat as a mass $w = \\dfrac{m_cs_c}{s_{water}}$ of water. Add w to the mass of the water, and the calorimeter is counted.',
      },
      {
        type: 'text',
        md: '**Measuring s of a solid.**\n\n1. Weigh the solid (m). Heat it for long in boiling water or steam, so that all of it is at T₁.\n2. Weigh the water (M) in the calorimeter with the water equivalent w, and read its temperature T₂.\n3. Move the solid quickly into the water, stir, and read the **highest** temperature T.\n4. $$s = \\dfrac{(M + w)\\,s_{water}\\,(T - T_2)}{m\\,(T_1 - T)}.$$\n\n**Sources of error.** Ask for each: does it change T, and in which direction does s then move in this formula? Drops of hot water carried over with the solid, for example, bring extra heat: T gets too high, and s comes out too large.\n\nIn questions “no heat is lost to the surroundings” is always said or meant; whether the vessel counts is stated.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Two amounts of water.** 2 kg at 70 °C and 3 kg at 20 °C: $T = \\dfrac{2\\times70 + 3\\times20}{5} = \\dfrac{200}{5} = 40$ °C, below the plain average of 45 °C, because there is more cold water.\n\n**Specific heat capacity of a metal.** 250 g at 100 °C are put into 185 g of water at 23 °C in a calorimeter with a water equivalent of 15 g. The highest temperature is 31 °C. Gained: $0.200\\times4200\\times8 = 6720$ J. Lost: $0.250\\times s\\times69 = 17.25\\,s$. So $s = \\dfrac{6720}{17.25} = 390$ J/(kg K): it may be copper.\n\n**Metal in water.** 0.7 kg of aluminium (900 J/(kg K)) at 120 °C in 1.35 kg of water at 20 °C: the heat capacities are 630 and 5670 J/K, in the ratio 1 : 9. So $T = \\dfrac{1\\times120 + 9\\times20}{10} = 30$ °C.',
      },
      check(7, 'calorimetry', {
        prompt: 'Equal masses of iron at 100 °C and water at 20 °C are brought together in an insulated vessel. What is the final temperature?',
        conventions: ['Specific heat capacities: iron 450 J/(kg K), water 4200 J/(kg K). The vessel takes in no heat.'],
        options: [
          { id: 'a', text: '27.7 °C' },
          { id: 'b', text: '60 °C' },
          { id: 'c', text: '92.3 °C' },
          { id: 'd', text: '28.6 °C' },
        ],
        answer: 'a',
        hints: ['The masses cancel. What stays as the weights?'],
        working: [{ title: 'Average with weights', text: '$T = \\dfrac{450\\times100 + 4200\\times20}{4650} = \\dfrac{129000}{4650} = 27.7$ °C' }],
        explanation: 'The iron cools by 72 K while the water warms by less than 8 K.',
        errors: [
          { value: 'b', mistake: 'Took the plain average because the masses are equal', why: 'The weights are ms, and water has a much larger s than iron.', misconceptionId: 'capacity-ignored', key: true },
          { value: 'c', mistake: 'Gave each temperature the specific heat capacity of the other body', why: '(4200 × 100 + 450 × 20)/4650 = 92.3 °C would hardly cool the iron at all.', misconceptionId: 'changes-swapped' },
          { value: 'd', mistake: 'Let the iron cool all the way to 20 °C', why: '20 + 450 × 80/4200 = 28.6 °C. The iron stops at the common temperature.', misconceptionId: 'wrong-end-temperature' },
        ],
      }),
      { type: 'exam', md: 'State the principle first: “heat lost = heat gained, no heat is lost to the surroundings”: 1 mark. Then one line for each side with T unknown. The account of the experiment earns **3 marks**: the measurements, the balance, the formula. Name one precaution, for example the quick transfer of the solid.' },
    ],
  },
  {
    conceptId: 'latent-heat',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.heating`, mode: 'curve' },
      {
        type: 'text',
        md: 'Heat ice at a steady rate. Its temperature rises to 0 °C and then **stops**, although heat goes in all the time. Only when all the ice has melted does the temperature rise again, until the water boils at 100 °C (at 1 atm), and there it stops once more.\n\nDuring a **change of state** the heat separates the molecules instead of making them faster. So the temperature stays the same, and both states exist side by side. The heat needed is $$Q = mL.$$ L is the **latent heat**, in J kg⁻¹. For water: fusion (melting) $L_f = 3.33\\times10^5$ J/kg, vaporisation (boiling) $L_v = 22.6\\times10^5$ J/kg.\n\nThe same heat comes **out** when water freezes and when steam condenses. Some solids, such as dry ice or iodine, turn into vapour directly: **sublimation**.',
      },
      {
        type: 'table',
        caption: 'Heat for 1 kg of ice from −20 °C to steam at 100 °C, step by step',
        head: ['Step', 'Formula', 'Heat in kJ'],
        rows: [
          ['Ice warms to 0 °C', 'ms(ice)ΔT', '2.1 × 20 = 42'],
          ['Ice melts at 0 °C', 'mL(fusion)', '333'],
          ['Water warms to 100 °C', 'ms(water)ΔT', '4.2 × 100 = 420'],
          ['Water boils at 100 °C', 'mL(vaporisation)', '2260'],
        ],
      },
      {
        type: 'text',
        md: '**Pressure matters.** Water boils at a lower temperature when the pressure is lower: on a high mountain food takes longer to cook. In a pressure cooker the pressure is higher, water boils at about 120 °C, and food cooks faster. Ice melts at a slightly lower temperature under a high pressure. A wire with weights cuts slowly through a block of ice, and the water freezes again behind it: **regelation**.\n\n**Mixtures with ice: test first.** Compare two heats: what the warm water gives when it cools to 0 °C, and what all the ice needs to melt. If there is enough, all the ice melts; then write the balance with **both** steps, melting and warming. If there is not enough, a part of the ice stays, and the final temperature is **0 °C**.\n\n**Steam** first condenses (mL), then the new water cools from 100 °C: two steps again.\n\nTables give 3.33, 3.34 or 3.36 × 10⁵ J/kg for ice. The last value goes with 4200 J/(kg K), since then L/s is just 80 K.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Melt and warm.** 0.3 kg of ice at 0 °C becomes water at 35 °C: $0.3\\times3.33\\times10^5 + 0.3\\times4200\\times35 = 99.9 + 44.1 = 144$ kJ. From −10 °C the ice needs $0.3\\times2100\\times10 = 6.3$ kJ more.\n\n**A hot block on ice.** 2 kg of copper (390 J/(kg K)) at 111 °C on a large slab at 0 °C: $\\dfrac{2\\times390\\times111}{3.33\\times10^5} = 0.26$ kg of ice melts.\n\n**All the ice melts** (L/s = 80 K). 50 g of ice in 350 g of water at 40 °C: $T = \\dfrac{350\\times40 - 50\\times80}{400} = 25$ °C.\n\n**Not enough heat.** 200 g of ice in 200 g of water at 30 °C: the water can give $200\\times30$, the ice needs $200\\times80$, in units of s × 1 g. So only $\\dfrac{200\\times30}{80} = 75$ g melts, and all is at 0 °C.\n\n**Steam** into 500 g of water, from 26 °C to 80 °C: $m = \\dfrac{0.5\\times4200\\times54}{22.6\\times10^5 + 4200\\times20} = 0.0484$ kg = 48.4 g.',
      },
      check(8, 'latent-heat', {
        prompt: 'A glass of juice is cooled either with 50 g of ice at 0 °C or with 50 g of water at 0 °C. Which cools it more, and why?',
        conventions: ['No heat comes in from the room.'],
        options: [
          { id: 'a', text: 'The ice, because it takes in extra heat while it melts at 0 °C' },
          { id: 'b', text: 'Neither: both have the same mass and the same temperature.' },
          { id: 'c', text: 'The water, because it mixes with the juice at once' },
          { id: 'd', text: 'The ice, because its specific heat capacity is larger than that of water' },
        ],
        answer: 'a',
        hints: ['List the steps that each of them goes through until it has the final temperature.'],
        working: [{ title: 'Two steps against one', text: 'The ice takes in mL to melt, and then its water warms. The water at 0 °C only warms. So the ice takes more heat out of the juice.' }],
        explanation: 'Melting 50 g of ice takes as much heat as cooling 200 g of juice by about 20 K.',
        errors: [
          { value: 'b', mistake: 'Compared only the temperatures', why: 'Ice and water at 0 °C differ by the latent heat of fusion, 333 J for each gram.', misconceptionId: 'state-does-not-matter', key: true },
          { value: 'c', mistake: 'Took a quicker mixing for more cooling', why: 'How fast it goes does not decide how much heat is taken in at the end.', misconceptionId: 'state-does-not-matter' },
          { value: 'd', mistake: 'Explained it with the specific heat capacity', why: 'Ice has the smaller one, about half that of water. The reason is the latent heat.', misconceptionId: 'latent-forgotten' },
        ],
      }),
      { type: 'exam', md: 'In the heating curve label the flat parts with the change of state and with **both** states that exist there. Defining latent heat, the reason for the flat part and the two values for water with their unit make **3 marks**. In numericals write the steps one below the other, and do not leave out the warming of the melted ice.' },
    ],
  },
  {
    conceptId: 'conduction',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.transfer`, mode: 'rod' },
      {
        type: 'text',
        md: 'Hold a metal spoon in hot tea: its handle gets warm too. The fast atoms and electrons at the hot end pass energy on to their neighbours. This is **conduction**: heat moves through matter, and the matter itself stays where it is.\n\nTake a rod between a hot end T₁ and a cold end T₂. At first every part warms up. Later the temperatures stay constant in time, and fall evenly from T₁ to T₂ along the rod: the **steady state**. If the rod is **lagged** (wrapped so that no heat leaves through its sides), the same heat passes every section in each second. This **heat current** is $$H = KA\\,\\dfrac{T_1 - T_2}{L},$$ in J/s = W. $\\dfrac{T_1 - T_2}{L}$ is the temperature gradient. K is the **thermal conductivity**, in W m⁻¹ K⁻¹: silver 406, copper 385, aluminium 205, brass 109, steel 50.2, but concrete and glass 0.8, wood 0.12, glass wool 0.04, still air 0.024.\n\nFor a wall or a window, L is the thickness.',
      },
      {
        type: 'storyboard',
        id: 'sb-junction',
        title: 'The junction of two rods',
        steps: [
          { md: '**Set the scene.** Two lagged rods of equal cross-section A are joined end to end. The free ends are kept at T₁ and T₂; the junction takes the temperature T₀.', changed: ['T₁', 'T₀', 'T₂'] },
          { md: '**Steady state.** No heat piles up at the junction, so the same heat current flows through both rods: H₁ = H₂.', changed: ['H₁ = H₂'], marks: 1 },
          { md: '**Write both currents**: $\\dfrac{K_1A(T_1 - T_0)}{L_1} = \\dfrac{K_2A(T_0 - T_2)}{L_2}$. The area cancels.', changed: ['K₁', 'K₂', 'L₁', 'L₂'], marks: 1 },
          { md: '**Solve for T₀**: $T_0 = \\dfrac{K_1T_1/L_1 + K_2T_2/L_2}{K_1/L_1 + K_2/L_2}$.', changed: ['T₀'], marks: 1 },
        ],
      },
      {
        type: 'text',
        md: '**Thermal resistance.** Write $H = \\dfrac{T_1 - T_2}{R}$ with $R = \\dfrac{L}{KA}$, like Ohm’s law.\n\n- **One behind the other** (series): the same H, and the resistances add. For two plates of equal size $\\dfrac{2d}{K} = \\dfrac{d}{K_1} + \\dfrac{d}{K_2}$, so $K = \\dfrac{2K_1K_2}{K_1 + K_2}$.\n- **Side by side**: the same temperatures at the ends, and the heat currents add. For equal areas $K = \\dfrac{K_1 + K_2}{2}$.\n\n**Heat that melts ice.** The heat that comes in through a wall in the time t is Ht, and it melts the mass $m = \\dfrac{Ht}{L_f}$.\n\n**Ice on a lake** grows downwards. The heat that is set free below must pass through the ice that is already there. So the thicker the ice, the more slowly it grows: the time to reach a thickness is proportional to its **square**.\n\n**What your hand feels** is how fast heat leaves it, and that depends on the material as well as on its temperature.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A rod.** A lagged brass rod, 50 cm long with 4 cm², has its ends at 100 °C and 0 °C: $H = 109\\times4\\times10^{-4}\\times\\dfrac{100}{0.5} = 8.72$ W.\n\n**A junction.** Rods of aluminium (hot end 100 °C) and brass (cold end 0 °C) of equal size: $205\\,(100 - T_0) = 109\\,T_0$, so $T_0 = \\dfrac{20500}{314} = 65.3$ °C.\n\n**As one metal (entrance).** Plates of the same two metals, one behind the other: $\\dfrac{2\\times205\\times109}{314} = 142$ W/(m K). Side by side: 157 W/(m K).\n\n**An icebox.** Foam walls (0.03 W/(m K)) of 0.8 m² and 4 cm, outside at 30 °C: $H = \\dfrac{0.03\\times0.8\\times30}{0.04} = 18$ W. In 5 hours $18\\times18000 = 3.24\\times10^5$ J come in and melt $\\dfrac{3.24\\times10^5}{3.33\\times10^5} = 0.973$ kg.\n\n**Ice on a pond (entrance).** The first x cm take the time t. For 2x the time from the start is 4t, so the second x cm take 3t.',
      },
      check(9, 'conduction', {
        prompt: 'A copper rod and a steel rod of equal length and equal thickness are welded end to end and lagged. The free ends are kept at 100 °C and 0 °C. What is true in the steady state?',
        conventions: ['Copper conducts better than steel.'],
        options: [
          { id: 'a', text: 'The larger part of the 100 K falls across the steel rod.' },
          { id: 'b', text: 'The larger part of the 100 K falls across the copper rod.' },
          { id: 'c', text: 'Each rod has a drop of 50 K.' },
          { id: 'd', text: 'More heat per second flows through the copper rod than through the steel rod.' },
        ],
        answer: 'a',
        hints: ['Which quantity must be the same in both rods?'],
        working: [{ title: 'Same H', text: 'H = KAΔT/L is equal in both rods, and so are A and L. The smaller K then has the larger ΔT.' }],
        explanation: 'It is the same with two resistors in series: the larger resistance has the larger voltage.',
        errors: [
          { value: 'b', mistake: 'Gave the better conductor the larger drop', why: 'A good conductor needs only a small difference of temperature for the same heat current.', misconceptionId: 'conductivities-swapped', key: true },
          { value: 'c', mistake: 'Shared the drop equally because the sizes are equal', why: 'That needs equal conductivities too.', misconceptionId: 'one-factor-only' },
          { value: 'd', mistake: 'Let the heat currents differ', why: 'In the steady state no heat is stored at the junction: what comes through one rod goes on through the other.', misconceptionId: 'series-parallel-mixed' },
        ],
      }),
      { type: 'exam', md: 'Say “steady state” and “no heat is lost through the sides” before you use the formula. The temperature of a junction earns **3 marks**: equal heat currents, both written out, the result. Put lengths in metres and areas in m². A difference of temperature is the same number in °C and in K.' },
    ],
  },
  {
    conceptId: 'convection',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.transfer`, mode: 'breeze' },
      {
        type: 'text',
        md: 'Water in a pot on a flame gets hot at the top as well, although water is a **poor** conductor. The heat does not creep through the water: the water itself moves. This is **convection**: heat carried by the flow of matter. It is possible only in liquids and gases.\n\nThe water at the bottom is warmed, expands and becomes less dense. The colder, denser water around it sinks below it and pushes it up. The rising water carries its energy along; at the top it cools and comes down again. A closed loop forms, a **convection current**.\n\nThis is **natural** convection. It needs two things: a difference of density and **gravity**. In a spacecraft that coasts in orbit there is no natural convection. If a pump or a fan drives the flow, it is **forced** convection: the cooling water of a car engine, and the blood in our body.',
      },
      {
        type: 'why',
        md: '**Sea breeze and land breeze.** The sun warms the ground faster than the sea: water has a large specific heat capacity, and it mixes the heat into a deep layer. By **day** the air over the land becomes warmer, is pushed up, and cooler air flows in from the sea along the ground: the **sea breeze**. At **night** the land cools faster, the sea is the warmer side, and the breeze blows from the land: the **land breeze**.\n\nWhenever you have to find the direction of such a wind, ask in this order: which surface is warmer now? There the air goes up. The wind near the ground blows **towards** that place.',
      },
      {
        type: 'text',
        md: '**The trade winds.** The ground at the equator gets more heat from the sun than the ground at the poles. Hot air rises at the equator, flows towards the poles high up, sinks, and returns near the ground. The Earth turns from west to east, and a point on the equator moves fastest. Air that comes from higher latitudes lags behind the ground there. So in the northern hemisphere the steady wind near the ground, the **trade wind**, blows from the north-east towards the equator.\n\n**Monsoon.** In summer the land of India gets much hotter than the ocean. It is a sea breeze on the scale of a continent, and it brings the rain.',
      },
      {
        type: 'example',
        title: 'Conduction, convection or radiation?',
        md: '- **The handle of a pan gets hot**: conduction, through the metal.\n- **Smoke goes up a chimney**: natural convection. The hot gas is less dense than the air outside.\n- **A radiator under a window warms the whole room**: mostly convection. Warm air rises from it, and cooler air comes in from below.\n- **A hair dryer**: forced convection, driven by a fan.\n- **You feel the heat of a fire at your side**: radiation. The warm air goes up, not sideways.',
      },
      check(10, 'convection', {
        prompt: 'A piece of ice is held down at the bottom of a long glass tube full of cold water. A flame warms the tube near its top until the water there boils. The ice at the bottom hardly melts. Why?',
        conventions: ['The glass is thin and conducts heat poorly.'],
        options: [
          { id: 'a', text: 'The hot water stays at the top because it is less dense, and water conducts heat poorly.' },
          { id: 'b', text: 'The hot water sinks past the ice too fast to warm it.' },
          { id: 'c', text: 'Heat can only move upwards, never downwards.' },
          { id: 'd', text: 'Water conducts heat so well that it carries the heat away from the ice.' },
        ],
        answer: 'a',
        hints: ['Where does warm water go?', 'Which way is then left for the heat?'],
        working: [{ title: 'No loop', text: 'The warm water is already at the top, so nothing sets the water below in motion: no convection. Only conduction is left, and water is a poor conductor.' }],
        explanation: 'Heat the tube at the bottom instead, and the whole water is soon warm.',
        errors: [
          { value: 'b', mistake: 'Let the hot water sink', why: 'Hot water is less dense than cold water, so it floats on top.', misconceptionId: 'warm-sinks', key: true },
          { value: 'c', mistake: 'Took “hot water rises” as “heat rises”', why: 'Heat passes by conduction and radiation in every direction. It is the warm fluid that is pushed up.', misconceptionId: 'heat-always-rises' },
          { value: 'd', mistake: 'Took water for a good conductor', why: 'If water conducted well, the ice would melt quickly. Its conductivity is about 1/500 of that of copper.', misconceptionId: 'water-conducts-well' },
        ],
      }),
      { type: 'exam', md: 'Explain each case as a chain: warmed, expands, less dense, pushed up, colder fluid takes its place. For the breezes name the reason, the high specific heat capacity of water. A comparison of the three ways of heat transfer earns 3 marks: does it need matter, does the matter move, one example of each.' },
    ],
  },
  {
    conceptId: 'radiation',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.transfer`, mode: 'radiation' },
      {
        type: 'text',
        md: 'The heat of the sun reaches us through empty space. So there is a third way: **radiation**. Every body, hot or cold, sends out electromagnetic waves because of its temperature; at everyday temperatures they are mostly infrared. They travel with the speed of light and need **no matter**.\n\nWhat falls on a body is partly **absorbed**, partly reflected, and partly let through. Dark, dull surfaces absorb much and also **emit** much. Bright, polished ones do neither. So cooking pots are black below, summer clothes are light, and the silver walls of a thermos flask keep radiation in.\n\nA **blackbody** absorbs all the radiation that falls on it, at every wavelength. At a given temperature no body emits more by its heat. A small hole in a hollow, heated box comes very close: what goes in hardly ever finds its way out. A blackbody need not look black: when it is hot enough, it glows.',
      },
      {
        type: 'text',
        md: '**What a blackbody sends out** depends only on its temperature, not on its material or its shape. Its radiation is spread over all wavelengths, with a peak at one wavelength λₘ.\n\n- **Wien’s displacement law**: the hotter the body, the shorter the wavelength of the peak, $$\\lambda_mT = b = 2.9\\times10^{-3}\\ \\text{m K}.$$ From the colour of a star we can tell the temperature of its surface.\n- **Stefan’s law** (Stefan–Boltzmann): the total power is proportional to the **fourth power** of the absolute temperature, $$P = \\sigma AT^4, \\qquad \\sigma = 5.67\\times10^{-8}\\ \\text{W m}^{-2}\\,\\text{K}^{-4}.$$\n\nCBSE asks for these two laws **in words**. Numericals on them come in JEE Advanced. T is always in kelvin.',
      },
      {
        type: 'why',
        md: '**For JEE Advanced.** A real surface emits only a part of what a blackbody would: $P = e\\sigma AT^4$, with the **emissivity** e between 0 and 1.\n\n**Kirchhoff’s law**: at the same temperature the emissivity of a surface equals its absorptive power, e = a. Why? In a closed box at one temperature a body must send out just what it absorbs, or it would get hotter than the box by itself. If a sheet reflects the fraction r and lets the fraction τ through, it absorbs $a = 1 - r - \\tau$, so it emits $(1 - r - \\tau)$ times the power of a blackbody.\n\n**Net loss.** A body at T among walls at Tₛ emits eσAT⁴ and absorbs eσATₛ⁴: $$P_{net} = e\\sigma A(T^4 - T_s^4).$$ For T = Tₛ both still go on, and the net loss is zero.',
      },
      {
        type: 'example',
        title: 'Worked examples (JEE Advanced)',
        md: '**The temperature of a star.** Its radiation is strongest at 0.29 μm: $T = \\dfrac{2.9\\times10^{-3}}{0.29\\times10^{-6}} = 10\\,000$ K. For our sun the peak lies near 0.5 μm, which gives about 5800 K.\n\n**Two spheres.** A sphere has 10 times the radius and half the absolute temperature of another one. It radiates $10^2\\times\\left(\\tfrac{1}{2}\\right)^4 = \\dfrac{100}{16} = 6.25$ times as much.\n\n**Net loss.** A plate of 2 m² with e = 0.5 is at 127 °C, the walls are at 27 °C. $T^4 - T_s^4 = (256 - 81)\\times10^8 = 175\\times10^8\\ \\text{K}^4$, so $P = 0.5\\times5.67\\times10^{-8}\\times2\\times175\\times10^8 = 992$ W.\n\n**Kirchhoff.** A sheet that reflects 35% and lets 5% through has e = a = 0.60. Where a blackbody gives 1000 W/m², it gives 600 W/m².',
      },
      check(
        11,
        'radiation',
        {
          prompt: 'Of two stars, one looks bluish and the other reddish. Blue light has a shorter wavelength than red light. What follows for their surfaces?',
          conventions: ['Both stars radiate nearly like blackbodies.'],
          options: [
            { id: 'a', text: 'The bluish star is hotter.' },
            { id: 'b', text: 'The reddish star is hotter, because red is the colour of heat.' },
            { id: 'c', text: 'The bluish star must be larger.' },
            { id: 'd', text: 'Nothing: the colour depends only on what a star is made of.' },
          ],
          answer: 'a',
          hints: ['Wien’s law links the wavelength of the strongest radiation with the temperature.'],
          working: [{ title: 'Wien’s law', text: 'λₘT is constant. The bluish star has the shorter λₘ, so it has the higher T.' }],
          explanation: 'In physics blue is hot and red is cool, the opposite of the marks on water taps.',
          errors: [
            { value: 'b', mistake: 'Took red as the sign of the hottest body', why: 'A body that just begins to glow is red. When it gets hotter, shorter wavelengths join in.', misconceptionId: 'wien-inverted', key: true },
            { value: 'c', mistake: 'Let the size decide the colour', why: 'The size changes the total power (Stefan’s law), not the wavelength of the peak.', misconceptionId: 'wien-stefan-mixed' },
            { value: 'd', mistake: 'Let the material decide', why: 'The radiation of a blackbody depends on its temperature, not on its material.', misconceptionId: 'material-decides' },
          ],
        },
        LAWS,
      ),
      { type: 'exam', md: 'For CBSE learn the words: blackbody (absorbs **all** radiation of **all** wavelengths), Wien (the wavelength of the peak is inversely proportional to T), Stefan (the total power is proportional to T⁴), always with “absolute temperature”: **3 marks**. In JEE Advanced change °C to K first, square a ratio of radii, and take the fourth power of a ratio of temperatures.' },
    ],
  },
  {
    conceptId: 'newton-cooling',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.transfer`, mode: 'cooling' },
      {
        type: 'text',
        md: 'Hot water cools quickly at first, then more and more slowly, until it has the temperature of the room. **Newton’s law of cooling**: the rate at which a body loses heat is proportional to the **difference** between its temperature T and the temperature T₀ of the surroundings, $$-\\dfrac{dT}{dt} = k(T - T_0).$$ k depends on the surface (area, colour), on the mass and on the specific heat capacity.\n\n**When it holds.** The difference must be **small**, about 30 K or less, and the surroundings must stay the same. The law sums up conduction, convection and radiation. For radiation alone it follows from Stefan’s law when T is close to T₀.\n\nThe derivation and numericals are not in the CBSE theory paper, but the **cooling curve** is in the practicals. JEE Advanced names the law.',
      },
      {
        type: 'why',
        md: '**The cooling curve.** Plot T against t. The slope is the rate of cooling: steep at first, flat later. The curve comes nearer and nearer to T₀ and never falls below it.\n\n**The excess shrinks by equal factors.** The rate is proportional to the excess T − T₀ itself. So in equal times the excess falls to the same **fraction** of its value, not by the same number of degrees: $$T - T_0 = (T_1 - T_0)\\,e^{-kt}.$$ Then $\\ln(T - T_0) = -kt + \\text{constant}$: a plot of $\\ln(T - T_0)$ against t is a **straight line** with the slope −k. In the practical this is the test of the law.',
      },
      {
        type: 'text',
        md: '**Two ways to calculate (JEE Advanced).**\n\n1. **Average temperature.** For a short interval take the rate as constant and use the average temperature: $$\\dfrac{T_1 - T_2}{t} = k\\left(\\dfrac{T_1 + T_2}{2} - T_0\\right).$$ Write it for both intervals and divide; k cancels.\n2. **Exact.** Work with the excess over T₀. If it falls from E₁ to E₂ in the time t, it falls by the factor E₂/E₁ again in the next t.\n\nThe first way is an approximation, so the two may differ in the second or third figure. The question says which one to use, or gives its options so far apart that it does not matter.',
      },
      {
        type: 'example',
        title: 'Worked examples (JEE Advanced)',
        md: '**Average temperature.** In a room at 25 °C a body cools from 65 °C to 55 °C in 4 minutes. How long does it take from 45 °C to 35 °C?\n\nFirst: $\\dfrac{10}{4} = k(60 - 25) = 35k$. Second: $\\dfrac{10}{t} = k(40 - 25) = 15k$. Divide: $t = 4\\times\\dfrac{35}{15} = 9.33$ min, more than twice as long for the same 10 K.\n\n**Equal factors.** In a room at 25 °C a body cools from 89 °C to 73 °C in some time. The excess falls from 64 K to 48 K, by the factor ¾. After the same time again it is $48\\times\\tfrac{3}{4} = 36$ K, so the body has 61 °C, not 57 °C.',
      },
      check(
        12,
        'newton-cooling',
        {
          prompt: 'You pour a cup of hot coffee and want it as hot as possible in ten minutes. A little cold milk is to be added. When should it go in?',
          conventions: ['The milk stays cold until it is used. Newton’s law of cooling holds. The change of the mass of the drink is ignored.'],
          options: [
            { id: 'a', text: 'At once' },
            { id: 'b', text: 'After ten minutes' },
            { id: 'c', text: 'It makes no difference, because the same milk takes the same heat.' },
            { id: 'd', text: 'After five minutes, half-way' },
          ],
          answer: 'a',
          hints: ['On what does the rate of losing heat depend?', 'Which cup loses more in the ten minutes, the hotter or the cooler one?'],
          working: [{ title: 'Compare the losses', text: 'Milk at once makes the drink less hot, so its excess over the room is smaller all the time, and it loses less heat to the room. In the end it is the hotter one.' }],
          explanation: 'The milk takes about the same heat in both cases. What differs is the loss to the room.',
          errors: [
            { value: 'b', mistake: 'Kept the coffee as hot as possible for as long as possible', why: 'The hottest cup loses heat fastest. This gives away more heat to the room.', misconceptionId: 'rate-inverted', key: true },
            { value: 'c', mistake: 'Left out the loss to the room', why: 'The loss depends on the excess of temperature, and this is different in the two cases.', misconceptionId: 'constant-rate' },
            { value: 'd', mistake: 'Took the middle as the best', why: 'Each minute of waiting with the hotter drink costs extra heat, so the earlier the better.', misconceptionId: 'rate-inverted' },
          ],
        },
        LAWS,
      ),
      { type: 'exam', md: 'In the CBSE practical plot the temperature against time, draw a smooth curve, and state what it shows: the rate falls as the excess falls. In JEE Advanced look first for the temperature of the **surroundings**; every difference is counted from there. Equal times mean equal **factors** of the excess.' },
    ],
  },
];
