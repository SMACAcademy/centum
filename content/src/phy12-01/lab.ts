import type { LabSpec } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * The Discover lab for XII-1 on the `efield` model (adapted from Lumen's electric-charges-and-fields concept@2f04f77
 * and re-checked against the 2026-27 reprint, line by line). Changes from Lumen:
 * - The plates view (a charge fired across a field, its sideways shift) is not in the 2026-27 text. It stays as one
 *   mode labelled Entrance, with its readouts named so; no Watch step, prediction or challenge uses it.
 * - The dipole's potential energy (−pE cos θ) belongs to XII-2, so it is not read out here.
 * - Units the platform has no id for (N m, C m, N m² C⁻¹) are written in the readout's name instead.
 * - Quantisation (the electrons behind q₁) is NCERT-only for CBSE and is named so.
 *
 * The model reports a stand-in value in several places, and each readout names it instead (Review Focus 5):
 * - the direction of a field (or force) that is not there: fieldAngle when noField = 1, netAngle when noNetForce = 1;
 * - every field and force at P when tooClose = 1 (the model then holds the distance at 1 cm);
 * - pairMoment and fieldAlongP when isDipole = 0 (and fieldAlongP when there is no field to compare);
 * - hitX when hitsPlate = 0, and exitAngle and exitDeflection when hitsPlate = 1;
 * - the charge inside the Gaussian sphere and its flux when a charge sits on the sphere (onSphere = 1);
 * - the shell's field exactly on the shell, where the model gives the outside value.
 * The field inside the shell, the net force on a dipole in a uniform field and the flux out of a surface holding no
 * net charge are genuine zeros and are shown as 0.
 */

type Variable = LabSpec['variables'][number];
type Quantity = LabSpec['quantities'][number];
type Color = NonNullable<Variable['color']>;
type Unit = 'uC' | 'cm' | 'deg' | 'N/C' | 'cm2' | '1' | 'km/s';
type Condition = NonNullable<Quantity['unavailable']>[number]['when'];

const range = (id: string, symbol: string, name: string, meaning: string, unit: Unit, min: number, max: number, step: number, color: Color, presets?: number[], group: Variable['group'] = 'primary'): Variable => ({
  id,
  symbol,
  name,
  meaning,
  binding: { kind: 'state', key: id },
  control: { type: 'range', unit, min, max, step, ...(presets ? { presets } : {}) },
  group,
  color,
});

const sig = (id: string, result: string, symbol: string, name: string, meaning: string, color: Color, extra: Partial<Quantity> = {}): Quantity => ({
  id,
  symbol,
  name,
  meaning,
  result,
  format: { kind: 'sig', figures: 3 },
  color,
  ...extra,
});

const is = (quantity: string, value: number): Condition => ({ type: 'compare', quantity, op: 'eq', value });
const TOO_CLOSE = { when: is('tooClose', 1), text: 'not measured: P is within 1 cm of a charge, so move it further away' };
// Plan 2C final review I1: a charge on the surface is neither inside nor outside, and the field there is infinite.
const ON_SPHERE = { when: is('onSphere', 1), text: 'not defined: a charge sits on the sphere, so resize it' };
const NOT_DIPOLE = { when: is('isDipole', 0), text: 'none: q₁ and q₂ are not equal and opposite, so they are not a dipole' };

