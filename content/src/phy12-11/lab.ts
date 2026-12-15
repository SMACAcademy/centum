import type { LabSpec } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * The XII-11 Discover lab on the `photoelectric` model (adapted from Lumen's photoelectric lessons, re-checked against
 * the 2026-27 text and rewritten for Centum). It keeps to the CBSE part of the chapter: the photocell and its
 * current, the stopping potential, the V₀–ν line and photons. The model's electron-gun and scattering views are left
 * out, with their controls and readouts: that experiment is in neither the reprint nor the CBSE syllabus.
 *
 * Flags: at `emits = 0` (below the threshold) kMax, stoppingPotential and vMax are stand-in zeros, and at
 * `noElectrons = 1` (below the threshold, or no light) `collected` is too; each has an `unavailable` rule, and no
 * Explain card that fills one of them shows while its flag is set. The photon card and “What this lab simplifies”
 * fill no flagged readout and stay up below the threshold (rulings-2-phy12-11 R2-04). No prediction or challenge leans on how the model's saturation current
 * varies with wavelength at a fixed power (see “What this lab simplifies”).
 */

type Variable = LabSpec['variables'][number];
type Quantity = LabSpec['quantities'][number];
type Condition = NonNullable<LabSpec['activities']['explain'][number]['when']>;
type Color = NonNullable<Variable['color']>;
type Unit = Extract<Variable['control'], { type: 'range' }>['unit'];

const range = (id: string, symbol: string, name: string, meaning: string, unit: Unit, min: number, max: number, step: number, color: Color, presets?: number[]): Variable => ({
  id,
  symbol,
  name,
  meaning,
  binding: { kind: 'state', key: id },
  control: { type: 'range', unit, min, max, step, ...(presets ? { presets } : {}) },
  group: 'primary',
  color,
});

