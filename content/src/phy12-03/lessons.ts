import type { ChapterPack, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/** Lessons for XII-3: 3–6 teaching blocks per concept, each with an exam note. Original wording (ADR 0005). */

const check = (n: number, conceptId: string, q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: { id: `chk:${CH}:${String(n).padStart(2, '0')}`, templateId: null, chapterId: CH, conceptId, kind: 'mcq', difficulty: 'easy', learningStage: 'foundation', exams: ['cbse12', 'jee-main', 'neet'], marks: 1, ...q },
});

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'current',
    blocks: [
      {
        type: 'text',
        md: 'Current is how much charge crosses a section of a conductor each second: $$I = \\dfrac{q}{t}$$ One ampere is one coulomb per second. In a metal the charge is carried by free electrons, each with charge $e = 1.6\\times10^{-19}\\,\\text{C}$, so a charge $q$ is $n = q/e$ electrons.',
      },
      {
        type: 'example',
        title: 'Counting electrons',
        md: 'A phone charger cable carries $0.80\\,\\text{A}$ for $5.0\\,\\text{s}$. Charge: $q = It = 4.0\\,\\text{C}$. Electrons: $n = q/e = 4.0 / (1.6\\times10^{-19}) = 2.5\\times10^{19}$.',
      },
      {
        type: 'why',
        md: 'Charge is conserved: whatever flows into a bulb flows out of it. The bulb takes **energy** from the charges, not the charges themselves, so the current is the same on both sides.',
      },
      check(1, 'current', {
        prompt: 'A torch bulb carries a steady current. How does the current leaving the bulb compare with the current entering it?',
        options: [
          { id: 'a', text: 'It is the same' },
          { id: 'b', text: 'It is smaller, because the bulb uses some of it' },
          { id: 'c', text: 'It is larger, because the bulb adds charge' },
          { id: 'd', text: 'It is zero' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Can charge pile up inside the bulb in a steady state?'],
        working: [{ title: 'Charge conservation', text: 'In a steady state no charge collects in the bulb, so what enters each second also leaves.' }],
        explanation: 'The bulb converts electrical energy into heat and light; the charge carriers pass through.',
        errors: [{ value: 'b', mistake: 'Thought the current is used up', why: 'The bulb takes energy from the charges, not the charges themselves.', misconceptionId: 'current-used-up', key: true }],
      }),
      { type: 'exam', md: 'Write the formula, substitute with units and give the answer with its unit: $I = q/t = \\dots\\,\\text{A}$. For a count of electrons, divide the charge by $e$.' },
    ],
  },
  {
    conceptId: 'ohm-resistivity',
    blocks: [
      {
        type: 'text',
        md: 'For a metal at a fixed temperature, the current is proportional to the potential difference: $$V = IR$$ The resistance $R$ depends on the wire: $$R = \\rho\\dfrac{l}{A}$$ Here $\\rho$, the **resistivity**, belongs to the material alone. Its reciprocal $\\sigma = 1/\\rho$ is the conductivity.',
      },
      {
        type: 'table',
        caption: 'What changes R and what does not',
        head: ['Change', 'Effect on R', 'Effect on ρ'],
        rows: [
          ['Double the length', 'Doubles', 'None'],
          ['Double the cross-section', 'Halves', 'None'],
          ['Stretch to twice the length (same volume)', 'Four times', 'None'],
          ['Change the material', 'Changes', 'Changes'],
        ],
      },
      {
        type: 'example',
        title: 'Stretching a wire',
        md: 'A wire of $12\\,\\Omega$ is drawn out to three times its length. Its volume is unchanged, so its area falls to a third. Then $R\\prime = \\rho(3l)/(A/3) = 9R = 108\\,\\Omega$.',
      },
      {
        type: 'why',
        md: 'Inside the wire, Ohm’s law is local: the field $E$ drives a current density $j = I/A$, with $E = \\rho j$. Multiply by the length and the area and you get $V = IR$ back.',
      },
      { type: 'exam', md: 'State the condition with the law: “at constant temperature, for an ohmic conductor”. Quote units: ρ in Ω m, σ in S m⁻¹.' },
    ],
  },
  {
    conceptId: 'drift',
    blocks: [
      {
        type: 'text',
        md: 'Free electrons dart about at high random speeds, so with no field their average velocity is zero. A field $E$ adds a small steady **drift** against the field. Between collisions, an average time $\\tau$ apart, each electron gains $$v_d = \\dfrac{eE\\tau}{m}$$',
      },
      {
        type: 'storyboard',
        id: 'sb-drift',
        title: 'From drift to I = neAv_d and ρ = m/(ne²τ)',
        steps: [
          { md: 'A field $E$ pulls each free electron with a force $eE$, so its acceleration is $a = eE/m$.', changed: ['force', 'acceleration'], marks: 0.5 },
          { md: 'A collision randomises the velocity, on average every $\\tau$. The average velocity gained is the drift: $v_d = a\\tau = eE\\tau/m$.', changed: ['v_d'], marks: 0.5 },
          { md: 'In time $\\Delta t$ the electrons move $v_d\\Delta t$, so those in a length $v_d\\Delta t$ of a wire of area $A$ cross a section: their number is $nAv_d\\Delta t$.', changed: ['charge crossing'], marks: 0.5 },
          { md: 'Charge crossing is $q = neAv_d\\Delta t$, so the current is $I = q/\\Delta t = neAv_d$.', changed: ['I'], marks: 0.5 },
          { md: 'Put in $v_d$: the current density is $j = I/A = \\dfrac{ne^2\\tau}{m}E$.', changed: ['j'], marks: 0.5 },
          { md: 'Compare with $j = E/\\rho$: $$\\rho = \\dfrac{m}{ne^2\\tau}$$ Resistivity depends on $n$ and $\\tau$, properties of the material.', changed: ['ρ'], marks: 0.5 },
        ],
      },
      {
        type: 'example',
        title: 'How slow is the drift?',
        md: 'A copper wire of area $1.0\\times10^{-6}\\,\\text{m}^2$ carries $0.85\\,\\text{A}$, with $n = 8.5\\times10^{28}\\,\\text{m}^{-3}$: $v_d = \\dfrac{I}{neA} = \\dfrac{0.85}{8.5\\times10^{28}\\times1.6\\times10^{-19}\\times1.0\\times10^{-6}} = 6.25\\times10^{-5}\\,\\text{m s}^{-1}$, less than a tenth of a millimetre a second.',
      },
      {
        type: 'why',
        md: 'A bulb lights at once because the field is set up all along the wire almost instantly; every electron in the circuit starts drifting together. The **mobility** $\\mu = v_d/E = e\\tau/m$ measures how freely a carrier drifts; its unit is m² V⁻¹ s⁻¹.',
      },
      { type: 'exam', md: 'The derivation earns marks for each line: force and acceleration, $v_d = eE\\tau/m$, charge crossing in $\\Delta t$, $I = neAv_d$, then $\\rho = m/(ne^2\\tau)$. Draw a section of wire with the drift direction against $E$.' },
    ],
  },
  {
    conceptId: 'ohm-limits',
    blocks: [
      {
        type: 'text',
        md: 'Ohm’s law is a property of some materials, not a law of nature. A device is **non-ohmic** when its V–I graph is not a straight line through the origin. There are three ways this shows up:\n- the graph curves;\n- the current is different when V is reversed;\n- one current corresponds to more than one voltage.',
      },
      {
        type: 'table',
        caption: 'Signs of non-ohmic behaviour',
        head: ['Behaviour', 'Example'],
        rows: [
          ['Current not proportional to voltage', 'A filament lamp as it heats up'],
          ['Depends on the direction of V', 'A diode: conducts one way only'],
          ['More than one V for the same I', 'A material such as gallium arsenide'],
        ],
      },
      {
        type: 'why',
        md: 'For any device $R = V/I$ at the point it is working at. For a non-ohmic device that ratio changes from point to point, so a single “resistance” no longer describes it.',
      },
      { type: 'exam', md: 'Asked for the limits of Ohm’s law, name all three and sketch a small V–I graph for each: a curve, a graph different on the two sides of the origin, and a loop where one I has two values of V.' },
    ],
  },
  {
    conceptId: 'temperature',
    blocks: [
      {
        type: 'text',
        md: 'For a metal over a moderate range: $$\\rho_T = \\rho_0[1 + \\alpha(T - T_0)]$$ The **temperature coefficient** $\\alpha$ (per °C or per K) is positive for metals. The same form holds for resistance: $R_T = R_0[1 + \\alpha(T - T_0)]$.',
      },
      {
        type: 'why',
        md: 'From $\\rho = m/(ne^2\\tau)$: in a metal $n$ hardly changes, but hotter ions vibrate more, collisions come sooner and $\\tau$ falls, so $\\rho$ rises. In a semiconductor heat frees many more carriers, so $n$ rises faster than $\\tau$ falls and $\\rho$ **drops**.',
      },
      {
        type: 'table',
        caption: 'How resistivity responds to heating',
        head: ['Material', 'ρ when heated', 'Use'],
        rows: [
          ['Copper, aluminium', 'Rises steadily', 'Connecting wires'],
          ['Nichrome, manganin, constantan (alloys)', 'Barely changes', 'Heaters, standard resistors'],
          ['Silicon, germanium', 'Falls', 'Temperature sensors, electronics'],
        ],
      },
      {
        type: 'example',
        title: 'Finding α',
        md: 'A coil reads $40.0\\,\\Omega$ at $20\\,\\text{°C}$ and $46.0\\,\\Omega$ at $100\\,\\text{°C}$. Then $\\alpha = \\dfrac{R_2 - R_1}{R_1(T_2 - T_1)} = \\dfrac{6.0}{40.0\\times80} = 1.9\\times10^{-3}\\,\\text{°C}^{-1}$ (to 2 significant figures, taking the 20 °C value as reference).',
      },
      { type: 'exam', md: 'Explain with $\\rho = m/(ne^2\\tau)$ and say which factor changes: $\\tau$ for metals, $n$ for semiconductors. A graph of ρ against T for copper is nearly a straight line that does not pass through zero.' },
    ],
  },
  {
    conceptId: 'power',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.cell`, mode: 'one-cell' },
      {
        type: 'text',
        md: 'A charge $q$ falling through a potential difference $V$ gives up energy $qV$. Per second that is the power: $$P = VI = I^2R = \\dfrac{V^2}{R}$$ Energy is $W = Pt$; the household unit is the kilowatt-hour, $1\\,\\text{kWh} = 3.6\\times10^6\\,\\text{J}$.',
      },
      {
        type: 'example',
        title: 'A heater on a low supply',
        md: 'A heater rated $1000\\,\\text{W}$ at $220\\,\\text{V}$ has $R = V^2/P = 48.4\\,\\Omega$. On a $198\\,\\text{V}$ supply it gives $P = 198^2/48.4 = 810\\,\\text{W}$: 10% less voltage, 19% less power.',
      },
      {
        type: 'why',
        md: 'A power station sends power $P$ along cables of resistance $R_c$. The current is $I = P/V$, so the cable loss is $$P_c = I^2R_c = \\dfrac{P^2R_c}{V^2}$$ Raising $V$ ten times cuts the loss a hundred times. That is why lines run at very high voltage.',
      },
      { type: 'exam', md: 'Choose the form that uses what is given: $V^2/R$ when V is fixed, $I^2R$ when I is fixed. State energy in joules unless the question asks for kWh.' },
    ],
  },
  {
    conceptId: 'cell',
    blocks: [
      {
        type: 'text',
        md: 'A cell has an **emf** $\\varepsilon$: the potential difference between its terminals when no current flows. Inside it there is an internal resistance $r$. Driving a current $I$ through a load $R$: $$I = \\dfrac{\\varepsilon}{R + r}, \\qquad V = \\varepsilon - Ir$$ The drop $Ir$ is lost inside the cell.',
      },
      { type: 'lab', labId: `${CH}.lab.cell` },
      {
        type: 'example',
        title: 'Two readings give r',
        md: 'A cell reads $1.50\\,\\text{V}$ on open circuit and $1.20\\,\\text{V}$ while it drives $0.60\\,\\text{A}$. Then $Ir = 1.50 - 1.20 = 0.30\\,\\text{V}$, so $r = 0.30/0.60 = 0.50\\,\\Omega$.',
      },
      {
        type: 'why',
        md: 'When a charger forces current **into** the positive terminal, it must overcome the emf and the internal drop: $V = \\varepsilon + Ir$. A plot of $V$ against $I$ for a discharging cell is a straight line with intercept $\\varepsilon$ and slope $-r$.',
      },
      { type: 'exam', md: 'Distinguish emf (no current) from terminal voltage (with current). Write $V = \\varepsilon - Ir$ for a discharging cell and $V = \\varepsilon + Ir$ for one being charged, and say which applies.' },
    ],
  },
  {
    conceptId: 'cell-combination',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.cell`, mode: 'two-cells' },
      {
        type: 'text',
        md: 'In **series** (positive of one to negative of the next) the emfs add and so do the internal resistances: $\\varepsilon_{eq} = \\varepsilon_1 + \\varepsilon_2$, $r_{eq} = r_1 + r_2$. A cell turned round subtracts its emf but still adds its $r$.',
      },
      {
        type: 'storyboard',
        id: 'sb-cells-parallel',
        title: 'Two cells in parallel',
        steps: [
          { md: 'Join the positive terminals at B₁ and the negative terminals at B₂. Let the cells send $I_1$ and $I_2$ into B₁, and $I$ leave through the load.', changed: ['I₁', 'I₂', 'I'], marks: 0.5 },
          { md: 'Junction rule at B₁: $I = I_1 + I_2$.', changed: ['I'], marks: 0.5 },
          { md: 'Each cell has the same terminal voltage $V$: $V = \\varepsilon_1 - I_1r_1$ and $V = \\varepsilon_2 - I_2r_2$, so $I_1 = (\\varepsilon_1 - V)/r_1$ and $I_2 = (\\varepsilon_2 - V)/r_2$.', changed: ['I₁', 'I₂'], marks: 0.5 },
          { md: 'Add them: $I = \\dfrac{\\varepsilon_1}{r_1} + \\dfrac{\\varepsilon_2}{r_2} - V\\left(\\dfrac{1}{r_1} + \\dfrac{1}{r_2}\\right)$.', changed: ['I'], marks: 0.5 },
          { md: 'Rearrange to the form $V = \\varepsilon_{eq} - Ir_{eq}$: $$\\varepsilon_{eq} = \\dfrac{\\varepsilon_1r_2 + \\varepsilon_2r_1}{r_1 + r_2}, \\quad r_{eq} = \\dfrac{r_1r_2}{r_1 + r_2}$$', changed: ['ε_eq', 'r_eq'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Two unlike cells in parallel',
        md: 'Cells of $2.0\\,\\text{V}, 1.0\\,\\Omega$ and $1.0\\,\\text{V}, 1.0\\,\\Omega$ in parallel act as one cell of $\\varepsilon_{eq} = (2.0\\times1.0 + 1.0\\times1.0)/2.0 = 1.5\\,\\text{V}$ and $r_{eq} = 0.50\\,\\Omega$.',
      },
      {
        type: 'why',
        md: 'Identical cells in parallel keep the emf of one cell but share the current, so $r_{eq}$ is smaller. That suits a low-resistance load that needs a large current.',
      },
      { type: 'exam', md: 'The parallel-cells derivation needs a labelled figure, the junction rule and the two terminal-voltage equations before the final result.' },
    ],
  },
  {
    conceptId: 'kirchhoff',
    blocks: [
      {
        type: 'text',
        md: '**Junction rule:** the currents entering a junction equal those leaving: $\\sum I = 0$. **Loop rule:** round any closed loop the changes in potential add to zero: $\\sum \\Delta V = 0$. The first is conservation of charge; the second, conservation of energy.',
      },
      {
        type: 'steps',
        title: 'Solving a network',
        steps: [
          { title: 'Mark currents', md: 'Give each branch a current and an arrow; the guess of direction does not matter.' },
          { title: 'Use junctions', md: 'Write the junction rule to cut down the unknowns.' },
          { title: 'Walk the loops', md: 'Going along the current through a resistor: $-IR$. Through a cell from − to +: $+\\varepsilon$.' },
          { title: 'Solve and read signs', md: 'A negative current flows against the arrow you drew; the size is still right.' },
        ],
      },
      { type: 'lab', labId: `${CH}.lab.kirchhoff` },
      {
        type: 'example',
        title: 'Two loops',
        md: 'With $\\varepsilon_1 = 10\\,\\text{V}$ and $R_1 = 2\\,\\Omega$ on the left, $\\varepsilon_2 = 4\\,\\text{V}$ and $R_2 = 2\\,\\Omega$ on the right and $R_3 = 4\\,\\Omega$ shared: $I_1 + I_2 = I_3$, $2I_1 + 4I_3 = 10$, $2I_2 + 4I_3 = 4$. So $I_3 = 1.4\\,\\text{A}$, $I_1 = 2.2\\,\\text{A}$, $I_2 = -0.80\\,\\text{A}$: the right cell is being charged.',
      },
      { type: 'exam', md: 'State both rules with the conservation law behind each. In a numerical, show the junction equation and each loop equation before solving.' },
    ],
  },
  {
    conceptId: 'wheatstone',
    blocks: [
      {
        type: 'text',
        md: 'Four resistors form a diamond ABCD: $R_2$ from A to B, $R_4$ from B to C, $R_1$ from A to D and $R_3$ from D to C. A cell joins A and C; a galvanometer joins B and D. The bridge is **balanced** when the galvanometer reads zero: $$\\dfrac{R_2}{R_1} = \\dfrac{R_4}{R_3}$$',
      },
      {
        type: 'storyboard',
        id: 'sb-wheatstone',
        title: 'The balance condition',
        steps: [
          { md: 'At balance $I_g = 0$. The junction rule at B and D then gives $I_2 = I_4$ (along ABC) and $I_1 = I_3$ (along ADC).', changed: ['I_g', 'I₁ = I₃', 'I₂ = I₄'], marks: 1 },
          { md: 'Loop ADBA, with no current in BD: $-I_1R_1 + I_2R_2 = 0$, so $\\dfrac{I_1}{I_2} = \\dfrac{R_2}{R_1}$.', changed: ['I₁/I₂'], marks: 0.5 },
          { md: 'Loop CBDC: $I_2R_4 - I_1R_3 = 0$, so $\\dfrac{I_1}{I_2} = \\dfrac{R_4}{R_3}$.', changed: ['I₁/I₂'], marks: 0.5 },
          { md: 'Equate: $$\\dfrac{R_2}{R_1} = \\dfrac{R_4}{R_3}$$ With $R_1$, $R_2$ known and $R_3$ adjusted to balance, the unknown is $R_4 = R_3\\dfrac{R_2}{R_1}$.', changed: ['balance'], marks: 1 },
        ],
      },
      { type: 'lab', labId: `${CH}.lab.bridge` },
      {
        type: 'why',
        md: 'At balance B and D sit at the same potential, so nothing flows through the galvanometer, whatever its resistance and whatever the cell’s emf. Only the ratios of the arms matter.',
      },
      { type: 'exam', md: 'Draw and label the bridge (A, B, C, D, the four arms, G and the cell) before writing the loop equations. Name which arms the condition compares.' },
    ],
  },
  {
    conceptId: 'resistor-combination',
    blocks: [
      {
        type: 'text',
        md: 'In **series** the same current passes through each resistor and the voltages add: $R_s = R_1 + R_2 + R_3$. In **parallel** each has the same voltage and the currents add: $$\\dfrac{1}{R_p} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2} + \\dfrac{1}{R_3}$$',
      },
      {
        type: 'example',
        title: 'Series then parallel',
        md: '$6\\,\\Omega$ and $3\\,\\Omega$ in parallel give $R_p = \\dfrac{6\\times3}{6+3} = 2\\,\\Omega$. With $4\\,\\Omega$ in series the total is $6\\,\\Omega$.',
      },
      {
        type: 'why',
        md: 'Adding a parallel path always lowers the total, because the current has one more way through. So $R_p$ is smaller than the smallest resistor.',
      },
      { type: 'exam', md: 'An entrance favourite: reduce the network step by step, writing each partial result, and check that $R_p$ is below the smallest branch.' },
    ],
  },
  {
    conceptId: 'metre-bridge',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.bridge`, mode: 'bridge' },
      {
        type: 'text',
        md: 'A metre bridge is a Wheatstone bridge where two arms are the two parts of a uniform 100 cm wire. A resistance $X$ in the left gap and a known $R$ in the right gap balance when the jockey is at $l$ cm from the left end: $$\\dfrac{X}{R} = \\dfrac{l}{100 - l}$$',
      },
      {
        type: 'example',
        title: 'Reading a balance',
        md: 'With $R = 6\\,\\Omega$ in the right gap, balance comes at $l = 40\\,\\text{cm}$. Then $X = 6\\times40/60 = 4\\,\\Omega$.',
      },
      {
        type: 'why',
        md: 'The resistance of each part of the uniform wire is proportional to its length, so the wire supplies the ratio $l/(100 - l)$. Swapping $X$ and $R$ moves the balance to $100 - l$; averaging the two readings cancels end errors.',
      },
      { type: 'exam', md: 'Entrance questions mix the metre bridge with resistivity: find $X$, then $\\rho = XA/L$ for the wire in the gap. Keep lengths in the same unit.' },
    ],
  },
];
