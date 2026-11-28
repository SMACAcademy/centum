import type { LabSpec } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * The Discover lab for XII-2 on the `capacitor` model (adapted from Lumen's potential-and-capacitance concept@2f04f77
 * and re-checked line by line against the 2026-27 reprint). Changes from Lumen:
 * - ε₀ is 8.854 × 10⁻¹² F/m (from @centum/facts), so 100 cm² plates 1 mm apart make 88.54 pF;
 * - the dielectric control names no material, since the reprint gives no table of dielectric constants;
 * - the energy stored is shown as a formula (U = ½CV²), with no derivation, as CBSE asks;
 * - the conducting sphere in a steady outside field goes beyond the reprint’s 2.9 (its field outside is
 *   distorted, up to 3E₀ at the poles), so that arrangement and its mode are labelled Entrance and no CBSE activity
 *   uses them; the conductor rule itself (E = 0 inside, V the same throughout) is CBSE and taught in the lesson.
 *
 * The model reports a stand-in value in several places, and each readout names it instead (es-authoring: capacitor
 * stand-ins):
 * - a probe within 0.5 cm of a point charge (tooClose): V and E are read 0.5 cm from it;
 * - inside the conductor (inside = 1) the field is 0 by the conductor rule, not by a measurement;
 * - with the sphere (arrangement 2), V is measured from the plane x = 0, not from infinity;
 * - the pair energy exists only for two charges (arrangement 1);
 * - the energy before sharing and the energy lost exist only when sharing (network 3), when C₃ takes no part.
 */

type Variable = LabSpec['variables'][number];
type Quantity = LabSpec['quantities'][number];
type Color = NonNullable<Variable['color']>;
type Unit = 'nC' | 'cm' | 'cm2' | 'mm' | '1' | 'V' | 'uF';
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

const is = (quantity: string, value: number, op: 'eq' | 'neq' | 'lt' | 'gt' | 'gte' | 'lte' = 'eq'): Condition => ({ type: 'compare', quantity, op, value });
const TOO_CLOSE = { when: is('tooClose', 1), text: 'not shown: P is on a point charge, where V and E are not defined' };
const PLANE = (what: string) => ({ when: is('arrangement', 2), text: `${what}: in this view V is measured from the plane x = 0, not from infinity` });
const NOT_SHARING = { when: is('network', 3, 'neq'), text: 'none: no charge is shared in this network' };
const SHARING = { when: is('network', 3), text: 'none: only C₁ and C₂ share charge' };

