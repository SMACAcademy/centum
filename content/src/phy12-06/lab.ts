import type { LabSpec } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * The Discover lab for XII-6 on the `induction` model (adapted from Lumen's electromagnetic-induction concept@2f04f77
 * and re-checked against the 2026-27 reprint). The CBSE core is the coil in a field, the magnet and the coil, and the
 * solenoid with its second coil. The sliding rod (NCERT 6.6) is labelled Entrance; the eddy-current pendulum is not
 * in the reprint and is labelled Entrance; the generator (NCERT 6.8) is taught for CBSE in XII-7, so its view is
 * labelled for JEE and NEET and points there. Watch, Predict and the CBSE challenges stay in the CBSE views.
 *
 * Stand-ins: the model reports a still magnet's emf, a resting rod's emf, current, force and powers, and the back and
 * secondary emfs of a steady current as 0. Each of those readouts names the condition instead (plan 2B Review Focus 4).
 */

type Variable = LabSpec['variables'][number];
type Quantity = LabSpec['quantities'][number];
type Color = NonNullable<Variable['color']>;
type Unit = Extract<Variable['control'], { type: 'range' }>['unit'];

const range = (id: string, binding: Variable['binding'], symbol: string, name: string, meaning: string, unit: Unit, min: number, max: number, step: number, color: Color, group: Variable['group'] = 'primary', presets?: number[]): Variable => ({
  id,
  symbol,
  name,
  meaning,
  binding,
  control: { type: 'range', unit, min, max, step, ...(presets ? { presets } : {}) },
  group,
  color,
});
const choice = (id: string, key: string, symbol: string, name: string, meaning: string, options: { value: string; label: string }[], color: Color): Variable => ({
  id,
  symbol,
  name,
  meaning,
  binding: { kind: 'param', key },
  control: { type: 'choice', options },
  group: 'primary',
  color,
});
const state = (key: string) => ({ kind: 'state' as const, key });
const param = (key: string) => ({ kind: 'param' as const, key });

type QUnit = NonNullable<Quantity['unit']>;
const sig = (id: string, result: string, symbol: string, name: string, meaning: string, figures: number, color: Color, extra: Partial<Quantity> = {}): Quantity => ({ id, symbol, name, meaning, result, format: { kind: 'sig', figures }, color, ...extra });
const num = (id: string, result: string, symbol: string, name: string, meaning: string, digits: number, color: Color, extra: Partial<Quantity> = {}): Quantity => ({ id, symbol, name, meaning, result, format: { kind: 'number', digits }, color, ...extra });
const label = (id: string, result: string, symbol: string, name: string, meaning: string, labels: Record<string, string>, color: Color, extra: Partial<Quantity> = {}): Quantity => ({ id, symbol, name, meaning, result, format: { kind: 'label', labels }, color, ...extra });
const u = (unit: QUnit) => ({ unit });

/** The three stand-in conditions, each named in words. */
const STILL = [{ when: { type: 'compare' as const, quantity: 'moving', op: 'eq' as const, value: 0 }, text: 'none: the magnet is still' }];
const AT_REST = [{ when: { type: 'compare' as const, quantity: 'rodSense', op: 'eq' as const, value: 0 }, text: 'none: the rod is at rest' }];
const STEADY = [{ when: { type: 'compare' as const, quantity: 'changing', op: 'eq' as const, value: 0 }, text: 'none: the current is steady' }];

