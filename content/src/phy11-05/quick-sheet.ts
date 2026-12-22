import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XI-5 (master prompt §7.6). g = 9.8 m/s² unless stated. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'work', name: 'Work by a constant force', tex: 'W = \\vec{F}\\cdot\\vec{d} = Fd\\cos\\theta = F_xd_x + F_yd_y + F_zd_z', symbols: 'θ the angle between F and d', validity: 'Constant force.', why: 'Only the part of the force along the motion does work.' },
    { id: 'variable', name: 'Work by a varying force', tex: 'W = \\int_{x_i}^{x_f} F\\,dx = \\text{area under } F\\text{–}x', symbols: 'area below the axis negative', validity: 'Any force along x.', why: 'Add F Δx over small steps.' },
    { id: 'ke', name: 'Kinetic energy', tex: 'K = \\tfrac{1}{2}mv^2 = \\dfrac{p^2}{2m}', symbols: 'p = mv', validity: 'Speeds well below that of light.', why: 'The work needed to bring m from rest to v.' },
    { id: 'we', name: 'Work–energy theorem', tex: 'W_{\\text{net}} = K_f - K_i', symbols: 'W_net the work of all forces, with signs', validity: 'Always, friction included.', why: 'The second law over a displacement.' },
    { id: 'pe', name: 'Potential energy', tex: '\\Delta U = -W_{\\text{cons}},\\quad F = -\\dfrac{dU}{dx},\\quad U = mgh', symbols: 'h from a chosen zero', validity: 'Conservative forces; mgh near the Earth.', why: 'Path-independent work can be stored.' },
    { id: 'spring', name: 'Spring', tex: 'F = -kx,\\quad U = \\tfrac{1}{2}kx^2', symbols: 'x from the natural length, in m', validity: 'Within the elastic limit.', why: 'The triangle under F = kx.' },
    { id: 'conservation', name: 'Mechanical energy', tex: 'K_i + U_i = K_f + U_f,\\quad W_{\\text{friction}} = \\Delta(K + U)', symbols: 'W_friction negative', validity: 'First form: only conservative forces work.', why: 'ΔK = W and ΔU = −W for conservative forces.' },
    { id: 'power', name: 'Power', tex: 'P = \\dfrac{W}{t} = \\vec{F}\\cdot\\vec{v},\\quad 1\\ \\text{kWh} = 3.6\\times10^6\\ \\text{J}', symbols: 'P in W = J/s', validity: 'F·v is the instantaneous power.', why: 'The rate of doing work.' },
    { id: 'elastic', name: 'Elastic collision, target at rest', tex: 'v_1 = \\dfrac{(m_1 - m_2)u_1}{m_1 + m_2},\\quad v_2 = \\dfrac{2m_1u_1}{m_1 + m_2}', symbols: 'velocities along one line, with signs', validity: 'Head-on, elastic, m₂ at rest.', why: 'Momentum and kinetic energy both conserved.' },
    { id: 'stick', name: 'Perfectly inelastic', tex: 'm_1u_1 + m_2u_2 = (m_1 + m_2)v', symbols: 'v the common velocity', validity: 'Bodies stick together.', why: 'Momentum only; the kinetic-energy loss is greatest.' },
    { id: 'two-d', name: 'Collisions in a plane', tex: '\\textstyle\\sum p_x \\text{ and } \\sum p_y \\text{ each conserved},\\quad \\tan\\alpha = \\dfrac{p_y}{p_x}', symbols: 'α from the x-axis', validity: 'No external force in the plane.', why: 'Momentum is a vector.' },
    { id: 'vertical', name: 'Vertical circle on a string', tex: 'v_{\\text{top}} \\ge \\sqrt{gr},\\quad v_{\\text{bottom}} \\ge \\sqrt{5gr},\\quad T_b - T_t = 6mg', symbols: 'r the radius', validity: 'String; a rod needs only √(4gr) at the bottom.', why: 'T ≥ 0 at the top, then energy over a rise of 2r.' },
  ],
  derivations: [
    { title: 'The work–energy theorem for a constant force', storyboardId: 'sb-we-theorem' },
    { title: 'The potential energy of a spring, ½kx²', storyboardId: 'sb-spring' },
    { title: 'An elastic collision in one dimension', storyboardId: 'sb-elastic' },
    { title: 'The least speeds in a vertical circle', storyboardId: 'sb-vertical-circle' },
  ],
  diagrams: [
    { title: 'Force at an angle', labels: ['F along the rope', 'd along the floor', 'θ between them', 'F cos θ does the work'] },
    { title: 'F–x graph', labels: ['area above the axis: positive work', 'area below the axis: negative work', 'triangle for a spring, ½kx²'] },
    { title: 'Bob in a vertical circle', labels: ['top: T and mg both towards the centre', 'bottom: T up, mg down', 'tension along the radius does no work', 'zero of U at the lowest point'] },
    { title: 'Two-dimensional collision', labels: ['p₁ along x', 'p₂ along y', 'resultant √(p₁² + p₂²) at tan α = p₂/p₁'] },
  ],
  traps: [
    'Work needs a displacement along the force: holding a load still, or a force at right angles to the motion, does no work.',
    'Keep the signs: friction does negative work; area below the F–x axis is negative.',
    'Kinetic energy grows as v²: double the speed, four times the energy.',
    'The work–energy theorem needs the net work of all the forces.',
    'Always state the zero of potential energy; U may be negative.',
    'Use the height, not the length of a slope, for mgh.',
    'Spring: ½k(x₂² − x₁²), not ½k(x₂ − x₁)²; change cm to m.',
    'The kilowatt hour is energy, not power.',
    'Momentum is conserved in every collision; kinetic energy only in an elastic one.',
    'Velocities swap only for equal masses in an elastic head-on collision.',
    'In two dimensions conserve each component; never add perpendicular momenta as numbers.',
    'Vertical circle: a string needs √(gr) at the top, not zero; the tension does no work.',
  ],
};
