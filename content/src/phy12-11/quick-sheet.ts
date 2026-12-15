import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-11 (master prompt §7.6). Entrance-only lines say so. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'ev', name: 'The electronvolt', tex: '1\\ \\text{eV} = 1.6\\times10^{-19}\\ \\text{J}', symbols: 'energy gained by an electron across 1 V', validity: 'A unit of energy, not of potential.', why: 'Work done on charge e across 1 V is e × 1 V.' },
    { id: 'photon-energy', name: 'Photon energy', tex: 'E = h\\nu = \\dfrac{hc}{\\lambda} \\approx \\dfrac{1240}{\\lambda\\,(\\text{nm})}\\ \\text{eV}', symbols: 'h = 6.63 × 10⁻³⁴ J s, c = 3 × 10⁸ m/s', validity: 'Any electromagnetic radiation.', why: 'Light gives up energy in quanta of hν.' },
    { id: 'photon-momentum', name: 'Photon momentum', tex: 'p = \\dfrac{h\\nu}{c} = \\dfrac{h}{\\lambda}', symbols: 'p in kg m/s', validity: 'Any photon.', why: 'E = pc for a particle of zero rest mass.' },
    { id: 'photon-rate', name: 'Photons per second', tex: 'N = \\dfrac{P}{h\\nu}', symbols: 'P power in W', validity: 'Monochromatic light.', why: 'Power = number per second × energy each.' },
    { id: 'einstein', name: 'Einstein’s photoelectric equation', tex: 'K_{\\max} = h\\nu - \\phi_0', symbols: 'φ₀ work function', validity: 'hν ≥ φ₀; below that, no emission.', why: 'One photon to one electron; φ₀ is spent to free it.' },
    { id: 'stopping', name: 'Stopping potential', tex: 'eV_0 = K_{\\max}', symbols: 'V₀ in volts = K_max in eV', validity: 'The fastest electrons.', why: 'The retarding field takes eV₀ from each electron.' },
    { id: 'threshold', name: 'Threshold', tex: '\\nu_0 = \\dfrac{\\phi_0}{h}, \\quad \\lambda_0 = \\dfrac{hc}{\\phi_0}', symbols: 'ν₀ threshold frequency, λ₀ threshold wavelength', validity: 'Depends on the metal.', why: 'K_max = 0 at the threshold.' },
    { id: 'line', name: 'The V₀–ν line', tex: 'V_0 = \\dfrac{h}{e}\\nu - \\dfrac{\\phi_0}{e}', symbols: 'slope h/e, ν-intercept ν₀, V₀-intercept −φ₀/e', validity: 'Above ν₀.', why: 'Einstein’s equation divided by e.' },
    { id: 'debroglie', name: 'de Broglie relation', tex: '\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}', symbols: 'p momentum of the particle', validity: 'Speeds much less than c.', why: 'The photon’s p = h/λ, carried over to matter.' },
    { id: 'debroglie-energy', name: 'λ from kinetic energy or potential', tex: '\\lambda = \\dfrac{h}{\\sqrt{2mK}} = \\dfrac{h}{\\sqrt{2mqV}}', symbols: 'K in J; q the charge, V the accelerating potential', validity: 'From rest, speeds much less than c.', why: 'K = p²/2m and K = qV.' },
    { id: 'light-force', name: 'Force of a light beam (Entrance)', tex: 'F = \\dfrac{P}{c}\\ \\text{(absorbed)}, \\quad F = \\dfrac{2P}{c}\\ \\text{(reflected)}', symbols: 'P beam power', validity: 'Normal incidence.', why: 'Momentum P/c arrives each second; reflection reverses it.' },
  ],
  derivations: [
    { title: 'From Einstein’s equation to the V₀–ν line', storyboardId: 'sb-stopping-line' },
    { title: 'λ of an electron accelerated through V', storyboardId: 'sb-debroglie-voltage' },
  ],
  diagrams: [
    { title: 'Photocell circuit', labels: ['emitter C', 'collector A', 'quartz window', 'battery with reversing switch', 'voltmeter', 'microammeter'] },
    { title: 'Current against collector potential, two intensities', labels: ['two saturation currents', 'same cut-off at −V₀', 'axes I and V'] },
    { title: 'Current against collector potential, two frequencies', labels: ['one saturation current', 'larger −V₀ for the higher frequency', 'axes I and V'] },
    { title: 'V₀ against ν', labels: ['straight line of slope h/e', 'ν-intercept ν₀', 'extended back to −φ₀/e', 'parallel lines for two metals'] },
  ],
  traps: [
    'Below the threshold the answer is “no emission”, never K_max = 0 or a negative energy.',
    'Intensity changes the current, not the stopping potential.',
    'Put hν and φ₀ in the same unit before subtracting.',
    'The slope of the V₀–ν line is h/e, not h; it is the same for every metal.',
    'A larger work function means a shorter threshold wavelength.',
    'λ = h/√(2mK) needs K in joules, and has a square root.',
    'Through the same V, compare mq; at the same K, compare m only.',
    'A photon and an electron of the same λ have the same momentum, not the same energy.',
    'The wave picture does explain the current rising with intensity; do not list it as a failure.',
  ],
};
