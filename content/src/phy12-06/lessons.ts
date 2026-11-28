import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/** Lessons for XII-6: 3–6 teaching blocks per concept, each with an exam note. Original wording (ADR 0005). */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];

const check = (n: number, conceptId: string, q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>, exams: ExamTag[] = CBSE): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: { id: `chk:${CH}:${String(n).padStart(2, '0')}`, templateId: null, chapterId: CH, conceptId, kind: 'mcq', difficulty: 'easy', learningStage: exams.includes('cbse12') ? 'foundation' : 'entrance', exams, marks: 1, ...q },
});

const LAB = `${CH}.lab.induction`;

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'induction-experiments',
    blocks: [
      {
        type: 'text',
        md: 'A coil joined to a galvanometer shows a current only while something about the magnetic field through it is **changing**. Hold a strong magnet still beside it and the needle stays at zero; move the magnet, and it kicks. This is **electromagnetic induction**: currents produced by changing magnetic fields, discovered by Faraday in England and Henry in the USA around 1830.',
      },
      {
        type: 'steps',
        title: 'Three experiments, one rule',
        steps: [
          { title: 'Magnet and coil', md: 'Push a north pole towards a coil: the galvanometer deflects while the magnet moves. Pull it away: the deflection reverses. A south pole gives the opposite deflections; a faster movement gives a larger one. Moving the coil instead of the magnet does the same.' },
          { title: 'Coil and coil', md: 'Replace the magnet by a second coil carrying a steady current. Moving either coil relative to the other again induces a current, reversing with the direction of motion.' },
          { title: 'Switching a current', md: 'Keep both coils still and switch the current in the second one on with a key: a brief kick. Hold the key down: nothing. Release it: a brief kick the other way. An iron rod through both coils makes the kicks much larger.' },
          { title: 'The rule', md: 'Motion is not essential; what all three share is a **change in the magnetic flux** through the coil.' },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'magnet' },
      check(1, 'induction-experiments', {
        prompt: 'Two coils sit side by side. A steady current flows in one of them. When is a current induced in the other?',
        options: [
          { id: 'a', text: 'Only while the current in the first coil is being switched on or off, or the coils are moved' },
          { id: 'b', text: 'All the time the steady current flows' },
          { id: 'c', text: 'Never, because there is no magnet' },
          { id: 'd', text: 'Only if the coils touch' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Does the field of a steady current change?'],
        working: [{ title: 'Change', text: 'A steady current makes a steady field. Only switching it, or moving a coil, changes the flux through the second coil.' }],
        explanation: 'A current-carrying coil acts like a magnet; it induces a current only when its field through the other coil changes.',
        errors: [{ value: 'b', mistake: 'Thought a steady current induces a current', why: 'A steady field gives a steady flux, and a steady flux induces nothing.', misconceptionId: 'steady-current-induces', key: true }],
      }),
      { type: 'exam', md: 'One-mark questions describe one of these experiments and ask what the galvanometer shows. Answer with the change of flux: “the flux through the coil is increasing, so a current is induced; it stops when the flux stops changing.”' },
    ],
  },
  {
    conceptId: 'magnetic-flux',
    blocks: [
      {
        type: 'text',
        md: 'The **magnetic flux** through a flat surface of area A in a uniform field B is $$\\Phi_B = \\vec B\\cdot\\vec A = BA\\cos\\theta$$ where θ is the angle between B and the **area vector**, which points along the normal to the surface. Flux is a scalar; its unit is the **weber**, 1 Wb = 1 T m². For a field that varies over the surface, add up $\\vec B\\cdot d\\vec A$ over small pieces.',
      },
      {
        type: 'table',
        caption: 'The flux through one turn at different angles',
        head: ['Coil', 'θ (normal to B)', 'Φ'],
        rows: [
          ['Facing the field square on', '0°', 'BA (largest)'],
          ['Plane at 30° to the field', '60°', 'BA/2'],
          ['Edge on: plane along the field', '90°', '0'],
          ['Turned right round', '180°', '−BA'],
        ],
      },
      {
        type: 'example',
        title: 'A loop on a lab bench',
        md: 'A single loop of area 60 cm² lies in a uniform field of 0.5 T, with its normal at 60° to the field: $$\\Phi = 0.5\\times60\\times10^{-4}\\times\\cos60^\\circ = 1.5\\times10^{-3}\\,\\text{Wb}$$ A coil of 200 such turns links $N\\Phi = 0.3$ Wb.',
      },
      { type: 'lab', labId: LAB, mode: 'flux' },
      { type: 'exam', md: 'Two traps cost the most marks: measuring θ from the plane instead of the normal, and leaving the area in cm². Write “θ is the angle between B and the normal” as a line of working, and convert 1 cm² = 10⁻⁴ m² before substituting.' },
    ],
  },
  {
    conceptId: 'faraday-law',
    blocks: [
      {
        type: 'text',
        md: '**Faraday’s law:** the emf induced in a circuit equals the rate of change of the magnetic flux through it, $$\\varepsilon = -\\dfrac{d\\Phi_B}{dt}$$ For a closely wound coil of N turns, each turn adds the same emf: $$\\varepsilon = -N\\dfrac{d\\Phi_B}{dt}$$ The minus sign gives the direction (Lenz’s law). In a closed circuit of resistance R the emf drives a current $I = \\varepsilon/R$.',
      },
      {
        type: 'steps',
        title: 'Three ways to change Φ = BA cos θ',
        steps: [
          { title: 'Change B', md: 'Move a magnet, or change the current in a nearby coil.' },
          { title: 'Change A', md: 'Stretch or shrink the loop, or slide part of the circuit so that it encloses more or less of the field.' },
          { title: 'Change θ', md: 'Turn the coil in the field. Spinning it steadily gives an alternating emf.' },
        ],
      },
      {
        type: 'example',
        title: 'A coil and a weakening field',
        md: 'A coil of 250 turns, each of area 40 cm², faces a field that falls steadily from 0.6 T to 0.2 T in 0.25 s: $$|\\varepsilon| = N\\dfrac{A\\,\\Delta B}{\\Delta t} = \\dfrac{250\\times40\\times10^{-4}\\times0.4}{0.25} = 1.6\\,\\text{V}$$ With a resistance of 8 Ω in the circuit, $I = 1.6/8 = 0.2$ A.',
      },
      {
        type: 'why',
        md: 'The emf depends on how **fast** the flux changes, not on how much flux there is. A huge steady flux induces nothing; a small flux changing quickly induces a lot. On a flux–time graph the emf is minus N times the **slope**, so flat parts of the graph give no emf at all. The charge that flows, $q = N\\Delta\\Phi/R$, does not depend on the time taken.',
      },
      { type: 'lab', labId: LAB, mode: 'magnet' },
      { type: 'exam', md: 'State the law in words (1 mark): “the magnitude of the induced emf equals the rate of change of magnetic flux linked with the circuit”. In numericals write ΔΦ first, then ε = N ΔΦ/Δt, then I = ε/R, each with its unit. For a coil turned through 180° the change of flux is 2BA, not BA.' },
    ],
  },
  {
    conceptId: 'lenz-law',
    blocks: [
      {
        type: 'text',
        md: '**Lenz’s law:** the induced emf has the polarity that tends to drive a current **opposing the change of flux** that produced it. This is the minus sign in $\\varepsilon = -N\\,d\\Phi/dt$. A rising flux is pushed back; a falling flux is propped up.',
      },
      {
        type: 'steps',
        title: 'Finding the direction, step by step',
        steps: [
          { title: 'Which flux?', md: 'Name the field through the loop and its direction (into or out of the page, towards or away from you).' },
          { title: 'Rising or falling?', md: 'Decide whether that flux is increasing or decreasing.' },
          { title: 'Induced field', md: 'The induced current’s own field inside the loop points against the applied field if the flux is rising, along it if it is falling.' },
          { title: 'Current', md: 'Use the right-hand grip rule: seen from a face, an anticlockwise current makes a field out of that face (a north pole), a clockwise one into it (a south pole).' },
        ],
      },
      {
        type: 'why',
        md: 'Suppose the induced current helped the change instead. A north pole pushed towards a coil would meet a south face, be pulled in faster, induce a bigger current, be pulled harder still: kinetic energy from nothing, a perpetual-motion machine. Energy conservation forbids it. So the coil **repels** an approaching pole and **attracts** a receding one, and whoever moves the magnet must do work; that work appears as heat in the coil.',
      },
      { type: 'lab', labId: LAB, mode: 'magnet' },
      check(2, 'lenz-law', {
        prompt: 'The north pole of a magnet is pulled away from a closed coil. Seen from the magnet’s side, the induced current in the coil is',
        options: [
          { id: 'a', text: 'clockwise, so the near face is a south pole that attracts the magnet' },
          { id: 'b', text: 'anticlockwise, so the near face is a north pole that repels the magnet' },
          { id: 'c', text: 'zero, because the magnet is moving away' },
          { id: 'd', text: 'clockwise, so the near face is a north pole' },
        ],
        answer: 'a',
        conventions: ['Current means conventional current.'],
        hints: ['The flux through the coil is falling: the induced current tries to keep it up.'],
        working: [{ title: 'Lenz', text: 'To hold back the receding north pole the near face must be a south pole, which needs a clockwise current seen from that face.' }],
        explanation: 'Receding poles are attracted, approaching poles repelled: either way the motion is opposed.',
        errors: [{ value: 'b', mistake: 'Opposed the field, not its change', why: 'The flux is falling, so the induced field acts along the magnet’s field.', misconceptionId: 'lenz-opposes-field', key: true }],
      }),
      { type: 'exam', md: 'Direction answers earn their mark only with a reason: “the flux into the page is increasing, so the induced current makes a field out of the page inside the loop: anticlockwise as seen”. For “explain how Lenz’s law follows from conservation of energy” (2 marks), give the runaway argument and say where the work goes.' },
    ],
  },
  {
    conceptId: 'motional-emf',
    blocks: [
      {
        type: 'text',
        md: 'This section (NCERT 6.6) is not named separately in the CBSE 2026-27 list, but it is an induced emf, board papers ask it, and JEE and NEET test it often. A rod of length l slides at speed v along rails in a uniform field B perpendicular to the rails, closing a circuit with them. The enclosed area changes by lv each second, so $$|\\varepsilon| = Blv$$ the **motional emf**.',
      },
      {
        type: 'storyboard',
        id: 'sb-motional-emf',
        title: 'Motional emf from the change of flux',
        steps: [
          { md: 'Draw the rectangular circuit: fixed rails a distance l apart, joined at one end, and the rod PQ at distance x from that end, in a uniform field B perpendicular to the plane.', changed: ['figure'], marks: 0.5 },
          { md: 'The flux through the circuit is $\\Phi = Blx$.', changed: ['Φ'], marks: 0.5 },
          { md: 'Faraday’s law: $\\varepsilon = -\\dfrac{d\\Phi}{dt} = -Bl\\dfrac{dx}{dt}$.', changed: ['ε'], marks: 0.5 },
          { md: 'The rod moves at speed v, so $|dx/dt| = v$ and $|\\varepsilon| = Blv$.', changed: ['Blv'], marks: 0.5 },
          { md: 'The same result from the Lorentz force: each free charge q in the rod feels qvB along the rod; the work done on it over the length l is qvBl, and the emf, the work per unit charge, is Blv.', changed: ['second route'], marks: 1 },
        ],
      },
      {
        type: 'why',
        md: 'Close the circuit with a resistance R and a current $I = Blv/R$ flows. That current sits in the field, so the field pushes on the rod with $F = BIl = B^2l^2v/R$, **against** the motion (Lenz). To keep the rod moving steadily someone must push with that force, supplying power $Fv = B^2l^2v^2/R$, exactly the heat $I^2R$ in the resistor. A rod turning about one end at ω gives $\\varepsilon = \\tfrac12B\\omega L^2$, since its speed rises from 0 to ωL.',
      },
      { type: 'lab', labId: LAB, mode: 'rod' },
      check(3, 'motional-emf', {
        prompt: 'A rod slides along rails in a uniform field and drives a current through a resistor. What does the field do to the moving rod?',
        options: [
          { id: 'a', text: 'Pushes it against its motion' },
          { id: 'b', text: 'Pushes it along its motion' },
          { id: 'c', text: 'Nothing, since the field is uniform' },
          { id: 'd', text: 'Pushes it sideways along its own length' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Lenz’s law: the induced current opposes the change that drives it.'],
        working: [{ title: 'Force', text: 'The current in the rod feels F = BIl, and by Lenz’s law that force opposes the motion that causes the current.' }],
        explanation: 'That opposing force is why work must be done to keep the rod moving: the work becomes heat.',
        errors: [{ value: 'b', mistake: 'Made the force help the motion', why: 'A force along the motion would speed the rod up and give energy for nothing.', misconceptionId: 'force-with-motion', key: true }],
      }),
      { type: 'exam', md: 'The board derivation (2–3 marks) is the storyboard above: figure, Φ = Blx, ε = −dΦ/dt, |ε| = Blv. Numericals chain the steps: ε = Blv, I = ε/R, F = BIl, P = Fv = I²R. For direction, use q v × B on a positive charge: the end it is pushed towards is the positive end of the rod, and inside the rod the current flows towards that end.' },
    ],
  },
  {
    conceptId: 'eddy-currents',
    blocks: [
      {
        type: 'text',
        md: 'This topic is not in the 2026-27 reprint, but JEE Main and NEET ask it. When the flux through a **bulk piece of metal** changes, emfs are induced all through it and drive swirling loops of current, **eddy currents**. By Lenz’s law they oppose the change: a copper plate swinging between the poles of a magnet is braked and soon stops.',
      },
      {
        type: 'table',
        caption: 'What eddy currents do',
        head: ['Situation', 'Effect', 'Why'],
        rows: [
          ['Solid copper plate swinging through a field', 'Stops quickly', 'Large eddy loops, strong braking'],
          ['Same plate with slots cut in it', 'Swings much longer', 'Slots break up the loops'],
          ['Plastic plate', 'No braking', 'No free charges, no currents'],
          ['Laminated transformer core', 'Little heating', 'Thin insulated sheets cut the loops'],
        ],
      },
      {
        type: 'why',
        md: 'Eddy currents can be useful or wasteful. They brake trains and damp the needles of meters, and heat metal in induction furnaces and cooktops. In transformer and motor cores they waste energy as heat, so the cores are made of thin insulated laminations.',
      },
      { type: 'lab', labId: LAB, mode: 'eddy' },
      { type: 'exam', md: 'Entrance questions are qualitative: which plate stops first, why slots or laminations help, why a magnet falls slowly down a copper pipe. Always name Lenz’s law as the reason for the opposition.' },
    ],
  },
  {
    conceptId: 'mutual-inductance',
    blocks: [
      {
        type: 'text',
        md: 'A current $I_2$ in one coil sends flux through a nearby coil. The flux linkage of the first coil is proportional to it: $$N_1\\Phi_1 = M_{12}I_2$$ M is the **mutual inductance** (unit the henry, H). If $I_2$ changes, $$\\varepsilon_1 = -M\\dfrac{dI_2}{dt}$$ M depends on the shapes of the coils, their separation and orientation, and the material inside them, never on the currents.',
      },
      {
        type: 'storyboard',
        id: 'sb-mutual-solenoids',
        title: 'Mutual inductance of two long coaxial solenoids',
        steps: [
          { md: 'Two long coaxial solenoids of the same length l: the inner S₁ of radius r₁ with n₁ turns per metre, the outer S₂ with n₂ turns per metre. Draw and label them.', changed: ['figure'], marks: 0.5 },
          { md: 'A current $I_2$ in the outer solenoid gives a uniform field inside it: $B_2 = \\mu_0n_2I_2$.', changed: ['B₂'], marks: 0.5 },
          { md: 'The inner solenoid has $n_1l$ turns, each of area $\\pi r_1^2$, all in that field: $N_1\\Phi_1 = (n_1l)(\\pi r_1^2)(\\mu_0n_2I_2)$.', changed: ['flux linkage'], marks: 0.5 },
          { md: 'Comparing with $N_1\\Phi_1 = M_{12}I_2$: $$M_{12} = \\mu_0n_1n_2\\pi r_1^2l$$', changed: ['M₁₂'], marks: 0.5 },
          { md: 'The other way round: a current $I_1$ in the inner solenoid makes $\\mu_0n_1I_1$ inside it only, so the outer one links it over $\\pi r_1^2$ alone: $N_2\\Phi_2 = (n_2l)(\\pi r_1^2)(\\mu_0n_1I_1)$, giving $M_{21} = \\mu_0n_1n_2\\pi r_1^2l = M_{12}$.', changed: ['M₂₁ = M₁₂'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Coils on one tube',
        md: 'Two solenoids 40 cm long share an axis: the inner has 400 turns and a cross-section of 5 cm², the outer 200 turns. Then $$M = \\dfrac{\\mu_0N_1N_2A_1}{l} = \\dfrac{4\\pi\\times10^{-7}\\times400\\times200\\times5\\times10^{-4}}{0.4} = 1.26\\times10^{-4}\\,\\text{H}$$ A current in the inner one changing at 100 A/s induces 12.6 mV in the outer one. With a core of relative permeability μᵣ, M is μᵣ times as large.',
      },
      { type: 'lab', labId: LAB, mode: 'mutual' },
      { type: 'exam', md: 'The coaxial-solenoid derivation is a standard 3-mark question: the field of one, the turns and area of the other, the flux linkage, then M. Use the **inner** cross-section in both directions and say why: the field outside a long solenoid is nearly zero. State M₁₂ = M₂₁.' },
    ],
  },
  {
    conceptId: 'self-inductance',
    blocks: [
      {
        type: 'text',
        md: 'A coil’s own current sends flux through its own turns: $N\\Phi = LI$, where L is the **self-inductance**. When the current changes, $$\\varepsilon = -L\\dfrac{dI}{dt}$$ The self-induced emf, or **back emf**, opposes any change of current: against the current while it rises, along it while it falls.',
      },
      {
        type: 'storyboard',
        id: 'sb-self-solenoid',
        title: 'Self-inductance of a long solenoid',
        steps: [
          { md: 'A long solenoid of length l and cross-section A has n turns per metre, nl turns in all. A current I flows in it.', changed: ['set-up'], marks: 0.5 },
          { md: 'Ignoring the ends, the field inside is uniform: $B = \\mu_0nI$.', changed: ['B'], marks: 0.5 },
          { md: 'Each of the nl turns links BA: $N\\Phi = (nl)(\\mu_0nI)A = \\mu_0n^2AlI$.', changed: ['flux linkage'], marks: 0.5 },
          { md: 'So $L = \\dfrac{N\\Phi}{I} = \\mu_0n^2Al$, or $\\mu_0N^2A/l$; with a core of relative permeability μᵣ, $L = \\mu_r\\mu_0n^2Al$.', changed: ['L'], marks: 0.5 },
        ],
      },
      {
        type: 'why',
        md: 'Inductance is **electrical inertia**. Mass resists changes of velocity; inductance resists changes of current. That is why the current in a large coil cannot jump to its final value when switched on, and why breaking the circuit suddenly makes dI/dt huge, and a large back emf can spark across the switch.',
      },
      { type: 'lab', labId: LAB, mode: 'self' },
      check(4, 'self-inductance', {
        prompt: 'The number of turns on a long solenoid is doubled, keeping its length and cross-section the same. Its self-inductance becomes',
        options: [
          { id: 'a', text: 'four times as large' },
          { id: 'b', text: 'twice as large' },
          { id: 'c', text: 'the same' },
          { id: 'd', text: 'half as large' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['L = μ₀N²A/l.'],
        working: [{ title: 'Scale', text: 'Twice the turns make twice the field, linked by twice as many turns: L grows as N², four times.' }],
        explanation: 'More turns help twice over: a stronger field and more turns to link it.',
        errors: [{ value: 'b', mistake: 'Took L proportional to N', why: 'Both the field and the number of turns linking it double.', misconceptionId: 'l-linear-n', key: true }],
      }),
      { type: 'exam', md: 'Define self-inductance (1 mark) as the flux linkage per unit current, NΦ/I, or as the emf per unit rate of change of current. The derivation of L = μ₀n²Al is 2–3 marks: field, flux linkage, ratio. Say “end effects neglected”.' },
    ],
  },
  {
    conceptId: 'inductor-energy',
    blocks: [
      {
        type: 'text',
        md: 'While a current is being built up in a coil, the source must push against the back emf, doing work at the rate $\\dfrac{dW}{dt} = |\\varepsilon|I = LI\\dfrac{dI}{dt}$. That work is not lost: it is stored in the coil’s magnetic field, and comes back out when the current falls.',
      },
      {
        type: 'storyboard',
        id: 'sb-inductor-energy',
        title: 'Energy stored in an inductor',
        steps: [
          { md: 'At an instant the current is i and rising: the back emf is $|\\varepsilon| = L\\,di/dt$.', changed: ['back emf'], marks: 0.5 },
          { md: 'The rate of doing work against it: $\\dfrac{dW}{dt} = |\\varepsilon|i = Li\\dfrac{di}{dt}$, so $dW = Li\\,di$ (resistive losses ignored).', changed: ['dW'], marks: 0.5 },
          { md: 'Add up from 0 to the final current I: $W = \\int_0^I Li\\,di$.', changed: ['integral'], marks: 0.5 },
          { md: '$$W = \\tfrac12LI^2$$ stored as magnetic energy, like ½mv² with L in place of m.', changed: ['½LI²'], marks: 0.5 },
        ],
      },
      {
        type: 'example',
        title: 'A coil in a power supply',
        md: 'A 40 mH coil carrying 5 A stores $\\tfrac12\\times0.04\\times5^2 = 0.5$ J. Double the current and it stores 2 J: the energy goes as I².',
      },
      {
        type: 'why',
        md: 'For a long solenoid, putting $L = \\mu_0n^2Al$ and $B = \\mu_0nI$ gives $U = \\dfrac{B^2}{2\\mu_0}Al$: the energy fills the volume Al at $B^2/2\\mu_0$ per cubic metre. A capacitor stores $\\tfrac12\\varepsilon_0E^2$ per cubic metre in the same way: both fields carry energy.',
      },
      { type: 'exam', md: 'The derivation (2 marks) needs the back emf, dW = Li di, the integral and the result. In numericals convert mH to H first: U = ½LI² with L in henry and I in ampere gives joules.' },
    ],
  },
  {
    conceptId: 'lr-circuits',
    blocks: [
      {
        type: 'text',
        md: 'This topic is not in the 2026-27 reprint; it is a JEE Advanced extra. A coil of inductance L and resistance R is switched across a battery of emf E. The back emf stops the current jumping: $E - iR = L\\,di/dt$, so $$i = \\dfrac{E}{R}\\left(1 - e^{-t/\\tau}\\right),\\qquad \\tau = \\dfrac{L}{R}$$',
      },
      {
        type: 'table',
        caption: 'Growth and decay',
        head: ['Moment', 'Growing current', 'Decaying current'],
        rows: [
          ['t = 0', '0', 'I₀'],
          ['t = τ', '63% of E/R', '37% of I₀'],
          ['t = τ ln 2', 'half of E/R', 'half of I₀'],
          ['t ≫ τ', 'E/R', '0'],
        ],
      },
      {
        type: 'why',
        md: 'When the battery is taken out and the coil is shorted, the back emf now keeps the current going: $L\\,di/dt = -iR$ gives $i = I_0e^{-t/\\tau}$. The stored energy ½LI₀² turns into heat in R as the current dies away. A larger L or a smaller R makes the change slower.',
      },
      { type: 'exam', md: 'Entrance answers need τ = L/R first (in ms when L is in mH and R in Ω), then the right exponential. Check the limits: the growing current starts at 0, the decaying one at E/R.' },
    ],
  },
  {
    conceptId: 'ac-generator',
    blocks: [
      {
        type: 'text',
        md: 'NCERT describes the AC generator in 6.8, but the CBSE 2026-27 list places it in Chapter 7, so CBSE learners study it in XII-7 (Alternating Current). JEE and NEET ask it here too. A coil of N turns and area A spins at angular speed ω about an axis perpendicular to a uniform field B. With θ = ωt between the normal and the field, $\\Phi = BA\\cos\\omega t$, and $$\\varepsilon = -N\\dfrac{d\\Phi}{dt} = NBA\\omega\\sin\\omega t = \\varepsilon_0\\sin\\omega t$$',
      },
      {
        type: 'why',
        md: 'The emf is zero when the coil faces the field square on: the flux is greatest there but momentarily not changing. It is greatest, $\\varepsilon_0 = NBA\\omega$, when the coil’s plane lies along the field and the flux is passing through zero. Slip rings and brushes carry the alternating emf out; in India the generators of the mains supply complete 50 cycles a second (50 Hz).',
      },
      { type: 'lab', labId: LAB, mode: 'generator' },
      { type: 'exam', md: 'Entrance numericals ask ε₀ = NBA·2πν or the emf at a given angle. Convert revolutions per second to ω = 2πν, and remember the emf goes as sin θ when θ is measured from the normal.' },
    ],
  },
];
