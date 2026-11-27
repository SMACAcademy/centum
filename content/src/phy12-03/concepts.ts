import type { ChapterPack, Concept, ExamTag } from '@centum/content-schema';

/** XII-3 Current Electricity: chapter header and concepts (docs/chapters/physics-12-03.md). Ids are permanent. */
export const CH = 'phy12-03';

export const chapter: ChapterPack['chapter'] = {
  id: CH,
  subject: 'physics',
  classLevel: 'XII',
  number: 3,
  title: 'Current Electricity',
  summary: 'Why charges drift, how a wire resists them, what a real cell does, and how Kirchhoff’s rules and the Wheatstone bridge solve any circuit.',
  unitTitle: 'Unit II: Current Electricity',
  exams: ['cbse12', 'jee-main', 'jee-adv', 'neet'],
};

const ALL: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];

export const concepts: Concept[] = [
  {
    id: 'current',
    title: 'Electric current',
    oneLiner: 'Current is the rate at which charge crosses a section of a conductor: I = q/t.',
    buildsOn: [],
    exams: ALL,
    depth: 'full',
    ncertSection: '3.2–3.3',
    misconceptions: [
      { id: 'current-used-up', text: 'Current is used up as it passes through a resistor or bulb.' },
      { id: 'electron-count-inverted', text: 'The number of electrons is found by multiplying the charge by e instead of dividing by it.' },
    ],
  },
  {
    id: 'ohm-resistivity',
    title: 'Ohm’s law and resistivity',
    oneLiner: 'V = IR for an ohmic conductor, and R = ρl/A, where ρ belongs to the material, not to the wire’s size.',
    buildsOn: ['current'],
    exams: ALL,
    depth: 'full',
    ncertSection: '3.4, 3.7',
    misconceptions: [
      { id: 'rho-depends-on-size', text: 'Resistivity changes when the wire is made longer or thinner.' },
      { id: 'area-not-squared', text: 'Stretching a wire to k times its length makes its resistance k times, forgetting that the area shrinks too.' },
      { id: 'resistance-inverted', text: 'Resistance grows with area and falls with length.' },
    ],
  },
  {
    id: 'drift',
    title: 'Drift velocity and mobility',
    oneLiner: 'Free electrons gain eEτ/m of drift between collisions; I = neAv_d, ρ = m/(ne²τ) and μ = eτ/m follow.',
    buildsOn: ['current', 'ohm-resistivity'],
    exams: ALL,
    depth: 'derivation-required',
    ncertSection: '3.5, 3.5.1',
    misconceptions: [
      { id: 'drift-is-fast', text: 'Electrons rush through the wire at the speed the signal travels, so the bulb lights at once.' },
      { id: 'drift-ignores-area', text: 'The drift speed does not depend on the cross-section for a given current.' },
      { id: 'mobility-ratio-inverted', text: 'Mobility is the field divided by the drift speed.' },
    ],
  },
  {
    id: 'ohm-limits',
    title: 'Where Ohm’s law fails',
    oneLiner: 'Some devices have a curved V–I graph, behave differently when V is reversed, or allow more than one V for the same I.',
    buildsOn: ['ohm-resistivity'],
    exams: ALL,
    depth: 'qualitative',
    ncertSection: '3.6',
    misconceptions: [
      { id: 'ohm-universal', text: 'Ohm’s law is a law of nature that every conductor obeys.' },
      { id: 'resistance-is-slope', text: 'For a non-ohmic device the resistance at a point is the slope of the V–I graph rather than V/I.' },
    ],
  },
  {
    id: 'temperature',
    title: 'Temperature and resistivity',
    oneLiner: 'For metals ρ_T = ρ₀[1 + α(T − T₀)]: hotter ions shorten τ. Semiconductors go the other way; alloys barely change.',
    buildsOn: ['drift'],
    exams: ALL,
    depth: 'full',
    ncertSection: '3.8',
    misconceptions: [
      { id: 'all-rise-with-t', text: 'Every material’s resistance rises with temperature.' },
      { id: 'alpha-temperature-only', text: 'The change in resistance is αT rather than α(T − T₀).' },
      { id: 'semiconductor-tau', text: 'A semiconductor’s resistance falls when hot because its electrons collide less.' },
    ],
  },
  {
    id: 'power',
    title: 'Electrical energy and power',
    oneLiner: 'P = VI = I²R = V²/R; power lines run at high voltage so that the current, and the I²R loss, stay small.',
    buildsOn: ['ohm-resistivity'],
    exams: ALL,
    depth: 'full',
    ncertSection: '3.9',
    misconceptions: [
      { id: 'power-linear-in-v', text: 'At a fixed resistance the power is proportional to V rather than to V².' },
      { id: 'kwh-is-power', text: 'A kilowatt-hour is a unit of power.' },
      { id: 'high-v-more-loss', text: 'Sending power at a higher voltage wastes more of it in the line.' },
    ],
  },
  {
    id: 'cell',
    title: 'Emf and internal resistance',
    oneLiner: 'A real cell is an emf ε with an internal resistance r: V = ε − Ir while it delivers current, V = ε + Ir while it is charged.',
    buildsOn: ['ohm-resistivity'],
    exams: ALL,
    depth: 'full',
    ncertSection: '3.10',
    misconceptions: [
      { id: 'terminal-equals-emf', text: 'The terminal voltage of a cell always equals its emf.' },
      { id: 'cell-constant-current', text: 'A cell supplies the same current whatever it is connected to.' },
      { id: 'charging-sign', text: 'While a cell is being charged its terminal voltage is ε − Ir.' },
    ],
  },
  {
    id: 'cell-combination',
    title: 'Cells in series and in parallel',
    oneLiner: 'In series emfs and internal resistances add; in parallel ε_eq = (ε₁r₂ + ε₂r₁)/(r₁ + r₂) and r_eq = r₁r₂/(r₁ + r₂).',
    buildsOn: ['cell'],
    exams: ALL,
    depth: 'derivation-required',
    ncertSection: '3.11',
    misconceptions: [
      { id: 'parallel-emfs-add', text: 'Cells in parallel add their emfs.' },
      { id: 'reversed-cell-adds', text: 'A cell joined the wrong way round in a series row still adds its emf.' },
      { id: 'series-r-ignored', text: 'Joining cells in series adds their emfs but leaves the internal resistance of one cell.' },
    ],
  },
  {
    id: 'kirchhoff',
    title: 'Kirchhoff’s rules',
    oneLiner: 'The currents into a junction add to zero (charge is conserved), and the potential changes round any closed loop add to zero (energy is conserved).',
    buildsOn: ['cell'],
    exams: ALL,
    depth: 'full',
    ncertSection: '3.12',
    misconceptions: [
      { id: 'loop-sign-resistor', text: 'Going across a resistor in the direction of the current is a rise in potential.' },
      { id: 'negative-current-wrong', text: 'A negative answer for a current means the working is wrong.' },
      { id: 'junction-sign', text: 'At a junction the currents all add up to the largest current, whatever their directions.' },
    ],
  },
  {
    id: 'wheatstone',
    title: 'The Wheatstone bridge',
    oneLiner: 'When R₂/R₁ = R₄/R₃, B and D are at the same potential and the galvanometer reads zero.',
    buildsOn: ['kirchhoff'],
    exams: ALL,
    depth: 'derivation-required',
    ncertSection: '3.13',
    misconceptions: [
      { id: 'balance-needs-emf', text: 'The balance condition depends on the emf of the cell.' },
      { id: 'balance-ratio-wrong', text: 'At balance the opposite arms are equal (R₁ = R₄ and R₂ = R₃).' },
      { id: 'balance-inverted', text: 'The unknown arm is R₃R₁/R₂ instead of R₃R₂/R₁.' },
    ],
  },
  {
    id: 'resistor-combination',
    title: 'Resistors in series and in parallel (Entrance)',
    oneLiner: 'In series resistances add; in parallel their reciprocals add, so the combination is smaller than the smallest.',
    buildsOn: ['ohm-resistivity'],
    exams: ['jee-main', 'jee-adv', 'neet'],
    depth: 'full',
    ncertSection: 'none',
    misconceptions: [
      { id: 'parallel-adds', text: 'Resistances in parallel add like resistances in series.' },
      { id: 'parallel-reciprocal-left', text: 'Stops at 1/R and gives the reciprocal sum as the resistance.' },
    ],
  },
  {
    id: 'metre-bridge',
    title: 'The metre bridge (Entrance)',
    oneLiner: 'A Wheatstone bridge with a 100 cm wire for two arms: at balance length l, X/R = l/(100 − l).',
    buildsOn: ['wheatstone'],
    exams: ['jee-main', 'neet'],
    depth: 'full',
    ncertSection: 'none',
    misconceptions: [
      { id: 'metre-bridge-inverted', text: 'Uses (100 − l)/l for the gap on the side of l.' },
      { id: 'metre-bridge-end', text: 'Expects the balance to stay put when the two resistors swap gaps.' },
    ],
  },
];
