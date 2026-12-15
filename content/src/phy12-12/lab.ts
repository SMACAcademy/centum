import type { LabSpec } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * The XII-12 Discover lab on the `hydrogen` model (adapted from Lumen's Bohr-atom lessons, re-checked against the
 * 2026-27 text and rewritten for Centum). It keeps to hydrogen and to the CBSE part of the chapter: the energy levels,
 * the photon from a jump (hν = Eᵢ − E_f), the orbits growing as n², and the line spectrum seen qualitatively. The
 * model's He⁺ and Li²⁺, its wavenumber and its series-limit readouts are left out (Entrance only), and the landing level
 * stops at n = 3, the three series the reprint’s figure names.
 *
 * Numbers: the model's levels are the reprint's Eₙ = −13.6/n² eV, so the readouts and the diagram read −13.6, −3.40
 * and −1.51 eV to 3 significant figures, as the reprint prints them; `visualization.options.figures` gives the renderer
 * the readouts' figures (rulings-2-phy12-12 R2-06). No activity checks a wavelength or a frequency as a number: line
 * spectra are qualitative for CBSE, and the spectrum strip draws no series-limit marker (`seriesLimit: false`, R2-07).
 * Every readout has a value for every jump the controls allow, so no `unavailable` rule is needed.
 */

type Variable = LabSpec['variables'][number];
type Quantity = LabSpec['quantities'][number];
type Condition = NonNullable<LabSpec['activities']['explain'][number]['when']>;
type Color = NonNullable<Variable['color']>;

const level = (id: 'upper' | 'lower', symbol: string, name: string, meaning: string, min: number, max: number, color: Color): Variable => ({
  id,
  symbol,
  name,
  meaning,
  binding: { kind: 'state', key: id },
  control: { type: 'range', unit: '1', min, max, step: 1 },
  group: 'primary',
  color,
});

const quantity = (id: string, symbol: string, name: string, meaning: string, unit: Quantity['unit'], format: Quantity['format'], color: Color, extra: Pick<Partial<Quantity>, 'headline' | 'highlight'> = {}): Quantity => ({
  id,
  symbol,
  name,
  meaning,
  result: id,
  format,
  ...(unit ? { unit } : {}),
  color,
  ...extra,
});

/** Energies read to 3 significant figures, as the reprint prints them; the renderer is given the same figures. */
const ENERGY_FIGURES = 3;
const sig3: Quantity['format'] = { kind: 'sig', figures: ENERGY_FIGURES };
const num = (digits: number): Quantity['format'] => ({ kind: 'number', digits });
const is = (quantity: string, value: number): Condition => ({ type: 'compare', quantity, op: 'eq', value });

