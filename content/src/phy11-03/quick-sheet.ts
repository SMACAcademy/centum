import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XI-3 (master prompt §7.6). Entrance-only lines say so. g = 9.8 m/s² unless stated. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'components', name: 'Rectangular components', tex: 'A_x = A\\cos\\theta,\\quad A_y = A\\sin\\theta,\\quad A = \\sqrt{A_x^2 + A_y^2 + A_z^2}', symbols: 'θ measured from the x-axis', validity: 'Any vector.', why: 'The components are at right angles, so Pythagoras applies.' },
    { id: 'resultant', name: 'Resultant of two vectors', tex: 'R = \\sqrt{A^2 + B^2 + 2AB\\cos\\theta},\\quad \\tan\\alpha = \\dfrac{B\\sin\\theta}{A + B\\cos\\theta}', symbols: 'θ angle between A and B (tail to tail), α angle of R from A', validity: 'Any two vectors.', why: 'The right triangle in the parallelogram has sides A + B cos θ and B sin θ.' },
    { id: 'unit-vector', name: 'Unit vector', tex: '\\hat{A} = \\dfrac{\\vec{A}}{A}', symbols: 'î, ĵ, k̂ along x, y, z', validity: 'Any non-zero vector.', why: 'Dividing by the size leaves only the direction.' },
    { id: 'dot', name: 'Scalar product', tex: '\\vec{A}\\cdot\\vec{B} = AB\\cos\\theta = A_xB_x + A_yB_y + A_zB_z', symbols: 'a scalar; zero for perpendicular vectors', validity: 'Any two vectors.', why: 'î·î = 1 and î·ĵ = 0.' },
    { id: 'cross', name: 'Vector product', tex: '|\\vec{A}\\times\\vec{B}| = AB\\sin\\theta,\\quad \\vec{A}\\times\\vec{B} = (A_xB_y - A_yB_x)\\hat{k}\\ \\text{(xy-plane)}', symbols: 'direction by the right-hand rule; B × A = −A × B', validity: 'Any two vectors.', why: 'î × ĵ = k̂, ĵ × î = −k̂, î × î = 0.' },
    { id: 'velocity', name: 'Velocity and acceleration', tex: '\\vec{v} = \\dfrac{d\\vec{r}}{dt} = v_x\\hat{i} + v_y\\hat{j},\\quad \\vec{a} = \\dfrac{d\\vec{v}}{dt}', symbols: 'v along the tangent to the path', validity: 'Any motion.', why: 'Each coordinate changes at its own rate.' },
    { id: 'const-accel', name: 'Constant acceleration', tex: '\\vec{v} = \\vec{v}_0 + \\vec{a}t,\\quad \\vec{r} = \\vec{r}_0 + \\vec{v}_0t + \\tfrac{1}{2}\\vec{a}t^2', symbols: 'one equation per axis', validity: 'Constant a only.', why: 'Two straight-line motions sharing one clock.' },
    { id: 'path', name: 'Path of a projectile', tex: 'y = x\\tan\\theta - \\dfrac{g x^2}{2u^2\\cos^2\\theta}', symbols: 'u launch speed, θ above the horizontal', validity: 'No air resistance.', why: 'Eliminate t from x = (u cos θ)t and y = (u sin θ)t − ½gt².' },
    { id: 'projectile', name: 'Time, height and range', tex: 'T = \\dfrac{2u\\sin\\theta}{g},\\quad H = \\dfrac{u^2\\sin^2\\theta}{2g},\\quad R = \\dfrac{u^2\\sin 2\\theta}{g}', symbols: 'R_max = u²/g at 45°; θ and 90° − θ give equal R', validity: 'Launch and landing at the same level; no air resistance.', why: 'Rise time u sin θ/g, doubled; R = (u cos θ)T.' },
    { id: 'horizontal-throw', name: 'Thrown horizontally from height h', tex: 't = \\sqrt{\\dfrac{2h}{g}},\\quad x = u\\sqrt{\\dfrac{2h}{g}},\\quad v = \\sqrt{u^2 + 2gh}', symbols: 'u horizontal launch speed', validity: 'No air resistance.', why: 'The fall is free fall from rest; the sideways motion is steady.' },
    { id: 'circular', name: 'Uniform circular motion', tex: '\\omega = \\dfrac{2\\pi}{T} = 2\\pi\\nu,\\quad v = \\omega R,\\quad a_c = \\dfrac{v^2}{R} = \\omega^2R', symbols: 'ω in rad/s; a_c towards the centre', validity: 'Constant speed on a circle.', why: 'The velocity turns through the same angle as the radius.' },
    { id: 'relative', name: 'Relative velocity in a plane (Entrance)', tex: '\\vec{v}_{AB} = \\vec{v}_A - \\vec{v}_B,\\quad t = \\dfrac{d}{v},\\quad \\text{drift} = \\dfrac{ud}{v},\\quad \\sin\\alpha = \\dfrac{u}{v}', symbols: 'river of width d, boat v relative to water, current u', validity: 'JEE and NEET; not CBSE.', why: 'Perpendicular velocities act independently.' },
  ],
  derivations: [
    { title: 'Magnitude and direction of the resultant (parallelogram law)', storyboardId: 'sb-resultant' },
    { title: 'The path of a projectile is a parabola', storyboardId: 'sb-trajectory' },
    { title: 'Time of flight, greatest height and range', storyboardId: 'sb-range' },
    { title: 'Centripetal acceleration a = v²/R', storyboardId: 'sb-centripetal' },
  ],
  diagrams: [
    { title: 'Triangle and parallelogram of vectors', labels: ['A and B with arrowheads', 'resultant R', 'angle θ between A and B'] },
    { title: 'Resolution of a vector', labels: ['A at angle θ to x', 'A_x = A cos θ along x', 'A_y = A sin θ along y'] },
    { title: 'Right-hand rule for A × B', labels: ['A and B in a plane', 'fingers curl from A to B', 'thumb along A × B'] },
    { title: 'Projectile path', labels: ['launch speed u at θ', 'u cos θ unchanged', 'v_y = 0 at the top', 'greatest height H', 'range R'] },
    { title: 'Uniform circular motion', labels: ['radius R', 'velocity along the tangent', 'centripetal acceleration towards the centre'] },
  ],
  traps: [
    'Speed, distance, current and work are scalars; only arrows that add by the triangle law are vectors.',
    'With θ the angle between the vectors, the resultant has +2AB cos θ.',
    'The component along the side the angle is measured from takes cos θ.',
    'A × B = −B × A; the dot product does not care about order.',
    'The velocity is along the tangent to the path; the acceleration need not be.',
    'At the top of a projectile’s path the velocity is u cos θ, not zero, and the acceleration is still g.',
    'Time of flight is twice the time to the top.',
    'The range has sin 2θ; H has sin² θ and 2g.',
    'A horizontal throw lands at the same time as a body dropped from the same height.',
    'Uniform circular motion is accelerated motion: a_c = v²/R towards the centre, and its direction keeps turning.',
  ],
};
