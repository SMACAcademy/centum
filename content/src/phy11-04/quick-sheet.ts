import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XI-4 (master prompt §7.6). Entrance-only lines say so. g = 9.8 m/s² unless stated. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'second-law', name: 'Second law', tex: '\\vec{F} = \\dfrac{d\\vec{p}}{dt} = m\\vec{a},\\quad \\vec{p} = m\\vec{v}', symbols: 'F the net external force', validity: 'Inertial frames; F = ma for a fixed mass.', why: 'Force is the rate of change of momentum.' },
    { id: 'impulse', name: 'Impulse', tex: 'J = F\\,\\Delta t = \\Delta p = \\text{area under } F\\text{–}t', symbols: 'J in N s', validity: 'Average F for a varying force.', why: 'Integrate the second law over the contact time.' },
    { id: 'momentum', name: 'Conservation of momentum', tex: 'm_1u_1 + m_2u_2 = m_1v_1 + m_2v_2', symbols: 'velocities with signs', validity: 'No net external force.', why: 'Second and third laws together.' },
    { id: 'equilibrium', name: 'Equilibrium of a particle', tex: '\\sum F_x = 0,\\quad \\sum F_y = 0', symbols: 'components along any two perpendicular axes', validity: 'At rest or at constant velocity.', why: 'Zero net force, zero acceleration.' },
    { id: 'ramp', name: 'On a ramp', tex: 'F_{\\parallel} = mg\\sin\\theta,\\quad N = mg\\cos\\theta', symbols: 'θ the angle of the ramp', validity: 'No other force across the ramp.', why: 'Resolve the weight along and across the slope.' },
    { id: 'friction', name: 'Friction', tex: 'f_s \\le \\mu_s N,\\quad f_k = \\mu_k N,\\quad \\tan\\theta_r = \\mu_s', symbols: 'θ_r the angle of repose', validity: 'Dry surfaces; μk usually less than μs.', why: 'Static friction matches the push up to its limit.' },
    { id: 'centripetal', name: 'Centripetal force', tex: 'F = \\dfrac{mv^2}{r} = m\\omega^2 r', symbols: 'towards the centre', validity: 'Uniform circular motion.', why: 'The second law with a = v²/r.' },
    { id: 'level-road', name: 'Level curve', tex: 'v_{\\max} = \\sqrt{\\mu_s r g}', symbols: 'μs between tyres and road', validity: 'Unbanked road.', why: 'Static friction supplies mv²/r, up to μs mg.' },
    { id: 'banked', name: 'Banked curve', tex: 'v_0 = \\sqrt{Rg\\tan\\theta},\\quad v_{\\max} = \\sqrt{\\dfrac{Rg(\\mu_s + \\tan\\theta)}{1 - \\mu_s\\tan\\theta}}', symbols: 'θ the banking angle', validity: 'v₀ needs no friction.', why: 'N sin θ (and friction) supply mv²/R.' },
    { id: 'connected', name: 'Connected bodies', tex: 'a = \\dfrac{(m_1 - m_2)g}{m_1 + m_2},\\quad T = \\dfrac{2m_1m_2g}{m_1 + m_2},\\quad N_{\\text{lift}} = m(g + a)', symbols: 'a up positive in a lift', validity: 'Light strings, smooth light pulleys.', why: 'F = ma for each body, linked by the string.' },
    { id: 'pseudo', name: 'Pseudo force (Entrance)', tex: '\\vec{F}_{\\text{pseudo}} = -m\\vec{a}_0', symbols: 'a₀ the frame’s acceleration', validity: 'JEE Advanced; not CBSE.', why: 'Lets the laws be used in an accelerating frame.' },
  ],
  derivations: [
    { title: 'Conservation of momentum from the second and third laws', storyboardId: 'sb-momentum' },
    { title: 'Greatest safe speed on a level curve', storyboardId: 'sb-level-road' },
    { title: 'Greatest safe speed on a banked curve', storyboardId: 'sb-banked' },
  ],
  diagrams: [
    { title: 'Block on a ramp', labels: ['weight mg down', 'normal N at right angles to the ramp', 'friction along the ramp, against the slide', 'mg sin θ and mg cos θ'] },
    { title: 'Car on a banked curve', labels: ['mg down', 'N at right angles to the road', 'friction down the slope at the greatest speed', 'centre of the curve on the inside'] },
    { title: 'Atwood machine', labels: ['tension T up on each block', 'weights m₁g and m₂g', 'heavier block accelerates down', 'same a for both'] },
    { title: 'Person in a lift', labels: ['N up from the floor', 'mg down', 'a up or down', 'scale reads N'] },
  ],
  traps: [
    'Motion needs no force; a change of motion does.',
    'Use the net force in F = ma, with every force on the body.',
    'A bounce straight back changes the momentum by m(u + v).',
    'Third-law forces act on different bodies and never cancel; the heavier body does not push harder.',
    'Momentum: choose a positive direction and give every velocity its sign; change grams to kilograms.',
    'Equilibrium means zero acceleration, not necessarily rest.',
    'The normal force is mg only on a level surface with nothing else pressing.',
    'Static friction matches the push; μs N is only its limit.',
    'Friction does not depend on the area of contact.',
    'Centripetal force is supplied by a real force; there is no outward force in the ground’s frame.',
    'On a bank, friction acts down the slope above v₀ and up the slope below it.',
    'In a lift, go by the direction of the acceleration, not of the motion.',
  ],
};