const atomLab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.atom`,
  title: 'The Bohr atom: levels, jumps and lines',
  conceptIds: ['line-spectra', 'bohr-postulates', 'bohr-orbits', 'bohr-energy', 'energy-levels'],
  variables: [
    level('upper', 'n₂', 'Starting level', 'The level the electron starts in, before it jumps down.', 2, 6, 'point'),
    level('lower', 'n₁', 'Landing level', 'The level the electron falls to. The jumps that land on one level form one series of lines.', 1, 3, 'tangent'),
  ],
  quantities: [
    quantity('energyUpper', 'E₂', 'Energy of the starting level', 'The total energy of the electron in the starting level: −13.6/n² eV.', 'eV', sig3, 'point', { headline: true, highlight: 'levels' }),
    quantity('energyLower', 'E₁', 'Energy of the landing level', 'The total energy of the electron in the landing level.', 'eV', sig3, 'tangent', { headline: true, highlight: 'levels' }),
    quantity('photonEnergy', 'hν', 'Photon energy', 'The energy of the one photon the jump gives out: the difference between the two levels.', 'eV', sig3, 'sine', { headline: true, highlight: 'transition' }),
    quantity('wavelength', 'λ', 'Wavelength of the line', 'Where the photon’s line sits in the spectrum, in nanometres: a bigger jump gives a shorter wavelength.', 'nm', num(0), 'sine', { highlight: 'spectrum' }),
    quantity('frequency', 'ν', 'Frequency of the line', 'The photon’s frequency, in terahertz: the photon energy divided by h.', 'THz', num(0), 'sine'),
    quantity('series', 'series', 'Series', 'The family of lines this jump belongs to, named by the landing level.', undefined, { kind: 'label', labels: { '1': 'Lyman (lands on n = 1)', '2': 'Balmer (lands on n = 2)', '3': 'Paschen (lands on n = 3)' } }, 'reference', { highlight: 'series' }),
    quantity('region', 'region', 'Region of the spectrum', 'Where the line falls: ultraviolet, visible or infrared.', undefined, { kind: 'label', labels: { '0': 'ultraviolet', '1': 'visible', '2': 'infrared' } }, 'reference', { highlight: 'spectrum' }),
    quantity('radiusUpper', 'r₂', 'Radius of the starting orbit', 'Bohr’s orbit radius for the starting level, in picometres: n² times about 53 pm.', 'pm', num(0), 'point', { highlight: 'atom' }),
    quantity('radiusLower', 'r₁', 'Radius of the landing orbit', 'The orbit radius for the landing level, in picometres.', 'pm', num(0), 'tangent', { highlight: 'atom' }),
    quantity('radiusRatio', 'r₂/r₁', 'Ratio of the two radii', 'How many times larger the starting orbit is than the landing orbit: (n₂/n₁)².', undefined, num(2), 'reference', { highlight: 'atom' }),
    quantity('speedLower', 'v₁', 'Speed in the landing orbit', 'The electron’s speed in the landing orbit, in km/s: about 2200 km/s divided by n.', 'km/s', num(0), 'tangent', { highlight: 'atom' }),
    quantity('ionisationFromLower', 'E_free', 'Energy to free the electron from the landing level', '0 minus the landing level’s energy: what it takes to pull the electron out to rest far away.', 'eV', sig3, 'reference'),
    quantity('ionisationEnergy', 'E_ion', 'Ionisation energy of hydrogen', 'The energy to free the electron from the ground state, n = 1.', 'eV', sig3, 'reference'),
  ],
  equations: [
    {
      id: 'photon-energy',
      topic: 'energy-levels',
      title: 'The photon from a jump',
      words: 'photon energy = energy of the starting level − energy of the landing level',
      tokens: [{ kind: 'ref', id: 'photonEnergy' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'energyUpper' }, { kind: 'op', value: '−' }, { kind: 'ref', id: 'energyLower' }],
      reading: 'One jump gives one photon, carrying exactly the difference between the two levels (Bohr’s third postulate).',
      assumptions: ['The atom is at rest; the photon carries all the energy'],
      discoverable: true,
    },
    {
      id: 'bohr-energy',
      topic: 'bohr-energy',
      title: 'Energy of the nth level',
      words: 'energy of level n = −13.6 eV ÷ n²',
      tokens: [{ kind: 'ref', id: 'energyUpper' }, { kind: 'op', value: '=' }, { kind: 'text', value: '−13.6 eV' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'upper', power: 2 }],
      reading: 'The levels are negative, because the electron is bound, and crowd up towards 0 as n grows.',
      assumptions: ['Hydrogen, one electron', 'Energy zero with the electron at rest far away'],
      discoverable: true,
    },
    {
      id: 'radius',
      topic: 'bohr-orbits',
      title: 'Radius of the nth orbit',
      words: 'radius of orbit n = n² × Bohr radius',
      tokens: [{ kind: 'ref', id: 'radiusUpper' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'upper', power: 2 }, { kind: 'op', value: '·' }, { kind: 'text', value: 'r₁' }],
      reading: 'From the Coulomb pull and mvr = nh/2π: the second orbit is 4 times the first, the third 9 times.',
      assumptions: ['r₁ ≈ 53 pm = 5.3 × 10⁻¹¹ m'],
    },
  ],
  simulation: { model: 'hydrogen', params: { species: 'H' }, playLabel: 'Let the electron jump' },
  visualization: {
    renderer: 'hydrogen',
    hint: 'Choose the level the electron starts in and the level it falls to, and watch the photon it gives out.',
    layers: [
      { id: 'levels', label: 'Energy levels' },
      { id: 'transition', label: 'The jump' },
      { id: 'series', label: 'The other jumps to the same level', optional: true },
      { id: 'atom', label: 'Orbits to scale' },
      { id: 'spectrum', label: 'Spectrum' },
      { id: 'labels', label: 'Numbers', optional: true },
    ],
    // The renderer prints energies and wavelengths to the readouts' figures, and draws no series limit (Entrance only).
    options: { figures: ENERGY_FIGURES, seriesLimit: false },
  },
  modes: [
    { id: 'levels', label: 'Energy levels', description: 'The level diagram and the jump between two levels', layers: ['levels', 'transition', 'series', 'labels'], graphs: [], equations: ['photon-energy', 'bohr-energy'] },
    { id: 'atom', label: 'Orbits', description: 'The orbits to scale, and the photon leaving', layers: ['levels', 'transition', 'atom', 'labels'], graphs: [], equations: ['radius', 'photon-energy'] },
    { id: 'spectrum', label: 'Line spectrum', description: 'Where each jump’s line falls in the spectrum', layers: ['levels', 'transition', 'series', 'spectrum', 'labels'], graphs: [], equations: ['photon-energy'] },
  ],
  defaultMode: 'levels',
  graphs: [],
  activities: {
    observe: [
      { id: 'see-it', prompt: 'Find a jump whose line you could see: one in the visible part of the spectrum.', hint: 'Try landing on n = 2.', condition: is('region', 1) },
      { id: 'ultraviolet', prompt: 'Make the electron land on the ground state. In which part of the spectrum are these lines?', hint: 'Set the landing level to n = 1.', condition: { type: 'all', conditions: [is('series', 1), is('region', 0)] } },
      { id: 'infrared', prompt: 'Find a jump whose photon is infrared.', hint: 'Small jumps between high levels carry little energy.', condition: is('region', 2) },
      { id: 'big-photon', prompt: 'Find a jump that gives a photon of more than 12 eV.', hint: 'Start high and land on the ground state.', condition: { type: 'compare', quantity: 'photonEnergy', op: 'gt', value: 12 } },
    ],
    predict: [
      {
        id: 'higher-start',
        question: 'The electron lands on n = 2. The starting level is raised from n = 3 to n = 5. What happens to the photon energy?',
        variable: 'upper',
        from: 3,
        to: 5,
        quantity: 'photonEnergy',
        options: ['increase', 'decrease', 'same'],
        mode: 'levels',
        given: { lower: 2 },
        explanation: 'It rises from about 1.89 eV to 2.86 eV: the electron falls through a bigger gap, so the photon carries more energy and its line moves towards the blue.',
      },
      {
        id: 'level-energy',
        question: 'The starting level is raised from n = 2 to n = 6, landing on n = 1. What happens to the energy of the starting level?',
        variable: 'upper',
        from: 2,
        to: 6,
        quantity: 'energyUpper',
        options: ['increase', 'decrease', 'same'],
        mode: 'levels',
        given: { lower: 1 },
        explanation: 'It increases, from about −3.4 eV to about −0.38 eV: higher levels are less negative, closer to 0, because the electron is less tightly bound.',
      },
      {
        id: 'higher-landing',
        question: 'The electron starts in n = 5. The landing level is raised from n = 1 to n = 3. What happens to the photon energy?',
        variable: 'lower',
        from: 1,
        to: 3,
        quantity: 'photonEnergy',
        options: ['increase', 'decrease', 'same'],
        mode: 'spectrum',
        given: { upper: 5 },
        explanation: 'It falls from about 13.1 eV to 0.97 eV: the levels crowd together higher up, so the gap is far smaller, and the line moves from the ultraviolet to the infrared.',
      },
    ],
    experiment: {
      title: 'How the energy of a level depends on n',
      instructions: 'Keep the landing level at n = 1. Record the starting level n and its energy for n = 2 to 6.',
      columns: ['upper', 'energyUpper', 'radiusUpper'],
      minRows: 5,
      discovery: {
        question: 'How does the energy of level n depend on n?',
        choices: [
          { id: 'inverse-square', label: 'E = −13.6/n² eV: four times smaller in size at n = 2, nine times at n = 3', correct: true },
          { id: 'inverse', label: 'E = −13.6/n eV', correct: false },
          { id: 'even', label: 'The levels are evenly spaced', correct: false },
          { id: 'square', label: 'E grows more negative as n²', correct: false },
        ],
        reveals: 'bohr-energy',
        insight: 'n² times |Eₙ| is the same, about 13.6 eV, for every level; and the radius column grows as n², so the energy falls in size as 1/r.',
      },
    },
    explain: [
      {
        id: 'levels-card',
        title: 'Levels and the photon',
        body: 'The electron starts at {{energyUpper}} and lands at {{energyLower}}. The photon carries the difference, {{photonEnergy}}: one jump, one photon, hν = Eᵢ − E_f. This jump belongs to the {{series}} series and falls in the {{region}}.',
      },
      {
        id: 'orbits-card',
        title: 'Orbits',
        body: 'The starting orbit has radius {{radiusUpper}} and the landing orbit {{radiusLower}}: {{radiusRatio}} times as large, (n₂/n₁)². In the landing orbit the electron moves at {{speedLower}}; lower orbits are faster.',
        when: { type: 'mode', is: 'atom' },
      },
      {
        id: 'binding-card',
        title: 'Bound electrons',
        body: 'All the levels are negative: the electron is bound. Freeing it from the landing level takes {{ionisationFromLower}}, and from the ground state {{ionisationEnergy}}, the ionisation energy. In the exam take Eₙ = −13.6/n² eV.',
      },
    ],
    challenges: [
      {
        id: 'first-excitation',
        title: 'The smallest step up from the ground state',
        prompt: 'Find the jump whose photon has the same energy a ground-state atom must absorb to reach its first excited state (about 10.2 eV).',
        goal: { type: 'compare', quantity: 'photonEnergy', op: 'eq', value: 10.2, tolerance: 0.05 },
        hint: 'The first excited state is n = 2.',
        success: 'The jump from n = 2 to n = 1: the same 10.2 eV gap, in reverse.',
        controls: ['upper', 'lower'],
        given: { upper: 4, lower: 2 },
        mode: 'levels',
      },
      {
        id: 'smallest-photon',
        title: 'The least energetic photon',
        prompt: 'Find the jump, among those this lab allows, that gives the photon of least energy (less than 0.7 eV).',
        goal: { type: 'compare', quantity: 'photonEnergy', op: 'lt', value: 0.7 },
        hint: 'High levels are crowded together: choose two neighbouring levels as high up as the landing level allows.',
        success: 'From n = 4 to n = 3: about 0.66 eV, an infrared Paschen line.',
        controls: ['upper', 'lower'],
        given: { upper: 3, lower: 1 },
        mode: 'spectrum',
      },
    ],
  },
  watch: [
    { narration: 'A hydrogen atom: one electron bound to one proton. Its allowed levels are drawn as lines, n = 1 at the bottom.', set: { upper: 3, lower: 2 }, mode: 'levels' },
    { narration: 'The levels are negative, because the electron is bound: the ground state, n = 1, is about −13.6 eV, and they crowd up towards 0.', set: {} },
    { narration: 'The electron falls from n = 3 to n = 2 and gives out one photon of about 1.89 eV: hν = Eᵢ − E_f.', set: {} },
    { narration: 'Start higher, at n = 5: a bigger drop, a more energetic photon, and a line nearer the blue end.', set: { upper: 5 } },
    { narration: 'Land on n = 1 instead: the photon now carries about 13.1 eV, in the ultraviolet.', set: { lower: 1 }, mode: 'spectrum' },
    { narration: 'Land on n = 3: from n = 5 the photon is under 1 eV, in the infrared. Each landing level gives its own family of lines.', set: { lower: 3 } },
    { narration: 'The orbits to scale: the radius grows as n², so n = 2 is 4 times n = 1 and n = 3 is 9 times.', set: { upper: 3, lower: 1 }, mode: 'atom' },
    { narration: 'A gas holds many atoms making every possible jump at once, so its spectrum shows all these lines together: hydrogen’s fingerprint.', set: { upper: 6, lower: 2 }, mode: 'spectrum' },
  ],
  examForm: [
    { title: 'Formula', md: '$h\\nu = E_i - E_f$, with $E_n = -\\dfrac{13.6}{n^2}\\,\\text{eV}$' },
    { title: 'Substitution', md: '$E_3 = -\\dfrac{13.6}{9} = -1.51\\,\\text{eV}$, $E_2 = -\\dfrac{13.6}{4} = -3.40\\,\\text{eV}$' },
    { title: 'Answer', md: '$h\\nu = -1.51 - (-3.40) = 1.89\\,\\text{eV} = 3.02\\times10^{-19}\\,\\text{J}$' },
  ],
};

export const labs: LabSpec[] = [atomLab];
