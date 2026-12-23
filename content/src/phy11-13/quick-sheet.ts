import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XI-13 (master prompt §7.6). */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'period', name: 'Period and frequency', tex: 'f = \\dfrac{1}{T}, \\quad \\omega = \\dfrac{2\\pi}{T} = 2\\pi f', symbols: 'T in s, f in Hz, ω in rad/s', validity: 'Every periodic motion.', why: 'One oscillation is a phase of 2π.' },
    { id: 'equation', name: 'Equation of SHM', tex: 'x = A\\cos(\\omega t + \\varphi)', symbols: 'A amplitude, φ phase at t = 0, in radians', validity: 'SHM, x counted from the middle.', why: 'Projection of uniform circular motion.' },
    { id: 'sum', name: 'Sine and cosine together', tex: 'a\\sin\\omega t + b\\cos\\omega t: \\quad A = \\sqrt{a^2 + b^2}', symbols: 'a, b the two factors', validity: 'Both parts with the same ω.', why: 'They are a quarter of a period apart.' },
    { id: 'velocity', name: 'Velocity', tex: 'v = -\\omega A\\sin(\\omega t + \\varphi) = \\pm\\,\\omega\\sqrt{A^2 - x^2}', symbols: 'greatest in the middle: ωA', validity: 'SHM.', why: 'Slope of x against t.' },
    { id: 'acceleration', name: 'Acceleration', tex: 'a = -\\omega^2x', symbols: 'greatest at the ends: ω²A', validity: 'SHM.', why: 'Slope of v against t.' },
    { id: 'force', name: 'Force law', tex: 'F = -kx, \\quad \\omega = \\sqrt{\\dfrac{k}{m}}, \\quad T = 2\\pi\\sqrt{\\dfrac{m}{k}}', symbols: 'k force for each metre, in N/m', validity: 'A restoring force proportional to x.', why: 'F = ma with a = −ω²x.' },
    { id: 'hanging', name: 'Hanging spring', tex: 's = \\dfrac{mg}{k}, \\quad T = 2\\pi\\sqrt{\\dfrac{s}{g}}', symbols: 's stretch at rest', validity: 'Light spring that follows Hooke’s law.', why: 'The weight only shifts the middle.' },
    { id: 'springs', name: 'Two springs', tex: '\\text{both on the block: } k = k_1 + k_2; \\quad \\text{in series: } \\dfrac{1}{k} = \\dfrac{1}{k_1} + \\dfrac{1}{k_2}', symbols: 'k of the pair', validity: 'Series is extra: entrance papers ask it, no syllabus line names it.', why: 'Same x: forces add. Same force: stretches add.' },
    { id: 'energy', name: 'Energy', tex: 'U = \\tfrac{1}{2}kx^2, \\quad K = \\tfrac{1}{2}k(A^2 - x^2), \\quad E = \\tfrac{1}{2}kA^2 = \\tfrac{1}{2}m\\omega^2A^2', symbols: 'U counted from the middle', validity: 'SHM without friction.', why: 'sin² + cos² = 1.' },
    { id: 'pendulum', name: 'Simple pendulum', tex: 'T = 2\\pi\\sqrt{\\dfrac{L}{g}}, \\quad T^2 = \\dfrac{4\\pi^2}{g}\\,L', symbols: 'L to the centre of the bob', validity: 'Small swings; in an accelerated lift g ± a stands for g.', why: 'k = mg/L, and the mass cancels.' },
    { id: 'damped', name: 'JEE Advanced: damped', tex: 'A = A_0e^{-bt/2m}, \\quad E = E_0e^{-bt/m}', symbols: 'drag −bv, b in kg/s', validity: 'Weak drag, proportional to the speed.', why: 'Equal times, equal factors.' },
    { id: 'driven', name: 'JEE Advanced: driven', tex: 'A = \\dfrac{F_0}{\\sqrt{m^2(\\omega_0^2 - \\omega^2)^2 + b^2\\omega^2}}', symbols: 'ω of the force, ω₀ = √(k/m)', validity: 'Steady state.', why: 'At ω₀ only the drag is left: F₀/(bω₀).' },
    { id: 'angular', name: 'JEE Advanced: angular SHM', tex: 'T = 2\\pi\\sqrt{\\dfrac{I}{\\kappa}}, \\quad T = 2\\pi\\sqrt{\\dfrac{I}{mgd}}', symbols: 'I about the axis of turning, κ torque for each radian, d from the axis to the centre of mass', validity: 'Torque −κθ; the second one for small swings.', why: 'I stands for m, κ for k.' },
  ],
  derivations: [
    { title: 'Energy in SHM', storyboardId: 'sb-shm-energy' },
    { title: 'Period of the simple pendulum', storyboardId: 'sb-pendulum-period' },
  ],
  diagrams: [
    { title: 'x, v and a against time', labels: ['v a quarter of a period ahead of x', 'a in opposite phase to x', 'period T'] },
    { title: 'Circle and its projection', labels: ['radius A', 'angle ωt + φ', 'foot of the point on the diameter'] },
    { title: 'Energies against x', labels: ['potential: parabola open upwards', 'kinetic: parabola open downwards', 'total: horizontal line', 'ends at −A and +A'] },
    { title: 'Simple pendulum', labels: ['tension', 'mg cos θ along the string', 'mg sin θ along the way', 'length L to the centre of the bob'] },
  ],
  traps: [
    'Every SHM is periodic, but not every periodic motion is SHM.',
    'ω is not the frequency: ω = 2πf.',
    'The phase is in radians.',
    'The place at t = 0 gives two values of φ; the direction of motion chooses one.',
    'At the ends the speed is zero and the acceleration is greatest.',
    'Equal ways in SHM do not take equal times. Use the circle.',
    'Never use v = u + at in SHM.',
    'For a spring the period does not depend on the amplitude at all; for a pendulum this holds only for small swings.',
    'Spring: m counts, g does not. Pendulum: g counts, m does not.',
    'A hanging body swings about its rest position, not about the end of the empty spring.',
    'Kinetic and potential energy vary with twice the frequency of x.',
    'In a lift the direction of the acceleration counts, not that of the motion.',
    'JEE Advanced: a damped swing loses equal factors, not equal lengths, in equal times.',
    'JEE Advanced: with drag the widest swing comes slightly below the natural frequency.',
  ],
};
