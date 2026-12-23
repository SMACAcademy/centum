import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XI-14 (master prompt §7.6). */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'progressive', name: 'Progressive wave', tex: 'y = a\\sin(kx - \\omega t + \\varphi)', symbols: 'a amplitude, k in rad/m, ω in rad/s, φ initial phase', validity: 'Sine wave towards +x; with kx + ωt towards −x.', why: 'On a crest the bracket keeps its value.' },
    { id: 'k-omega', name: 'k, ω and the speed', tex: 'k = \\dfrac{2\\pi}{\\lambda}, \\quad \\omega = 2\\pi f, \\quad v = f\\lambda = \\dfrac{\\omega}{k}', symbols: 'λ in m, f in Hz, v in m/s', validity: 'Every progressive wave.', why: 'In one period the wave runs one wavelength.' },
    { id: 'particle', name: 'Greatest speed of a particle', tex: 'v_{max} = \\omega a', symbols: 'a in m', validity: 'Sine wave; reached at the rest place.', why: 'Each particle swings with simple harmonic motion.' },
    { id: 'phase', name: 'Phase difference', tex: '\\Delta\\varphi = \\dfrac{2\\pi}{\\lambda}\\,\\Delta x', symbols: 'Δx distance along the way of the wave', validity: 'One wave, one moment.', why: 'One wavelength is 2π.' },
    { id: 'string-speed', name: 'Speed on a string', tex: 'v = \\sqrt{\\dfrac{T}{\\mu}}', symbols: 'T tension in N, μ mass per length in kg/m', validity: 'Small transverse waves. Not named by JEE Advanced.', why: 'The tension pulls back, the mass has to be moved.' },
    { id: 'sound', name: 'Speed of sound', tex: 'v = \\sqrt{\\dfrac{\\gamma P}{\\rho}} = \\sqrt{\\dfrac{\\gamma RT}{M}}', symbols: 'T in K, M in kg/mol; in general √(B/ρ), along a rod √(Y/ρ)', validity: 'Ideal gas.', why: 'The changes are adiabatic, B = γP.' },
    { id: 'sum', name: 'Two waves together', tex: 'A = \\sqrt{a_1^2 + a_2^2 + 2a_1a_2\\cos\\varphi}', symbols: 'φ phase difference', validity: 'Same frequency. Both waves run the same way and swing along the same line.', why: 'The amplitudes add like arrows.' },
    { id: 'standing', name: 'Standing wave', tex: 'y = 2a\\sin kx\\,\\cos\\omega t', symbols: 'a amplitude of each running wave; nodes λ/2 apart', validity: 'Two equal waves in opposite directions.', why: 'sin(A − B) + sin(A + B) = 2 sin A cos B.' },
    { id: 'string', name: 'String fixed at both ends', tex: 'f_n = \\dfrac{nv}{2L}, \\quad n = 1, 2, 3 \\ldots', symbols: 'harmonic n = overtone n − 1', validity: 'Node at each end.', why: 'n loops of λ/2.' },
    { id: 'open', name: 'Pipe open at both ends', tex: 'f_n = \\dfrac{nv}{2L}, \\quad n = 1, 2, 3 \\ldots', symbols: 'v speed of sound', validity: 'No end correction.', why: 'Displacement antinode at each end.' },
    { id: 'closed', name: 'Pipe closed at one end', tex: 'f = \\dfrac{nv}{4L}, \\quad n = 1, 3, 5 \\ldots', symbols: 'odd harmonics only', validity: 'No end correction.', why: 'Node at the closed end, antinode at the open end.' },
    { id: 'tube', name: 'Resonance tube', tex: 'v = 2f(l_2 - l_1)', symbols: 'l₁, l₂ first and second resonance length', validity: 'Any small end correction, the same both times.', why: 'The two lengths differ by λ/2.' },
    { id: 'beats', name: 'Beats', tex: 'f_{beat} = |f_1 - f_2|', symbols: 'the note heard has ½(f₁ + f₂)', validity: 'Nearly equal frequencies.', why: 'The slow factor is loud twice in each period.' },
    { id: 'doppler', name: 'Doppler effect (JEE Advanced)', tex: "f' = f\\,\\dfrac{v + v_o}{v - v_s}", symbols: 'v_o listener, v_s source, each positive towards the other', validity: 'Air at rest, speeds along the joining line and below v.', why: 'The source changes λ, the listener the rate of meeting crests.' },
  ],
  derivations: [
    { title: 'A standing wave from two running waves', storyboardId: 'sb-standing-wave' },
    { title: 'Harmonics of a pipe closed at one end', storyboardId: 'sb-closed-pipe' },
    { title: 'The number of beats in a second', storyboardId: 'sb-beats' },
  ],
  diagrams: [
    { title: 'A sine wave against x', labels: ['amplitude a', 'wavelength λ', 'crest', 'trough', 'direction of the wave'] },
    { title: 'First three harmonics of a string', labels: ['nodes', 'antinodes', 'L = λ/2, λ, 3λ/2'] },
    { title: 'First three harmonics of a closed pipe', labels: ['node at the closed end', 'antinode at the open end', 'L = λ/4, 3λ/4, 5λ/4'] },
    { title: 'Reflection of a pulse', labels: ['fixed end: upside down', 'free end: upright'] },
    { title: 'Beats', labels: ['fast oscillation', 'slow envelope', 'time between two loud moments'] },
  ],
  traps: [
    'The medium sets the speed, the source sets the frequency.',
    'In another medium the frequency stays; speed and wavelength change.',
    'Unlike signs before x and t: towards +x. Like signs: towards −x.',
    'ω/k is the speed of the wave, ωa the greatest speed of a particle.',
    'y against x shows λ, y against t shows T.',
    'μ in kg/m, T of a gas in kelvin, M in kg/mol.',
    'At a fixed temperature the pressure does not change the speed of sound.',
    'At a fixed end the phase of the displacement changes by π. Find the sign in the equation by putting x = 0.',
    'A displacement node is a pressure antinode.',
    'One loop is half a wavelength.',
    'Overtones begin above the fundamental. Second overtone: third harmonic of a string or an open pipe, fifth harmonic of a closed pipe.',
    'Resonance tube: use two lengths, their difference is λ/2.',
    'Beats give only the size of the difference. Use the second fact to find its sign.',
    'JEE Advanced: the speed of the source stands below the line, that of the listener above it.',
  ],
};