const lab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.fields`,
  title: 'Charges and fields: Coulomb’s law, the dipole and Gauss’s theorem',
  conceptIds: ['charge', 'quantisation', 'coulomb', 'superposition', 'field', 'flux', 'dipole', 'dipole-torque', 'gauss-law', 'gauss-applications', 'beyond'],
  variables: [
    range('q1', 'q₁', 'Charge q₁', 'The left-hand charge, on the x-axis at −r/2.', 'uC', -10, 10, 0.5, 'secant'),
    range('q2', 'q₂', 'Charge q₂', 'The right-hand charge, on the x-axis at +r/2.', 'uC', -10, 10, 0.5, 'sine'),
    range('q3', 'q₃', 'Charge q₃ at P', 'A third charge, at the point P, feeling the forces of q₁ and q₂.', 'uC', -10, 10, 0.5, 'tangent'),
    range('sep', 'r', 'Distance from q₁ to q₂', 'The two charges sit either side of the origin.', 'cm', 2, 30, 0.5, 'angle'),
    range('px', 'x', 'P across', 'How far P is to the right of the midpoint of q₁ and q₂.', 'cm', -25, 25, 0.5, 'point'),
    range('py', 'y', 'P up', 'How far P is above the line through q₁ and q₂.', 'cm', -20, 20, 0.5, 'point'),
    range('dipoleCharge', 'q', 'Charge on each end of the dipole', '+q at one end, −q at the other.', 'uC', 0.5, 10, 0.5, 'secant'),
    range('dipoleLength', '2a', 'Length of the dipole', 'The distance between its two charges.', 'cm', 0.5, 10, 0.5, 'neutral'),
    range('theta', 'θ', 'Angle of the dipole to the field', 'The angle between p (from −q to +q) and E.', 'deg', 0, 180, 5, 'angle', [0, 30, 90, 180]),
    range('fieldE', 'E', 'Uniform field', 'The same strength and direction everywhere: for the dipole, the flat surface and the plates.', 'N/C', 0, 100000, 500, 'tangent'),
    range('area', 'A', 'Area of the surface', 'A flat surface in the uniform field.', 'cm2', 10, 400, 10, 'curve'),
    range('tilt', 'θ', 'Angle of the surface’s normal to the field', '0° when the field goes straight through the surface; 90° when it grazes along it.', 'deg', 0, 180, 5, 'angle', [0, 60, 90]),
    range('gaussR', 'R', 'Radius of the Gaussian sphere', 'An imagined closed surface centred on q₁.', 'cm', 1, 40, 0.5, 'tangent'),
    {
      id: 'source',
      symbol: 'source',
      name: 'Charged object',
      meaning: 'A long straight line, a large flat sheet, or a thin spherical shell of radius 10 cm.',
      binding: { kind: 'param', key: 'source' },
      control: {
        type: 'choice',
        options: [
          { value: 'line', label: 'Long line' },
          { value: 'sheet', label: 'Flat sheet' },
          { value: 'shell', label: 'Spherical shell' },
        ],
      },
      group: 'primary',
      color: 'neutral',
    },
    range('amount', 'λ, σ, Q', 'Its charge (µC/m, µC/m² or µC)', 'λ in µC per metre of line, σ in µC per square metre of sheet, or the shell’s total Q in µC.', '1', 0.5, 10, 0.5, 'secant'),
    range('dist', 'r', 'Distance from the object', 'From the line, from the sheet, or from the shell’s centre.', 'cm', 0.5, 40, 0.5, 'point'),
    {
      id: 'particle',
      symbol: 'particle',
      name: 'What is fired between the plates (Entrance)',
      meaning: 'An electron, or a proton about 1840 times heavier.',
      binding: { kind: 'param', key: 'particle' },
      control: {
        type: 'choice',
        options: [
          { value: 'electron', label: 'Electron' },
          { value: 'proton', label: 'Proton' },
        ],
      },
      group: 'motion',
      color: 'neutral',
    },
    range('speed', 'v₀', 'Launch speed (Entrance)', 'Its speed along the plates as it enters.', 'km/s', 100, 30000, 100, 'angle', undefined, 'motion'),
  ],
  quantities: [
    { id: 'electrons12', symbol: 'n (×10¹²)', name: 'Electrons moved to give q₁, in units of 10¹² (NCERT only)', meaning: 'n = q/e: taken away for a positive charge, added for a negative one.', result: 'electrons12', format: { kind: 'number', digits: 2 }, color: 'secant', highlight: 'forces' },
    sig('force12', 'force12', 'F', 'Force between q₁ and q₂', 'Equal and opposite on the two charges: k|q₁q₂|/r².', 'angle', { unit: 'N', highlight: 'forces', headline: true }),
    { id: 'interaction', symbol: 'they', name: 'Attract or repel', meaning: 'Like charges repel, unlike charges attract.', result: 'interaction', format: { kind: 'label', labels: { '-1': 'attract', '0': 'do not interact (one is uncharged)', '1': 'repel' } }, color: 'angle', highlight: 'forces' },
    sig('netForce', 'netForce', 'F₃', 'Net force on q₃', 'The vector sum of the forces from q₁ and q₂.', 'tangent', { unit: 'N', highlight: 'forces', headline: true, unavailable: [TOO_CLOSE] }),
    {
      id: 'netAngle',
      symbol: 'direction',
      name: 'Direction of the net force on q₃',
      meaning: 'Degrees anticlockwise from the +x direction.',
      result: 'netAngle',
      format: { kind: 'number', digits: 0 },
      unit: 'deg',
      color: 'tangent',
      highlight: 'forces',
      unavailable: [TOO_CLOSE, { when: is('noNetForce', 1), text: 'none: there is no net force on q₃, so it has no direction' }],
    },
    sig('field', 'field', 'E', 'Field at P from q₁ and q₂', 'The force each coulomb of a small test charge at P would feel.', 'tangent', { unit: 'N/C', highlight: 'probe', headline: true, unavailable: [TOO_CLOSE] }),
    {
      id: 'fieldAngle',
      symbol: 'E direction',
      name: 'Direction of the field at P',
      meaning: 'Degrees anticlockwise from the +x direction.',
      result: 'fieldAngle',
      format: { kind: 'number', digits: 0 },
      unit: 'deg',
      color: 'tangent',
      highlight: 'probe',
      unavailable: [TOO_CLOSE, { when: is('noField', 1), text: 'none: the fields of q₁ and q₂ cancel here, so there is no direction' }],
    },
    sig('pairMoment', 'pairMoment', 'p', 'Dipole moment of q₁ and q₂ (C m)', 'q × 2a when q₁ = −q₂, pointing from the negative charge to the positive one.', 'angle', { highlight: 'probe', unavailable: [NOT_DIPOLE] }),
    {
      id: 'fieldAlongP',
      symbol: 'E vs p',
      name: 'Field at P compared with p',
      meaning: '+1: E points along p (on the axis). −1: E points against p (on the equatorial line). Only for a dipole.',
      result: 'fieldAlongP',
      format: { kind: 'number', digits: 2 },
      color: 'angle',
      highlight: 'probe',
      unavailable: [NOT_DIPOLE, TOO_CLOSE, { when: is('noField', 1), text: 'none: there is no field at P to compare' }],
    },
    sig('dipoleP', 'dipoleP', 'p', 'Dipole moment (C m)', 'p = q × 2a, pointing from −q to +q.', 'angle', { highlight: 'dipole' }),
    sig('torque', 'torque', 'τ', 'Torque on the dipole (N m)', 'pE sin θ, turning p towards E.', 'tangent', { highlight: 'dipole', headline: true }),
    sig('maxTorque', 'maxTorque', 'pE', 'Largest torque (N m)', 'When p is at right angles to E.', 'tangent', { highlight: 'dipole' }),
    sig('forceEach', 'forceEach', 'qE', 'Force on each end', 'Along E on +q, against E on −q.', 'secant', { unit: 'N', highlight: 'dipole' }),
    { id: 'dipoleNetForce', symbol: 'net F', name: 'Net force on the dipole', meaning: 'qE − qE: truly zero in a uniform field.', result: 'dipoleNetForce', format: { kind: 'number', digits: 2 }, unit: 'N', color: 'neutral', highlight: 'dipole' },
    sig('flux', 'flux', 'Φ', 'Flux through the surface (N m²/C)', 'EA cos θ: negative when the field goes in through the back.', 'curve', { highlight: 'flux', headline: true }),
    { id: 'projectedArea', symbol: 'A cos θ', name: 'Area the field passes through', meaning: 'The surface’s shadow on a plane at right angles to E.', result: 'projectedArea', format: { kind: 'number', digits: 1 }, unit: 'cm2', color: 'curve', highlight: 'flux' },
    { id: 'qEnclosed', symbol: 'q_enc', name: 'Charge inside the sphere', meaning: 'The sum of the charges inside, with their signs.', result: 'qEnclosed', format: { kind: 'number', digits: 1 }, unit: 'uC', color: 'secant', highlight: 'gauss', unavailable: [ON_SPHERE] },
    sig('gaussFlux', 'gaussFlux', 'Φ', 'Flux out of the sphere (N m²/C)', 'q_enc/ε₀, whatever the sphere’s size. Truly zero when the charge inside adds to zero.', 'tangent', { highlight: 'gauss', headline: true, unavailable: [ON_SPHERE] }),
    sig('avgField', 'avgField', 'Φ/area', 'Average outward field over the sphere', 'Smaller for a bigger sphere, but there is more area, and the flux stays the same.', 'tangent', { unit: 'N/C', highlight: 'gauss', unavailable: [ON_SPHERE] }),
    sig('appField', 'appField', 'E', 'Field of the line, sheet or shell', 'At the chosen distance: λ/2πε₀r, σ/2ε₀, or 0 inside the shell and kQ/r² outside.', 'tangent', {
      unit: 'N/C',
      highlight: 'sources',
      headline: true,
      unavailable: [{ when: { type: 'all', conditions: [is('source', 2), is('dist', 10)] }, text: 'not defined exactly on the shell: the field jumps from 0 inside to kQ/R² just outside' }],
    }),
    { id: 'insideShell', symbol: 'inside?', name: 'Inside the shell', meaning: 'Inside a charged shell the field is zero.', result: 'insideShell', format: { kind: 'label', labels: { '0': 'no', '1': 'yes' } }, color: 'neutral', highlight: 'sources' },
    sig('accel', 'accel', 'a', 'Acceleration across the plates (Entrance)', '|q|E/m: huge, because an electron’s mass is tiny.', 'angle', { unit: 'm/s2', highlight: 'plates' }),
    { id: 'exitDeflection', symbol: 'y', name: 'Sideways shift on leaving the plates (Entrance)', meaning: 'qEL²/2mv₀² for plates L = 5 cm long.', result: 'exitDeflection', format: { kind: 'number', digits: 2 }, unit: 'mm', color: 'angle', highlight: 'plates', headline: true, unavailable: [{ when: is('hitsPlate', 1), text: 'none: it hits a plate and does not get out' }] },
    { id: 'hitsPlate', symbol: 'hits?', name: 'Hits a plate (Entrance)', meaning: 'Whether it is pulled into a plate before it gets out.', result: 'hitsPlate', format: { kind: 'label', labels: { '0': 'no: it gets through', '1': 'yes' } }, color: 'secant', highlight: 'plates' },
    { id: 'hitX', symbol: 'x_hit', name: 'Where it hits the plate (Entrance)', meaning: 'Distance along the plate from the entrance.', result: 'hitX', format: { kind: 'number', digits: 2 }, unit: 'cm', color: 'secant', highlight: 'plates', unavailable: [{ when: is('hitsPlate', 0), text: 'nowhere: it gets out between the plates' }] },
    { id: 'exitAngle', symbol: 'angle out', name: 'Angle it leaves at (Entrance)', meaning: 'Its direction on leaving the plates, from the original line.', result: 'exitAngle', format: { kind: 'number', digits: 1 }, unit: 'deg', color: 'angle', highlight: 'plates', unavailable: [{ when: is('hitsPlate', 1), text: 'none: it hits a plate and does not get out' }] },
  ],
  equations: [
    {
      id: 'quantisation',
      topic: 'quantisation',
      title: 'Charge comes in whole numbers of e (NCERT only)',
      words: 'charge = a whole number × the charge on one electron',
      tokens: [{ kind: 'text', value: 'q' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'n' }, { kind: 'op', value: '·' }, { kind: 'text', value: 'e' }],
      reading: 'e = 1.6 × 10⁻¹⁹ C and n is a whole number. A microcoulomb is about 6 × 10¹² electrons’ worth, so many that charge looks continuous. Rubbing only moves electrons from one body to the other: the total stays the same.',
      assumptions: ['n is a whole number'],
    },
    {
      id: 'coulomb',
      topic: 'coulomb',
      title: 'Coulomb’s law',
      words: 'force = k × |q₁q₂| ÷ r²',
      tokens: [{ kind: 'ref', id: 'force12' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'k|q₁q₂|' }, { kind: 'op', value: '/' }, { kind: 'text', value: 'r²' }],
      reading: 'k = 1/4πε₀ ≈ 9 × 10⁹ N m² C⁻². Double the distance and the force falls to a quarter. Like charges repel and unlike attract, along the line joining them, and each feels a force of the same size.',
      assumptions: ['Point charges', 'In vacuum (or air)'],
      discoverable: true,
    },
    {
      id: 'superposition',
      topic: 'superposition',
      title: 'Superposition',
      words: 'net force on q₃ = force from q₁ + force from q₂, added as vectors',
      tokens: [{ kind: 'ref', id: 'netForce' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'F₃₁' }, { kind: 'op', value: '+' }, { kind: 'text', value: 'F₃₂ (vectors)' }],
      reading: 'Each pair of charges interacts as if the others were not there. The force on q₃ is the vector sum: the diagonal of the parallelogram of F₃₁ and F₃₂.',
      assumptions: ['The charges are held in place'],
    },
    {
      id: 'point-field',
      topic: 'field',
      title: 'Field of point charges',
      words: 'field = k|q| ÷ r² for each charge, added as vectors',
      tokens: [{ kind: 'ref', id: 'field' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'Σ k|q|/r² (vectors)' }],
      reading: 'E = F/q₀: the force per coulomb on a small test charge. It points away from a + charge and towards a − charge. Field lines start on + and end on −, never cross, and crowd together where E is strong.',
      assumptions: ['A test charge too small to disturb the others'],
    },
    {
      id: 'dipole-field',
      topic: 'dipole',
      title: 'Field of a dipole, far away',
      words: 'on the axis E = 2kp/r³, along p; on the equatorial line E = kp/r³, against p',
      tokens: [{ kind: 'text', value: 'E(axis)' }, { kind: 'op', value: '=' }, { kind: 'text', value: '2 × E(equator)' }, { kind: 'op', value: '≈' }, { kind: 'text', value: '2kp/r³' }],
      reading: 'p = q × 2a points from −q to +q. Far from the dipole the two charges almost cancel, so the field falls as 1/r³, faster than one charge’s 1/r².',
      assumptions: ['r much larger than a'],
    },
    {
      id: 'dipole-torque',
      topic: 'dipole-torque',
      title: 'Torque on a dipole',
      words: 'torque = p × E × sin θ',
      tokens: [{ kind: 'ref', id: 'torque' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'dipoleP' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'fieldE' }, { kind: 'op', value: '·' }, { kind: 'text', value: 'sin θ' }],
      reading: 'The forces qE on the two ends are equal and opposite, so there is no net force, but they form a couple, qE × 2a sin θ, which turns p towards E: τ = p × E.',
      assumptions: ['A uniform field'],
      discoverable: true,
    },
    {
      id: 'flux',
      topic: 'flux',
      title: 'Electric flux',
      words: 'flux = E × A × cos θ',
      tokens: [{ kind: 'ref', id: 'flux' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'fieldE' }, { kind: 'op', value: '·' }, { kind: 'text', value: 'A cos θ' }],
      reading: 'θ is the angle between E and the surface’s normal. Face-on, all the field goes through; edge-on, none. With A in m², Φ is in N m²/C.',
      assumptions: ['A flat surface in a uniform field'],
      discoverable: true,
    },
    {
      id: 'gauss',
      topic: 'gauss-law',
      title: 'Gauss’s theorem',
      words: 'flux out of a closed surface = charge inside ÷ ε₀',
      tokens: [{ kind: 'ref', id: 'gaussFlux' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'qEnclosed' }, { kind: 'op', value: '/' }, { kind: 'text', value: 'ε₀' }],
      reading: 'The flux out of any closed surface depends only on the charge inside it: not on the surface’s size or shape, and not on charges outside, whose field lines go in on one side and out on the other.',
      assumptions: ['ε₀ = 8.854 × 10⁻¹² C²/(N m²)'],
      discoverable: true,
    },
    {
      id: 'gauss-fields',
      topic: 'gauss-applications',
      title: 'A line, a sheet and a shell',
      words: 'line: E = λ/2πε₀r; sheet: E = σ/2ε₀; shell: E = 0 inside and kQ/r² outside',
      tokens: [{ kind: 'ref', id: 'appField' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'λ/2πε₀r, σ/2ε₀ or kQ/r²' }],
      reading: 'Pick a Gaussian surface that matches the symmetry: a cylinder round the line, a box or cylinder through the sheet, a sphere round the shell. Then E is the same all over it and Gauss’s theorem gives E at once.',
      assumptions: ['An infinitely long line and an infinitely wide sheet', 'A thin shell of radius 10 cm'],
    },
    {
      id: 'deflection',
      topic: 'beyond',
      title: 'A charge across a uniform field (Entrance)',
      words: 'sideways shift = qEx² ÷ 2mv₀²',
      tokens: [{ kind: 'ref', id: 'exitDeflection' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'qEx²' }, { kind: 'op', value: '/' }, { kind: 'text', value: '2mv₀²' }],
      reading: 'Along the plates nothing pushes it, so x = v₀t. Across them it accelerates at qE/m, so y = ½(qE/m)t². Put t = x/v₀ and the path is a parabola: a projectile with qE/m in place of g.',
      assumptions: ['A uniform field between the plates and none outside', 'Gravity neglected'],
    },
  ],
  simulation: {
    model: 'efield',
    params: { source: 'line', particle: 'electron' },
    playLabel: 'Fire the charge',
  },
  visualization: {
    renderer: 'efield',
    hint: 'Set the charges and move P. Switch views for the dipole in a field, flux, Gauss’s theorem and the line, sheet and shell.',
    layers: [
      { id: 'charges', label: 'Charges' },
      { id: 'forces', label: 'Forces' },
      { id: 'lines', label: 'Field lines' },
      { id: 'arrows', label: 'Field arrows', optional: true },
      { id: 'probe', label: 'Field at P' },
      { id: 'dipole', label: 'Dipole in a field' },
      { id: 'flux', label: 'Flat surface' },
      { id: 'gauss', label: 'Gaussian sphere' },
      { id: 'sources', label: 'Line, sheet, shell' },
      { id: 'plates', label: 'Plates (Entrance)' },
      { id: 'labels', label: 'Numbers', optional: true },
    ],
  },
  modes: [
    { id: 'forces', label: 'Forces', description: 'Coulomb’s law and the sum of forces', layers: ['charges', 'forces', 'labels'], graphs: [], equations: ['coulomb', 'superposition', 'quantisation'] },
    { id: 'field', label: 'Field', description: 'Field lines of two charges, and a dipole', layers: ['charges', 'lines', 'probe', 'labels'], graphs: [], equations: ['point-field', 'dipole-field'] },
    { id: 'dipole', label: 'Dipole', description: 'A dipole turned in a uniform field', layers: ['dipole', 'labels'], graphs: [], equations: ['dipole-torque'] },
    { id: 'flux', label: 'Flux', description: 'Field through a flat surface', layers: ['flux', 'labels'], graphs: [], equations: ['flux'] },
    { id: 'gauss', label: 'Gauss', description: 'The flux out of a closed surface', layers: ['charges', 'gauss', 'labels'], graphs: [], equations: ['gauss'] },
    { id: 'sources', label: 'Line, sheet, shell', description: 'Gauss’s theorem at work', layers: ['sources', 'labels'], graphs: [], equations: ['gauss-fields'] },
    { id: 'plates', label: 'Plates (Entrance)', description: 'Entrance extra: a charge fired across a field', layers: ['plates', 'labels'], graphs: [], equations: ['deflection'] },
  ],
  defaultMode: 'forces',
  graphs: [],
  activities: {
    observe: [
      { id: 'attract', prompt: 'Make q₁ and q₂ attract each other.', hint: 'Give them opposite signs.', condition: is('interaction', -1) },
      {
        id: 'no-field',
        prompt: 'With both q₁ and q₂ charged, find a point P where their fields cancel.',
        hint: 'Try two equal charges of the same sign, and look between them.',
        condition: { type: 'all', conditions: [is('noField', 1), { type: 'compare', quantity: 'q1', op: 'neq', value: 0 }, { type: 'compare', quantity: 'q2', op: 'neq', value: 0 }, is('tooClose', 0)] },
      },
      { id: 'biggest-twist', prompt: 'Turn the dipole to where the torque on it is largest.', hint: 'Watch the torque as θ grows from 0° to 180°.', condition: { type: 'all', conditions: [{ type: 'compare', quantity: 'torque', op: 'gt', value: 0 }, { type: 'compareQuantities', left: 'torque', op: 'eq', right: 'maxTorque', tolerance: 1e-12 }] } },
      {
        id: 'zero-flux',
        prompt: 'In Gauss, make the flux out of the sphere zero while it still holds charges.',
        hint: 'Make the charges inside add up to zero.',
        condition: { type: 'all', conditions: [is('gaussFlux', 0), { type: 'compare', quantity: 'enclosedCount', op: 'gt', value: 1 }, is('onSphere', 0)] },
      },
      { id: 'inside-shell', prompt: 'Find a point where a charged shell has no field at all.', hint: 'Choose the shell and move the point.', condition: { type: 'all', conditions: [is('source', 2), is('insideShell', 1)] } },
    ],
    predict: [
      {
        id: 'twice-as-far',
        question: '+2 µC and −3 µC, 10 cm apart, are moved to 20 cm apart. What happens to the force between them?',
        variable: 'sep',
        from: 10,
        to: 20,
        quantity: 'force12',
        options: ['increase', 'decrease', 'same'],
        mode: 'forces',
        given: { q1: 2, q2: -3 },
        explanation: 'It falls to a quarter, from 5.40 N to 1.35 N: twice the distance, a quarter of the force.',
      },
      {
        id: 'bigger-sphere',
        question: 'A Gaussian sphere round +2 µC grows from 4 cm to 8 cm, with the −2 µC charge still outside. What happens to the flux out of it?',
        variable: 'gaussR',
        from: 4,
        to: 8,
        quantity: 'gaussFlux',
        options: ['increase', 'decrease', 'same'],
        mode: 'gauss',
        given: { q1: 2, q2: -2, q3: 0, sep: 10 },
        explanation: 'It stays 2.26 × 10⁵ N m²/C. On the bigger sphere the field of +2 µC is a quarter as strong, but there is four times the area; the −2 µC outside sends as much flux in as out.',
      },
      {
        id: 'sheet-distance',
        question: 'A large flat sheet carries 1 µC/m². You move from 10 cm to 20 cm away from it. What happens to its field?',
        variable: 'dist',
        from: 10,
        to: 20,
        quantity: 'appField',
        options: ['increase', 'decrease', 'same'],
        mode: 'sources',
        given: { source: 'sheet', amount: 1 },
        explanation: 'It stays 5.65 × 10⁴ N/C: an infinite sheet’s field is σ/2ε₀ at every distance.',
      },
      {
        id: 'turn-dipole',
        question: 'A dipole of 1 µC charges, 2 cm long, sits in 5 × 10⁴ N/C at 30° to the field. It is turned to 90°. What happens to the torque?',
        variable: 'theta',
        from: 30,
        to: 90,
        quantity: 'torque',
        options: ['increase', 'decrease', 'same'],
        mode: 'dipole',
        given: { dipoleCharge: 1, dipoleLength: 2, fieldE: 50000 },
        explanation: 'It doubles, from 5.0 × 10⁻⁴ N m to 1.0 × 10⁻³ N m: τ = pE sin θ, and sin 90° is twice sin 30°.',
      },
    ],
    experiment: {
      title: 'Twisting a dipole',
      instructions: 'With q = 1 µC, 2a = 2 cm and E = 50 000 N/C, record the torque at 0°, 30°, 60°, 90°, 120° and 180°.',
      columns: ['theta', 'torque'],
      minRows: 5,
      discovery: {
        question: 'How does the torque depend on the angle θ?',
        choices: [
          { id: 'sine', label: 'It follows sin θ: zero at 0° and 180°, largest at 90°', correct: true },
          { id: 'cosine', label: 'It follows cos θ: largest at 0°', correct: false },
          { id: 'linear', label: 'It grows steadily with θ', correct: false },
          { id: 'constant', label: 'It is the same at every angle', correct: false },
        ],
        reveals: 'dipole-torque',
        insight: 'τ = pE sin θ. Lined up with the field, or exactly against it, the two forces pull along the dipole and cannot turn it.',
      },
    },
    explain: [
      { id: 'coulomb', title: 'Coulomb’s law', body: 'q₁ and q₂ {{interaction}}, with a force of {{force12}} on each. q₁ is {{electrons12}} × 10¹² electrons’ worth of charge.', when: { type: 'mode', is: 'forces' } },
      {
        id: 'superposition',
        title: 'Adding forces',
        body: 'The forces of q₁ and q₂ on q₃ add as vectors to {{netForce}}, at {{netAngle}} from the +x direction.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'forces' }, is('noNetForce', 0), is('tooClose', 0)] },
      },
      {
        id: 'field',
        title: 'The field at P',
        body: 'The field at P is {{field}}, pointing at {{fieldAngle}} from the +x direction: that many newtons on each coulomb of a small test charge placed there.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'field' }, is('noField', 0), is('tooClose', 0), is('isDipole', 0)] },
      },
      {
        id: 'dipole-field',
        title: 'The field of a dipole',
        body: 'q₁ and q₂ form a dipole of moment {{pairMoment}} C m. At P its field is {{field}}, and the cosine of the angle between that field and p is {{fieldAlongP}}: +1 means along p (on the axis), −1 against p (on the equatorial line).',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'field' }, is('isDipole', 1), is('noField', 0), is('tooClose', 0)] },
      },
      { id: 'dipole', title: 'The dipole', body: 'p = {{dipoleP}} C m. Each end feels {{forceEach}}, but the net force is {{dipoleNetForce}}: only a torque of {{torque}} N m, out of a largest possible {{maxTorque}} N m.', when: { type: 'mode', is: 'dipole' } },
      // Examiner (rulings-2-phy12-01 R2-08): A cos θ and the flux can be negative, and the Gaussian sphere's flux changes
      // when it grows past a charge, so these two cards say so instead of "passes through −50 cm²" or "however big it is".
      { id: 'flux', title: 'Flux', body: 'Here A cos θ = {{projectedArea}}, so the flux EA cos θ is {{flux}} N m²/C. Both turn negative when the field goes in through the back of the surface.', when: { type: 'mode', is: 'flux' } },
      { id: 'gauss', title: 'Gauss’s theorem', body: 'The sphere holds {{qEnclosed}} in all, so the net flux out of it is {{gaussFlux}} N m²/C. Resize it: the flux changes only when a charge crosses the surface.', when: { type: 'all', conditions: [{ type: 'mode', is: 'gauss' }, is('onSphere', 0)] } },
      {
        id: 'sources',
        title: 'Line, sheet',
        body: 'At this distance the field is {{appField}}.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'sources' }, { type: 'not', condition: is('source', 2) }] },
      },
      {
        id: 'shell',
        title: 'Thin shell',
        body: 'At this distance from the centre the shell’s field is {{appField}}. Inside the shell? {{insideShell}}.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'sources' }, is('source', 2), { type: 'not', condition: is('dist', 10) }] },
      },
      { id: 'plates', title: 'Between the plates (Entrance)', body: 'Accelerating at {{accel}} across the field, it leaves {{exitDeflection}} off its line.', when: { type: 'all', conditions: [{ type: 'mode', is: 'plates' }, is('hitsPlate', 0)] } },
    ],
    challenges: [
      {
        id: 'balance',
        title: 'Balance point',
        prompt: 'With q₁ = 1 µC and q₂ = 4 µC, 30 cm apart, find a place for q₃ where it feels no net force.',
        goal: { type: 'all', conditions: [{ type: 'compare', quantity: 'netForce', op: 'lt', value: 0.02 }, is('tooClose', 0)] },
        hint: 'Between the two, nearer the smaller charge: 1/x² = 4/(30 − x)².',
        success: '10 cm from q₁ and 20 cm from q₂, at x = −5 cm. The 4 µC charge is twice as far away, and 4/2² = 1.',
        controls: ['px', 'py'],
        given: { q1: 1, q2: 4, q3: 1, sep: 30 },
        mode: 'forces',
      },
      {
        id: 'half-flux',
        title: 'Half the flux',
        prompt: 'A 200 cm² surface sits in a field of 20 000 N/C. Tilt it so that the flux through it is 200 N m²/C, half its face-on value.',
        goal: { type: 'compare', quantity: 'flux', op: 'eq', value: 200, tolerance: 0.5 },
        hint: 'cos θ = 1/2.',
        success: 'θ = 60° between the normal and the field: Φ = EA cos 60° = 400 × 0.5.',
        controls: ['tilt'],
        given: { area: 200, fieldE: 20000 },
        mode: 'flux',
      },
      {
        id: 'shell-distance',
        title: 'Where the shell’s field is 4.5 × 10⁵ N/C',
        prompt: 'A thin shell of radius 10 cm carries 2 µC. Find the distance from its centre where its field is 4.5 × 10⁵ N/C.',
        goal: { type: 'all', conditions: [is('source', 2), { type: 'compare', quantity: 'appField', op: 'eq', value: 450000, tolerance: 1000 }] },
        hint: 'Outside the shell E = kQ/r², as if all the charge were at the centre.',
        success: 'r = 20 cm: 9 × 10⁹ × 2 × 10⁻⁶ ÷ 0.2² = 4.5 × 10⁵ N/C.',
        controls: ['dist'],
        given: { source: 'shell', amount: 2 },
        mode: 'sources',
      },
    ],
  },
  watch: [
    { narration: 'Two charges, +2 µC and −3 µC, 10 cm apart. They attract, each with $F = \\dfrac{k|q_1q_2|}{r^2} = \\dfrac{9\\times10^{9}\\times6\\times10^{-12}}{0.01} = 5.4$ N.', set: { q1: 2, q2: -3, sep: 10 }, mode: 'forces' },
    { narration: 'Now +1 µC, +1 µC and +1 µC: q₁ and q₂ 20 cm apart, q₃ 10 cm above their midpoint. Each pushes q₃ with 0.45 N; the sideways parts cancel and the upward parts add: 0.64 N straight up.', set: { q1: 1, q2: 1, q3: 1, sep: 20, px: 0, py: 10 } },
    { narration: 'Make q₁ = −1 µC and q₂ = +1 µC, 2 cm apart: a dipole with p = 2 × 10⁻⁸ C m pointing to the right. At P, 10 cm above its centre on the equatorial line, the field is about 1.77 × 10⁵ N/C, pointing against p.', set: { q1: -1, q2: 1, q3: 0, sep: 2, px: 0, py: 10 }, mode: 'field' },
    { narration: 'Move P to the axis, 10 cm to the right of the centre. The field is about 3.67 × 10⁵ N/C, now along p: roughly twice the equatorial value, as 2kp/r³ against kp/r³ says.', set: { px: 10, py: 0 } },
    { narration: 'A dipole of ±1 µC, 2 cm long, in a uniform field of 5 × 10⁴ N/C at 30°. Each end feels 0.05 N, in opposite directions, so the net force is 0; the couple gives $\\tau = pE\\sin\\theta = 5\\times10^{-4}$ N m.', set: { dipoleCharge: 1, dipoleLength: 2, fieldE: 50000, theta: 30 }, mode: 'dipole' },
    { narration: 'A 100 cm² surface in the same field, its normal at 60° to E. Only half the field goes through it: $\\Phi = EA\\cos\\theta = 5\\times10^{4}\\times0.01\\times0.5 = 250$ N m²/C.', set: { area: 100, tilt: 60 }, mode: 'flux' },
    { narration: 'A Gaussian sphere of radius 4 cm round +2 µC, with −2 µC outside. The flux out of it is $q/\\varepsilon_0 = 2.26\\times10^{5}$ N m²/C, whatever its size, as long as the −2 µC stays outside.', set: { q1: 2, q2: -2, q3: 0, sep: 10, gaussR: 4 }, mode: 'gauss' },
    { narration: 'A long straight line with 1 µC on each metre. Gauss’s theorem with a cylinder round it gives $E = \\lambda/2\\pi\\varepsilon_0r \\approx 1.80\\times10^{5}$ N/C at 10 cm.', set: { source: 'line', amount: 1, dist: 10 }, mode: 'sources' },
    { narration: 'A thin shell of radius 10 cm carrying 2 µC. At 5 cm from its centre, inside it, the field is exactly 0: a Gaussian sphere there encloses no charge.', set: { source: 'shell', amount: 2, dist: 5 } },
    { narration: 'At 20 cm from the centre, outside, the shell acts as a point charge at its centre: $E = kQ/r^2 = 4.5\\times10^{5}$ N/C.', set: { dist: 20 } },
  ],
  examForm: [
    { title: 'Values', md: 'Dipole: $q = 1\\ \\mu$C, $2a = 2$ cm, in $E = 5\\times10^{4}$ N/C at $\\theta = 30^\\circ$.' },
    { title: 'Moment', md: '$p = q\\times2a = 10^{-6}\\times0.02 = 2\\times10^{-8}$ C m' },
    { title: 'Torque', md: '$\\tau = pE\\sin\\theta = 2\\times10^{-8}\\times5\\times10^{4}\\times0.5 = 5\\times10^{-4}$ N m, turning p towards E; the net force is zero.' },
  ],
};

export const labs: LabSpec[] = [lab];