const lab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.capacitors`,
  title: 'Potential and capacitors: equipotentials, plates and combinations',
  conceptIds: ['potential', 'point-potential', 'system-potential', 'equipotentials', 'pe-system', 'conductors', 'dielectrics', 'capacitance', 'combinations', 'capacitor-energy'],
  variables: [
    {
      id: 'arrangement',
      symbol: 'source',
      name: 'What makes the field',
      meaning: 'One point charge or two, or (Entrance) a conducting sphere sitting in a steady outside field.',
      binding: { kind: 'param', key: 'arrangement' },
      control: {
        type: 'choice',
        options: [
          { value: 'one', label: 'One charge' },
          { value: 'two', label: 'Two charges' },
          { value: 'shell', label: 'Conducting sphere in a field (Entrance)' },
        ],
      },
      group: 'primary',
      color: 'neutral',
    },
    range('q1', 'q₁', 'Charge q₁ (the sphere’s charge, for the sphere)', 'The first point charge, or the net charge on the conducting sphere.', 'nC', -10, 10, 1, 'cosine'),
    range('q2', 'q₂', 'Charge q₂', 'The second point charge, to the right of the first.', 'nC', -10, 10, 1, 'sine'),
    range('separation', 'r₁₂', 'Distance between the two charges', 'They sit either side of the centre, on the x-axis.', 'cm', 2, 12, 1, 'neutral'),
    range('px', 'x', 'Probe P, across', 'How far right of the centre the probe is.', 'cm', -15, 15, 0.5, 'point', undefined, 'motion'),
    range('py', 'y', 'Probe P, up', 'How far above the centre the probe is.', 'cm', -10, 10, 0.5, 'point', undefined, 'motion'),
    range('area', 'A', 'Plate area', 'The area of each plate.', 'cm2', 20, 400, 10, 'neutral'),
    range('gap', 'd', 'Gap between the plates', 'How far apart the plates are. Play pulls them apart.', 'mm', 0.5, 10, 0.5, 'secant'),
    range('k', 'K', 'Dielectric constant', 'Of the slab filling the gap: 1 for air (vacuum, strictly). Every dielectric has K greater than 1.', '1', 1, 10, 0.5, 'curve', [1, 2, 5]),
    range('voltage', 'V₀', 'Battery voltage', 'The emf of the battery that charges the capacitor, and the combinations.', 'V', 1, 500, 1, 'angle', [6, 12, 100, 200]),
    {
      id: 'battery',
      symbol: 'switch',
      name: 'Battery and the plates',
      meaning: 'Connected, the battery holds V fixed. Disconnected, the charge on the plates has nowhere to go, so Q stays fixed.',
      binding: { kind: 'state', key: 'battery' },
      control: {
        type: 'choice',
        options: [
          { value: 1, label: 'Connected' },
          { value: 0, label: 'Disconnected' },
        ],
      },
      group: 'primary',
      color: 'tangent',
    },
    {
      id: 'network',
      symbol: 'joined',
      name: 'How the capacitors are joined',
      meaning: 'In series, in parallel, C₁ in series with C₂ and C₃ in parallel, or a charged C₁ joined across an uncharged C₂.',
      binding: { kind: 'param', key: 'network' },
      control: {
        type: 'choice',
        options: [
          { value: 'series', label: 'Series' },
          { value: 'parallel', label: 'Parallel' },
          { value: 'mixed', label: 'C₁ then C₂ ∥ C₃' },
          { value: 'share', label: 'Share charge' },
        ],
      },
      group: 'primary',
      color: 'neutral',
    },
    range('c1', 'C₁', 'Capacitor C₁', 'The first capacitor of the combination (the charged one, when sharing).', 'uF', 1, 12, 1, 'sine'),
    range('c2', 'C₂', 'Capacitor C₂', 'The second capacitor (the uncharged one, when sharing).', 'uF', 1, 12, 1, 'sine'),
    range('c3', 'C₃', 'Capacitor C₃', 'The third capacitor (not used when sharing charge).', 'uF', 1, 12, 1, 'sine'),
  ],
  quantities: [
    num('potential', 'potential', 'V_P', 'Potential at P', 'The work per coulomb to bring a small positive charge from far away to P.', 0, 'cosine', { unit: 'V', highlight: 'equipotentials', headline: true, unavailable: [TOO_CLOSE, PLANE('see V from x = 0')] }),
    num('potentialPlane', 'potential', 'V_P (from x = 0)', 'Potential at P, from the plane x = 0 (Entrance)', 'For the sphere in a steady outside field, the potential is measured from the plane through the sphere’s centre.', 0, 'cosine', { unit: 'V', highlight: 'equipotentials', unavailable: [{ when: is('arrangement', 2, 'lt'), text: 'not used: with point charges V is zero far away' }] }),
    num('field', 'field', 'E', 'Field at P', 'How strong the electric field is at the probe.', 2, 'angle', {
      unit: 'kV/m',
      highlight: 'fieldLines',
      headline: true,
      unavailable: [TOO_CLOSE, { when: is('inside', 1), text: '0 by the conductor rule: inside the metal the free charges settle until no field is left (not a measured value)' }],
    }),
    num('distance', 'distance', 'r', 'Distance from q₁ to P', 'From the first charge (or the sphere’s centre) to the probe.', 1, 'neutral', { unit: 'cm', highlight: 'probe' }),
    num('potentialA', 'potentialA', 'V_A', 'Potential at A', 'At the fixed point A, 10 cm left of the centre, where the test charge starts.', 0, 'tangent', { unit: 'V', highlight: 'probe', unavailable: [PLANE('not shown')] }),
    num('work', 'work', 'W_AP', 'Work to carry q₀ = 1 nC from A to P, in µJ', 'Done by an outside agent against the field: q₀(V_P − V_A). The same on every path.', 3, 'tangent', { highlight: 'probe', headline: true, unavailable: [TOO_CLOSE] }),
    num('testEnergy', 'testEnergy', 'q₀V_P', 'Potential energy of q₀ = 1 nC at P, in µJ', 'The work to bring the test charge to P from far away.', 3, 'tangent', { unavailable: [TOO_CLOSE, PLANE('not shown')] }),
    num('pairEnergy', 'pairEnergy', 'U₁₂', 'Potential energy of the two charges, in µJ', 'kq₁q₂/r₁₂: the work to bring them together from far apart. Negative for unlike charges.', 2, 'vector', { headline: true, unavailable: [{ when: is('arrangement', 1, 'neq'), text: 'none: only the two-charge arrangement has a pair' }] }),
    { id: 'inside', symbol: 'inside?', name: 'P is inside the conductor (Entrance view)', meaning: 'Whether the probe is within the conducting sphere.', result: 'inside', format: { kind: 'label', labels: { '0': 'no', '1': 'yes: E = 0 here by the conductor rule' } }, color: 'neutral' },
    num('capacitance', 'capacitance', 'C', 'Capacitance', 'Charge stored per volt: ε₀KA/d.', 1, 'sine', { unit: 'pF', highlight: 'plates', headline: true }),
    num('airCapacitance', 'airCapacitance', 'C₀', 'Capacitance with air in the gap', 'The same plates with no dielectric: ε₀A/d.', 1, 'sine', { unit: 'pF' }),
    num('plateCharge', 'plateCharge', 'Q', 'Charge on the plates', '+Q on one plate, −Q on the other.', 2, 'cosine', { unit: 'nC', highlight: 'plates', headline: true }),
    num('plateVoltage', 'plateVoltage', 'V', 'Voltage across the plates', 'The battery’s voltage while it is connected; Q/C once it is not.', 1, 'angle', { unit: 'V', headline: true }),
    num('plateField', 'plateField', 'E', 'Field between the plates', 'Uniform, pointing from + to −: V/d.', 1, 'angle', { unit: 'kV/m', highlight: 'fieldLines' }),
    num('plateEnergy', 'plateEnergy', 'U', 'Energy stored, in µJ', '½CV² = Q²/2C = ½QV, stored in the field between the plates.', 3, 'vector', { headline: true }),
    { id: 'connected', symbol: 'battery', name: 'Battery', meaning: 'Whether the battery is still connected to the plates.', result: 'connected', format: { kind: 'label', labels: { '0': 'disconnected, so Q is fixed', '1': 'connected, so V is fixed' } }, color: 'tangent' },
    num('ceq', 'ceq', 'C_eq', 'Equivalent capacitance', 'The single capacitor that would take the same charge from the battery; when sharing, C₁ + C₂ joined plate to plate.', 2, 'sine', { unit: 'uF', highlight: 'network', headline: true }),
    num('netCharge', 'netCharge', 'Q', 'Charge drawn from the battery', 'C_eq × V₀. When sharing, the charge C₁ started with.', 1, 'cosine', { unit: 'uC' }),
    num('capQ1', 'capQ1', 'Q₁', 'Charge on C₁', 'On each plate of C₁.', 1, 'cosine', { unit: 'uC' }),
    num('capQ2', 'capQ2', 'Q₂', 'Charge on C₂', 'On each plate of C₂.', 1, 'cosine', { unit: 'uC' }),
    num('capQ3', 'capQ3', 'Q₃', 'Charge on C₃', 'On each plate of C₃.', 1, 'cosine', { unit: 'uC', unavailable: [SHARING] }),
    num('capV1', 'capV1', 'V₁', 'Voltage across C₁', 'Q₁/C₁.', 2, 'angle', { unit: 'V' }),
    num('capV2', 'capV2', 'V₂', 'Voltage across C₂', 'Q₂/C₂.', 2, 'angle', { unit: 'V' }),
    num('capV3', 'capV3', 'V₃', 'Voltage across C₃', 'Q₃/C₃.', 2, 'angle', { unit: 'V', unavailable: [SHARING] }),
    num('netEnergy', 'netEnergy', 'U', 'Energy stored in the combination, in µJ', '½C_eq V₀²; after sharing, what is left.', 1, 'vector', { headline: true }),
    num('energyBefore', 'energyBefore', 'U₀', 'Energy before sharing, in µJ', '½C₁V₀², while C₁ held all the charge.', 1, 'vector', { unavailable: [NOT_SHARING] }),
    num('energyLost', 'energyLost', 'ΔU', 'Energy lost in sharing, in µJ', 'Turned into heat in the wires and radiated away as the charge rushes across.', 1, 'secant', { unavailable: [NOT_SHARING] }),
  ],
  equations: [
    {
      id: 'point-potential',
      topic: 'point-potential',
      title: 'Potential of a point charge',
      words: 'potential = k × charge ÷ distance',
      tokens: [{ kind: 'ref', id: 'potential' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'k' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'q1' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'distance' }],
      reading: 'With k = 9 × 10⁹ N m² C⁻², 10 nC gives 900 V at 10 cm and 1800 V at 5 cm: V falls as 1/r, more gently than the field’s 1/r². With several charges, add their potentials as plain numbers, with their signs.',
      assumptions: ['Zero potential taken far away', 'One charge; for several, V = Σ kqᵢ/rᵢ'],
      discoverable: true,
    },
    {
      id: 'work-potential',
      topic: 'potential',
      title: 'Work and potential difference',
      words: 'work = test charge × (potential at the end − potential at the start)',
      tokens: [{ kind: 'ref', id: 'work' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'q₀ · (' }, { kind: 'ref', id: 'potential' }, { kind: 'op', value: '−' }, { kind: 'ref', id: 'potentialA' }, { kind: 'text', value: ')' }],
      reading: 'The electrostatic force is conservative, so the work an outside agent does carrying q₀ from A to P depends only on A and P, never on the path. One volt is one joule per coulomb.',
      assumptions: ['q₀ moved slowly, with no change in its kinetic energy', 'q₀ small enough not to disturb the charges making the field'],
    },
    {
      id: 'equipotential-work',
      topic: 'equipotentials',
      title: 'Equipotentials',
      words: 'no work is done moving along an equipotential, so the field crosses it at right angles',
      tokens: [{ kind: 'text', value: 'W along an equipotential' }, { kind: 'op', value: '=' }, { kind: 'text', value: '0, so E ⊥ the surface' }],
      reading: 'If the field had a part along the surface, moving that way would take work. Round a point charge the equipotentials are spheres; the field points from high potential to low, with E = −dV/dl along the normal.',
      assumptions: ['Static charges'],
      discoverable: true,
    },
    {
      id: 'pair-energy',
      topic: 'pe-system',
      title: 'Potential energy of two charges',
      words: 'potential energy = k × q₁ × q₂ ÷ distance apart',
      tokens: [{ kind: 'ref', id: 'pairEnergy' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'k' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'q1' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'q2' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'separation' }],
      reading: 'The work to bring the two charges together from far apart. Like charges push back, so it is positive; unlike charges pull, so it is negative. Two +10 nC charges 6 cm apart store 15 µJ.',
      assumptions: ['Zero energy when the charges are far apart'],
    },
    {
      id: 'conductor-field-entrance',
      topic: 'conductors',
      title: 'A conductor in an outside field (Entrance view)',
      words: 'the field inside a conductor is zero, and its potential is the same everywhere',
      tokens: [{ kind: 'text', value: 'E inside' }, { kind: 'op', value: '=' }, { kind: 'text', value: '0, V the same throughout' }],
      reading: 'Free electrons move until nothing pushes them any more: charge gathers on the surface and the field outside meets the surface at right angles. The bending of the outside field round the sphere goes beyond the CBSE text; the rule itself, and electrostatic shielding of a cavity, are CBSE.',
      assumptions: ['Charges at rest (electrostatics)'],
    },
    {
      id: 'parallel-plate',
      topic: 'capacitance',
      title: 'Parallel-plate capacitor',
      words: 'capacitance = ε₀ × K × area ÷ gap',
      tokens: [{ kind: 'ref', id: 'capacitance' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'ε₀' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'k' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'area' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'gap' }],
      reading: 'With ε₀ = 8.854 × 10⁻¹² F/m, 100 cm² plates 1 mm apart make about 88.5 pF. Bigger plates hold more charge per volt; a wider gap holds less; a dielectric filling the gap multiplies C by K.',
      assumptions: ['Plates wide compared with the gap (no fringing)', 'The dielectric fills the whole gap'],
      discoverable: true,
    },
    {
      id: 'charge-voltage',
      topic: 'capacitance',
      title: 'Charge and voltage',
      words: 'charge = capacitance × voltage',
      tokens: [{ kind: 'ref', id: 'plateCharge' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'capacitance' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'plateVoltage' }],
      reading: 'C depends only on the plates, their spacing and the dielectric, not on Q or V. The field between the plates is E = V/d = σ/(ε₀K).',
      assumptions: ['A uniform field between the plates'],
    },
    {
      id: 'dielectric',
      topic: 'dielectrics',
      title: 'A dielectric',
      words: 'capacitance with the dielectric = K × capacitance with air',
      tokens: [{ kind: 'ref', id: 'capacitance' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'k' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'airCapacitance' }],
      reading: 'The field polarises the slab, and the bound charges on its faces cancel part of the field. Battery connected: V stays, so Q and U rise K times. Battery disconnected: Q stays, so V, E and U fall K times.',
      assumptions: ['A linear dielectric filling the gap'],
    },
    {
      id: 'stored-energy',
      topic: 'capacitor-energy',
      title: 'Energy stored (formula only)',
      words: 'energy = ½ × capacitance × voltage²',
      tokens: [{ kind: 'ref', id: 'plateEnergy' }, { kind: 'op', value: '=' }, { kind: 'text', value: '½' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'capacitance' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'plateVoltage', power: 2 }],
      reading: 'U = ½QV = ½CV² = Q²/2C, stored in the field between the plates, ½ε₀E² in every cubic metre of air there. CBSE asks for the formula, not its derivation.',
      assumptions: ['Charged from zero'],
    },
    {
      id: 'series-rule',
      topic: 'combinations',
      title: 'Capacitors in series',
      words: 'one over the total = the sum of one over each',
      tokens: [{ kind: 'text', value: '1/C_eq' }, { kind: 'op', value: '=' }, { kind: 'text', value: '1/C₁' }, { kind: 'op', value: '+' }, { kind: 'text', value: '1/C₂' }, { kind: 'op', value: '+' }, { kind: 'text', value: '1/C₃' }],
      reading: 'In series every capacitor carries the same charge Q, and the voltages add up to the battery’s: V₀ = Q/C₁ + Q/C₂ + Q/C₃. The smallest capacitor takes the biggest share of the voltage, and C_eq is smaller than any of them.',
      assumptions: ['The capacitors start uncharged'],
      discoverable: true,
    },
    {
      id: 'parallel-rule',
      topic: 'combinations',
      title: 'Capacitors in parallel',
      words: 'the total = the sum of each',
      tokens: [{ kind: 'ref', id: 'ceq' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'c1' }, { kind: 'op', value: '+' }, { kind: 'ref', id: 'c2' }, { kind: 'op', value: '+' }, { kind: 'ref', id: 'c3' }],
      reading: 'In parallel every capacitor has the battery’s voltage, and the charges add: Q = C₁V₀ + C₂V₀ + C₃V₀. It is like making the plates bigger.',
      assumptions: ['Ideal wires'],
    },
    {
      id: 'sharing',
      topic: 'capacitor-energy',
      title: 'Sharing charge',
      words: 'common voltage = total charge ÷ total capacitance',
      tokens: [{ kind: 'text', value: 'common V' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'C₁V₀' }, { kind: 'op', value: '/' }, { kind: 'text', value: '(C₁ + C₂)' }],
      reading: 'Joined together, the two capacitors end at one voltage, and the charge is conserved. Energy is not: ½C₁V₀² falls to ½(C₁ + C₂)V², the difference going as heat and radiation while the charge flows.',
      assumptions: ['C₂ starts uncharged', 'Charge is conserved'],
    },
  ],
  simulation: {
    model: 'capacitor',
    params: { arrangement: 'one', network: 'series' },
    playLabel: 'Pull the plates apart',
  },
  visualization: {
    renderer: 'capacitor',
    hint: 'Potential: move the probe P with its sliders. Capacitor: change the plates, the slab and the battery switch. Combinations: choose how they are joined.',
    layers: [
      { id: 'field', label: 'Charges and probe' },
      { id: 'equipotentials', label: 'Equipotentials', optional: true },
      { id: 'fieldLines', label: 'Field lines', optional: true },
      { id: 'probe', label: 'Points A and P' },
      { id: 'plates', label: 'Capacitor' },
      { id: 'network', label: 'Combination' },
      { id: 'labels', label: 'Words', optional: true },
    ],
  },
  modes: [
    { id: 'potential', label: 'Potential', description: 'Point charges, equipotentials and work', layers: ['field', 'equipotentials', 'fieldLines', 'probe', 'labels'], graphs: [], equations: ['point-potential', 'work-potential', 'equipotential-work', 'pair-energy'] },
    { id: 'conductor', label: 'Conductor in a field (Entrance)', description: 'Entrance view: a conducting sphere in a steady outside field', layers: ['field', 'equipotentials', 'fieldLines', 'probe', 'labels'], graphs: [], equations: ['conductor-field-entrance'] },
    { id: 'capacitor', label: 'Capacitor', description: 'Parallel plates, a dielectric, and the battery', layers: ['plates', 'fieldLines', 'equipotentials', 'labels'], graphs: [], equations: ['parallel-plate', 'charge-voltage', 'dielectric', 'stored-energy'] },
    { id: 'combinations', label: 'Combinations', description: 'Series, parallel and sharing charge', layers: ['network', 'labels'], graphs: [], equations: ['series-rule', 'parallel-rule', 'sharing'] },
  ],
  defaultMode: 'potential',
  graphs: [],
  activities: {
    observe: [
      {
        id: 'zero-v',
        prompt: 'With two equal and opposite charges, find a point where V = 0 although the field is not zero.',
        hint: 'Try the line halfway between them.',
        condition: { type: 'all', conditions: [is('arrangement', 1), is('tooClose', 0), { type: 'compare', quantity: 'potential', op: 'eq', value: 0, tolerance: 5 }, is('field', 0.1, 'gt')] },
      },
      {
        id: 'no-work',
        prompt: 'With one charge, move P to a point other than A where carrying q₀ from A to P takes no work.',
        hint: 'Keep P as far from the charge as A is: on the same equipotential.',
        condition: { type: 'all', conditions: [is('arrangement', 0), is('q1', 0, 'neq'), { type: 'compare', quantity: 'work', op: 'eq', value: 0, tolerance: 0.002 }, is('py', 1, 'gt')] },
      },
      {
        id: 'disconnect',
        prompt: 'Disconnect the battery, then slide a dielectric in and watch V fall.',
        hint: 'Set the switch to Disconnected first, then raise K.',
        condition: { type: 'all', conditions: [is('connected', 0), is('dielectric', 2, 'gte')] },
      },
      {
        id: 'series-share',
        prompt: 'In series, make C₁ take the largest share of the battery voltage.',
        hint: 'In series every capacitor has the same charge, so V = Q/C is largest for the smallest C.',
        condition: { type: 'all', conditions: [is('network', 0), { type: 'compareQuantities', left: 'capV1', op: 'gt', right: 'capV2' }, { type: 'compareQuantities', left: 'capV1', op: 'gt', right: 'capV3' }] },
      },
      {
        id: 'shielded',
        prompt: 'Entrance view: put the probe inside the conducting sphere.',
        hint: 'Choose the sphere and bring P within 4 cm of the centre.',
        condition: is('inside', 1),
      },
    ],
    predict: [
      {
        id: 'farther-out',
        question: 'A +10 nC charge, with the probe 5 cm away. The probe moves out to 10 cm. What happens to the potential at P?',
        variable: 'px',
        from: 5,
        to: 10,
        quantity: 'potential',
        options: ['increase', 'decrease', 'same'],
        mode: 'potential',
        given: { arrangement: 'one', q1: 10, py: 0 },
        explanation: 'It halves, from 1800 V to 900 V: V = kq/r falls as 1/r. (The field falls four times, from 36 kV/m to 9 kV/m.)',
      },
      {
        id: 'slab-disconnected',
        question: 'A capacitor charged to 100 V is disconnected from the battery. A slab with K = 5 now fills the gap. What happens to the voltage across the plates?',
        variable: 'k',
        from: 1,
        to: 5,
        quantity: 'plateVoltage',
        options: ['increase', 'decrease', 'same'],
        mode: 'capacitor',
        given: { area: 100, gap: 1, k: 1, voltage: 100, battery: 0 },
        explanation: 'It falls from 100 V to 20 V. The 8.85 nC has nowhere to go, and C is now five times bigger, so V = Q/C is a fifth.',
      },
      {
        id: 'slab-connected',
        question: 'A capacitor stays connected to a 100 V battery. A slab with K = 4 now fills the gap. What happens to the charge on the plates?',
        variable: 'k',
        from: 1,
        to: 4,
        quantity: 'plateCharge',
        options: ['increase', 'decrease', 'same'],
        mode: 'capacitor',
        given: { area: 100, gap: 1, voltage: 100, battery: 1 },
        explanation: 'It rises four times, from 8.85 nC to 35.4 nC: the battery holds V at 100 V while C rises from 88.5 pF to 354 pF.',
      },
      {
        id: 'series-smallest',
        question: 'C₁ = 2 µF, C₂ = 3 µF and C₃ = 6 µF are in series on 100 V. C₃ is changed to 1 µF. What happens to the voltage across C₃?',
        variable: 'c3',
        from: 6,
        to: 1,
        quantity: 'capV3',
        options: ['increase', 'decrease', 'same'],
        mode: 'combinations',
        given: { network: 'series', c1: 2, c2: 3, voltage: 100 },
        explanation: 'It rises from about 16.7 V to about 54.5 V. The series charge falls from 100 µC to 54.5 µC, but C₃ is now the smallest, and V₃ = Q/C₃.',
      },
    ],
    experiment: {
      title: 'What sets the capacitance',
      instructions: 'With air in the gap, record C for plates of 100, 200 and 400 cm² at 1 mm, then for 100 cm² at 2 mm and 4 mm.',
      columns: ['area', 'gap', 'capacitance'],
      minRows: 4,
      discovery: {
        question: 'How does C depend on the plate area A and the gap d?',
        choices: [
          { id: 'a-over-d', label: 'C ∝ A/d: twice the area doubles it, twice the gap halves it', correct: true },
          { id: 'a-times-d', label: 'C ∝ A × d', correct: false },
          { id: 'd-only', label: 'Only the gap matters', correct: false },
          { id: 'voltage', label: 'It depends on the battery voltage', correct: false },
        ],
        reveals: 'parallel-plate',
        insight: 'C = ε₀A/d: 88.5 pF for 100 cm² at 1 mm. A dielectric filling the gap then multiplies it by K.',
      },
    },
    explain: [
      {
        id: 'potential',
        title: 'The potential at P',
        body: 'Here V_P = {{potential}} and the field is {{field}}. Carrying q₀ = 1 nC from A (at {{potentialA}}) to P takes {{work}} µJ, by any path at all: W = q₀(V_P − V_A).',
        when: { type: 'all', conditions: [is('arrangement', 2, 'lt'), is('tooClose', 0)] },
      },
      {
        id: 'too-close',
        title: 'On a charge',
        body: 'P is on a point charge. A point charge’s potential and field grow without limit as you close in, so no value is shown here: move P away.',
        when: is('tooClose', 1),
      },
      {
        id: 'pair',
        title: 'A pair of charges',
        body: 'The two charges store {{pairEnergy}} µJ: positive if they repel, negative if they attract. It is the work needed to bring them in from far apart.',
        when: is('arrangement', 1),
      },
      {
        id: 'conductor',
        title: 'Inside the conductor (Entrance view)',
        body: 'Is P inside the metal? {{inside}}. Inside, the free electrons have settled so that no field is left, and the potential is the same throughout. At P it is {{potentialPlane}}, measured from the plane x = 0.',
        when: is('arrangement', 2),
      },
      {
        id: 'plates',
        title: 'The capacitor',
        body: 'C = {{capacitance}} ({{airCapacitance}} with air). The battery is {{connected}}. The plates hold ±{{plateCharge}} at {{plateVoltage}}, with a uniform field of {{plateField}} between them and {{plateEnergy}} µJ stored.',
        when: { type: 'mode', is: 'capacitor' },
      },
      {
        id: 'combination',
        title: 'The combination',
        body: 'C_eq = {{ceq}} draws {{netCharge}} from the battery and stores {{netEnergy}} µJ. C₁ holds {{capQ1}} at {{capV1}}; C₂ holds {{capQ2}} at {{capV2}}; C₃ holds {{capQ3}} at {{capV3}}.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'combinations' }, is('network', 2, 'lte')] },
      },
      {
        id: 'share',
        title: 'Sharing charge',
        body: 'C₁ was charged to the battery’s voltage, holding {{netCharge}} and {{energyBefore}} µJ. Joined to the uncharged C₂, the charge spreads until both sit at {{capV1}}: C₁ keeps {{capQ1}} and C₂ takes {{capQ2}}. The pair stores {{netEnergy}} µJ, so {{energyLost}} µJ went as heat and radiation while the charge flowed.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'combinations' }, is('network', 3)] },
      },
    ],
    challenges: [
      {
        id: 'hundred-pf',
        title: 'A 100 pF capacitor',
        prompt: 'With air in the gap, make a capacitor of 100 pF.',
        goal: { type: 'all', conditions: [is('dielectric', 1), { type: 'compare', quantity: 'capacitance', op: 'eq', value: 100, tolerance: 1.5 }] },
        hint: 'C = 0.8854 × A/d in pF, with A in cm² and d in mm.',
        success: 'For example 340 cm² at 3 mm: 0.8854 × 340/3 ≈ 100.3 pF.',
        controls: ['area', 'gap'],
        given: { k: 1 },
        mode: 'capacitor',
      },
      {
        id: 'three-microfarad',
        title: 'Three microfarads',
        prompt: 'Using C₁ in series with C₂ ∥ C₃, make C_eq exactly 3 µF.',
        goal: { type: 'all', conditions: [is('network', 2), { type: 'compare', quantity: 'ceq', op: 'eq', value: 3, tolerance: 0.01 }] },
        hint: 'Two equal capacitors in series make half of one.',
        success: 'C₁ = 6 µF with C₂ + C₃ = 6 µF works: two 6 µF in series make 3 µF. So does C₁ = 4 µF with C₂ + C₃ = 12 µF: 4 × 12/16 = 3.',
        controls: ['c1', 'c2', 'c3'],
        given: { network: 'mixed' },
        mode: 'combinations',
      },
      {
        id: 'quarter-voltage',
        title: 'A quarter of the voltage',
        prompt: 'The battery is disconnected from a capacitor at 100 V. Slide in a dielectric that brings the voltage down to 25 V.',
        goal: { type: 'all', conditions: [is('connected', 0), { type: 'compare', quantity: 'plateVoltage', op: 'eq', value: 25, tolerance: 0.5 }] },
        hint: 'With Q fixed, V = Q/(KC₀): K multiplies C and divides V.',
        success: 'K = 4: C becomes four times larger, so V = Q/C falls to a quarter.',
        controls: ['k'],
        given: { area: 100, gap: 1, k: 1, voltage: 100, battery: 0 },
        mode: 'capacitor',
      },
    ],
  },
  watch: [
    { narration: 'A +10 nC point charge, with the probe P 5 cm away. $V = kq/r = 9\\times10^9\\times10^{-8}/0.05 = 1800$ V, and the field is $kq/r^2 = 36$ kV/m.', set: { arrangement: 'one', q1: 10, px: 5, py: 0 }, mode: 'potential' },
    { narration: 'Move P out to 10 cm. The potential halves to 900 V, but the field falls four times, to 9 kV/m: V goes as 1/r and E as 1/r².', set: { px: 10 } },
    { narration: 'Swing P round to the point 10 cm straight above the charge. V is still 900 V: P is on the same equipotential as A, so carrying q₀ from A to P takes no work.', set: { px: 0, py: 10 } },
    { narration: 'Two charges, +10 nC and −10 nC, 6 cm apart, with P on the line halfway between them and 5 cm above it. The two potentials cancel, $V = 0$, yet the field there is not zero. The pair stores $kq_1q_2/r = -15$ µJ.', set: { arrangement: 'two', q2: -10, separation: 6, px: 0, py: 5 } },
    { narration: 'A parallel-plate capacitor: plates of 100 cm², 1 mm apart, with air between, on 100 V. $C = \\varepsilon_0A/d \\approx 88.5$ pF holds 8.85 nC, with a uniform 100 kV/m between the plates.', set: { area: 100, gap: 1, k: 1, voltage: 100, battery: 1 }, mode: 'capacitor' },
    { narration: 'Disconnect the battery. The charge has nowhere to go, so Q stays at 8.85 nC from now on.', set: { battery: 0 } },
    { narration: 'Slide in a slab with K = 5. C rises five times, so $V = Q/C$ falls from 100 V to 20 V, and the energy $Q^2/2C$ falls five times.', set: { k: 5 } },
    { narration: '2 µF, 3 µF and 6 µF in series on 12 V: $1/C = 1/2 + 1/3 + 1/6$, so $C_{eq} = 1$ µF and each holds 12 µC. The smallest takes the most voltage: 6 V, 4 V and 2 V.', set: { network: 'series', c1: 2, c2: 3, c3: 6, voltage: 12 }, mode: 'combinations' },
    { narration: 'A 6 µF capacitor charged to 12 V is joined to an uncharged 3 µF. Its 72 µC spreads over 9 µF, so both end at 8 V. The energy falls from 432 µJ to 288 µJ: 144 µJ goes as heat and radiation.', set: { network: 'share', c1: 6, c2: 3 } },
  ],
  examForm: [
    { title: 'Values', md: 'C₁ = 6 µF in series with C₂ = 2 µF ∥ C₃ = 4 µF, on E = 12 V.' },
    { title: 'Equivalent', md: '$C_{23} = 2 + 4 = 6$ µF, $\\quad C_{eq} = \\dfrac{6\\times6}{6 + 6} = 3$ µF' },
    { title: 'Charges and energy', md: '$Q = C_{eq}E = 36$ µC; $V_1 = 36/6 = 6$ V, $V_{23} = 6$ V, $Q_2 = 12$ µC, $Q_3 = 24$ µC; $U = \\tfrac12C_{eq}E^2 = 216$ µJ.' },
  ],
};

export const labs: LabSpec[] = [lab];
