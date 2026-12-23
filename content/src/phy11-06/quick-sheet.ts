import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XI-6 (master prompt §7.6). */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'cm', name: 'Centre of mass', tex: 'X = \\dfrac{\\sum m_ix_i}{\\sum m_i}, \\quad m_1r_1 = m_2r_2', symbols: 'x from one origin; r₁, r₂ from the centre of mass', validity: 'Any system; Y and Z in the same way.', why: 'The average position of the mass.' },
    { id: 'cm-motion', name: 'Motion of the centre of mass', tex: 'M\\vec{V} = \\vec{P}, \\quad M\\vec{A} = \\vec{F}_{\\text{ext}} = \\dfrac{d\\vec{P}}{dt}', symbols: 'M the total mass', validity: 'Always; internal forces cancel.', why: 'Second law for each particle, third law for each pair.' },
    { id: 'omega', name: 'Angular velocity', tex: '\\omega = \\dfrac{d\\theta}{dt} = \\dfrac{2\\pi N}{60}, \\quad \\vec{v} = \\vec{\\omega}\\times\\vec{r}, \\quad v = \\omega r', symbols: 'N in rev/min; r in v = ωr from the axis', validity: 'Rigid body, fixed axis.', why: 'All points turn through the same angle.' },
    { id: 'torque', name: 'Torque', tex: '\\vec{\\tau} = \\vec{r}\\times\\vec{F}, \\quad \\tau = rF\\sin\\theta, \\quad \\tau_{\\text{couple}} = Fd', symbols: 'θ between r and F; d between the two lines of a couple', validity: 'About a stated point or axis.', why: 'Only the part of F at right angles to r turns.' },
    { id: 'l', name: 'Angular momentum', tex: '\\vec{l} = \\vec{r}\\times\\vec{p}, \\quad l = mvr\\sin\\theta, \\quad \\dfrac{d\\vec{L}}{dt} = \\vec{\\tau}_{\\text{ext}}', symbols: 'r sin θ the perpendicular distance of the path', validity: 'L and τ about the same fixed point.', why: 'The product rule on r × p.' },
    { id: 'equilibrium', name: 'Equilibrium of a rigid body', tex: '\\textstyle\\sum\\vec{F} = 0, \\quad \\sum\\vec{\\tau} = 0', symbols: 'all the external forces', validity: 'Both are needed.', why: 'Neither P nor L changes.' },
    { id: 'i', name: 'Moment of inertia, radius of gyration', tex: 'I = \\textstyle\\sum m_ir_i^2 = Mk^2, \\quad k = \\sqrt{\\dfrac{I}{M}}', symbols: 'r from the axis, in m', validity: 'About one stated axis.', why: 'From ½mv² with v = ωr.' },
    { id: 'i-values', name: 'Values to know', tex: '\\text{ring } MR^2, \\;\\text{disc } \\tfrac{1}{2}MR^2, \\;\\text{sphere } \\tfrac{2}{5}MR^2, \\;\\text{rod } \\tfrac{1}{12}ML^2', symbols: 'hollow cylinder as the ring, solid cylinder as the disc', validity: 'Axis through the centre: at right angles to the ring, disc or rod; a cylinder’s own axis.', why: 'No derivation is asked in CBSE.' },
    { id: 'kinematics', name: 'Uniform angular acceleration', tex: '\\omega = \\omega_0 + \\alpha t, \\quad \\theta = \\omega_0t + \\tfrac{1}{2}\\alpha t^2, \\quad \\omega^2 = \\omega_0^2 + 2\\alpha\\theta', symbols: 'θ measured from its value at t = 0', validity: 'α constant, fixed axis.', why: 'Integrate α = dω/dt and ω = dθ/dt.' },
    { id: 'dynamics', name: 'Rotation about a fixed axis', tex: '\\tau = I\\alpha, \\quad K = \\tfrac{1}{2}I\\omega^2, \\quad W = \\tau\\theta, \\quad P = \\tau\\omega', symbols: 'ω in rad/s; W = τθ for a constant torque', validity: 'Rigid body, fixed axis.', why: 'The power τω equals the rate of change of ½Iω².' },
    { id: 'conservation', name: 'Conservation of angular momentum', tex: 'L = I\\omega, \\quad I_1\\omega_1 = I_2\\omega_2, \\quad K = \\dfrac{L^2}{2I}', symbols: 'I and ω about the same axis', validity: 'No external torque about the axis.', why: 'dL/dt = τ_ext = 0; K is not conserved.' },
    { id: 'axes', name: 'Axes theorems (JEE, NEET)', tex: 'I = I_{\\text{cm}} + Md^2, \\quad I_z = I_x + I_y', symbols: 'd between the parallel axes; z at right angles to the plane', validity: 'First: any body, from the centre of mass. Second: flat bodies.', why: 'r² = x² + y² for a flat body.' },
    { id: 'rolling', name: 'Rolling (JEE Advanced)', tex: 'v = \\omega R, \\quad K = \\tfrac{1}{2}mv^2(1 + \\beta), \\quad a = \\dfrac{g\\sin\\theta}{1 + \\beta}', symbols: 'β = I/(mR²)', validity: 'No slipping.', why: 'The contact point is at rest for an instant, so friction does no work.' },
  ],
  derivations: [
    { title: 'The centre of mass moves with MA = F_ext', storyboardId: 'sb-cm-motion' },
    { title: 'Torque is the rate of change of angular momentum', storyboardId: 'sb-dl-dt' },
    { title: 'The kinetic energy of rotation, ½Iω²', storyboardId: 'sb-rot-ke' },
    { title: 'The second law for rotation, τ = Iα', storyboardId: 'sb-torque-alpha' },
  ],
  diagrams: [
    { title: 'Torque of a force', labels: ['axis or point O', 'r from O to where F acts', 'θ between r and F', 'perpendicular distance r sin θ to the line of F'] },
    { title: 'Ladder on a smooth wall', labels: ['wall’s push F, horizontal, at height h', 'weight Mg at the middle', 'normal force N = Mg at the foot', 'friction f = F at the foot, towards the wall'] },
    { title: 'Block on a cord round a pulley', labels: ['T up and mg down on the block', 'T along the tangent on the pulley', 'a = Rα', 'T less than mg'] },
    { title: 'Rolling wheel (JEE Advanced)', labels: ['contact point: at rest for an instant', 'centre: v', 'top: 2v', 'ω = v/R'] },
  ],
  traps: [
    'Name the origin for a centre of mass, and the point or axis for a torque, an angular momentum or a moment of inertia.',
    'Internal forces never change the motion of the centre of mass.',
    'Change rev/min to rad/s: multiply by 2π, divide by 60.',
    'All points of a turning body share ω, not v.',
    'Torque is r × F, not F × r; a force through the axis has none.',
    'A particle on a straight line has angular momentum about a point off the line.',
    'Zero net force is not enough for equilibrium: check the torques too.',
    'Include the weight of a uniform beam or ladder, at its middle.',
    'Moment of inertia needs r², and changes with the axis.',
    'On a heavy pulley the tension is less than the weight of the falling block.',
    'Conserve Iω, not ½Iω².',
    'Parallel axes: start from the centre of mass. Perpendicular axes: flat bodies only.',
  ],
};
