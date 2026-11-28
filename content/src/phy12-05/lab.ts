import type { LabSpec } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * The Discover lab for XII-5 on the `magmatter` model (adapted from Lumen's magnetism-and-matter concept@2f04f77 and
 * re-checked against the 2026-27 reprint). The reprint has no section on the Earth's magnetism or on hysteresis, so
 * the lab drops the model's earth, loop and compare layers and their variables (place, dip circle, core, cycle). It
 * also leaves out the swinging needle's period, which needs a moment of inertia from an earlier edition: the torque
 * view has no labels layer, because the renderer's caption there prints that period. The model's susceptibilities,
 * Curie temperatures and solenoid are illustrative data: the lab shows them, but no question quotes them, and no text
 * here prints them. Every prediction is measured by the model and every challenge is checked reachable
 * (content.test.ts).
 */

type Variable = LabSpec['variables'][number];
type Quantity = LabSpec['quantities'][number];
type Color = NonNullable<Variable['color']>;
type Unit = 'cm' | 'mT' | 'A' | 'K' | 'rad' | '1';

const DEG = Math.PI / 180;

const range = (id: string, binding: Variable['binding'], symbol: string, name: string, meaning: string, unit: Unit, min: number, max: number, step: number, color: Color, extra: { presets?: number[]; dial?: boolean; group?: Variable['group'] } = {}): Variable => ({
  id,
  symbol,
  name,
  meaning,
  binding,
  control: { type: 'range', unit, min, max, step, ...(extra.presets ? { presets: extra.presets } : {}), ...(extra.dial ? { dial: true } : {}) },
  group: extra.group ?? 'primary',
  color,
});
const state = (key: string) => ({ kind: 'state' as const, key });
const param = (key: string) => ({ kind: 'param' as const, key });

const sig = (id: string, result: string, symbol: string, name: string, meaning: string, figures: number, color: Color, extra: Partial<Quantity> = {}): Quantity => ({
  id,
  symbol,
  name,
  meaning,
  result,
  format: { kind: 'sig', figures },
  color,
  ...extra,
});
const num = (id: string, result: string, symbol: string, name: string, meaning: string, digits: number, color: Color, extra: Partial<Quantity> = {}): Quantity => ({
  id,
  symbol,
  name,
  meaning,
  result,
  format: { kind: 'number', digits },
  color,
  ...extra,
});
const label = (id: string, result: string, symbol: string, name: string, meaning: string, labels: Record<string, string>, color: Color, extra: Partial<Quantity> = {}): Quantity => ({
  id,
  symbol,
  name,
  meaning,
  result,
  format: { kind: 'label', labels },
  color,
  ...extra,
});

/** A ferromagnet with no current: the model then shows its initial susceptibility, since M/H is 0/0 there. */
const NO_FIELD_FERRO = { type: 'all' as const, conditions: [{ type: 'compare' as const, quantity: 'kind', op: 'eq' as const, value: 2 }, { type: 'compare' as const, quantity: 'current', op: 'eq' as const, value: 0 }] };