const lab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.induction`,
  title: 'Flux, Faraday, Lenz and inductance',
  conceptIds: ['induction-experiments', 'magnetic-flux', 'faraday-law', 'lenz-law', 'motional-emf', 'eddy-currents', 'mutual-inductance', 'self-inductance', 'inductor-energy', 'ac-generator'],
  variables: [
    range('turns', param('turns'), 'N', 'Turns on the coil', 'The coil the flux passes through: in the field, by the magnet, round the solenoid, or in the generator.', '1', 10, 500, 10, 'secant'),
    range('area', param('area'), 'A', 'Area of the coil', 'The area of one turn.', 'cm2', 10, 400, 10, 'secant'),
    range('field', param('field'), 'B', 'Magnetic field', 'The uniform field: across the coil, through the rails (into the page), through the magnet’s gap, or between the generator’s poles.', 'T', 0.05, 1, 0.05, 'sine'),
    range('tilt', param('tilt'), 'θ', 'Angle of the coil', 'The angle between the normal to the coil and the field.', 'deg', 0, 180, 1, 'angle', 'primary', [0, 30, 60, 90, 180]),
    choice('pole', 'pole', 'pole', 'Pole facing the coil', 'Which end of the bar magnet points at the coil.', [
      { value: 'north', label: 'North' },
      { value: 'south', label: 'South' },
    ], 'cosine'),
    choice('motion', 'motion', 'motion', 'The magnet is', 'Pushed in towards the coil’s centre, or pulled out away from it.', [
      { value: 'in', label: 'Pushed in' },
      { value: 'out', label: 'Pulled out' },
    ], 'tangent'),
    range('magnetSpeed', param('magnetSpeed'), 'v', 'Speed of the magnet', 'How fast the magnet moves along the coil’s axis.', 'm/s', 0.1, 1, 0.05, 'tangent', 'motion'),
    range('distance', state('d'), 'x', 'Magnet’s distance from the coil', 'From the coil’s centre to the magnet, along the axis.', 'cm', 0, 30, 0.5, 'cosine', 'motion'),
    range('rodLength', param('rodLength'), 'l', 'Length of the rod', 'The gap between the rails, bridged by the rod.', 'm', 0.1, 1, 0.05, 'secant'),
    range('rodVelocity', param('rodVelocity'), 'v', 'Velocity of the rod', 'Positive to the right, away from the resistor; negative to the left.', 'm/s', -2, 2, 0.1, 'tangent', 'motion'),
    range('resistance', param('resistance'), 'R', 'Resistance', 'The resistor joining the ends of the rails.', 'ohm', 0.5, 10, 0.5, 'neutral'),
    range('rodPosition', state('rodX'), 'x', 'Rod’s distance from the resistor', 'Sets how much of the field the loop encloses.', 'm', 0.1, 1, 0.01, 'secant', 'motion'),
    choice('plate', 'plate', 'plate', 'Pendulum plate', 'What swings through the magnet’s gap.', [
      { value: 'solid', label: 'Solid copper' },
      { value: 'slotted', label: 'Slotted copper' },
      { value: 'plastic', label: 'Plastic' },
    ], 'secant'),
    range('solTurns', param('solTurns'), 'N₁', 'Turns on the solenoid', 'Wound evenly along its length.', '1', 100, 2000, 50, 'secant'),
    range('solLength', param('solLength'), 'l', 'Length of the solenoid', 'Much longer than it is wide.', 'cm', 10, 50, 1, 'secant'),
    range('solArea', param('solArea'), 'A₁', 'Cross-section of the solenoid', 'The area inside its turns, filled with air.', 'cm2', 5, 50, 1, 'secant'),
    range('rampRate', param('rampRate'), 'dI/dt', 'Rate of change of current (A/s)', 'How fast the supply changes the solenoid’s current: positive raising it, negative lowering it.', '1', -20, 20, 1, 'angle', 'motion'),
    range('current', state('current'), 'I', 'Current in the solenoid', 'From 0 to 5 A.', 'A', 0, 5, 0.1, 'angle', 'motion'),
    range('spin', param('spin'), 'ν', 'Generator’s rate of turning', 'Revolutions of the coil each second.', 'rev/s', 0.5, 5, 0.5, 'tangent', 'motion'),
    range('time', state('t'), 't', 'Time', 'The clock for the pendulum and the generator.', 's', 0, 60, 0.05, 'neutral', 'motion'),
  ],
  quantities: [
    { id: 'nTurns', symbol: 'N', name: 'Turns', meaning: 'Turns on the coil.', result: 'turns', format: { kind: 'integer' }, color: 'secant' },
    num('bField', 'field', 'B', 'Field', 'The uniform magnetic field.', 2, 'sine', u('T')),
    sig('areaM2', 'areaSI', 'A', 'Area of one turn', 'In square metres.', 3, 'secant', u('m2')),
    num('cosTheta', 'cosTilt', 'cos θ', 'cos θ', '1 when the coil faces the field square on, 0 when edge on.', 3, 'angle'),
    sig('phi', 'fluxPerTurn', 'Φ', 'Flux through one turn', 'Field times the area the field sees: BA cos θ.', 3, 'sine', { ...u('Wb'), highlight: 'field' }),
    num('phiMilli', 'fluxPerTurnMilli', 'Φ', 'Flux through one turn, in mWb', 'The same flux in milliwebers.', 2, 'sine', { ...u('mWb'), highlight: 'field', headline: true }),
    sig('fluxLinkage', 'linkage', 'NΦ', 'Flux linkage', 'The flux through all N turns.', 3, 'sine', u('Wb')),

    num('gap', 'distance', 'x', 'Magnet’s distance', 'From the coil’s centre.', 1, 'cosine', { ...u('cm'), highlight: 'magnet' }),
    num('vMagnet', 'magnetSpeed', 'v', 'Speed of the magnet', 'Along the axis.', 2, 'tangent', u('m/s')),
    sig('magnetPhi', 'magnetLinkage', 'NΦ', 'Flux linkage from the magnet', 'Positive when a north pole faces the coil.', 3, 'curve', { ...u('Wb'), highlight: 'graphs' }),
    sig('dPhiDt', 'fluxRate', 'dΦ/dt', 'Rate of change of flux through one turn (Wb/s)', 'How fast the flux through each turn is changing: the slope of the flux graph, divided by N.', 3, 'curve', { highlight: 'graphs', unavailable: STILL }),
    sig('emf', 'magnetEmf', 'ε', 'Induced emf', 'Negative means the current runs anticlockwise as seen from the magnet.', 3, 'angle', { ...u('V'), highlight: 'graphs', unavailable: STILL }),
    sig('emfSize', 'magnetEmfSize', '|ε|', 'Size of the emf', 'In volts.', 3, 'angle', { ...u('V'), unavailable: STILL }),
    num('emfMilli', 'magnetEmfMilli', '|ε|', 'Size of the emf, in mV', 'In millivolts.', 1, 'angle', { ...u('mV'), highlight: 'magnet', headline: true, unavailable: STILL }),
    sig('coilI', 'coilCurrent', 'I', 'Induced current', 'Through the 5 Ω coil and galvanometer.', 3, 'angle', { ...u('A'), unavailable: STILL }),
    label('facePoleQ', 'facePole', 'near face', 'Pole on the coil’s near face', 'Made by the induced current.', { '-1': 'S', '0': 'none: no current', '1': 'N' }, 'cosine', { highlight: 'magnet', headline: true }),
    label('pushQ', 'push', 'coil', 'What the coil does to the magnet', 'Always against the motion.', { '-1': 'attracts it', '0': 'nothing', '1': 'repels it' }, 'vector', { highlight: 'magnet' }),
    label('circulationQ', 'circulation', 'current', 'Induced current, seen from the magnet', 'Anticlockwise current makes a north face; clockwise a south face.', { '-1': 'clockwise', '0': 'none', '1': 'anticlockwise' }, 'angle'),

    num('lRod', 'rodLength', 'l', 'Rod length', 'Between the rails.', 2, 'secant', u('m')),
    num('vRod', 'rodSpeed', 'v', 'Speed of the rod', 'How fast it slides.', 1, 'tangent', u('m/s')),
    num('rLoad', 'resistance', 'R', 'Resistance', 'Of the resistor.', 1, 'neutral', u('ohm')),
    sig('fluxRod', 'rodFlux', 'Φ', 'Flux through the loop', 'B times the area l × x inside the loop.', 3, 'sine', { ...u('Wb'), highlight: 'rails' }),
    sig('motional', 'motionalEmf', 'ε', 'Motional emf', 'Between the ends of the moving rod.', 3, 'angle', { ...u('V'), highlight: 'rails', headline: true, unavailable: AT_REST }),
    sig('iRod', 'rodCurrent', 'I', 'Current round the loop', 'ε/R.', 3, 'angle', { ...u('A'), highlight: 'rails', unavailable: AT_REST }),
    sig('fRod', 'rodForce', 'F', 'Magnetic force on the rod', 'Always against its motion.', 3, 'vector', { ...u('N'), highlight: 'rails', headline: true, unavailable: AT_REST }),
    sig('pPush', 'pushPower', 'P', 'Power to keep it moving', 'Force times speed.', 3, 'tangent', { ...u('W'), highlight: 'rails', unavailable: AT_REST }),
    sig('pHeat', 'heatPower', 'I²R', 'Heat in the resistor', 'Per second.', 3, 'secant', { ...u('W'), unavailable: AT_REST }),
    label('senseQ', 'rodSense', 'current', 'Current round the loop', 'As seen on the page, with the field into it.', { '-1': 'clockwise', '0': 'none', '1': 'anticlockwise' }, 'angle'),

    num('swingQ', 'swing', 'swing', 'Swing of the pendulum', 'How far it now swings either side.', 1, 'secant', { ...u('deg'), highlight: 'pendulum', headline: true }),
    num('halfQ', 'halfTime', 't½', 'Time for the swing to halve', 'The shorter, the stronger the braking.', 2, 'vector', { ...u('s'), highlight: 'pendulum', headline: true }),
    label('eddyQ', 'eddyStrength', 'eddies', 'Eddy currents', 'Loops of current swirling in the metal.', { '0': 'none', '1': 'small: weak braking', '2': 'large: strong braking' }, 'angle'),

    num('nDensity', 'turnDensity', 'n', 'Turns per metre', 'N₁ ÷ l.', 0, 'secant'),
    sig('aSol', 'solAreaSI', 'A₁', 'Solenoid’s cross-section', 'In square metres.', 3, 'secant', u('m2')),
    num('lSol', 'solLengthSI', 'l', 'Solenoid’s length', 'In metres.', 2, 'secant', u('m')),
    sig('selfL', 'inductance', 'L', 'Self-inductance', 'Flux linkage per ampere of its own current.', 3, 'secant', { ...u('H'), highlight: 'solenoid' }),
    num('selfLMilli', 'inductanceMilli', 'L', 'Self-inductance, in mH', 'The same, in millihenry.', 2, 'secant', { ...u('mH'), highlight: 'solenoid', headline: true }),
    num('iNow', 'current', 'I', 'Current', 'In the solenoid.', 2, 'angle', u('A')),
    num('dIdt', 'currentRate', 'dI/dt', 'Rate of change of current (A/s)', 'How fast the current is changing.', 0, 'angle', { unavailable: STEADY }),
    sig('backEmfQ', 'backEmf', 'ε', 'Back emf', 'Opposes the change of current.', 3, 'vector', { ...u('V'), highlight: 'solenoid', headline: true, unavailable: STEADY }),
    sig('energyQ', 'energy', 'U', 'Energy stored', 'In the solenoid’s magnetic field.', 3, 'tangent', { ...u('J'), highlight: 'solenoid', headline: true }),

    sig('aLinked', 'linkedAreaSI', 'A', 'Area linking both coils', 'The smaller of the two cross-sections: outside a long solenoid there is almost no field.', 3, 'cosine', u('m2')),
    sig('mutualQ', 'mutual', 'M', 'Mutual inductance', 'Flux linkage of the second coil per ampere in the solenoid.', 3, 'cosine', { ...u('H'), highlight: 'secondary' }),
    num('mutualMilliQ', 'mutualMilli', 'M', 'Mutual inductance, in mH', 'The same, in millihenry.', 3, 'cosine', { ...u('mH'), highlight: 'secondary', headline: true }),
    sig('emf2', 'secondaryEmf', 'ε₂', 'Emf in the second coil', 'Induced by the solenoid’s changing current.', 3, 'cosine', { ...u('V'), highlight: 'secondary', unavailable: STEADY }),
    num('emf2Milli', 'secondaryEmfMilli', '|ε₂|', 'Size of the second coil’s emf', 'In millivolts.', 2, 'cosine', { ...u('mV'), highlight: 'secondary', headline: true, unavailable: STEADY }),

    num('omegaQ', 'omega', 'ω', 'Angular speed', '2π times the revolutions per second.', 2, 'tangent', u('rad/s')),
    num('genAngleQ', 'genAngle', 'θ', 'Angle of the coil’s normal to the field', 'ωt, round and round.', 0, 'angle', { ...u('deg'), highlight: 'generator' }),
    sig('genEmfQ', 'genEmf', 'ε', 'Generator emf', 'NBAω sin ωt.', 3, 'angle', { ...u('V'), highlight: 'graphs', headline: true }),
    num('peak', 'peakEmf', 'ε₀', 'Peak emf', 'NBAω.', 2, 'angle', { ...u('V'), highlight: 'generator', headline: true }),
  ],
  equations: [
    {
      id: 'flux',
      topic: 'magnetic-flux',
      title: 'Magnetic flux',
      words: 'flux = field × area × cos(angle between the normal and the field)',
      tokens: [{ kind: 'ref', id: 'phi' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'bField' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'areaM2' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'cosTheta' }],
      reading: 'The field counts only the area it meets square on, A cos θ. Face the coil to the field and Φ = BA; turn it edge on and no lines pass through, Φ = 0. Through N turns the flux linkage is NΦ. 1 Wb = 1 T m².',
      assumptions: ['A uniform field over a flat coil'],
    },
    {
      id: 'faraday',
      topic: 'faraday-law',
      title: 'Faraday’s law',
      words: 'induced emf = −(number of turns) × (rate of change of flux through each)',
      tokens: [{ kind: 'ref', id: 'emf' }, { kind: 'op', value: '=' }, { kind: 'text', value: '−' }, { kind: 'ref', id: 'nTurns' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'dPhiDt' }],
      reading: 'Only a changing flux makes an emf: twice as fast a change, twice the emf; a steady flux, however large, none at all.',
      assumptions: ['The magnet is a small dipole on the coil’s axis'],
      discoverable: true,
    },
    {
      id: 'lenz',
      topic: 'lenz-law',
      title: 'Lenz’s law',
      tokens: [{ kind: 'text', value: 'induced current' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'opposes the change of flux that causes it' }],
      reading: 'A north pole pushed in meets a north face that pushes it back; pulled out, it meets a south face that holds it. If the current helped the change, the magnet would speed itself up and energy would come from nothing: Lenz’s law is the conservation of energy, and the minus sign in Faraday’s law.',
      assumptions: [],
    },
    {
      id: 'motional',
      topic: 'motional-emf',
      title: 'Motional emf (Entrance)',
      words: 'emf = field × speed × length of rod',
      tokens: [{ kind: 'ref', id: 'motional' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'bField' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'vRod' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'lRod' }],
      reading: 'The loop’s area grows by l·v every second, so its flux grows by Bvl: that is the emf. Seen another way, the force qvB pushes the free charges along the rod.',
      assumptions: ['Rod, velocity and field all at right angles', 'Rails and rod with no resistance'],
    },
    {
      id: 'rod-force',
      topic: 'motional-emf',
      title: 'The force holding the rod back',
      tokens: [{ kind: 'ref', id: 'fRod' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'bField' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'iRod' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'lRod' }],
      reading: 'The induced current flows through the rod inside the field, so the field pushes on it with BIl = B²l²v/R, always against the motion.',
      assumptions: ['Field at right angles to the rod'],
    },
    {
      id: 'rod-power',
      topic: 'lenz-law',
      title: 'Where the energy goes',
      tokens: [{ kind: 'ref', id: 'pPush' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'fRod' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'vRod' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'iRod', power: 2 }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'rLoad' }],
      reading: 'To keep the rod at a steady speed you must push with force F, doing work Fv each second. Every joule of it appears as heat in the resistor.',
      assumptions: ['Steady speed, no friction'],
    },
    {
      id: 'eddy',
      topic: 'eddy-currents',
      title: 'Eddy-current braking (Entrance)',
      tokens: [{ kind: 'text', value: 'braking force' }, { kind: 'text', value: 'grows as' }, { kind: 'text', value: 'B² × speed' }],
      reading: 'A metal plate moving through a field has emfs induced all through it, which drive swirling eddy currents; the field pushes back on them, against the motion. Slots break up the big loops; plastic has no free charges and is not braked at all.',
      assumptions: ['Damping rates in this lab are illustrative, not computed from the plate’s conductivity'],
    },
    {
      id: 'self-l',
      topic: 'self-inductance',
      title: 'Self-inductance of a long solenoid',
      tokens: [{ kind: 'ref', id: 'selfL' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'μ₀' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'nDensity', power: 2 }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'aSol' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'lSol' }],
      reading: 'The field inside is μ₀nI, through each of the nl turns, so the flux linkage is μ₀n²AlI = LI. Double the turns on the same length and L is four times as big.',
      assumptions: ['A long solenoid with air inside; end effects ignored'],
      discoverable: true,
    },
    {
      id: 'back-emf',
      topic: 'self-inductance',
      title: 'Back emf',
      tokens: [{ kind: 'ref', id: 'backEmfQ' }, { kind: 'op', value: '=' }, { kind: 'text', value: '−' }, { kind: 'ref', id: 'selfL' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'dIdt' }],
      reading: 'A coil’s own changing current changes its own flux, so it induces an emf in itself: against the rise when the current grows, along the current when it falls. Inductance is electrical inertia.',
      assumptions: [],
    },
    {
      id: 'inductor-energy',
      topic: 'inductor-energy',
      title: 'Energy in an inductor',
      tokens: [{ kind: 'ref', id: 'energyQ' }, { kind: 'op', value: '=' }, { kind: 'text', value: '½' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'selfL' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'iNow', power: 2 }],
      reading: 'Building the current up means working against the back emf; that work is stored in the magnetic field, like ½mv² for a moving mass. Twice the current, four times the energy.',
      assumptions: [],
    },
    {
      id: 'mutual',
      topic: 'mutual-inductance',
      title: 'Mutual inductance',
      tokens: [{ kind: 'ref', id: 'mutualQ' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'μ₀' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'nDensity' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'nTurns' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'aLinked' }],
      reading: 'The solenoid’s field μ₀nI passes through the second coil’s N turns, but only over the area where the field is: the smaller of the two cross-sections. M is the same whichever coil carries the current.',
      assumptions: ['A long air-cored solenoid; no field outside it'],
    },
    {
      id: 'mutual-emf',
      topic: 'mutual-inductance',
      title: 'Emf in the second coil',
      tokens: [{ kind: 'ref', id: 'emf2' }, { kind: 'op', value: '=' }, { kind: 'text', value: '−' }, { kind: 'ref', id: 'mutualQ' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'dIdt' }],
      reading: 'A steady current in one coil does nothing to the other; a changing one induces an emf in it.',
      assumptions: [],
    },
    {
      id: 'generator',
      topic: 'ac-generator',
      title: 'The AC generator (for CBSE, Ch 7)',
      tokens: [{ kind: 'ref', id: 'genEmfQ' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'peak' }, { kind: 'op', value: '·' }, { kind: 'text', value: 'sin ωt' }],
      reading: 'The flux NBA cos ωt is largest when the coil faces the field, but changing slowest, so the emf is zero then. It is greatest when the coil’s plane lies along the field.',
      assumptions: ['A uniform field; the coil starts facing it'],
    },
    {
      id: 'peak-emf',
      topic: 'ac-generator',
      title: 'Peak emf',
      tokens: [{ kind: 'ref', id: 'peak' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'nTurns' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'bField' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'areaM2' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'omegaQ' }],
      reading: 'More turns, a stronger field, a bigger coil or faster turning all raise the peak.',
      assumptions: [],
    },
  ],
  simulation: {
    model: 'induction',
    params: { turns: 100, area: 100, field: 0.5, tilt: 0, pole: 'north', motion: 'in', magnetSpeed: 0.5, solTurns: 1000, solLength: 25, solArea: 20, rampRate: 2 },
    playLabel: 'Play',
  },
  visualization: {
    renderer: 'induction',
    hint: 'Flux: tilt the coil. Magnet: choose the pole and the direction, then press play. Solenoid and second coil: set the rate of change of current and press play.',
    layers: [
      { id: 'field', label: 'Coil in a field' },
      { id: 'magnet', label: 'Magnet and coil' },
      { id: 'graphs', label: 'Graphs', optional: true },
      { id: 'rails', label: 'Rod on rails' },
      { id: 'pendulum', label: 'Pendulum plate' },
      { id: 'solenoid', label: 'Solenoid' },
      { id: 'secondary', label: 'Second coil' },
      { id: 'generator', label: 'Generator' },
      { id: 'labels', label: 'Words', optional: true },
    ],
  },
  modes: [
    { id: 'flux', label: 'Flux', description: 'A coil turned in a uniform field', layers: ['field', 'labels'], graphs: [], equations: ['flux'] },
    { id: 'magnet', label: 'Magnet and coil', description: 'Faraday’s and Lenz’s laws', layers: ['magnet', 'graphs', 'labels'], graphs: [], equations: ['faraday', 'lenz'] },
    { id: 'self', label: 'Self-inductance', description: 'A solenoid, its back emf and its energy', layers: ['solenoid', 'labels'], graphs: [], equations: ['self-l', 'back-emf', 'inductor-energy'] },
    { id: 'mutual', label: 'Mutual inductance', description: 'A second coil round the solenoid', layers: ['solenoid', 'secondary', 'labels'], graphs: [], equations: ['mutual', 'mutual-emf'] },
    { id: 'rod', label: 'Sliding rod (Entrance)', description: 'Motional emf, force and power: NCERT 6.6, tested in JEE and NEET', layers: ['rails', 'labels'], graphs: [], equations: ['motional', 'rod-force', 'rod-power'] },
    { id: 'eddy', label: 'Eddy currents (Entrance)', description: 'A metal plate braked by a magnet: JEE Main and NEET, not in the reprint', layers: ['pendulum', 'labels'], graphs: [], equations: ['eddy'] },
    { id: 'generator', label: 'AC generator (JEE, NEET)', description: 'A coil spinning in a field; for CBSE it is taught in Ch 7 (XII-7)', layers: ['generator', 'graphs', 'labels'], graphs: [], equations: ['generator', 'peak-emf'] },
  ],
  defaultMode: 'magnet',
  graphs: [],
  activities: {
    observe: [
      { id: 'edge-on', prompt: 'In Flux, turn the coil so that no flux passes through it.', hint: 'Put its plane along the field.', condition: { type: 'compare', quantity: 'fluxPerTurnMilli', op: 'eq', value: 0, tolerance: 0.05 } },
      { id: 'repel', prompt: 'Make the coil repel the magnet.', hint: 'Bring a pole towards the coil.', condition: { type: 'compare', quantity: 'push', op: 'eq', value: 1 } },
      { id: 'attract', prompt: 'Make the coil attract the magnet.', hint: 'Take a pole away from the coil.', condition: { type: 'compare', quantity: 'push', op: 'eq', value: -1 } },
      { id: 'big-emf', prompt: 'Get more than 20 mV from the magnet and coil.', hint: 'Move the magnet faster, close to the coil.', condition: { type: 'compare', quantity: 'magnetEmfMilli', op: 'gt', value: 20 } },
    ],
    predict: [
      {
        id: 'faster-magnet',
        question: 'The north pole is pushed in, 3 cm from the coil’s centre. Its speed goes up from 0.2 m/s to 0.8 m/s. What happens to the size of the emf?',
        variable: 'magnetSpeed',
        from: 0.2,
        to: 0.8,
        quantity: 'magnetEmfSize',
        options: ['increase', 'decrease', 'same'],
        mode: 'magnet',
        given: { pole: 'north', motion: 'in', distance: 3 },
        explanation: 'It becomes four times as large. The flux changes by the same amount in a quarter of the time, so dΦ/dt is four times as big.',
      },
      {
        id: 'tilt-coil',
        question: 'A coil faces a field of 0.5 T square on. It is turned until its normal is at 60° to the field. What happens to the flux through it?',
        variable: 'tilt',
        from: 0,
        to: 60,
        quantity: 'fluxPerTurn',
        options: ['increase', 'decrease', 'same'],
        mode: 'flux',
        given: { field: 0.5, area: 100 },
        explanation: 'It halves, from 5.0 mWb to 2.5 mWb: Φ = BA cos θ, and cos 60° = ½.',
      },
      {
        id: 'more-turns',
        question: 'A solenoid 25 cm long, of cross-section 20 cm², has its turns raised from 500 to 1000 on the same length. What happens to its self-inductance?',
        variable: 'solTurns',
        from: 500,
        to: 1000,
        quantity: 'inductance',
        options: ['increase', 'decrease', 'same'],
        mode: 'self',
        given: { solLength: 25, solArea: 20 },
        explanation: 'It becomes four times as large, from about 2.5 mH to about 10 mH: twice the turns make twice the field, linked by twice as many turns, so L ∝ N².',
      },
    ],
    experiment: {
      title: 'Speed and emf',
      instructions: 'Push the north pole in. Set the magnet 3 cm from the coil’s centre and record the emf for speeds of 0.2, 0.4, 0.6 and 0.8 m/s.',
      columns: ['vMagnet', 'gap', 'emfMilli'],
      minRows: 3,
      discovery: {
        question: 'How does the induced emf depend on how fast the magnet moves?',
        choices: [
          { id: 'proportional', label: 'In proportion: twice as fast, twice the emf, because the flux changes twice as fast', correct: true },
          { id: 'same', label: 'Not at all: the same magnet gives the same emf', correct: false },
          { id: 'square', label: 'As the square of the speed', correct: false },
          { id: 'inverse', label: 'Faster gives less emf', correct: false },
        ],
        reveals: 'faraday',
        insight: 'The emf is set by how fast the flux changes, ε = −N dΦ/dt, not by how much flux there is. A magnet held still inside the coil gives the most flux and no emf.',
      },
    },
    // Each card shows only where its numbers are measured: the magnet, rod and solenoid cards have a twin for the
    // still magnet, the resting rod and the steady current, which the model reports as 0.
    explain: [
      { id: 'flux', title: 'Flux', body: 'Each turn has {{phiMilli}} mWb through it: B × A × cos θ, with cos θ = {{cosTheta}}. All the turns together link {{fluxLinkage}} Wb.' },
      {
        id: 'faraday',
        title: 'The magnet and the coil',
        body: 'The magnet is {{gap}} cm from the coil’s centre. The emf is {{emfMilli}} mV, driving a current of {{coilI}} A. The current runs {{circulationQ}} as seen from the magnet, making the near face {{facePoleQ}}: the coil {{pushQ}}.',
        when: { type: 'compare', quantity: 'moving', op: 'eq', value: 1 },
      },
      {
        id: 'magnet-still',
        title: 'The magnet and the coil',
        body: 'The magnet has stopped, {{gap}} cm from the coil’s centre. The coil links {{magnetPhi}} Wb of its flux, but the flux is no longer changing, so no emf is induced and no current flows.',
        when: { type: 'compare', quantity: 'moving', op: 'eq', value: 0 },
      },
      {
        id: 'inductance',
        title: 'Self and mutual inductance',
        body: 'The solenoid’s L is {{selfLMilli}} mH. With its current changing at {{dIdt}} A/s the back emf is {{backEmfQ}} V, and at {{iNow}} A it stores {{energyQ}} J. The second coil has M = {{mutualMilliQ}} mH and an emf of {{emf2Milli}} mV.',
        when: { type: 'compare', quantity: 'changing', op: 'neq', value: 0 },
      },
      {
        id: 'inductance-steady',
        title: 'Self and mutual inductance',
        body: 'The solenoid’s L is {{selfLMilli}} mH and M = {{mutualMilliQ}} mH. The current is steady at {{iNow}} A, so neither coil has an induced emf; the solenoid stores {{energyQ}} J in its field.',
        when: { type: 'compare', quantity: 'changing', op: 'eq', value: 0 },
      },
      {
        id: 'rod',
        title: 'The sliding rod (Entrance)',
        body: 'ε = Bvl = {{motional}} V drives {{iRod}} A {{senseQ}} round the loop. The field pushes back on the rod with {{fRod}} N, so keeping it moving takes {{pPush}} W, exactly the {{pHeat}} W of heat in the resistor.',
        when: { type: 'compare', quantity: 'rodSense', op: 'neq', value: 0 },
      },
      {
        id: 'rod-still',
        title: 'The sliding rod (Entrance)',
        body: 'The rod is at rest: the flux {{fluxRod}} Wb through the loop is not changing, so there is no emf, no current and no force.',
        when: { type: 'compare', quantity: 'rodSense', op: 'eq', value: 0 },
      },
      { id: 'eddy', title: 'Eddy currents (Entrance)', body: 'Eddy currents in the plate: {{eddyQ}}. The swing is now {{swingQ}}°, halving every {{halfQ}} s.' },
      { id: 'generator', title: 'The generator (CBSE: Ch 7)', body: 'At θ = {{genAngleQ}}° the emf is {{genEmfQ}} V, out of a peak of {{peak}} V at ω = {{omegaQ}} rad/s.' },
    ],
    challenges: [
      {
        id: 'quarter-flux',
        title: 'A quarter of the flux',
        prompt: 'A coil of 100 cm² sits in a field of 0.5 T. Turn it so that the flux through it is a quarter of the largest it can be.',
        goal: { type: 'compare', quantity: 'fluxPerTurnMilli', op: 'eq', value: 1.25, tolerance: 0.05 },
        hint: 'Φ = BA cos θ: you need cos θ = ¼.',
        success: 'θ ≈ 75.5°: cos θ = 0.25, so Φ = 0.25 × 5.0 mWb ≈ 1.25 mWb.',
        controls: ['tilt'],
        given: { field: 0.5, area: 100 },
        mode: 'flux',
      },
      {
        id: 'tenth-joule',
        title: 'A tenth of a joule',
        prompt: 'With the 1000-turn, 25 cm, 20 cm² solenoid, store 0.1 J in its field.',
        goal: { type: 'compare', quantity: 'energy', op: 'eq', value: 0.1, tolerance: 0.005 },
        hint: '½LI² = 0.1 with L ≈ 10 mH.',
        success: 'About 4.5 A: ½ × 0.0101 × 4.5² ≈ 0.10 J.',
        controls: ['current'],
        given: { solTurns: 1000, solLength: 25, solArea: 20 },
        mode: 'self',
      },
      {
        id: 'five-millivolts',
        title: 'Five millivolts next door',
        prompt: 'A 100-turn coil of 100 cm² is wound round the 1000-turn, 25 cm, 20 cm² solenoid. Change the solenoid’s current at the rate that induces 5 mV in the coil.',
        goal: { type: 'compare', quantity: 'secondaryEmfMilli', op: 'eq', value: 5, tolerance: 0.1 },
        hint: 'ε₂ = M dI/dt with M ≈ 1.0 mH.',
        success: '5 A/s: M = μ₀nNA₁ ≈ 1.0 mH, and 1.0 mH × 5 A/s ≈ 5 mV.',
        controls: ['rampRate'],
        given: { turns: 100, area: 100, solTurns: 1000, solLength: 25, solArea: 20, current: 1 },
        mode: 'mutual',
      },
    ],
  },
  watch: [
    { narration: 'A coil of 100 cm² faces a field of 0.5 T square on: the flux through each turn is $BA = 0.5 \\times 0.01 = 5.0$ mWb.', set: { field: 0.5, area: 100, turns: 100, tilt: 0 }, mode: 'flux' },
    { narration: 'Turn it until its normal is at 60° to the field: only $A\\cos 60^\\circ$ faces the field, and the flux halves to 2.5 mWb. Edge on, at 90°, it is zero.', set: { tilt: 60 } },
    { narration: 'Now a magnet on the coil’s axis, north pole first, pushed in at 0.5 m/s. The flux through the coil rises, so an emf is induced.', set: { pole: 'north', motion: 'in', magnetSpeed: 0.5, distance: 10 }, mode: 'magnet' },
    { narration: 'Lenz’s law: the current runs anticlockwise as seen from the magnet, so the near face of the coil is a north pole and repels the magnet. You must push to keep it moving.', set: { distance: 6 } },
    { narration: 'Pull the magnet out instead: the flux falls, the current reverses, and a south face attracts the receding pole. The motion is opposed either way.', set: { motion: 'out', distance: 6 } },
    { narration: 'Move it twice as fast and the flux changes twice as fast: twice the emf. Faraday’s law: $\\varepsilon = -N\\,d\\Phi/dt$.', set: { motion: 'in', magnetSpeed: 1, distance: 6 } },
    { narration: 'A solenoid of 1000 turns, 25 cm long and 20 cm² across has $L = \\mu_0 n^2 A l \\approx 10$ mH. Raising its current at 2 A/s gives a back emf of about 20 mV against the rise.', set: { solTurns: 1000, solLength: 25, solArea: 20, rampRate: 2, current: 1 }, mode: 'self' },
    { narration: 'A 100-turn coil round its middle links the solenoid’s flux over the solenoid’s 20 cm²: $M = \\mu_0 n N A_1 \\approx 1.0$ mH, so the same 2 A/s induces about 2 mV in it.', set: { turns: 100, area: 100 }, mode: 'mutual' },
  ],
  examForm: [
    { title: 'Change of flux linkage', md: 'A coil of 100 turns, 100 cm², facing 0.5 T, turned edge on: $N\\,\\Delta\\Phi = 100 \\times 0.5 \\times 0.01 = 0.5$ Wb.' },
    { title: 'Formula and substitution', md: 'In 0.25 s: $|\\varepsilon| = \\dfrac{N\\,\\Delta\\Phi}{\\Delta t} = \\dfrac{0.5}{0.25}$' },
    { title: 'Answer', md: '$|\\varepsilon| = 2.0$ V; by Lenz’s law the current opposes the fall of flux.' },
  ],
};

export const labs: LabSpec[] = [lab];