const quantity = (id: string, symbol: string, name: string, meaning: string, unit: Quantity['unit'], format: Quantity['format'], color: Color, extra: Pick<Partial<Quantity>, 'headline' | 'highlight' | 'unavailable'> = {}): Quantity => ({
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

const num = (digits: number): Quantity['format'] => ({ kind: 'number', digits });
const is = (quantity: string, value: number): Condition => ({ type: 'compare', quantity, op: 'eq', value });

const BELOW = { when: is('emits', 0), text: 'no electrons: the photons are below the threshold' };
const DARK = { when: is('noElectrons', 1), text: 'no electrons leave the plate' };
/** Electrons are leaving the plate: neither flag is set. */
const EMITTING: Condition[] = [is('emits', 1), is('noElectrons', 0)];
const emittingIn = (mode?: string): Condition => ({ type: 'all', conditions: [...EMITTING, ...(mode ? [{ type: 'mode' as const, is: mode }] : [])] });

const photoelectricLab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.photoelectric`,
  title: 'Light on a metal: the photoelectric effect',
  conceptIds: ['photoelectric-observations', 'photocurrent', 'frequency-effect', 'einstein-equation', 'stopping-line', 'photon'],
  variables: [
    {
      id: 'metal',
      symbol: 'metal',
      name: 'Emitter metal',
      meaning: 'The metal of the emitter plate. The work functions are this lab’s values; real surfaces vary with their condition.',
      binding: { kind: 'param', key: 'metal' },
      control: {
        type: 'choice',
        options: [
          { value: 'cs', label: 'Caesium (2.14 eV in this lab)' },
          { value: 'k', label: 'Potassium (2.30 eV)' },
          { value: 'na', label: 'Sodium (2.75 eV)' },
          { value: 'ca', label: 'Calcium (3.20 eV)' },
          { value: 'cu', label: 'Copper (4.65 eV)' },
          { value: 'pt', label: 'Platinum (5.65 eV)' },
        ],
      },
      group: 'primary',
      color: 'neutral',
    },
    range('wavelength', 'λ', 'Wavelength', 'The wavelength of the light: ultraviolet below about 400 nm, red near 700 nm.', 'nm', 150, 750, 1, 'sine', [250, 400, 550]),
    range('frequency', 'ν', 'Frequency', 'c/λ, tied to the wavelength: move either one.', 'THz', 400, 2000, 1, 'sine'),
    range('power', 'P', 'Light power (mW)', 'The power of the light falling on the emitter, in milliwatts: how many photons arrive each second.', '1', 0, 2, 0.05, 'cosine', [0.5, 1, 2]),
    range('collector', 'V', 'Collector potential', 'The potential of the collector relative to the emitter: positive collects electrons, negative turns them back.', 'V', -8, 4, 0.05, 'tangent', [0, -1, 2]),
  ],
  quantities: [
    quantity('workFunction', 'φ₀', 'Work function', 'The least energy that frees an electron from this metal (this lab’s value).', 'eV', num(2), 'reference'),
    quantity('photonEnergy', 'hν', 'Photon energy', 'The energy of one photon of this light: hc/λ, about 1240/λ eV with λ in nm.', 'eV', num(2), 'sine', { headline: true, highlight: 'beam' }),
    quantity('thresholdWavelength', 'λ₀', 'Threshold wavelength', 'hc/φ₀: light of longer wavelength frees no electrons from this metal.', 'nm', num(0), 'reference'),
    quantity('thresholdFrequency', 'ν₀', 'Threshold frequency', 'φ₀/h: light below this frequency frees no electrons.', 'THz', num(0), 'reference', { highlight: 'vnu' }),
    quantity('kMax', 'K_max', 'Largest kinetic energy', 'hν − φ₀: the energy of the fastest electrons, from the very surface.', 'eV', num(2), 'tangent', { headline: true, unavailable: [BELOW, DARK] }),
    quantity('stoppingPotential', 'V₀', 'Stopping potential', 'The retarding potential that just stops the fastest electrons: eV₀ = K_max.', 'V', num(2), 'tangent', { headline: true, highlight: 'iv', unavailable: [BELOW, DARK] }),
    quantity('vMax', 'v_max', 'Largest speed', 'The speed of the fastest electrons: ½mₑv² = K_max.', 'km/s', num(0), 'tangent', { unavailable: [BELOW, DARK] }),
    quantity('photonFlux', 'N', 'Photons a second (× 10¹⁵)', 'P/hν: how many photons reach the emitter each second, in units of 10¹⁵.', undefined, num(2), 'cosine', { highlight: 'beam' }),
    quantity('saturationCurrent', 'I_sat', 'Saturation current', 'The current when every freed electron is collected; this lab frees one electron for every 100 photons.', 'uA', num(3), 'curve', { highlight: 'iv' }),
    quantity('current', 'I', 'Photocurrent', 'The current the microammeter reads at this collector potential.', 'uA', num(3), 'curve', { headline: true, highlight: 'iv' }),
    quantity('collected', 'I/I_sat', 'Fraction collected', 'How much of the saturation current reaches the collector: 1 when it is positive, 0 at −V₀ and beyond.', undefined, num(2), 'curve', { unavailable: [DARK] }),
    quantity('hOverE', 'h/e', 'Slope of V₀ against ν (× 10⁻¹⁵ V s)', 'h/e, the same for every metal, in units of 10⁻¹⁵ V s.', undefined, num(2), 'reference', { highlight: 'vnu' }),
    quantity('photonMomentum', 'p', 'Photon momentum (× 10⁻²⁷ kg m/s)', 'h/λ, in units of 10⁻²⁷ kg m/s.', undefined, num(2), 'sine'),
  ],
  equations: [
    {
      id: 'photon-energy',
      topic: 'photon',
      title: 'Energy of a photon',
      words: 'photon energy = Planck’s constant × frequency',
      tokens: [{ kind: 'ref', id: 'photonEnergy' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'h' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'frequency' }],
      reading: 'Light gives up its energy in photons of hν each. Brighter light brings more photons each second, never bigger ones.',
      assumptions: ['h = 6.63 × 10⁻³⁴ J s', '1 eV = 1.6 × 10⁻¹⁹ J'],
    },
    {
      id: 'einstein',
      topic: 'einstein-equation',
      title: 'Einstein’s photoelectric equation',
      words: 'largest kinetic energy = photon energy − work function',
      tokens: [{ kind: 'ref', id: 'kMax' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'photonEnergy' }, { kind: 'op', value: '−' }, { kind: 'ref', id: 'workFunction' }],
      reading: 'One photon frees one electron. The work function is spent first; what is left is the kinetic energy of the fastest electrons. If hν is less than φ₀, no electron leaves at all.',
      assumptions: ['One photon is absorbed by one electron'],
      discoverable: true,
    },
    {
      id: 'stopping',
      topic: 'photocurrent',
      title: 'Stopping potential',
      words: 'charge × stopping potential = largest kinetic energy',
      tokens: [{ kind: 'text', value: 'e' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'stoppingPotential' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'kMax' }],
      reading: 'A collector at −V₀ takes eV₀ of energy from each electron, just enough to turn back the fastest ones; the current falls to zero.',
      assumptions: ['The fastest electrons head straight for the collector'],
    },
    {
      id: 'millikan',
      topic: 'stopping-line',
      title: 'The V₀–ν line',
      words: 'stopping potential = (h/e) × frequency − work function ÷ e',
      tokens: [{ kind: 'ref', id: 'stoppingPotential' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'hOverE' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'frequency' }, { kind: 'op', value: '−' }, { kind: 'ref', id: 'workFunction' }, { kind: 'op', value: '/' }, { kind: 'text', value: 'e' }],
      reading: 'V₀ rises in a straight line with ν. The slope h/e is the same for every metal; the line meets the frequency axis at the threshold ν₀ = φ₀/h.',
      assumptions: ['Above the threshold frequency'],
      discoverable: true,
    },
    {
      id: 'threshold',
      topic: 'einstein-equation',
      title: 'Threshold',
      words: 'threshold wavelength = hc ÷ work function',
      tokens: [{ kind: 'ref', id: 'thresholdWavelength' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'hc' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'workFunction' }],
      reading: 'At the threshold one photon carries exactly φ₀. A larger work function needs a shorter wavelength.',
      assumptions: ['hc ≈ 1240 eV nm'],
    },
  ],
  simulation: { model: 'photoelectric', params: { metal: 'cs' }, playLabel: 'Shine the light' },
  visualization: {
    renderer: 'photoelectric',
    hint: 'Choose a metal, change the light’s wavelength and power, and set the collector’s potential.',
    layers: [
      { id: 'cell', label: 'Photocell' },
      { id: 'electrons', label: 'Electrons', optional: true },
      { id: 'iv', label: 'Current against potential' },
      { id: 'vnu', label: 'V₀ against ν' },
      { id: 'beam', label: 'Photons' },
      { id: 'spectrum', label: 'Spectrum', optional: true },
      { id: 'labels', label: 'Numbers', optional: true },
    ],
  },
  modes: [
    { id: 'photocell', label: 'Photocell', description: 'The current and the stopping potential', layers: ['cell', 'electrons', 'iv', 'labels'], graphs: [], equations: ['einstein', 'stopping', 'threshold'] },
    { id: 'millikan', label: 'V₀ against ν', description: 'The straight line and its slope h/e', layers: ['cell', 'electrons', 'vnu', 'labels'], graphs: [], equations: ['millikan', 'einstein'] },
    { id: 'photons', label: 'Photons', description: 'Light as a stream of photons', layers: ['beam', 'spectrum', 'labels'], graphs: [], equations: ['photon-energy', 'threshold'] },
  ],
  defaultMode: 'photocell',
  graphs: [],
  activities: {
    observe: [
      { id: 'too-red', prompt: 'Make the light too red to free any electrons from the metal.', hint: 'Lengthen the wavelength past the threshold wavelength.', condition: is('emits', 0) },
      {
        id: 'stop-it',
        prompt: 'With electrons leaving the plate, bring the photocurrent to zero using the collector alone.',
        hint: 'Make the collector negative enough to turn back even the fastest electrons.',
        condition: { type: 'all', conditions: [...EMITTING, { type: 'compare', quantity: 'current', op: 'lte', value: 0 }] },
      },
      { id: 'fast-electrons', prompt: 'Find light that needs a stopping potential of more than 2 V.', hint: 'Shorter wavelengths carry more energy per photon.', condition: { type: 'all', conditions: [is('emits', 1), { type: 'compare', quantity: 'stoppingPotential', op: 'gt', value: 2 }] } },
      { id: 'big-photon', prompt: 'In the photons view, make each photon carry more than 4 eV.', hint: 'About 1240/λ eV with λ in nm.', condition: { type: 'all', conditions: [{ type: 'mode', is: 'photons' }, { type: 'compare', quantity: 'photonEnergy', op: 'gt', value: 4 }] } },
    ],
    predict: [
      {
        id: 'brighter-v0',
        question: 'Light of 400 nm falls on caesium. Its power is raised from 0.5 mW to 2 mW. What happens to the stopping potential?',
        variable: 'power',
        from: 0.5,
        to: 2,
        quantity: 'stoppingPotential',
        options: ['increase', 'decrease', 'same'],
        mode: 'photocell',
        given: { metal: 'cs', wavelength: 400, collector: 0 },
        explanation: 'It stays at 0.97 V. More photons arrive each second, but each still carries the same energy hν, so the fastest electrons are no faster.',
      },
      {
        id: 'brighter-current',
        question: 'Light of 400 nm falls on caesium with the collector at 0 V. Its power is raised from 0.5 mW to 2 mW. What happens to the photocurrent?',
        variable: 'power',
        from: 0.5,
        to: 2,
        quantity: 'current',
        options: ['increase', 'decrease', 'same'],
        mode: 'photocell',
        given: { metal: 'cs', wavelength: 400, collector: 0 },
        explanation: 'It rises four times over: four times the photons each second free four times the electrons.',
      },
      {
        id: 'bluer-v0',
        question: 'The light on caesium is changed from 500 nm to 400 nm. What happens to the stopping potential?',
        variable: 'wavelength',
        from: 500,
        to: 400,
        quantity: 'stoppingPotential',
        options: ['increase', 'decrease', 'same'],
        mode: 'photocell',
        given: { metal: 'cs', power: 1, collector: 0 },
        explanation: 'It rises from about 0.35 V to 0.97 V: each 400 nm photon carries more energy, so the fastest electrons leave with more.',
      },
      {
        id: 'retarding',
        question: 'Light of 400 nm on caesium gives a current with the collector at 0 V. The collector is made −0.5 V. What happens to the current?',
        variable: 'collector',
        from: 0,
        to: -0.5,
        quantity: 'current',
        options: ['increase', 'decrease', 'same'],
        mode: 'photocell',
        given: { metal: 'cs', wavelength: 400, power: 1 },
        explanation: 'It falls: the retarding potential turns back the slower electrons, though not yet the fastest (V₀ is 0.97 V).',
      },
    ],
    experiment: {
      title: 'Stopping potential against frequency',
      instructions: 'Keep one metal. Record the frequency and the stopping potential for at least five frequencies above the threshold.',
      columns: ['frequency', 'stoppingPotential'],
      minRows: 5,
      discovery: {
        question: 'How does the stopping potential depend on the frequency?',
        choices: [
          { id: 'line', label: 'A straight line of slope h/e, meeting the frequency axis at the threshold ν₀', correct: true },
          { id: 'origin', label: 'Proportional to the frequency, through the origin', correct: false },
          { id: 'inverse', label: 'It falls as the frequency rises', correct: false },
          { id: 'none', label: 'It does not depend on the frequency', correct: false },
        ],
        reveals: 'millikan',
        insight: 'Equal steps in ν give equal steps in V₀, about 0.41 V for every 100 THz, whatever the metal. Only where the line starts changes.',
      },
    },
    explain: [
      {
        id: 'einstein-card',
        title: 'Einstein’s equation',
        body: 'Each photon brings {{photonEnergy}}. Freeing an electron costs {{workFunction}}, so the fastest electrons leave with {{kMax}} and a collector at −{{stoppingPotential}} just stops them.',
        when: emittingIn('photocell'),
      },
      {
        id: 'current-card',
        title: 'Current and intensity',
        body: 'At saturation every freed electron is collected: {{saturationCurrent}}. Right now {{current}} flows, a fraction {{collected}} of it. More power means more photons a second and a larger current; it does not change {{stoppingPotential}}.',
        when: emittingIn('photocell'),
      },
      {
        id: 'line-card',
        title: 'The V₀–ν line',
        body: 'Here V₀ = {{stoppingPotential}}. The line rises with slope h/e = {{hOverE}} × 10⁻¹⁵ V s for every metal and meets the frequency axis at ν₀ = {{thresholdFrequency}}. Multiply the slope by e to get h.',
        when: emittingIn('millikan'),
      },
      {
        id: 'photon-card',
        title: 'Photons',
        body: 'Each photon carries {{photonEnergy}} and momentum {{photonMomentum}} × 10⁻²⁷ kg m/s. About {{photonFlux}} × 10¹⁵ of them arrive each second; brighter light means more of them, not bigger ones.',
        // No flagged readout: shown whenever the light is on, below the threshold too (rulings-2-phy12-11 R2-04).
        when: { type: 'all', conditions: [{ type: 'mode', is: 'photons' }, { type: 'compare', quantity: 'power', op: 'gt', value: 0 }] },
      },
      { id: 'exam', title: 'In the exam', body: 'Write $K_{\\max} = h\\nu - \\phi_0$ and $eV_0 = K_{\\max}$, put both energies in eV, and give V₀ with its unit. Here V₀ = {{stoppingPotential}}.', when: emittingIn() },
      {
        id: 'simplified',
        title: 'What this lab simplifies',
        body: 'The work functions are this lab’s values; a real surface’s depends on how clean it is. One electron is freed for every 100 photons at every wavelength, so at a fixed power a longer wavelength (more photons in each joule) gives a larger saturation current. The reprint compares frequencies at the same intensity and draws one saturation current for them all: answer exam questions from that figure, not from this lab. Every freed electron reaches the collector once it is at 0 V or above, so the current here is already at saturation at 0 V; in a real photocell it is smaller at 0 V and levels off only at some positive potential. The electrons’ energies are spread evenly from 0 to K_max, so the current falls in a straight line to zero at −V₀.',
      },
    ],
    challenges: [
      {
        id: 'one-volt',
        title: 'A one-volt stopping potential',
        prompt: 'With a potassium emitter, choose the wavelength that makes the stopping potential 1.00 V.',
        goal: { type: 'all', conditions: [is('emits', 1), { type: 'compare', quantity: 'stoppingPotential', op: 'eq', value: 1, tolerance: 0.02 }] },
        hint: 'The photon must bring φ₀ + 1 eV = 3.30 eV; λ ≈ 1240/3.30 nm.',
        success: 'About 377 nm: hc/λ = 2.30 eV + 1.00 eV.',
        controls: ['wavelength'],
        given: { metal: 'k', power: 1, collector: 0 },
        mode: 'photocell',
      },
      {
        id: 'edge',
        title: 'On the edge of the threshold',
        prompt: 'With a copper emitter, find light of the longest wavelength you can that still frees electrons (within 5 nm of the threshold).',
        goal: { type: 'all', conditions: [is('emits', 1), { type: 'compare', quantity: 'wavelength', op: 'gte', value: 262 }] },
        hint: 'λ₀ = hc/φ₀ ≈ 1240/4.65 nm.',
        success: 'Just below about 267 nm: copper needs ultraviolet light.',
        controls: ['wavelength'],
        given: { metal: 'cu', power: 1, collector: 0 },
        mode: 'photocell',
      },
    ],
  },
  watch: [
    { narration: 'Light of 400 nm, 1 mW, falls on a caesium emitter in a vacuum tube; the collector is at 0 V.', set: { metal: 'cs', wavelength: 400, power: 1, collector: 0 }, mode: 'photocell' },
    { narration: 'Each photon brings about 3.1 eV, more than caesium’s 2.14 eV here, so electrons leave the plate at once and a current flows.', set: {} },
    { narration: 'Make the collector positive: every freed electron is collected, so the current is at its largest value, the saturation current. (In this lab it is already there at 0 V; in a real tube it climbs a little before levelling off.)', set: { collector: 2 } },
    { narration: 'Double the power: twice the photons a second, twice the current.', set: { power: 2 } },
    { narration: 'Now make the collector negative. The slow electrons are turned back first; at about −0.97 V even the fastest are stopped. That is the stopping potential, and eV₀ = K_max.', set: { collector: -0.97 } },
    { narration: 'Halve the power again: the current is smaller, but the stopping potential has not moved. Brighter light does not make faster electrons.', set: { power: 1, collector: 0 } },
    { narration: 'Shorter wavelength, 300 nm: each photon brings more energy, so V₀ rises to about 2.0 V.', set: { wavelength: 300 } },
    { narration: 'Plot V₀ against ν: a straight line of slope h/e, meeting the frequency axis at caesium’s threshold.', set: {}, mode: 'millikan' },
    { narration: 'Red light, 700 nm: each photon has less energy than the work function. No electrons leave, however bright the light.', set: { wavelength: 700, power: 2 }, mode: 'photocell' },
  ],
  examForm: [
    { title: 'Formula', md: '$eV_0 = h\\nu - \\phi_0 = \\dfrac{hc}{\\lambda} - \\phi_0$' },
    { title: 'Substitution', md: '$\\dfrac{hc}{\\lambda} = \\dfrac{6.63\\times10^{-34}\\times3\\times10^{8}}{400\\times10^{-9}\\times1.6\\times10^{-19}}\\,\\text{eV} = 3.11\\,\\text{eV}$' },
    { title: 'Answer', md: '$eV_0 = 3.11 - 2.14 = 0.97\\,\\text{eV}$, so $V_0 = 0.97\\,\\text{V}$ (in this lab’s caesium)' },
  ],
};

export const labs: LabSpec[] = [photoelectricLab];
