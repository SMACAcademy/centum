import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/** Lessons for XII-4: 3–6 teaching blocks per concept, each with an exam note. Original wording (ADR 0005). */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
const AXES = 'The page is the x–y plane, with x to the right and y up the page; ⊙ means out of the page and ⊗ into it.';

const check = (
  n: number,
  conceptId: string,
  q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>,
  exams: ExamTag[] = CBSE,
): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: { id: `chk:${CH}:${String(n).padStart(2, '0')}`, templateId: null, chapterId: CH, conceptId, kind: 'mcq', difficulty: 'easy', learningStage: exams.includes('cbse12') ? 'foundation' : 'entrance', exams, marks: 1, ...q },
});

const LAB = `${CH}.lab.lorentz`;

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'magnetic-field',
    blocks: [
      {
        type: 'text',
        md: 'Hold a compass close under a wire and switch on a large current: the needle swings round until it lies **across** the wire, tangent to a circle centred on it. Reverse the current and the needle turns the other way; a bigger current or a closer needle gives a bigger swing. Iron filings sprinkled round the wire settle in rings. This was Oersted’s observation of 1820: **moving charges make a magnetic field**.',
      },
      {
        type: 'steps',
        title: 'What the field is',
        steps: [
          { title: 'A vector field', md: 'At every point there is a field $\\vec B$, with a size (in tesla, T) and a direction: the way a small compass needle’s north end points.' },
          { title: 'Superposition', md: 'The field of several currents is the vector sum of the field of each, exactly as for electric fields.' },
          { title: 'Field lines', md: 'Field lines of B always close on themselves. Unlike electric field lines, they never start or end on a “magnetic charge”.' },
          { title: 'Drawing in 3D', md: 'A dot ⊙ is a field or current coming **out of** the page (the tip of an arrow); a cross ⊗ is going **into** it (the tail feathers).' },
        ],
      },
      {
        type: 'why',
        md: 'A charge at rest has an electric field and no magnetic field. Set it moving and it also makes a magnetic field, and only a moving charge feels one. The two fields are two sides of one interaction, which is why the chapter starts from moving charges.',
      },
      { type: 'lab', labId: LAB, mode: 'field' },
      check(1, 'magnetic-field', {
        prompt: 'A long straight wire runs vertically through a horizontal card, with a strong current flowing up. Small compasses stand on the card round the wire. How do their needles line up (ignoring the earth’s field)?',
        options: [
          { id: 'a', text: 'Along circles round the wire' },
          { id: 'b', text: 'Pointing straight at the wire' },
          { id: 'c', text: 'Pointing straight away from the wire' },
          { id: 'd', text: 'All parallel to one another' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Think of the iron filings round a current.'],
        working: [{ title: 'Field of a wire', text: 'The field lines of a straight current are circles centred on the wire, so each needle is tangent to a circle.' }],
        explanation: 'Oersted found the needle at right angles to the line joining it to the wire.',
        errors: [{ value: 'b', mistake: 'Pointed the needles at the wire', why: 'The field of a current circles round it; it is not radial.', misconceptionId: 'oersted-needle', key: true }],
      }),
      { type: 'exam', md: 'For Oersted’s experiment write three observations in separate lines: the needle sets at right angles to the wire, the deflection reverses with the current, and it grows with the current or as the needle comes closer. Give the conclusion: a current produces a magnetic field.' },
    ],
  },
  {
    conceptId: 'lorentz-force',
    blocks: [
      {
        type: 'text',
        md: 'A charge q with velocity $\\vec v$ in fields $\\vec E$ and $\\vec B$ feels the **Lorentz force** $$\\vec F = q\\left(\\vec E + \\vec v\\times\\vec B\\right)$$ The magnetic part has size $qvB\\sin\\theta$, with θ the angle between $\\vec v$ and $\\vec B$. It is zero for a charge at rest and for one moving along B, and it is always at right angles to both $\\vec v$ and $\\vec B$.',
      },
      {
        type: 'steps',
        title: 'Finding the direction of v × B',
        steps: [
          { title: 'Fingers', md: 'Point the fingers of the right hand along $\\vec v$.' },
          { title: 'Curl', md: 'Curl them towards $\\vec B$ through the smaller angle.' },
          { title: 'Thumb', md: 'The thumb points along $\\vec v\\times\\vec B$: the force on a **positive** charge. For a negative charge, such as an electron, the force is the opposite way.' },
          { title: 'Check with axes', md: '$\\hat x\\times\\hat y = \\hat z$: a proton moving along +x in a field along +y is pushed along +z; an electron, along −z.' },
        ],
      },
      {
        type: 'why',
        md: 'Because the magnetic force is always at right angles to the velocity, it can turn a charge but never speed it up: it does **no work**, and the kinetic energy stays the same. An electric force qE can do work. The unit of B follows from F = qvB: 1 T = 1 N s C⁻¹ m⁻¹. The tesla is large; the gauss is 10⁻⁴ T, and the earth’s field is a few times 10⁻⁵ T.',
      },
      {
        type: 'example',
        title: 'Straight through crossed fields',
        md: 'A beam moves to the right with E down the page and B into it. On a positive charge qE is down and qvB (v × B) is up. The beam goes straight on when they balance: $$qE = qvB \\Rightarrow v = \\dfrac{E}{B}$$ With E = 4 kV/m and B = 20 mT, $v = \\dfrac{4000}{0.02} = 2\\times10^5$ m/s, for any charge or mass: an electron feels both forces reversed, and they still cancel.',
      },
      { type: 'lab', labId: LAB, mode: 'charge' },
      check(2, 'lorentz-force', {
        prompt: 'A proton moves through a uniform magnetic field. Which of these can the magnetic force on it change?',
        options: [
          { id: 'a', text: 'Only the direction of its velocity' },
          { id: 'b', text: 'Only its speed' },
          { id: 'c', text: 'Both its speed and its direction' },
          { id: 'd', text: 'Neither: a magnetic field exerts no force on a proton' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which way does qv × B point compared with v?'],
        working: [{ title: 'No work', text: 'F is at right angles to v, so F·v = 0: no work is done and the speed stays the same, but the direction turns.' }],
        explanation: 'The magnetic force turns a moving charge without changing its kinetic energy.',
        errors: [{ value: 'c', mistake: 'Thought the force can change the speed', why: 'A force at right angles to the motion does no work.', misconceptionId: 'magnetic-force-work', key: true }],
      }),
      { type: 'exam', md: 'Write the Lorentz force in vector form, $\\vec F = q(\\vec E + \\vec v\\times\\vec B)$, then the size $qvB\\sin\\theta$. In direction questions say which rule you used and the sign of the charge: “right-hand rule, q > 0, so F is along v × B, up the page”.' },
    ],
  },
  {
    conceptId: 'force-on-conductor',
    blocks: [
      {
        type: 'text',
        md: 'A straight rod of length l and cross-section A holds nlA carriers, each of charge q drifting at $\\vec v_d$. In a field $\\vec B$ the total force is $(nlA)q\\,\\vec v_d\\times\\vec B$. Since $nqv_dA = I$, $$\\vec F = I\\,\\vec l\\times\\vec B, \\qquad F = BIl\\sin\\theta$$ with $\\vec l$ along the current. B here is the **external** field; the wire’s own field does not push it.',
      },
      {
        type: 'table',
        caption: 'Force on a straight wire in a uniform field',
        head: ['Wire compared with B', 'sin θ', 'Force'],
        rows: [
          ['Along B (θ = 0 or 180°)', '0', 'None'],
          ['At 30° (or 150°)', '½', '½ BIl'],
          ['At right angles (θ = 90°)', '1', 'BIl, the greatest'],
        ],
      },
      {
        type: 'example',
        title: 'Making the threads go slack',
        md: 'A rod of mass 40 g and length 50 cm hangs from two threads in a horizontal field of 0.4 T at right angles to it. With g = 9.8 m s⁻², the threads go slack when $BIl = mg$: $$I = \\dfrac{mg}{Bl} = \\dfrac{0.04\\times9.8}{0.4\\times0.5} = 1.96\\,\\text{A}$$ flowing the way that makes $I\\vec l\\times\\vec B$ point up.',
      },
      { type: 'lab', labId: LAB, mode: 'wire' },
      { type: 'exam', md: 'Put l in metres. State the direction with the rule: fingers along I, curl towards B, thumb along F (or Fleming’s left-hand rule, which gives the same answer). One mark is often for the direction alone.' },
    ],
  },
  {
    conceptId: 'charge-motion',
    blocks: [
      {
        type: 'text',
        md: '**Entrance (JEE, NEET).** A charge moving at right angles to a uniform field feels a force qvB towards a centre: it moves on a circle. Equating it to the centripetal force, $$qvB = \\dfrac{mv^2}{r} \\Rightarrow r = \\dfrac{mv}{qB}, \\qquad \\omega = \\dfrac{qB}{m}, \\qquad T = \\dfrac{2\\pi m}{qB}$$ A faster charge goes round a bigger circle in exactly the same time.',
      },
      {
        type: 'why',
        md: 'If $\\vec v$ makes an angle θ with $\\vec B$, split it: $v\\sin\\theta$ across B goes round a circle of radius $mv\\sin\\theta/qB$, and $v\\cos\\theta$ along B is untouched. Together they make a **helix**, whose pitch (the distance along B in one turn) is $$p = v\\cos\\theta\\cdot T = \\dfrac{2\\pi m v\\cos\\theta}{qB}$$',
      },
      {
        type: 'example',
        title: 'A proton in 0.2 T',
        md: 'A proton (m = 1.7 × 10⁻²⁷ kg, q = 1.6 × 10⁻¹⁹ C) at 4 × 10⁵ m/s across 0.2 T: $$r = \\dfrac{1.7\\times10^{-27}\\times4\\times10^5}{1.6\\times10^{-19}\\times0.2} \\approx 2.1\\,\\text{cm}, \\qquad T = \\dfrac{2\\pi\\times1.7\\times10^{-27}}{1.6\\times10^{-19}\\times0.2} \\approx 0.33\\,\\mu\\text{s}$$',
      },
      { type: 'lab', labId: LAB, mode: 'orbit' },
      check(
        3,
        'charge-motion',
        {
          prompt: '(Entrance) A proton circles in a uniform magnetic field. Its speed is doubled. What happens to the time it takes to go round once?',
          options: [
            { id: 'a', text: 'It stays the same' },
            { id: 'b', text: 'It doubles' },
            { id: 'c', text: 'It halves' },
            { id: 'd', text: 'It becomes four times as long' },
          ],
          answer: 'a',
          conventions: [],
          hints: ['T = 2πr/v, and r = mv/qB.'],
          working: [{ title: 'Period', text: 'Doubling v doubles r, so 2πr/v = 2πm/qB does not change.' }],
          explanation: 'The period does not depend on the speed: the basis of the cyclotron.',
          errors: [{ value: 'b', mistake: 'Thought a bigger circle takes longer', why: 'The charge also goes twice as fast round it.', misconceptionId: 'period-depends-speed', key: true }],
        },
        ENTRANCE,
      ),
      { type: 'exam', md: 'This section is in the NCERT text but not in the CBSE 2026-27 theory list; JEE and NEET ask it often. State the particle’s mass and charge, use r = mv/|q|B and T = 2πm/|q|B, and give the sense of turning from the sign of q.' },
    ],
  },
  {
    conceptId: 'biot-savart',
    blocks: [
      {
        type: 'text',
        md: 'A short element $d\\vec l$ of a wire carrying I makes, at a point whose displacement from the element is $\\vec r$, a field $$d\\vec B = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{I\\,d\\vec l\\times\\vec r}{r^3}, \\qquad dB = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{I\\,dl\\sin\\theta}{r^2}$$ with θ the angle between $d\\vec l$ and $\\vec r$, and $\\dfrac{\\mu_0}{4\\pi} = 10^{-7}$ T m/A in vacuum.',
      },
      {
        type: 'table',
        caption: 'Biot–Savart compared with Coulomb',
        head: ['', 'Electric field of a charge', 'Magnetic field of a current element'],
        rows: [
          ['Source', 'A scalar, q', 'A vector, I dl'],
          ['Falls with distance', 'As 1/r²', 'As 1/r²'],
          ['Direction', 'Along r', 'At right angles to both dl and r'],
          ['Depends on angle', 'No', 'Yes, as sin θ: zero along the element’s line'],
        ],
      },
      {
        type: 'why',
        md: 'The constants of the two laws are tied together: $\\varepsilon_0\\mu_0 = 1/c^2$. Fixing one fixes the other, since the speed of light is a constant.',
      },
      check(4, 'biot-savart', {
        prompt: 'A short current element lies along the x axis at the origin. At which point, 10 cm from it, is its magnetic field zero?',
        options: [
          { id: 'a', text: 'On the x axis' },
          { id: 'b', text: 'On the y axis' },
          { id: 'c', text: 'On the z axis' },
          { id: 'd', text: 'Nowhere: the field is the same all round at 10 cm' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['dB goes as sin θ, θ between dl and r.'],
        working: [{ title: 'Angle', text: 'On the x axis r is along dl, so θ = 0 and dB = 0.' }],
        explanation: 'A current element makes no field along its own line.',
        errors: [{ value: 'd', mistake: 'Treated the element like a point charge', why: 'The Biot–Savart law depends on the angle between dl and r.', misconceptionId: 'bs-along-element-max', key: true }],
      }),
      { type: 'exam', md: 'State the law in vector form and in magnitude form, name each symbol, and give the direction: at right angles to the plane of dl and r, by the right-hand screw rule.' },
    ],
  },
  {
    conceptId: 'circular-loop',
    blocks: [
      {
        type: 'storyboard',
        id: 'sb-loop-axis',
        title: 'Field on the axis of a circular loop, from Biot–Savart',
        steps: [
          { md: 'Draw a loop of radius R in the y–z plane, centre O, carrying I, and a point P on its axis (the x axis) at OP = x. Take an element dl at the top of the loop.', changed: ['figure'], marks: 0.5 },
          { md: 'dl is at right angles to the line r from it to P, and $r^2 = x^2 + R^2$, so $dB = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{I\\,dl}{x^2 + R^2}$, at right angles to the plane of dl and r.', changed: ['dB'], marks: 1 },
          { md: 'Split dB into $dB_x$ along the axis and $dB_\\perp$ across it. The element diametrically opposite gives an equal and opposite $dB_\\perp$: the perpendicular parts cancel round the loop.', changed: ['components'], marks: 0.5 },
          { md: 'Along the axis, $dB_x = dB\\cos\\phi$ with $\\cos\\phi = \\dfrac{R}{(x^2 + R^2)^{1/2}}$, so $dB_x = \\dfrac{\\mu_0 I R\\,dl}{4\\pi(x^2 + R^2)^{3/2}}$.', changed: ['dBx'], marks: 0.5 },
          { md: 'Sum over the loop, $\\oint dl = 2\\pi R$: $$B = \\dfrac{\\mu_0 I R^2}{2(x^2 + R^2)^{3/2}}$$ along the axis; for N turns multiply by N. At the centre, x = 0: $B_0 = \\dfrac{\\mu_0 N I}{2R}$.', changed: ['B', 'B₀'], marks: 0.5 },
        ],
      },
      {
        type: 'text',
        md: '**Direction:** curl the fingers of the right hand round the loop with the current; the thumb points along B on the axis. Seen from one side, a current going anticlockwise makes that face behave like a north pole; clockwise, a south pole.',
      },
      {
        type: 'example',
        title: 'A coil and a point on its axis',
        md: 'A coil of 20 turns, radius 3 cm, carries 2 A. At its centre $B_0 = \\dfrac{4\\pi\\times10^{-7}\\times20\\times2}{2\\times0.03} = 8.4\\times10^{-4}$ T. At 4 cm along the axis, $R^2 + x^2 = 25$ cm², so the field is $B_0\\times\\dfrac{3^3}{5^3} = 0.216\\,B_0 = 1.8\\times10^{-4}$ T.',
      },
      { type: 'lab', labId: LAB, mode: 'field' },
      { type: 'exam', md: 'The derivation (3 marks) needs a labelled figure, dB from Biot–Savart, the cancelling of the perpendicular parts with a reason, the cos φ factor and the sum $2\\pi R$. Finish with the centre value and the right-hand thumb rule for its direction.' },
    ],
  },
  {
    conceptId: 'ampere-law',
    blocks: [
      {
        type: 'text',
        md: '**Ampère’s circuital law:** round any closed loop, $$\\oint \\vec B\\cdot d\\vec l = \\mu_0 I_e$$ where $I_e$ is the net current through the surface the loop bounds. The sign is set by the right-hand rule: curl the fingers the way the loop is traversed and the thumb gives the positive current. When B is tangential and constant over a length L of the loop (and zero or normal elsewhere), it becomes $BL = \\mu_0 I_e$.',
      },
      {
        type: 'storyboard',
        id: 'sb-ampere-wire',
        title: 'Field of a long straight wire from Ampère’s law',
        steps: [
          { md: 'By symmetry the field of an infinitely long straight wire has the same size at every point of a circle of radius r centred on it, and is tangent to that circle.', changed: ['symmetry'], marks: 0.5 },
          { md: 'Take that circle as the Amperian loop: B is parallel to dl everywhere on it, so $\\oint \\vec B\\cdot d\\vec l = B\\times 2\\pi r$.', changed: ['line integral'], marks: 0.5 },
          { md: 'The current through the circle is I, so $B\\times2\\pi r = \\mu_0 I$.', changed: ['enclosed current'], marks: 0.5 },
          { md: '$$B = \\dfrac{\\mu_0 I}{2\\pi r}$$ along circles round the wire, given by the right-hand grip rule (thumb along I, fingers along B).', changed: ['B'], marks: 0.5 },
        ],
      },
      {
        type: 'why',
        md: 'The field of a long wire falls as 1/r and never becomes infinite at any finite distance, although the wire is infinitely long. Ampère’s law is not new physics beside Biot–Savart: it stands to Biot–Savart as Gauss’s law stands to Coulomb’s law, and it is useful only where symmetry lets B come out of the integral. At the centre of a single loop it does not help.',
      },
      { type: 'lab', labId: LAB, mode: 'field' },
      check(5, 'ampere-law', {
        prompt: 'A circle is drawn round a long straight wire carrying 3 A, and a second wire carrying 3 A the other way runs outside the circle. What is ∮B·dl round the circle?',
        options: [
          { id: 'a', text: 'μ₀ × 3 A' },
          { id: 'b', text: 'Zero' },
          { id: 'c', text: 'μ₀ × 6 A' },
          { id: 'd', text: 'It cannot be found without B at each point' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Only the current through the loop counts.'],
        working: [{ title: 'Enclosed current', text: 'Only the first wire passes through the circle: ∮B·dl = μ₀ × 3 A. The outside wire changes B along the circle but not the integral.' }],
        explanation: 'Currents outside the loop add nothing to the line integral.',
        errors: [{ value: 'b', mistake: 'Counted the current outside the loop', why: 'I_e is the current through the surface the loop bounds.', misconceptionId: 'ampere-outside-current', key: true }],
      }),
      { type: 'exam', md: 'State the law with the meaning of I_e and its sign rule, draw the Amperian circle, and write the four steps of the storyboard (2 marks). For the direction, draw the circles round the wire with arrows from the grip rule.' },
    ],
  },
  {
    conceptId: 'solenoid',
    blocks: [
      {
        type: 'text',
        md: 'A **solenoid** is a long wire wound in a tight helix, each turn nearly a circular loop. Between neighbouring turns their fields cancel; along the axis they add. For a long solenoid (length much greater than radius) the field **inside** is strong, uniform and along the axis, and the field **outside** is nearly zero.',
      },
      {
        type: 'steps',
        title: 'Reading the field of a solenoid (CBSE: qualitative)',
        steps: [
          { title: 'Direction', md: 'Curl the right-hand fingers with the current in the turns: the thumb gives B inside, along the axis.' },
          { title: 'Ends', md: 'The end where the current goes anticlockwise, seen from outside, acts as a north pole; the lines leave it and return outside to the other end.' },
          { title: 'Stronger field', md: 'More turns per metre or a larger current make the field inside stronger; a soft iron core makes it much stronger still.' },
          { title: 'Uniform inside', md: 'Away from the ends the field is the same everywhere inside, which is why solenoids are used to make uniform fields.' },
        ],
      },
      {
        type: 'why',
        md: '**Entrance:** a rectangular Amperian loop with one side of length h inside, along the axis, and the opposite side outside, encloses nh turns: $Bh = \\mu_0 (nh) I$, so $B = \\mu_0 n I$, n the turns per metre. The CBSE 2026-27 syllabus treats the solenoid only qualitatively, so this result is not asked as a CBSE numerical.',
      },
      { type: 'lab', labId: LAB, mode: 'field' },
      { type: 'exam', md: 'CBSE expects the field pattern (a labelled sketch: uniform parallel lines inside, weak field outside, N and S ends) and the reason the inside field is uniform. Do not quote the solenoid formula in a CBSE answer unless it is asked for.' },
    ],
  },
  {
    conceptId: 'parallel-currents',
    blocks: [
      {
        type: 'storyboard',
        id: 'sb-parallel-force',
        title: 'Force between two long parallel currents',
        steps: [
          { md: 'Wires a and b, a distance d apart, carry $I_a$ and $I_b$ the same way. Wire a makes at every point of b the field $B_a = \\dfrac{\\mu_0 I_a}{2\\pi d}$, at right angles to b (grip rule).', changed: ['Ba'], marks: 0.5 },
          { md: 'A length L of b feels $F_{ba} = I_b L B_a = \\dfrac{\\mu_0 I_a I_b L}{2\\pi d}$, directed towards a (by $I\\vec l\\times\\vec B$).', changed: ['F'], marks: 0.5 },
          { md: 'In the same way a feels an equal force towards b, so $\\vec F_{ab} = -\\vec F_{ba}$, as Newton’s third law needs. Opposite currents push apart.', changed: ['third law'], marks: 0.5 },
          { md: 'Per unit length, $f = \\dfrac{\\mu_0 I_a I_b}{2\\pi d}$. With $I_a = I_b = 1$ A and d = 1 m, f = 2 × 10⁻⁷ N/m: the 1946 definition of the ampere.', changed: ['f', 'ampere'], marks: 0.5 },
        ],
      },
      {
        type: 'text',
        md: '**Parallel currents attract, antiparallel currents repel**: the opposite of charges, where like repel. The 1946 definition of the ampere was the steady current which, in two very long thin straight wires 1 m apart in vacuum, gives a force of 2 × 10⁻⁷ N on each metre. The coulomb then follows as the charge carried by 1 A in 1 s. (Since 2019 the SI fixes the ampere through the charge of the electron.)',
      },
      {
        type: 'example',
        title: 'Two busbars',
        md: 'Two long wires 5 cm apart carry 20 A and 10 A in opposite directions: $$f = \\dfrac{2\\times10^{-7}\\times20\\times10}{0.05} = 8\\times10^{-4}\\,\\text{N/m}$$ on each, pushing them apart. Both wires feel the same force, even though their currents differ.',
      },
      { type: 'lab', labId: LAB, mode: 'parallel' },
      { type: 'exam', md: 'The derivation earns marks for the field of one wire at the other, the force on a length L, the direction (attraction for parallel currents) and the definition of the ampere stated in full: steady current, very long thin wires, 1 m apart, vacuum, 2 × 10⁻⁷ N per metre.' },
    ],
  },
  {
    conceptId: 'torque-loop',
    blocks: [
      {
        type: 'storyboard',
        id: 'sb-torque-loop',
        title: 'Torque on a rectangular loop in a uniform field',
        steps: [
          { md: 'A rectangular loop ABCD, sides AB = CD = b and BC = DA = a, carries I in a uniform field B; its normal makes an angle θ with B.', changed: ['figure'], marks: 0.5 },
          { md: 'The forces on BC and DA are equal, opposite and along the same line (the axis of rotation): they cancel and give no torque.', changed: ['BC, DA'], marks: 0.5 },
          { md: 'The sides AB and CD are at right angles to B, so each feels $F = IbB$, in opposite directions: no net force, but they are not in one line.', changed: ['AB, CD'], marks: 0.5 },
          { md: 'Their lines of action are $a\\sin\\theta$ apart, so the couple is $\\tau = IbB\\times a\\sin\\theta = IAB\\sin\\theta$, with A = ab.', changed: ['τ'], marks: 1 },
          { md: 'With $\\vec m = NI\\vec A$ for N turns, $\\vec\\tau = \\vec m\\times\\vec B$: greatest (NIAB) with the plane of the loop along B, zero with m along B (stable) or against B (unstable).', changed: ['m × B'], marks: 0.5 },
        ],
      },
      {
        type: 'why',
        md: 'A uniform field gives a loop **no net force** but a **couple**, which turns the moment m towards B, just as a uniform E turns an electric dipole. That is why a compass needle, or any magnetic dipole, lines up with the field.',
      },
      {
        type: 'table',
        caption: 'Torque on a coil, θ between the normal and B',
        head: ['Position', 'θ', 'Torque'],
        rows: [
          ['Plane along B', '90°', 'NIAB, the greatest'],
          ['Plane at 30° to B', '60°', 'NIAB × 0.866'],
          ['Plane at right angles to B, m along B', '0°', 'Zero: stable'],
          ['m against B', '180°', 'Zero: unstable'],
        ],
      },
      { type: 'lab', labId: LAB, mode: 'torque' },
      { type: 'exam', md: 'Name the angle you use. If a question gives the angle between B and the **plane** of the coil, the normal is at 90° minus that. The derivation needs the figure, both pairs of forces and the arm $a\\sin\\theta$.' },
    ],
  },
  {
    conceptId: 'magnetic-dipole',
    blocks: [
      {
        type: 'text',
        md: 'A plane loop of N turns, area A, carrying I has a **magnetic moment** $$\\vec m = NI\\vec A$$ in A m², along the normal given by the right-hand thumb rule (fingers with the current). Far along its axis, the loop’s field $\\mu_0 I R^2/2(x^2 + R^2)^{3/2}$ becomes $$B = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{2m}{x^3}$$ and in its own plane far away, $\\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{m}{x^3}$.',
      },
      {
        type: 'table',
        caption: 'Electric dipole and current loop',
        head: ['', 'Electric dipole', 'Current loop'],
        rows: [
          ['Moment', 'p = qd', 'm = NIA'],
          ['Far field on the axis', '(1/4πε₀) 2p/x³', '(μ₀/4π) 2m/x³'],
          ['Far field on the bisector', '(1/4πε₀) p/x³', '(μ₀/4π) m/x³'],
          ['Torque in a uniform field', 'p × E', 'm × B'],
          ['Made of', 'Two charges', 'A current: no magnetic charges are known'],
        ],
      },
      {
        type: 'why',
        md: 'Swap p for m and 1/ε₀ for μ₀ and the dipole formulas carry over. The difference is deep: an electric dipole is two charges, but a current loop is itself the simplest magnetic element. This led Ampère to suggest that all magnetism comes from circulating currents.',
      },
      check(6, 'magnetic-dipole', {
        prompt: 'A flat coil lies on the page with its current flowing anticlockwise as seen by the reader. Which way does its magnetic moment point?',
        options: [
          { id: 'a', text: 'Out of the page (⊙)' },
          { id: 'b', text: 'Into the page (⊗)' },
          { id: 'c', text: 'Along the page, in the direction of the current at the top' },
          { id: 'd', text: 'It has no direction' },
        ],
        answer: 'a',
        conventions: [AXES],
        hints: ['Curl the fingers of the right hand with the current.'],
        working: [{ title: 'Thumb rule', text: 'Fingers anticlockwise as seen from the front: the thumb points towards the reader, out of the page.' }],
        explanation: 'The moment of a loop is along its normal, given by the right-hand thumb rule.',
        errors: [
          { value: 'b', mistake: 'Curled the hand the wrong way', why: 'Anticlockwise as seen from the front gives a moment towards the viewer.', misconceptionId: 'moment-direction', key: true },
          { value: 'c', mistake: 'Put the moment in the plane of the coil', why: 'The area vector, and so m, is normal to the plane.', misconceptionId: 'moment-direction' },
        ],
      }),
      { type: 'exam', md: 'Give m = NIA with its unit (A m²) and direction rule. To show a loop is a dipole: start from the axial field, take x ≫ R, write A = πR² and compare with the electric dipole’s axial field.' },
    ],
  },
  {
    conceptId: 'galvanometer',
    blocks: [
      {
        type: 'text',
        md: 'A **moving coil galvanometer** has a coil of N turns, area A, on a soft-iron core between curved magnet poles. The **radial field** keeps the plane of the coil along B at every deflection, so the torque is always NIAB (sin θ = 1). A spring of torsion constant k balances it: $$k\\phi = NIAB \\Rightarrow \\phi = \\left(\\dfrac{NAB}{k}\\right)I$$ The deflection is proportional to the current. **Current sensitivity** is φ/I = NAB/k; **voltage sensitivity** is φ/V = NAB/kG, with G the resistance of the coil. (The reprint writes the coil’s resistance as $R_G$ and the shunt as $r_s$; these pages use G and S, as the marking schemes do.)',
      },
      {
        type: 'storyboard',
        id: 'sb-meters',
        title: 'Converting a galvanometer into an ammeter and a voltmeter',
        steps: [
          { md: 'The coil (resistance G) gives full-scale deflection at a small current $I_g$, of the order of microamperes to milliamperes.', changed: ['Ig, G'], marks: 0.5 },
          { md: '**Ammeter:** join a small shunt S in parallel. At full scale $I_g$ goes through the coil and $I - I_g$ through S, at the same p.d.: $I_g G = (I - I_g)S$.', changed: ['shunt'], marks: 0.5 },
          { md: 'So $S = \\dfrac{I_g G}{I - I_g}$, and the ammeter’s resistance $\\dfrac{GS}{G + S}$ is very small, as it must be in series.', changed: ['S'], marks: 0.5 },
          { md: '**Voltmeter:** join a large R in series. At full scale $V = I_g(G + R)$, so $R = \\dfrac{V}{I_g} - G$, and the voltmeter draws very little current.', changed: ['R'], marks: 1 },
        ],
      },
      {
        type: 'why',
        md: 'Doubling the turns doubles the current sensitivity, but the longer wire also roughly doubles G, so the voltage sensitivity NAB/kG stays about the same. A galvanometer alone cannot be an ammeter: it would go off scale and, in series, its resistance would change the current it measures.',
      },
      { type: 'lab', labId: LAB, mode: 'galvanometer' },
      check(7, 'galvanometer', {
        prompt: 'Which change converts a galvanometer into an ammeter of large range?',
        options: [
          { id: 'a', text: 'A small resistance in parallel with the coil' },
          { id: 'b', text: 'A small resistance in series with the coil' },
          { id: 'c', text: 'A large resistance in parallel with the coil' },
          { id: 'd', text: 'A large resistance in series with the coil' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Most of the current must bypass the coil.'],
        working: [{ title: 'Shunt', text: 'A small shunt in parallel carries most of the current, and the meter’s resistance becomes small.' }],
        explanation: 'Small in parallel: ammeter. Large in series: voltmeter.',
        errors: [
          { value: 'd', mistake: 'Gave the voltmeter conversion', why: 'A large series resistance makes a voltmeter.', misconceptionId: 'ammeter-high-resistance', key: true },
          { value: 'b', mistake: 'Put the shunt in series', why: 'In series all the current still passes through the coil.', misconceptionId: 'shunt-in-series' },
        ],
      }),
      { type: 'exam', md: 'Board answers list the principle (torque on a coil in a field), the parts (coil, radial field, soft-iron core, spring, pointer and scale), φ = (NAB/k)I with the meaning of each symbol, and why the field is radial. For a conversion draw the circuit and write the equation of the full-scale condition before the answer.' },
    ],
  },
];