const lab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.magnets`,
  title: 'Bar magnets, closed field lines and magnetic materials',
  conceptIds: ['bar-magnet', 'field-lines', 'equivalent-solenoid', 'dipole-field', 'dipole-in-field', 'gauss-magnetism', 'magnetisation', 'intensity-susceptibility', 'materials', 'ferromagnetism', 'temperature'],
  variables: [
    {
      id: 'probe',
      symbol: 'probe',
      name: 'Where the probe is',
      meaning: 'On the magnet’s axis (the line through its poles) or on its equator (the perpendicular bisector of its length).',
      binding: param('probe'),
      control: {
        type: 'choice',
        options: [
          { value: 'axis', label: 'On the axis' },
          { value: 'equator', label: 'On the equator' },
        ],
      },
      group: 'primary',
      color: 'angle',
    },
    range('moment', param('moment'), 'm', 'Magnetic moment m (A m²)', 'How strong the magnet is, pointing from its S pole to its N pole.', '1', 0.05, 2, 0.05, 'angle', { presets: [0.5, 1, 2] }),
    range('r', state('r'), 'r', 'Distance from the magnet’s centre', 'Where the field is measured. The short-magnet results need r to be much larger than the magnet.', 'cm', 10, 50, 1, 'neutral'),
    range('field', param('field'), 'B', 'Uniform field', 'The steady field the magnet is placed in.', 'mT', 1, 300, 1, 'sine', { presets: [20, 50, 100, 200] }),
    range('theta', state('theta'), 'θ', 'Angle between m and B', '0 lines the magnet up with the field; 180° points it the wrong way round.', 'rad', 0, Math.PI, DEG, 'angle', { presets: [0, 30 * DEG, 90 * DEG, Math.PI], dial: true, group: 'motion' }),
    {
      id: 'material',
      symbol: 'sample',
      name: 'Sample',
      meaning: 'The material inside the solenoid.',
      binding: param('material'),
      control: {
        type: 'choice',
        options: [
          { value: 'bismuth', label: 'Bismuth' },
          { value: 'copper', label: 'Copper' },
          { value: 'silver', label: 'Silver' },
          { value: 'aluminium', label: 'Aluminium' },
          { value: 'oxygen', label: 'Oxygen gas' },
          { value: 'nickel', label: 'Nickel' },
          { value: 'iron', label: 'Iron' },
        ],
      },
      group: 'primary',
      color: 'neutral',
    },
    range('current', param('current'), 'I', 'Current in the solenoid', 'The current in the windings round the sample; it sets H = nI.', 'A', 0, 2, 0.05, 'sine'),
    range('temperature', param('temperature'), 'T', 'Temperature of the sample', 'Heat jostles the atomic magnets out of line.', 'K', 100, 1500, 10, 'secant', { presets: [200, 300, 600, 1200] }),
  ],
  quantities: [
    num('distance', 'r', 'r', 'Distance', 'From the magnet’s centre to the probe.', 0, 'neutral', { unit: 'cm' }),
    sig('fieldHere', 'bProbe', 'B', 'The magnet’s field at the probe', 'On the axis or the equator, as chosen.', 3, 'tangent', { unit: 'uT', highlight: 'dipole', headline: true }),
    sig('fieldAxis', 'bAxis', 'B_axial', 'Field on the axis at this distance', '(μ₀/4π)·2m/r³, pointing along m.', 3, 'tangent', { unit: 'uT' }),
    sig('fieldEquator', 'bEquator', 'B_equatorial', 'Field on the equator at this distance', '(μ₀/4π)·m/r³, pointing against m.', 3, 'tangent', { unit: 'uT' }),
    num('ratio', 'ratio', 'axial ÷ equatorial', 'How many times stronger on the axis', 'The same at every distance.', 2, 'neutral'),
    label('direction', 'along', 'direction', 'Which way the field points at the probe', 'Compared with the magnet’s moment m.', { '-1': 'against m', '1': 'along m' }, 'tangent'),
    num('netFlux', 'netFlux', 'Φ_net', 'Net flux out of a closed surface', 'Every field line that leaves the surface comes back in: Gauss’s law for magnetism.', 0, 'angle', { unit: 'Wb', highlight: 'gauss' }),
    { id: 'angle', symbol: 'θ', name: 'Angle between m and B', meaning: 'As set on the dial.', result: 'theta', format: { kind: 'angle' }, color: 'angle' },
    sig('torque', 'torque', 'τ', 'Torque on the magnet', 'mB sin θ, turning m towards B.', 3, 'tangent', { unit: 'N m', highlight: 'torque', headline: true }),
    num('torqueShare', 'torqueRatio', 'τ ÷ mB', 'Torque as a share of its largest value', 'sin θ: largest at right angles to the field.', 3, 'tangent'),
    sig('energy', 'energy', 'U', 'Potential energy', '−mB cos θ: least when lined up with the field, greatest when against it.', 3, 'curve', { unit: 'J' }),
    sig('work', 'work', 'W', 'Work to turn it here from θ = 0', 'mB(1 − cos θ): the rise in its energy.', 3, 'curve', { unit: 'J' }),
    label('balance', 'equilibrium', 'balance', 'Kind of equilibrium', 'No torque acts at θ = 0 or 180°; only one of them is stable.', { '0': 'not in equilibrium', '1': 'stable (at or within 2° of θ = 0)', '2': 'unstable (at or within 2° of θ = 180°)' }, 'neutral'),
    num('intensity', 'hField', 'H', 'Magnetic intensity H (A m⁻¹)', 'nI: set by the current in the solenoid alone, whatever is inside.', 0, 'sine', { highlight: 'material' }),
    sig('chi', 'chi', 'χ', 'Susceptibility', 'M ÷ H: negative for a diamagnet, small and positive for a paramagnet, huge for a ferromagnet.', 3, 'angle', { headline: true, unavailable: [{ when: NO_FIELD_FERRO, text: 'undefined: no current, so H = 0' }] }),
    sig('relativePermeability', 'muR', 'μ_r', 'Relative permeability', '1 + χ.', 7, 'angle', { unavailable: [{ when: NO_FIELD_FERRO, text: 'undefined: no current, so H = 0' }] }),
    sig('magnetisation', 'magnetisation', 'M', 'Magnetisation M (A m⁻¹)', 'Magnetic moment per unit volume of the sample.', 3, 'angle'),
    sig('fieldInside', 'bInside', 'B', 'Field inside the sample', 'μ₀(H + M).', 3, 'tangent', { unit: 'T' }),
    label('kind', 'kind', 'behaves as', 'Kind of magnetic material, at this temperature', 'Sorted by how it responds to the field.', { '0': 'diamagnetic', '1': 'paramagnetic', '2': 'ferromagnetic' }, 'neutral', { headline: true }),
    {
      id: 'curie',
      symbol: 'T_c',
      name: 'Curie temperature',
      meaning: 'Above it a ferromagnet becomes paramagnetic.',
      result: 'curieTemp',
      format: { kind: 'integer' },
      unit: 'K',
      color: 'secant',
      unavailable: [{ when: { type: 'compare', quantity: 'hasCurie', op: 'eq', value: 0 }, text: 'none: not a ferromagnet' }],
    },
    label('pull', 'pull', 'in a non-uniform field', 'Which way it moves in a non-uniform field', 'Diamagnets move towards a weaker field; the others towards a stronger one.', { '-1': 'pushed towards the weaker field', '1': 'pulled towards the stronger field' }, 'neutral'),
  ],
  equations: [
    {
      id: 'axis-field',
      topic: 'dipole-field',
      title: 'Field on the axis',
      words: 'field on the axis = (μ₀/4π) × 2m ÷ r³',
      tokens: [{ kind: 'ref', id: 'fieldAxis' }, { kind: 'op', value: '=' }, { kind: 'text', value: '(μ₀/4π)' }, { kind: 'op', value: '·' }, { kind: 'text', value: '2m/r³' }],
      reading: 'Like the axial field of an electric dipole, with m in place of p. Double the distance and the field falls to one eighth.',
      assumptions: ['A short magnet: r much larger than its length', 'μ₀/4π = 10⁻⁷ T m A⁻¹'],
      discoverable: true,
    },
    {
      id: 'equator-field',
      topic: 'dipole-field',
      title: 'Field on the equator',
      words: 'field on the equator = (μ₀/4π) × m ÷ r³, against m',
      tokens: [{ kind: 'ref', id: 'fieldEquator' }, { kind: 'op', value: '=' }, { kind: 'text', value: '(μ₀/4π)' }, { kind: 'op', value: '·' }, { kind: 'text', value: 'm/r³' }],
      reading: 'Half the axial field at the same distance, and pointing the other way: from the N end towards the S end.',
      assumptions: ['A short magnet: r much larger than its length'],
    },
    {
      id: 'axis-twice',
      topic: 'dipole-field',
      title: 'Axis against equator',
      words: 'field on the axis = 2 × field on the equator, at the same distance',
      tokens: [{ kind: 'ref', id: 'fieldAxis' }, { kind: 'op', value: '=' }, { kind: 'text', value: '2' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'fieldEquator' }],
      reading: 'At the same distance a short magnet’s field on its axis is twice that on its equator.',
      assumptions: ['A short magnet'],
    },
    {
      id: 'gauss-magnetism',
      topic: 'gauss-magnetism',
      title: 'Gauss’s law for magnetism',
      words: 'net magnetic flux out of any closed surface = 0',
      tokens: [{ kind: 'text', value: '∑ B·ΔS' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'netFlux' }],
      reading: 'There are no magnetic monopoles, so field lines never start or end: every line that leaves a closed surface comes back in.',
      assumptions: ['Holds for every closed surface'],
    },
    {
      id: 'torque-on-magnet',
      topic: 'dipole-in-field',
      title: 'Torque in a uniform field',
      words: 'torque = m × B × sin θ',
      tokens: [{ kind: 'ref', id: 'torque' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'mB sin θ' }],
      reading: 'τ = m × B turns the magnet towards the field. A uniform field gives no net force, only this torque.',
      assumptions: ['A uniform field'],
    },
    {
      id: 'dipole-energy',
      topic: 'dipole-in-field',
      title: 'Energy in a uniform field',
      words: 'energy = −m × B × cos θ',
      tokens: [{ kind: 'ref', id: 'energy' }, { kind: 'op', value: '=' }, { kind: 'text', value: '−mB cos θ' }],
      reading: 'Least, −mB, lined up with the field (stable); greatest, +mB, pointing against it (unstable).',
      assumptions: ['Zero of energy at θ = 90°'],
      discoverable: true,
    },
    {
      id: 'work-turning',
      topic: 'dipole-in-field',
      title: 'Work to turn the magnet',
      words: 'work from θ = 0 = m × B × (1 − cos θ)',
      tokens: [{ kind: 'ref', id: 'work' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'mB(1 − cos θ)' }],
      reading: 'The rise in energy from the stable position: mB at 90°, 2mB at 180°.',
      assumptions: ['Turned slowly, so no kinetic energy is given'],
    },
    {
      id: 'b-h-m',
      topic: 'intensity-susceptibility',
      title: 'B, H and M',
      words: 'field inside = μ₀ × (H + M)',
      tokens: [{ kind: 'ref', id: 'fieldInside' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'μ₀' }, { kind: 'op', value: '·' }, { kind: 'text', value: '(H + M)' }],
      reading: 'H comes from the current in the windings; M is what the material adds. (H and χ are in the reprint but not in the CBSE 2026-27 theory syllabus.)',
      assumptions: ['A long solenoid filled with the material'],
    },
    {
      id: 'susceptibility',
      topic: 'intensity-susceptibility',
      title: 'Susceptibility',
      words: 'magnetisation = susceptibility × H',
      tokens: [{ kind: 'ref', id: 'magnetisation' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'chi' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'intensity' }],
      reading: 'χ says how strongly the material answers the applied H. For a ferromagnet χ itself falls as the material saturates.',
      assumptions: ['Linear for dia- and paramagnets'],
    },
    {
      id: 'permeability',
      topic: 'intensity-susceptibility',
      title: 'Relative permeability',
      words: 'relative permeability = 1 + susceptibility',
      tokens: [{ kind: 'ref', id: 'relativePermeability' }, { kind: 'op', value: '=' }, { kind: 'text', value: '1' }, { kind: 'op', value: '+' }, { kind: 'ref', id: 'chi' }],
      reading: 'μ_r is a little below 1 for a diamagnet, a little above 1 for a paramagnet, and far above 1 for a ferromagnet: hundreds to thousands here, less as it saturates.',
      assumptions: [],
    },
    {
      id: 'curie-law',
      topic: 'temperature',
      title: 'Curie’s law',
      words: 'susceptibility = C ÷ T',
      tokens: [{ kind: 'ref', id: 'chi' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'C' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'temperature' }],
      reading: 'Heat jostles the atomic moments of a paramagnet out of line, so χ falls as T rises. (The formula is an entrance extra; the reprint describes the effect.)',
      assumptions: ['A paramagnet whose atoms carry their own moments, like oxygen; aluminium’s χ here hardly changes with T'],
    },
  ],
  simulation: {
    model: 'magmatter',
    params: { probe: 'axis', material: 'iron', moment: 1, field: 50, current: 1, temperature: 300 },
    playLabel: 'Let it swing',
  },
  visualization: {
    renderer: 'magmatter',
    hint: 'Dipole: move the probe. Torque: turn the magnet and let it swing. Materials: change the sample, the current and the temperature.',
    layers: [
      { id: 'dipole', label: 'Bar magnet and field lines' },
      { id: 'gauss', label: 'Closed surface', optional: true },
      { id: 'torque', label: 'Magnet in a uniform field' },
      { id: 'material', label: 'Sample in a solenoid' },
      { id: 'labels', label: 'Numbers', optional: true },
    ],
  },
  modes: [
    { id: 'dipole', label: 'Dipole', description: 'A bar magnet’s field on its axis and its equator, and a closed surface', layers: ['dipole', 'gauss', 'labels'], graphs: [], equations: ['axis-field', 'equator-field', 'axis-twice', 'gauss-magnetism'] },
    { id: 'torque', label: 'Torque', description: 'A magnet in a uniform field', layers: ['torque'], graphs: [], equations: ['torque-on-magnet', 'dipole-energy', 'work-turning'] },
    { id: 'materials', label: 'Materials', description: 'Dia-, para- and ferromagnets, cold and hot', layers: ['material', 'labels'], graphs: [], equations: ['b-h-m', 'susceptibility', 'permeability', 'curie-law'] },
  ],
  defaultMode: 'dipole',
  graphs: [],
  activities: {
    observe: [
      { id: 'strong-spot', prompt: 'In Dipole, find a spot where the magnet’s field is stronger than 100 µT.', hint: 'Bring the probe closer, on the axis.', condition: { type: 'compare', quantity: 'bProbe', op: 'gt', value: 100 } },
      { id: 'stable', prompt: 'In Torque, line the magnet up with the field so that its energy is as low as it can be.', condition: { type: 'compare', quantity: 'equilibrium', op: 'eq', value: 1 } },
      { id: 'unstable', prompt: 'In Torque, find the other position where no torque acts.', hint: 'Turn the magnet right round.', condition: { type: 'compare', quantity: 'equilibrium', op: 'eq', value: 2 } },
      { id: 'pushed-out', prompt: 'In Materials, choose a sample that a magnet would push towards a weaker field.', hint: 'Look for a negative χ.', condition: { type: 'compare', quantity: 'pull', op: 'eq', value: -1 } },
      {
        id: 'iron-hot',
        prompt: 'In Materials, heat iron until it is no longer ferromagnetic.',
        hint: 'Keep raising the temperature and watch “behaves as”.',
        condition: { type: 'all', conditions: [{ type: 'compare', quantity: 'material', op: 'eq', value: 6 }, { type: 'compare', quantity: 'kind', op: 'eq', value: 1 }] },
      },
    ],
    predict: [
      {
        id: 'double-r',
        question: 'A probe on the axis of a 0.5 A m² magnet moves from 15 cm to 30 cm away. What happens to the field there?',
        variable: 'r',
        from: 15,
        to: 30,
        quantity: 'bProbe',
        options: ['increase', 'decrease', 'same'],
        mode: 'dipole',
        given: { probe: 'axis', moment: 0.5 },
        explanation: 'It falls from about 29.6 µT to 3.70 µT, one eighth: far from a short magnet the field goes as 1/r³.',
      },
      {
        id: 'turn-round',
        question: 'A 0.8 A m² magnet in a 50 mT field is turned from θ = 0 to θ = 180°. What happens to its potential energy?',
        variable: 'theta',
        from: 0,
        to: Math.PI,
        quantity: 'energy',
        options: ['increase', 'decrease', 'same'],
        mode: 'torque',
        given: { moment: 0.8, field: 50 },
        explanation: 'It rises from −mB = −0.04 J to +mB = +0.04 J. Lined up is the lowest energy; turned right round is the highest, so the turn takes 0.08 J of work.',
      },
      {
        id: 'warm-oxygen',
        question: 'Oxygen gas in the solenoid is warmed from 200 K to 400 K. What happens to its susceptibility?',
        variable: 'temperature',
        from: 200,
        to: 400,
        quantity: 'chi',
        options: ['increase', 'decrease', 'same'],
        mode: 'materials',
        given: { material: 'oxygen', current: 1 },
        explanation: 'It halves: oxygen’s molecules carry their own moments, and the hotter the gas, the harder the field finds it to line them up (χ ∝ 1/T, Curie’s law).',
      },
    ],
    experiment: {
      title: 'How the field falls off',
      instructions: 'With m = 1 A m² and the probe on the axis, record B at r = 10, 15, 20, 30 and 40 cm. Then put the probe on the equator and repeat a few.',
      columns: ['distance', 'fieldHere', 'fieldEquator'],
      minRows: 4,
      discovery: {
        question: 'Double the distance from the magnet. What happens to its field?',
        choices: [
          { id: 'eighth', label: 'It falls to one eighth', correct: true },
          { id: 'quarter', label: 'It falls to a quarter', correct: false },
          { id: 'half', label: 'It halves', correct: false },
          { id: 'same', label: 'It stays the same', correct: false },
        ],
        reveals: 'axis-field',
        insight: 'B ∝ 1/r³, like an electric dipole’s far field, and at every distance the axial field is twice the equatorial one.',
      },
    },
    explain: [
      {
        id: 'dipole',
        title: 'The dipole’s field',
        body: 'At {{distance}} from the centre the field is {{fieldAxis}} on the axis and {{fieldEquator}} on the equator: {{ratio}} times as strong on the axis, at every distance. At the probe it points {{direction}}. The dashed closed surface round the N pole has a net flux of {{netFlux}}: every line that leaves it comes back in.',
        when: { type: 'mode', is: 'dipole' },
      },
      {
        id: 'turning',
        title: 'Turning the magnet',
        body: 'At θ = {{angle}} the torque mB sin θ is {{torque}}, {{torqueShare}} of its largest value, and it turns m towards B. The energy −mB cos θ is {{energy}}; turning the magnet slowly here from θ = 0 takes {{work}}. A uniform field gives no net force.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'torque' }, { type: 'compare', quantity: 'torqueRatio', op: 'gt', value: 0.001 }] },
      },
      {
        id: 'balanced',
        title: 'No torque',
        body: 'Here m lies along or against B, so no torque acts. Kind of equilibrium: {{balance}}; energy {{energy}}. The energy is least at θ = 0 and greatest at θ = 180°, so only θ = 0 is stable.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'torque' }, { type: 'compare', quantity: 'torqueRatio', op: 'lt', value: 0.001 }] },
      },
      {
        id: 'ferro',
        title: 'Inside a ferromagnet',
        body: 'Here H = nI = {{intensity}} A m⁻¹. The sample is {{kind}}: its domains line up with H, so its magnetisation M = {{magnetisation}} A m⁻¹ is far larger than H, and the field inside is {{fieldInside}}. Heated above its Curie temperature, {{curie}}, it would become paramagnetic.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'materials' }, { type: 'compare', quantity: 'kind', op: 'eq', value: 2 }, { type: 'compare', quantity: 'current', op: 'gt', value: 0 }] },
      },
      {
        id: 'weak',
        title: 'Inside a weak magnetic material',
        body: 'Here H = nI = {{intensity}} A m⁻¹. The sample is {{kind}}, with χ = {{chi}}: its magnetisation M = {{magnetisation}} A m⁻¹ is tiny beside H, so the field inside, {{fieldInside}}, is almost what the windings alone give. In a non-uniform field it would be {{pull}}.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'materials' }, { type: 'compare', quantity: 'kind', op: 'lt', value: 2 }, { type: 'compare', quantity: 'hasCurie', op: 'eq', value: 0 }, { type: 'compare', quantity: 'current', op: 'gt', value: 0 }] },
      },
      {
        id: 'hot-ferro',
        title: 'A ferromagnet above its Curie temperature',
        body: 'Here H = nI = {{intensity}} A m⁻¹. Above its Curie temperature, {{curie}}, the sample’s domains have broken up: it is now {{kind}}, with χ = {{chi}}, far less than below that temperature, and M = {{magnetisation}} A m⁻¹. In a non-uniform field it would be {{pull}}. Cool it below {{curie}} and it is ferromagnetic again.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'materials' }, { type: 'compare', quantity: 'kind', op: 'eq', value: 1 }, { type: 'compare', quantity: 'hasCurie', op: 'eq', value: 1 }, { type: 'compare', quantity: 'current', op: 'gt', value: 0 }] },
      },
      {
        id: 'off',
        title: 'No current',
        body: 'With no current in the windings H = 0, and this model sample is not magnetised: M = {{magnetisation}} A m⁻¹. (A hard ferromagnet such as alnico would keep some magnetisation; the model leaves that out.) Switch the current on.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'materials' }, { type: 'compare', quantity: 'current', op: 'eq', value: 0 }] },
      },
    ],
    challenges: [
      {
        id: 'half-torque',
        title: 'Half the turning effect',
        prompt: 'Turn the magnet so that the torque on it is exactly half its largest value.',
        goal: { type: 'compare', quantity: 'torqueRatio', op: 'eq', value: 0.5, tolerance: 0.005 },
        hint: 'τ = mB sin θ, and its largest value is mB.',
        success: 'θ = 30° (or 150°): sin θ = ½. Across the field, at 90°, the torque is largest; along it, at 0° or 180°, it is zero.',
        controls: ['theta'],
        mode: 'torque',
      },
      {
        id: 'equator-25',
        title: 'Find 25 µT',
        prompt: 'On the equator of a 2 A m² magnet, find the place where its field is 25 µT.',
        goal: { type: 'all', conditions: [{ type: 'compare', quantity: 'probe', op: 'eq', value: 1 }, { type: 'compare', quantity: 'bProbe', op: 'eq', value: 25, tolerance: 0.3 }] },
        hint: 'B = (μ₀/4π)m/r³ on the equator, with μ₀/4π = 10⁻⁷ T m A⁻¹: solve for r³.',
        success: 'r = 20 cm: B = 10⁻⁷ × 2/0.008 T = 25 µT, pointing against m. On the axis at the same distance it would be 50 µT.',
        controls: ['r'],
        given: { probe: 'equator', moment: 2 },
        mode: 'dipole',
      },
    ],
  },
  watch: [
    { narration: 'A short bar magnet of moment 1 A m². On its axis, 20 cm from its centre, its field is $\\dfrac{\\mu_0}{4\\pi}\\cdot\\dfrac{2m}{r^3} = 25$ µT, pointing along m, from S to N.', set: { probe: 'axis', moment: 1, r: 20 }, mode: 'dipole' },
    { narration: 'Move the probe to the equator at the same distance: the field halves to 12.5 µT, and it points against m.', set: { probe: 'equator' } },
    { narration: 'Back on the axis at 40 cm, twice as far: the field falls to one eighth, about 3.1 µT. Far from a short magnet B falls as 1/r³.', set: { probe: 'axis', r: 40 } },
    { narration: 'The dashed closed surface round the N pole: as many lines enter it as leave it, so the net flux is zero. That is Gauss’s law for magnetism: there are no magnetic monopoles.', set: {} },
    { narration: 'Now the magnet sits in a uniform field of 50 mT, at 60° to it. The torque turns m towards B; there is no net force in a uniform field.', set: { moment: 1, field: 50, theta: 60 * DEG }, mode: 'torque' },
    { narration: 'At θ = 0 the torque is zero and the energy, −mB, is the least: stable equilibrium. At 180° the torque is zero again but the energy, +mB, is the greatest: unstable.', set: { theta: 0 } },
    { narration: 'Bismuth in the solenoid is magnetised weakly against H, so a magnet pushes it towards a weaker field. That is diamagnetism, present in every substance.', set: { material: 'bismuth', current: 1, temperature: 300 }, mode: 'materials' },
    { narration: 'Aluminium is magnetised weakly along H: paramagnetic. Its atoms carry their own moments, which the field lines up a little.', set: { material: 'aluminium' } },
    { narration: 'Iron’s domains line up with H, so it is magnetised strongly along H: ferromagnetic.', set: { material: 'iron' } },
    { narration: 'Heat the iron far enough and its domains break up: above its Curie temperature it is only paramagnetic.', set: { temperature: 1200 } },
  ],
  examForm: [
    { title: 'State the law', md: 'Gauss’s law for magnetism: the net magnetic flux through any closed surface is zero, $\\sum \\vec B\\cdot\\Delta\\vec S = 0$.' },
    { title: 'Give the reason', md: 'Isolated magnetic poles (monopoles) do not exist, so magnetic field lines are closed loops: every line leaving a closed surface re-enters it.' },
    { title: 'Contrast', md: 'In electrostatics $\\sum \\vec E\\cdot\\Delta\\vec S = q/\\varepsilon_0$, because charges are sources and sinks of E.' },
  ],
};

export const labs: LabSpec[] = [lab];
