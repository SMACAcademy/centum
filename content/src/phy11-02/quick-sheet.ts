import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XI-2 (master prompt §7.6). Entrance-only lines say so. g = 9.8 m/s² unless stated. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'displacement', name: 'Displacement', tex: '\\Delta x = x_2 - x_1', symbols: 'positions in a chosen frame', validity: 'Any straight-line motion.', why: 'Only the end points matter, with signs.' },
    { id: 'average', name: 'Average velocity and speed', tex: '\\bar{v} = \\dfrac{\\Delta x}{\\Delta t},\\quad \\text{average speed} = \\dfrac{\\text{path length}}{\\Delta t}', symbols: 'average speed ≥ |v̄|', validity: 'Any interval.', why: 'Path length is never less than the size of the displacement.' },
    { id: 'equal-distances', name: 'Equal distances at two speeds', tex: '\\bar{v} = \\dfrac{2v_1v_2}{v_1 + v_2}', symbols: 'v₁, v₂ on the two legs', validity: 'Equal distances (equal times: the plain mean).', why: 'More time is spent at the lower speed.' },
    { id: 'instantaneous', name: 'Instantaneous velocity and acceleration', tex: 'v = \\dfrac{dx}{dt},\\quad a = \\dfrac{dv}{dt} = \\dfrac{d^2x}{dt^2}', symbols: 'slopes of the x–t and v–t graphs', validity: 'Any motion.', why: 'The limit of the average over a shrinking interval.' },
    { id: 'integrals', name: 'Integration', tex: 'v = v_0 + \\int_0^t a\\,dt,\\quad x = x_0 + \\int_0^t v\\,dt', symbols: 'v₀, x₀ the starting values', validity: 'Any acceleration, constant or not.', why: 'Areas under the a–t and v–t graphs.' },
    { id: 'suvat', name: 'Uniformly accelerated motion', tex: 'v = u + at,\\quad x = ut + \\tfrac{1}{2}at^2,\\quad v^2 = u^2 + 2ax,\\quad x = \\tfrac{1}{2}(u + v)t', symbols: 'u initial velocity, a constant acceleration', validity: 'Constant a only.', why: 'Slope and area of a straight-line v–t graph.' },
    { id: 'nth-second', name: 'Distance in the nth second', tex: 's_n = u + \\dfrac{a}{2}(2n - 1)', symbols: 'n a whole number of seconds', validity: 'Constant a.', why: 'x(n) − x(n − 1).' },
    { id: 'free-fall', name: 'Free fall and vertical throws', tex: 'h = \\tfrac{1}{2}gt^2,\\quad v^2 = 2gh,\\quad H = \\dfrac{u^2}{2g},\\quad T = \\dfrac{2u}{g}', symbols: 'g = 9.8 m s⁻² downwards', validity: 'No air resistance.', why: 'Uniform acceleration with a = −g (up positive).' },
    { id: 'stopping', name: 'Stopping distance', tex: 'd = u\\,t_r + \\dfrac{u^2}{2a}', symbols: 't_r reaction time, a deceleration', validity: 'Steady braking.', why: 'Full speed while reacting, then v² = u² − 2ad.' },
    { id: 'relative', name: 'Relative velocity on a line (Entrance)', tex: 'v_{AB} = v_A - v_B,\\quad a_{AB} = a_A - a_B', symbols: 'signs along the line', validity: 'JEE and NEET; not CBSE.', why: 'Seen from B, B’s own motion is taken away.' },
  ],
  derivations: [
    { title: 'Equations of uniformly accelerated motion from the v–t graph', storyboardId: 'sb-graphical' },
    { title: 'Equations of uniformly accelerated motion by calculus', storyboardId: 'sb-calculus' },
  ],
  diagrams: [
    { title: 'x–t graphs', labels: ['rest: horizontal line', 'uniform motion: straight sloping line', 'uniform acceleration: parabola', 'axes x (m) and t (s)'] },
    { title: 'v–t graph for uniform acceleration', labels: ['line from u to v', 'slope = a', 'rectangle ut', 'triangle ½at²'] },
    { title: 'Vertical throw, v–t (up positive)', labels: ['starts at +u', 'crosses zero at the top, t = u/g', 'ends at −u, t = 2u/g', 'slope −g throughout'] },
  ],
  traps: [
    'Say which frame: rest and motion are relative.',
    'Displacement has a sign; path length never does. A round trip has zero average velocity.',
    'For equal distances, the average speed is 2v₁v₂/(v₁ + v₂), not the mean.',
    'A falling x–t line is motion in −x, not slowing down; the x–t graph is not the path.',
    'v = dx/dt at the instant, never x/t.',
    'Negative a does not always mean slowing down: compare the signs of v and a.',
    'At the top of a throw v = 0 but a = g.',
    'Area under v–t is displacement; slope is acceleration.',
    'The equations of motion need constant a; for a(t) or v(t) given as formulas, integrate.',
    'Braking distance goes as u²: twice the speed, four times the distance, plus the reaction distance.',
  ],
};
