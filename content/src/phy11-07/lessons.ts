import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-7 Gravitation: the teaching blocks and one check per concept. Nine lessons open on a
 * lab mode (docs/chapters/physics-11-07.md names it). The law of areas, g at a depth, the potential
 * energy, the escape speed and the orbital speed with T² ∝ r³ are storyboards whose marks equal their exam notes' and
 * their long answers'. Every distance says whether it is from the centre or from the surface. No number here is a case a
 * generator can draw or a hand-written question sets. Checked against the 2026-27 reprint, whose wording, examples and
 * figures are not used (ADR 0005).
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const IDS = ['a', 'b', 'c', 'd'] as const;

/** A check is written with the right answer first; it is moved to position k mod 4, so answers are spread over a to d. */
const check = (k: number, conceptId: string, q: CheckBody, exams: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet']): { type: 'check'; question: McqQuestion } => {
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, k % 4), right!, ...wrong.slice(k % 4)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
    type: 'check',
    question: {
      id: `chk:${CH}:${String(k).padStart(2, '0')}`,
      templateId: null,
      chapterId: CH,
      conceptId,
      kind: 'mcq',
      difficulty: 'easy',
      learningStage: exams.includes('cbse11') ? 'foundation' : 'entrance',
      exams,
      marks: 1,
      ...q,
      options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
      answer: relabel.get(q.answer)!,
      errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
    },
  };
};

/** g inside and outside a uniform Earth: a straight line up to the surface, then 1/r². */
const G_AGAINST_R: GraphFigure = {
  type: 'graph',
  xLabel: 'r',
  yLabel: 'g(r)',
  xUnit: 'in units of R',
  yUnit: 'in units of g',
  x: [0, 4],
  y: [0, 1.2],
  gridStep: [1, 0.2],
  series: [
    { label: 'Inside: g ∝ r', points: [[0, 0], [1, 1]], style: 'solid' },
    { label: 'Outside: g ∝ 1/r²', points: Array.from({ length: 31 }, (_, i): [number, number] => [1 + i / 10, Number((1 / (1 + i / 10) ** 2).toFixed(4))]), style: 'dashed' },
  ],
  ariaSummary: 'The acceleration due to gravity against the distance r from the centre of a uniform Earth: it rises in a straight line from zero at the centre to its greatest value at the surface, r = R, and then falls along a curve as one over r squared, getting close to zero without reaching it.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'kepler',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.orbits`, mode: 'kepler' },
      {
        type: 'text',
        md: 'From years of careful measurements of the planets, Kepler found three laws.\n\n- **Law of orbits**: each planet moves in an **ellipse** with the Sun at one **focus**, not at the centre. The nearest point to the Sun is the **perihelion**, the farthest the **aphelion**. Half the long axis is the **semi-major axis** a; for a circle it is the radius.\n- **Law of areas**: the line from the Sun to the planet sweeps out equal areas in equal times. Near the Sun the line is short, so the planet must move faster.\n- **Law of periods**: the square of the period is proportional to the cube of the semi-major axis, $$T^2\\propto a^3, \\qquad \\left(\\dfrac{T_2}{T_1}\\right)^2 = \\left(\\dfrac{a_2}{a_1}\\right)^3,$$ for all bodies going round the **same** centre.',
      },
      {
        type: 'storyboard',
        id: 'sb-areas',
        title: 'The law of areas comes from the conservation of angular momentum',
        steps: [
          { md: '**Set-up**: a planet of mass m is at $\\vec{r}$ from the Sun and moves with velocity $\\vec{v}$. In a short time Δt it moves $\\vec{v}\\,\\Delta t$.', changed: ['r', 'vΔt'] },
          { md: '**Area**: the line from the Sun sweeps a thin triangle, $\\Delta\\vec{A} = \\tfrac{1}{2}(\\vec{r}\\times\\vec{v}\\,\\Delta t)$.', changed: ['ΔA'], marks: 1 },
          { md: '**Bring in L**: $\\vec{v} = \\vec{p}/m$ and $\\vec{L} = \\vec{r}\\times\\vec{p}$, so $\\dfrac{\\Delta\\vec{A}}{\\Delta t} = \\dfrac{\\vec{L}}{2m}$.', changed: ['ΔA/Δt = L/2m'], marks: 1 },
          { md: '**L is constant**: the Sun’s pull points along the line to the Sun, so its torque about the Sun is zero. Hence $\\Delta A/\\Delta t$ is constant: equal areas in equal times.', changed: ['τ = 0', 'L constant'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A period from the size of the orbit.** An asteroid goes round the Sun in an orbit whose semi-major axis is 4 times the Earth’s. $\\left(\\dfrac{T}{1\\ \\text{yr}}\\right)^2 = 4^3 = 64$, so $T = 8$ years. By hand, take the root of the ratio first: $4^{3/2} = 2^3 = 8$.\n\n**Speeds at the two ends.** At the perihelion and the aphelion the velocity is at right angles to the line from the Sun, so $L = mrv$ there, and $r_pv_p = r_av_a$. A comet is 50 million km from the Sun at its nearest and 150 million km at its farthest. If it moves at 60 km/s at the nearest point, at the farthest it moves at $60\\times\\dfrac{50}{150} = 20$ km/s.',
      },
      check(1, 'kepler', {
        prompt: 'Two moons go round the same planet in circular orbits. The outer moon takes 27 times as long to go round once as the inner moon. How many times the inner moon’s distance from the centre of the planet is the outer moon’s?',
        options: [
          { id: 'a', text: '9' },
          { id: 'b', text: '27' },
          { id: 'c', text: '3' },
          { id: 'd', text: '5.2' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['T² ∝ r³, so r³ changes by 27². Take the cube root of 27 first.'],
        working: [{ title: 'Third law', text: '$\\left(\\dfrac{r_2}{r_1}\\right)^3 = 27^2$, so $\\dfrac{r_2}{r_1} = (27^{1/3})^2 = 3^2 = 9$.' }],
        explanation: 'Check: 9³ = 729 and 27² = 729.',
        errors: [
          { value: 'b', mistake: 'Took the period as proportional to the distance', why: 'It is T² that goes with r³; the outer moon has a longer path and is also slower.', misconceptionId: 'period-proportional', key: true },
          { value: 'c', mistake: 'Forgot to square the period', why: 'The cube root of 27 is 3, but r³ goes with T², not with T.', misconceptionId: 'cube-without-root' },
          { value: 'd', mistake: 'Took the period as proportional to the square of the distance', why: '√27 = 5.2 comes from T ∝ r²; the law is T² ∝ r³.', misconceptionId: 'period-squared' },
        ],
      }),
      { type: 'exam', md: 'The board asks you to state the three laws (1 mark each) or to prove the law of areas (3 marks): the area as half a vector product, the link with L, and the reason why L is constant. One-mark items ask where a planet is fastest. In numericals write the ratio form of $T^2\\propto a^3$ before you put in numbers.' },
    ],
  },
  {
    conceptId: 'universal-law',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gravity`, mode: 'field' },
      {
        type: 'text',
        md: 'Newton saw that the pull that makes a fruit fall is the same kind of pull that keeps the Moon in its orbit. **Every particle attracts every other particle** with a force $$F = \\dfrac{Gm_1m_2}{r^2}$$ along the line joining them. Here r is the distance between the particles and $G = 6.67\\times10^{-11}\\ \\text{N m}^2/\\text{kg}^2$.\n\n- The force goes with the **product** of the masses and falls as the **square** of the distance: 3 times as far, one ninth of the force.\n- The two forces are **equal and opposite**: a fruit pulls the Earth as hard as the Earth pulls the fruit. The Earth hardly moves only because its mass is so large.\n- It acts through anything: a body in between does not weaken it.',
      },
      {
        type: 'why',
        md: '**Many bodies: add vectors.** Each pull is just what it would be if the other bodies were not there. The total is the **vector sum**, $\\vec{F} = \\vec{F}_1 + \\vec{F}_2 + \\dots$ This is the principle of superposition.\n\n- Pulls in the same direction add; in opposite directions they subtract.\n- Pulls at right angles: $F = \\sqrt{F_1^2 + F_2^2}$.\n- **Use symmetry.** Equal masses at the corners of a square, or of an equilateral triangle, pull a body at the centre equally in directions that cancel, so the total is zero. If you take one mass away, what is left is a pull as large as that of the missing mass, but **directed away from the empty corner**.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Two people.** Masses 60 kg and 50 kg, about 1 m apart (treated as particles): $F = \\dfrac{6.67\\times10^{-11}\\times60\\times50}{1^2} = 2.00\\times10^{-7}$ N, less than the weight of a grain of sand.\n\n**Pulls at right angles.** Two masses pull a particle with $5\\times10^{-9}$ N towards the east and $12\\times10^{-9}$ N towards the north. The total is $\\sqrt{5^2 + 12^2}\\times10^{-9} = 13\\times10^{-9}$ N, in a direction between the two and nearer the north.\n\n**Changing the distance.** If the distance between two bodies becomes 10 times as large and the masses stay the same, the force becomes $\\dfrac{1}{10^2} = \\dfrac{1}{100}$ of what it was.',
      },
      check(2, 'universal-law', {
        prompt: 'Three particles, each of mass m, are fixed on a straight line. Each is a distance a from the next one. What is the total gravitational force on a particle at one end of the line?',
        options: [
          { id: 'a', text: '5Gm²/(4a²)' },
          { id: 'b', text: '3Gm²/(2a²)' },
          { id: 'c', text: 'Gm²/a²' },
          { id: 'd', text: '3Gm²/(4a²)' },
        ],
        answer: 'a',
        conventions: ['Count only the pulls of the particles on one another.'],
        hints: ['How far is the end particle from each of the other two? In which direction does each one pull it?'],
        working: [{ title: 'Add the two pulls', text: 'Both pulls point along the line, the same way: $\\dfrac{Gm^2}{a^2} + \\dfrac{Gm^2}{(2a)^2} = \\dfrac{5Gm^2}{4a^2}$.' }],
        explanation: 'The middle particle does not block the pull of the far one.',
        errors: [
          { value: 'b', mistake: 'Did not square the 2 of the distance 2a', why: 'The far particle is at 2a, and (2a)² = 4a², so it adds one quarter, not one half.', misconceptionId: 'distance-not-squared', key: true },
          { value: 'c', mistake: 'Counted only the nearest particle', why: 'The far particle pulls as well; the one in between does not weaken its pull.', misconceptionId: 'body-between-blocks' },
          { value: 'd', mistake: 'Subtracted the two pulls', why: 'Both of the other particles are on the same side, so the two pulls are in the same direction and add.', misconceptionId: 'forces-subtracted' },
        ],
      }),
      { type: 'exam', md: 'Say all three parts when you state the law: product of the masses, inverse square of the distance, along the line joining them. In numericals draw an arrow for each pull before you add. If the masses are placed symmetrically, say so and write that the pulls cancel; this saves the whole calculation.' },
    ],
  },
  {
    conceptId: 'shell-results',
    blocks: [
      {
        type: 'text',
        md: 'The law is for particles. The Earth is not a particle, so why may we use the distance from its **centre**? Newton proved two results for a thin **uniform spherical shell**.\n\n1. **Outside**: it attracts a particle as if the whole mass of the shell were at its centre.\n2. **Inside**: it exerts **no force** on a particle anywhere inside it, not only at the centre.\n\nA uniform solid sphere is a set of such shells, one inside the other. So for a particle outside, the whole sphere acts as a point mass at its centre. For a particle inside, only the part of the mass **nearer the centre** than the particle pulls; all the shells farther out drop out.',
      },
      {
        type: 'why',
        md: '**Why is there no force inside a shell?** Take a particle that is nearer one side. Draw a narrow double cone through it, cutting the shell in two small patches. The near patch is close but small. The far patch is, say, 3 times as far away, but it has $3^2 = 9$ times the area and so 9 times the mass. The pull goes as mass/(distance)², so the two patches pull equally, in opposite directions. The whole shell can be cut into such pairs.\n\n**A shell is not a shield.** The shell itself gives no force inside, but bodies outside it still pull what is in it, exactly as if the shell were not there. For electric forces a metal box can be a shield; for gravity there is none.',
      },
      {
        type: 'example',
        title: 'Worked example: a sphere inside a shell',
        md: 'A small sphere of mass 60 kg is at the centre of a thin shell of mass 40 kg and radius 2 m. What force acts on a 1 kg particle at two places, both measured from the centre?\n\n**At 1 m**, inside the shell: only the sphere pulls. $F = \\dfrac{G\\times60\\times1}{1^2} = 60\\times6.67\\times10^{-11} = 4.00\\times10^{-9}$ N.\n\n**At 5 m**, outside both: the masses add, and act from the centre. $F = \\dfrac{G\\times(60 + 40)\\times1}{5^2} = 4\\times6.67\\times10^{-11} = 2.67\\times10^{-10}$ N.\n\nFirst decide which masses are nearer the centre than the particle; then use the distance **from the centre**, never from the surface.',
      },
      check(3, 'shell-results', {
        prompt: 'Imagine that the Earth is replaced by a thin uniform spherical shell with the same radius but half the mass. What would a person standing on the outside of this shell weigh, compared with the weight W on the real Earth?',
        options: [
          { id: 'a', text: 'W/2' },
          { id: 'b', text: 'Zero, because the shell is hollow' },
          { id: 'c', text: 'W, because the radius is the same' },
          { id: 'd', text: 'Much less than W/2, because only the part of the shell under the feet is near' },
        ],
        answer: 'a',
        conventions: ['Ignore the rotation of the Earth.'],
        hints: ['Is the person inside the shell or outside it?'],
        working: [{ title: 'Outside a shell', text: 'All the mass acts from the centre, so $W^\\prime = \\dfrac{G(M/2)m}{R^2} = \\dfrac{W}{2}$.' }],
        explanation: 'For a point outside, a hollow and a solid sphere of the same mass pull equally.',
        errors: [
          { value: 'b', mistake: 'Used the result for a point inside a shell', why: 'The force is zero only inside. The person stands outside, where the whole mass of the shell pulls.', misconceptionId: 'hollow-pulls-nothing', key: true },
          { value: 'c', mistake: 'Left the change of mass out', why: 'The distance from the centre is the same, but the force also goes with the mass, which is now half.', misconceptionId: 'mass-of-shell-ignored' },
          { value: 'd', mistake: 'Counted only the nearest part of the shell', why: 'Every part pulls; added up, the pulls are the same as from the whole mass at the centre.', misconceptionId: 'nearest-part-pulls' },
        ],
      }),
      { type: 'exam', md: 'The board asks for the two results, not for their proof. One-mark items ask for the force inside a shell, or how the force changes from the centre outwards. Write “as if all the mass were at the centre” for outside and “zero at every point” for inside.' },
    ],
  },
  {
    conceptId: 'gravitational-constant',
    blocks: [
      {
        type: 'text',
        md: 'G is the **same for all bodies, everywhere**: it does not depend on the masses, on the distance, or on what lies between. Its value is $$G = 6.67\\times10^{-11}\\ \\text{N m}^2/\\text{kg}^2,$$ with dimensions $[\\text{M}^{-1}\\text{L}^3\\text{T}^{-2}]$. It is numerically the force between two particles of 1 kg each, 1 m apart.\n\nBecause it is so small, it is hard to measure. Cavendish hung a light bar with two small lead balls from a thin wire and put two large lead balls near them. The pulls turned the bar a little, until the twisted wire turned it back just as strongly. From the angle of the twist comes the force, and so G.\n\nDo not mix up **G**, one constant for the universe, with **g**, the acceleration of a falling body, which changes from place to place.',
      },
      {
        type: 'why',
        md: '**G lets you weigh a planet.** A body of mass m at the surface has weight mg, and this is the planet’s pull: $$mg = \\dfrac{GMm}{R^2} \\quad\\Rightarrow\\quad M = \\dfrac{gR^2}{G}.$$ You need only g at the surface and the radius. The mean density is the mass over the volume: $$\\rho = \\dfrac{M}{\\tfrac{4}{3}\\pi R^3} = \\dfrac{3g}{4\\pi GR}.$$ Nobody can put the Earth on a scale: its mass was not known until G had been measured.',
      },
      {
        type: 'example',
        title: 'Worked example: the mass of the Earth',
        md: 'Take g = 9.8 m/s², R = 6400 km and G = 6.67 × 10⁻¹¹ N m²/kg². First change the radius to metres: $R = 6.4\\times10^6$ m, and square it: $R^2 = 4.096\\times10^{13}\\ \\text{m}^2$. Then $$M = \\dfrac{9.8\\times4.096\\times10^{13}}{6.67\\times10^{-11}} = 6.02\\times10^{24}\\ \\text{kg}.$$ The volume is $\\tfrac{4}{3}\\pi R^3 = 1.10\\times10^{21}\\ \\text{m}^3$, so the mean density is about 5500 kg/m³. Rocks near the surface have only about half of this, so the Earth must have a much denser core.',
      },
      check(4, 'gravitational-constant', {
        prompt: 'A planet has the same acceleration due to gravity at its surface as the Earth, but its radius is twice the Earth’s. How does its mass compare with that of the Earth?',
        options: [
          { id: 'a', text: 'It is 4 times as large.' },
          { id: 'b', text: 'It is twice as large.' },
          { id: 'c', text: 'It is the same.' },
          { id: 'd', text: 'It is 8 times as large.' },
        ],
        answer: 'a',
        conventions: ['Treat both as uniform spheres and ignore their rotation.'],
        hints: ['Solve g = GM/R² for M.'],
        working: [{ title: 'Compare', text: '$M = \\dfrac{gR^2}{G}$ with the same g and G, so M goes as R²: $2^2 = 4$.' }],
        explanation: 'The surface is twice as far from the centre, so four times the mass is needed for the same g.',
        errors: [
          { value: 'b', mistake: 'Did not square the radius', why: 'M = gR²/G: twice the radius gives four times the mass.', misconceptionId: 'radius-not-squared', key: true },
          { value: 'c', mistake: 'Took the same g to mean the same mass', why: 'g depends on the radius as well as on the mass; a larger planet needs more mass for the same g.', misconceptionId: 'mass-from-g-only' },
          { value: 'd', mistake: 'Took the mass as proportional to the volume', why: 'That holds for planets of the same density; here it is g that is the same, and M goes as R².', misconceptionId: 'mass-as-volume' },
        ],
      }),
      { type: 'exam', md: 'The board asks for the mass or the mean density of the Earth from g and R (2 or 3 marks). Write mg = GMm/R² first. The usual loss is a radius left in km. The set-up with the lead balls is seldom asked, but know what is measured: the twist of a thin wire.' },
    ],
  },
  {
    conceptId: 'g-surface',
    blocks: [
      {
        type: 'text',
        md: 'A body of mass m at the surface is a distance R from the centre of the Earth, so the pull on it is GMm/R². By the second law this equals mg, and m cancels: $$g = \\dfrac{GM}{R^2} \\approx 9.8\\ \\text{m/s}^2.$$ So without air **all bodies fall with the same acceleration**: a body with twice the mass is pulled twice as hard, but is also twice as hard to accelerate.\n\nMass and weight are different. The **mass** of a body is the same everywhere. Its **weight** mg is the pull of the planet, in newtons, and changes from planet to planet.',
      },
      {
        type: 'why',
        md: '**g on other planets.** Compare with the Earth, so that G cancels: $$\\dfrac{g_p}{g} = \\dfrac{M_p}{M_E}\\left(\\dfrac{R_E}{R_p}\\right)^2.$$ If you know the density instead of the mass, put $M = \\tfrac{4}{3}\\pi R^3\\rho$: $$g = \\tfrac{4}{3}\\pi G\\rho R.$$ So **for the same mass** g goes as 1/R², but **for the same density** g goes as R. Read carefully which of the two stays the same.\n\n**A small correction.** The Earth is a little wider at the equator, and it turns. Both make g slightly smaller at the equator than at the poles, by about 0.5%. The questions here ignore this and say so.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**The Moon.** Its mass is 0.0123 times the Earth’s and its radius 0.27 times. $$g_M = 9.8\\times\\dfrac{0.0123}{0.27^2} = 9.8\\times0.169 = 1.65\\ \\text{m/s}^2,$$ about one sixth of g on the Earth. The Moon has very little mass, but its surface is also nearer its centre; without the second fact g would be only 0.12 m/s².\n\n**A large planet like the Earth.** A planet has the Earth’s density and 3 times its radius. Its mass is $3^3 = 27$ times the Earth’s, so $g_p = \\dfrac{27}{3^2}g = 3g$.\n\n**A small percentage change.** From $g = GM/R^2$, if M changes by 1%, g changes by 1% in the same sense. A small change of x% in R changes g by about 2x% in the **opposite** sense.',
      },
      check(5, 'g-surface', {
        prompt: 'A planet has twice the mass of the Earth and twice its radius. What is the acceleration due to gravity at its surface, if g is the value on the Earth?',
        options: [
          { id: 'a', text: 'g/2' },
          { id: 'b', text: 'g' },
          { id: 'c', text: '2g' },
          { id: 'd', text: '8g' },
        ],
        answer: 'a',
        conventions: ['Treat both as uniform spheres and ignore their rotation.'],
        hints: ['g = GM/R². Which of the two is squared?'],
        working: [{ title: 'Compare', text: '$g_p = \\dfrac{2}{2^2}g = \\dfrac{g}{2}$.' }],
        explanation: 'Doubling the mass doubles g; doubling the radius divides it by four.',
        errors: [
          { value: 'b', mistake: 'Did not square the radius', why: '2/2 = 1 would be right for M/R; g goes as M/R².', misconceptionId: 'radius-not-squared', key: true },
          { value: 'c', mistake: 'Used only the mass', why: 'The surface is also twice as far from the centre, which divides g by 4.', misconceptionId: 'only-mass' },
          { value: 'd', mistake: 'Multiplied by the square of the radius', why: 'R² is in the denominator: a larger radius makes g smaller.', misconceptionId: 'radius-ratio-inverted' },
        ],
      }),
      { type: 'exam', md: 'One- and two-mark items ask for g on another planet, or why a heavy and a light body fall together. Write the ratio form first. In the reason, show that m cancels; “gravity is the same for all bodies” is not a reason, because the pull is not the same.' },
    ],
  },
  {
    conceptId: 'g-height',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gravity`, mode: 'distance' },
      {
        type: 'text',
        md: 'At a height h above the surface, the distance from the centre is **R + h**. So $$g(h) = \\dfrac{GM}{(R + h)^2} = \\dfrac{g}{(1 + h/R)^2}.$$ This is right for every height. When h is **small compared with R**, $(1 + h/R)^{-2}\\approx1 - 2h/R$, and $$g(h)\\approx g\\left(1 - \\dfrac{2h}{R}\\right).$$ The fraction lost is then 2h/R. The 2 comes from the square.\n\nHow small is small? Up to a height of some tens of kilometres the short rule is good to better than 0.1%. For hundreds or thousands of kilometres use the exact formula: the short rule would even give a negative g for h greater than R/2.\n\ng gets smaller and smaller with height, but it is never zero at any height.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: 'Take g = 9.8 m/s² and R = 6400 km.\n\n**High up.** At h = R the distance from the centre is 2R, so $g(h) = \\dfrac{9.8}{2^2} = 2.45\\ \\text{m/s}^2$.\n\n**Low down.** At 32 km, $\\dfrac{2h}{R} = \\dfrac{64}{6400} = 0.01$. So g is 1% less: $9.8\\times0.99 = 9.70\\ \\text{m/s}^2$.\n\n**Find the height.** Where is g equal to 81% of its surface value? $\\left(\\dfrac{R}{R + h}\\right)^2 = 0.81$. Take the root first: $\\dfrac{R}{R + h} = 0.9$, so $R + h = \\dfrac{10}{9}R$ and $h = \\dfrac{R}{9} = 711$ km. The last step matters: R + h is measured from the centre, h from the surface.',
      },
      {
        type: 'why',
        md: '**Weight and mass at a height.** A body’s weight at a height is mg(h), so it falls in the same ratio as g; its mass does not change. For “How much does a body weigh there?”, find the ratio (R + h)/R, square it, and divide the weight at the surface by it.\n\n**Which formula?** Compare h with R before you start. If h/R is a few hundredths or less, or if the question says “small height”, use 1 − 2h/R. If it is larger, use the exact form. When a question gives a large change in g, such as a quarter, the height cannot be small, so the short rule is wrong.',
      },
      check(6, 'g-height', {
        prompt: 'A body weighs W at the surface of the Earth. What does it weigh at a height of 4R above the surface, where R is the radius of the Earth?',
        options: [
          { id: 'a', text: 'W/25' },
          { id: 'b', text: 'W/16' },
          { id: 'c', text: 'W/5' },
          { id: 'd', text: 'Zero' },
        ],
        answer: 'a',
        conventions: ['Ignore the rotation of the Earth.'],
        hints: ['How far is the body from the centre?'],
        working: [{ title: 'Distance from the centre', text: '$R + 4R = 5R$, so the weight is $\\dfrac{W}{5^2} = \\dfrac{W}{25}$.' }],
        explanation: 'Five times as far from the centre, one twenty-fifth of the pull.',
        errors: [
          { value: 'b', mistake: 'Used the height as the distance from the centre', why: '4R is measured from the surface; from the centre it is 5R.', misconceptionId: 'height-for-distance', key: true },
          { value: 'c', mistake: 'Did not square the ratio of the distances', why: 'The pull falls as the square of the distance from the centre: 5² = 25.', misconceptionId: 'height-not-squared' },
          { value: 'd', mistake: 'Thought gravity ends above the atmosphere', why: 'g falls as 1/(R + h)², which is never zero.', misconceptionId: 'g-zero-above' },
        ],
      }),
      { type: 'exam', md: 'The board asks for the derivation of g(h) and of the short rule for small heights (3 marks): the pull at R + h, the ratio with g, and the approximation with its condition. In numericals write R + h on its own line. Do not use 1 − 2h/R when h is comparable with R.' },
    ],
  },
  {
    conceptId: 'g-depth',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gravity`, mode: 'distance' },
      {
        type: 'storyboard',
        id: 'sb-g-depth',
        title: 'g at a depth d inside a uniform Earth',
        steps: [
          { md: '**Set-up**: a body of mass m is at a depth d, so at R − d from the centre. The Earth has mass M, radius R and uniform density ρ.', changed: ['r = R − d'] },
          { md: '**What pulls**: the shell of thickness d outside the body exerts no force on it. Only the inner sphere of radius R − d pulls. Its mass is $M_s = M\\dfrac{(R - d)^3}{R^3}$, because mass goes as the volume.', changed: ['shell: no force', 'Mₛ'], marks: 1 },
          { md: '**Its pull**: $g(d) = \\dfrac{GM_s}{(R - d)^2} = \\dfrac{GM(R - d)}{R^3}$. Two of the three powers of R − d cancel.', changed: ['g(d)'], marks: 1 },
          { md: '**Compare with g = GM/R²**: $g(d) = g\\,\\dfrac{R - d}{R} = g\\left(1 - \\dfrac{d}{R}\\right)$: g falls with depth, and is zero at the centre, where d = R.', changed: ['g(d) = g(1 − d/R)'], marks: 1 },
        ],
      },
      { type: 'figure', figure: G_AGAINST_R },
      {
        type: 'example',
        title: 'Worked examples',
        md: 'Take g = 9.8 m/s² and R = 6400 km.\n\n**At a depth of 800 km.** $g(d) = 9.8\\times\\left(1 - \\dfrac{800}{6400}\\right) = 9.8\\times\\dfrac{7}{8} = 8.58\\ \\text{m/s}^2$.\n\n**The same g above and below (Entrance).** At a height R above the surface, g(h) = g/4. At what depth is it the same? $1 - \\dfrac{d}{R} = \\dfrac{1}{4}$, so $d = \\dfrac{3}{4}R$. Use the exact formula for the height unless it is small.\n\n**Up or down?** For the same small distance, g falls by the fraction 2h/R going up but only d/R going down. The graph shows it: at the surface the curve outside is twice as steep as the line inside. So **g is greatest at the surface**.',
      },
      check(7, 'g-depth', {
        prompt: 'Imagine a uniform Earth of radius R with g at its surface. What would the acceleration due to gravity be at a depth of 2R/3 below the surface?',
        options: [
          { id: 'a', text: 'g/3' },
          { id: 'b', text: '2g/3' },
          { id: 'c', text: 'g/9' },
          { id: 'd', text: '9g' },
        ],
        answer: 'a',
        conventions: ['Ignore the rotation of the Earth.'],
        hints: ['How far is the point from the centre? g inside goes in proportion to this distance.'],
        working: [{ title: 'Inside', text: '$g(d) = g\\left(1 - \\dfrac{2}{3}\\right) = \\dfrac{g}{3}$.' }],
        explanation: 'The point is R/3 from the centre, one third of the way to the surface, and has one third of g.',
        errors: [
          { value: 'b', mistake: 'Gave the part of g that is lost', why: 'd/R = 2/3 is the fraction lost; what is left is 1 − 2/3.', misconceptionId: 'depth-fraction-only', key: true },
          { value: 'c', mistake: 'Squared the distance from the centre', why: 'The inner mass goes as r³ and is divided by r², so g goes as r, not as r².', misconceptionId: 'depth-squared' },
          { value: 'd', mistake: 'Used 1/r² with the whole mass of the Earth', why: 'That is for a point outside. Inside, only the mass nearer the centre pulls.', misconceptionId: 'height-formula-for-depth' },
        ],
      }),
      { type: 'exam', md: 'The derivation is worth 3 marks: the inner mass with the reason why the shell drops out, its pull, and the comparison with g. Say “uniform density”. Then be ready to draw g against r: a straight line up to r = R, then a curve falling as 1/r².' },
    ],
  },
  {
    conceptId: 'gravitational-pe',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gravity`, mode: 'energy' },
      {
        type: 'storyboard',
        id: 'sb-pe',
        title: 'The potential energy of two masses, U = −GMm/r',
        steps: [
          { md: '**Set-up**: a body of mass m is moved slowly away from the centre of the Earth (mass M), from r₁ to r₂, both at least R. The pull at x from the centre is GMm/x².', changed: ['F = GMm/x²'] },
          { md: '**Work against the pull**: the force changes on the way, so integrate: $W = \\int_{r_1}^{r_2}\\dfrac{GMm}{x^2}\\,dx$.', changed: ['W = ∫F dx'], marks: 1 },
          { md: '**Result**: $W = GMm\\left(\\dfrac{1}{r_1} - \\dfrac{1}{r_2}\\right)$. This work is stored: it is the gain in potential energy, $U(r_2) - U(r_1)$.', changed: ['W = ΔU'], marks: 1 },
          { md: '**Choose the zero at infinity**: let $r_2\\to\\infty$, where U = 0. Then $-U(r_1) = \\dfrac{GMm}{r_1}$, so $U(r) = -\\dfrac{GMm}{r}$.', changed: ['U(∞) = 0', 'U = −GMm/r'], marks: 1 },
        ],
      },
      {
        type: 'text',
        md: '**In the lab** above, watch the potential energy U: it is negative, and it rises towards zero as you raise the orbit. The kinetic and total energies there belong to the lesson on the energy of a satellite.\n\n**What the minus sign says.** The zero is where the bodies are infinitely far apart. To take the body from r to infinity you must do work, so at r it has **less** energy than zero. As r grows, U rises towards zero.\n\n**Where does mgh come from?** Raise a body from the surface by h: $$\\Delta U = GMm\\left(\\dfrac{1}{R} - \\dfrac{1}{R + h}\\right) = \\dfrac{mgh}{1 + h/R},$$ with GM = gR². When h is very small compared with R, this is mgh. For a large height it is less than mgh, because the pull gets weaker on the way up.\n\n**A system of particles** has the energy $-\\dfrac{Gm_im_j}{r_{ij}}$ for each **pair**, each pair counted once. Energies are scalars: add them with their signs, without directions.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A large height** (g = 9.8 m/s², R = 6.4 × 10⁶ m). Raise 1000 kg to h = R, at rest there: $\\Delta U = \\dfrac{mgR}{1 + 1} = \\tfrac{1}{2}\\times1000\\times9.8\\times6.4\\times10^6 = 3.14\\times10^{10}$ J. The formula mgh would give twice as much.\n\n**Three equal masses m in an equilateral triangle of side a.** Three pairs, all a apart: $U = -\\dfrac{3Gm^2}{a}$.\n\n**The same masses on a line, each a from the next.** The pairs are at a, a and 2a: $U = -\\dfrac{Gm^2}{a}\\left(1 + 1 + \\tfrac{1}{2}\\right) = -\\dfrac{5Gm^2}{2a}$. The outer two are farther apart, so this is less negative.',
      },
      check(8, 'gravitational-pe', {
        prompt: 'Two particles have the gravitational potential energy U, which is negative, when they are a distance r apart. What is their potential energy when they are 2r apart?',
        options: [
          { id: 'a', text: 'U/2, which is larger than U' },
          { id: 'b', text: 'U/2, which is smaller than U' },
          { id: 'c', text: 'U/4, which is larger than U' },
          { id: 'd', text: 'U, because the masses have not changed' },
        ],
        answer: 'a',
        conventions: ['Take the potential energy as zero at infinity.'],
        hints: ['U = −Gm₁m₂/r. Try it with numbers: is −4 J larger or smaller than −8 J?'],
        working: [{ title: 'Twice the distance', text: '$-\\dfrac{Gm_1m_2}{2r} = \\dfrac{U}{2}$. U is negative, so U/2 is nearer zero: larger.' }],
        explanation: 'Work must be done to pull the particles apart, so their energy goes up.',
        errors: [
          { value: 'b', mistake: 'Read the smaller size as a smaller energy', why: 'Both values are negative; half of a negative number is nearer zero, so it is larger.', misconceptionId: 'pe-falls-with-distance', key: true },
          { value: 'c', mistake: 'Used the inverse square', why: 'The force goes as 1/r², but the potential energy goes as 1/r.', misconceptionId: 'pe-inverse-square' },
          { value: 'd', mistake: 'Left out the distance', why: 'The potential energy depends on how far apart the particles are as well as on the masses.', misconceptionId: 'pe-unchanged' },
        ],
      }),
      { type: 'exam', md: 'The derivation of U = −GMm/r is worth 3 marks: the integral, its value as the gain in energy, and the zero at infinity. State the zero every time you use a potential energy. In numericals decide from the height whether mgh is good enough; for a height of thousands of kilometres it is not.' },
    ],
  },
  {
    conceptId: 'potential-field',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gravity`, mode: 'field' },
      {
        type: 'text',
        md: 'Two quantities describe gravity at a point, whether or not a body is there. The lab above shows the first of them, the field.\n\n- **Gravitational field** (intensity): the force on a unit mass, $E = \\dfrac{GM}{r^2}$ towards M, in N/kg. It is the value of g at that point. It is a **vector**.\n- **Gravitational potential**: the potential energy of a unit mass, $$V = -\\dfrac{GM}{r},$$ in J/kg, with the zero at infinity. It is a **scalar**, always negative near masses. Here r is measured from the centre, r ≥ R.\n\nWith several masses, add the fields as vectors, and the potentials as numbers with their signs.\n\n**Work from the potential.** To move a mass m slowly from point 1 to point 2, the work done against gravity is $W = m(V_2 - V_1)$, whatever the path.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**The Earth** (g = 9.8 m/s², R = 6.4 × 10⁶ m, GM = gR²). At the surface $V = -gR = -6.272\\times10^7$ J/kg. At h = R, r = 2R and $V = -\\dfrac{gR}{2} = -3.136\\times10^7$ J/kg. To raise 10 kg from the surface to there takes $10\\times(-3.136 + 6.272)\\times10^7 = 3.14\\times10^8$ J.\n\n**Two spheres.** Masses 100 kg and 300 kg have their centres 2 m apart. Half-way, r = 1 m from each: $V = -G(100 + 300) = -400\\times6.67\\times10^{-11} = -2.67\\times10^{-8}$ J/kg. The fields point in opposite directions, so there the field is $G(300 - 100) = 1.33\\times10^{-8}$ N/kg, towards the 300 kg sphere.',
      },
      {
        type: 'why',
        md: '**Where do two fields cancel?** Between two masses M₁ and M₂ a distance d apart, at x from M₁: $$\\dfrac{GM_1}{x^2} = \\dfrac{GM_2}{(d - x)^2} \\quad\\Rightarrow\\quad \\dfrac{d - x}{x} = \\sqrt{\\dfrac{M_2}{M_1}}.$$ Take the square root at once; then no quadratic is left. For M₂ = 4M₁, $d - x = 2x$ and $x = d/3$: the point is nearer the **lighter** mass.\n\n**Zero field, but not zero potential.** At this point the two fields cancel as vectors. The two potentials are both negative and cannot cancel. In the same way, the field is zero everywhere inside a uniform shell, but the potential there is −GM/R, the same as on the shell: moving about inside it takes no work.',
      },
      check(9, 'potential-field', {
        prompt: 'At what height above the surface of the Earth is the gravitational potential one third of its value at the surface? R is the radius of the Earth.',
        options: [
          { id: 'a', text: '2R' },
          { id: 'b', text: '3R' },
          { id: 'c', text: '0.73R' },
          { id: 'd', text: '2R/3' },
        ],
        answer: 'a',
        conventions: ['Take the potential as zero at infinity.'],
        hints: ['V goes as 1/r, with r from the centre.'],
        working: [{ title: 'From the centre', text: '$\\dfrac{GM}{r} = \\dfrac{1}{3}\\cdot\\dfrac{GM}{R}$ gives $r = 3R$, so $h = 3R - R = 2R$.' }],
        explanation: 'Three times as far from the centre, one third of the potential.',
        errors: [
          { value: 'b', mistake: 'Gave the distance from the centre', why: 'r = 3R is measured from the centre; subtract R for the height above the surface.', misconceptionId: 'centre-for-surface', key: true },
          { value: 'c', mistake: 'Used 1/r², as for the field', why: '(√3 − 1)R = 0.73R is where the field is one third; the potential goes as 1/r.', misconceptionId: 'potential-inverse-square' },
          { value: 'd', mistake: 'Let the potential rise steadily, as gh', why: 'gh holds only close to the surface; higher up g gets smaller and the potential rises more slowly.', misconceptionId: 'constant-g-potential' },
        ],
      }),
      { type: 'exam', md: 'Define the potential with its zero and its unit, J/kg, and keep the minus sign to the end. Two-mark items ask for V at a height, for the potential half-way between two spheres, or for the point of zero field. Never argue “the field is zero, so the potential is zero”.' },
    ],
  },
  {
    conceptId: 'escape-speed',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.orbits`, mode: 'launch' },
      {
        type: 'storyboard',
        id: 'sb-escape',
        title: 'The escape speed from a planet',
        steps: [
          { md: '**Set-up**: a body of mass m is thrown from the surface (mass M, radius R) at speed v. U is zero at infinity, and air resistance is ignored.', changed: ['v at r = R'] },
          { md: '**Total energy at the start**: $E = \\tfrac{1}{2}mv^2 - \\dfrac{GMm}{R}$. It does not change on the way.', changed: ['E'], marks: 1 },
          { md: '**Just to reach infinity**: there U = 0, and the body arrives with no speed left, so E = 0: $\\tfrac{1}{2}mv_e^2 = \\dfrac{GMm}{R}$.', changed: ['E = 0'], marks: 1 },
          { md: '**Solve**: m cancels, and $v_e = \\sqrt{\\dfrac{2GM}{R}} = \\sqrt{2gR}$, using GM = gR².', changed: ['vₑ = √(2gR)'], marks: 1 },
        ],
      },
      {
        type: 'text',
        md: 'For the Earth, $v_e = \\sqrt{2\\times9.8\\times6.4\\times10^6} = 1.12\\times10^4$ m/s = **11.2 km/s**.\n\n- m cancels: a pebble and a rocket need the same speed. The **direction** does not matter either, because kinetic energy has no direction (as long as the body does not hit the ground).\n- It depends on M/R, so it is different on each planet. Compare: $\\dfrac{v_p}{v_E} = \\sqrt{\\dfrac{M_p}{M_E}\\cdot\\dfrac{R_E}{R_p}}$.\n- From a height h, put R + h for R.\n- It is √2 times √(gR), the speed of a satellite close to the surface.\n\n**Why the Moon has no air.** Its escape speed is small, about 2.4 km/s. Over a very long time, the fast molecules of a gas get away.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**The Moon**: g = 1.6 m/s², R = 1740 km. $v_e = \\sqrt{2\\times1.6\\times1.74\\times10^6} = 2360$ m/s = 2.36 km/s.\n\n**A giant planet**: 100 times the Earth’s mass and 4 times its radius. $v_e = 11.2\\times\\sqrt{\\dfrac{100}{4}} = 11.2\\times5 = 56$ km/s.\n\n**Faster than needed.** The escape speed from a planet is 20 km/s and a probe leaves at 29 km/s. Energies subtract, not speeds: far away $v = \\sqrt{29^2 - 20^2} = \\sqrt{441} = 21$ km/s.\n\n**Slower than needed.** A body goes straight up from the Earth at $v = \\sqrt{gR}$. It stops at r: $\\tfrac{1}{2}mgR - mgR = -\\dfrac{mgR^2}{r}$, so r = 2R and it rises to h = R. (The formula v²/2g, for constant g, would give only R/2.)',
      },
      check(10, 'escape-speed', {
        prompt: 'The escape speed from the surface of the Earth is 11.2 km/s. What is it from a point at a height 8R above the surface, where R is the radius of the Earth?',
        options: [
          { id: 'a', text: '3.73 km/s' },
          { id: 'b', text: '11.2 km/s' },
          { id: 'c', text: '1.24 km/s' },
          { id: 'd', text: '33.6 km/s' },
        ],
        answer: 'a',
        conventions: ['Ignore air resistance and the rotation of the Earth.'],
        hints: ['Put the distance of the point from the centre in place of R.'],
        working: [{ title: 'From 9R', text: '$v = \\sqrt{\\dfrac{2GM}{R + 8R}} = \\dfrac{11.2}{\\sqrt{9}} = 3.73$ km/s.' }],
        explanation: 'Most of the work against gravity is already done, so only one ninth of the kinetic energy is needed.',
        errors: [
          { value: 'b', mistake: 'Used one escape speed for every place', why: '11.2 km/s is for the surface; higher up less energy is needed to get away.', misconceptionId: 'escape-same-everywhere', key: true },
          { value: 'c', mistake: 'Forgot the square root', why: 'The energy, and so v², is divided by 9; the speed is divided by √9 = 3.', misconceptionId: 'root-forgotten' },
          { value: 'd', mistake: 'Made the speed larger with the distance', why: 'v² goes as 1/r: farther from the centre, the escape speed is smaller.', misconceptionId: 'escape-grows-outward' },
        ],
      }),
      { type: 'exam', md: 'The derivation is worth 3 marks: the total energy, the condition E = 0 with its reason, and the result with GM = gR². Add “it does not depend on the mass or the direction of the body” when the question asks for a comment. In numericals change R to metres and give the speed in km/s.' },
    ],
  },
  {
    conceptId: 'satellites',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.orbits`, mode: 'launch' },
      {
        type: 'storyboard',
        id: 'sb-orbit',
        title: 'The speed and the period of a satellite',
        steps: [
          { md: '**Set-up**: a satellite of mass m goes round the Earth in a circle of radius r = R + h, measured from the centre.', changed: ['r = R + h'] },
          { md: '**The pull is the centripetal force**: $\\dfrac{GMm}{r^2} = \\dfrac{mv^2}{r}$.', changed: ['GMm/r² = mv²/r'], marks: 1 },
          { md: '**Speed**: m cancels, and $v = \\sqrt{\\dfrac{GM}{r}}$: the higher the orbit, the slower the satellite.', changed: ['v'], marks: 1 },
          { md: '**Period**: one round is 2πr, so $T = \\dfrac{2\\pi r}{v} = 2\\pi\\sqrt{\\dfrac{r^3}{GM}}$ and $T^2 = \\dfrac{4\\pi^2}{GM}r^3$: Kepler’s law of periods.', changed: ['T² ∝ r³'], marks: 1 },
        ],
      },
      {
        type: 'text',
        md: 'For the Earth put GM = gR²: $v = \\sqrt{\\dfrac{gR^2}{R + h}}$. **Close to the surface** r ≈ R, so $v = \\sqrt{gR} = 7.92$ km/s and T is about 85 minutes.\n\n**No engine is needed.** The pull is at right angles to the motion; it bends the path and does no work. The satellite is falling all the time, but it moves sideways so fast that the ground curves away below it.\n\n**Weightlessness.** The satellite, the crew and everything in it have the same acceleration towards the Earth. So nothing presses on anything else, and a scale reads zero. Gravity is not zero there: it is what keeps them in orbit.\n\n**Geostationary satellites (JEE Advanced).** One that goes round above the **equator**, from **west to east**, once in 24 hours stays above the same place on the ground. From T² = 4π²r³/(gR²), r is about 42 000 km, so it is about **36 000 km** above the surface.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**At a height R** (g = 9.8 m/s², R = 6.4 × 10⁶ m). r = 2R, so $v = \\sqrt{\\dfrac{gR}{2}} = \\sqrt{3.136\\times10^7} = 5600$ m/s. $T = \\dfrac{2\\pi r}{v} = \\dfrac{2\\times3.14\\times1.28\\times10^7}{5600} = 1.44\\times10^4$ s, about 4 hours.\n\n**Weighing a planet with its moon.** A moon goes round a planet at $r = 10^8$ m from its centre once in $T = 10^5$ s. From $T^2 = 4\\pi^2r^3/(GM)$: $$M = \\dfrac{4\\pi^2r^3}{GT^2} = \\dfrac{39.5\\times10^{24}}{6.67\\times10^{-11}\\times10^{10}} = 5.92\\times10^{25}\\ \\text{kg}.$$ This gives the mass of the body **in the centre**. The mass of the moon cancels and cannot be found in this way.',
      },
      check(11, 'satellites', {
        prompt: 'A satellite very close to the surface of the Earth goes round once in a time P. How long does a satellite at a height of 3R above the surface take, where R is the radius of the Earth?',
        options: [
          { id: 'a', text: '8P' },
          { id: 'b', text: '5.2P' },
          { id: 'c', text: '4P' },
          { id: 'd', text: '64P' },
        ],
        answer: 'a',
        conventions: ['Both orbits are circles.'],
        hints: ['Find the radius of the orbit from the centre first. Then use T² ∝ r³.'],
        working: [{ title: 'From the centre', text: '$r = R + 3R = 4R$, so $\\dfrac{T}{P} = 4^{3/2} = 2^3 = 8$.' }],
        explanation: 'The path is 4 times as long and the satellite moves at half the speed.',
        errors: [
          { value: 'b', mistake: 'Used the height as the radius of the orbit', why: '3^(3/2) = 5.2 takes r = 3R; from the centre the radius is R + 3R = 4R.', misconceptionId: 'height-for-distance', key: true },
          { value: 'c', mistake: 'Changed only the length of the orbit', why: 'The path is 4 times as long, but the higher satellite is also slower: T² goes as r³.', misconceptionId: 'cube-not-used' },
          { value: 'd', mistake: 'Took T as proportional to r³', why: '4³ = 64 is T², not T: take the square root.', misconceptionId: 'period-not-squared' },
        ],
      }),
      { type: 'exam', md: 'The derivation of v and T is worth 3 marks: the force equation, the speed, the period with T² ∝ r³. Define r = R + h in the first line. A common one-mark item asks why a crew floats: say that the crew and the satellite have the same acceleration, never that there is no gravity.' },
    ],
  },
  {
    conceptId: 'satellite-energy',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.gravity`, mode: 'energy' },
      {
        type: 'text',
        md: 'A satellite of mass m goes round in a circle of radius r (from the centre). From $\\dfrac{GMm}{r^2} = \\dfrac{mv^2}{r}$, $$K = \\tfrac{1}{2}mv^2 = \\dfrac{GMm}{2r}.$$ With the zero at infinity, $$U = -\\dfrac{GMm}{r}, \\qquad E = K + U = -\\dfrac{GMm}{2r}.$$ So in every circular orbit **E = −K = U/2**: from one of the three you know the others.\n\nE is **negative**: the satellite is **bound** to the Earth. To send it right away, you must add at least GMm/(2r), as much as the kinetic energy it already has. If E were zero or more, it would not stay in orbit.',
      },
      {
        type: 'table',
        caption: 'A low and a high circular orbit of the same satellite',
        head: ['Quantity', 'Low orbit', 'High orbit'],
        rows: [
          ['Speed and K', 'larger', 'smaller'],
          ['U = −GMm/r', 'more negative', 'nearer zero, so larger'],
          ['E = −GMm/(2r)', 'more negative', 'nearer zero, so larger'],
          ['Energy still needed to escape', 'more', 'less'],
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: 'Take g = 9.8 m/s² and R = 6.4 × 10⁶ m, so GM = gR² and mgR = 3.136 × 10¹⁰ J for a satellite of 500 kg.\n\n**In orbit at h = R.** r = 2R: $E = -\\dfrac{mgR}{4} = -7.84\\times10^9$ J, $K = +7.84\\times10^9$ J and $U = -1.57\\times10^{10}$ J.\n\n**To a higher orbit.** Move it from r = 4R to r = 5R: $$\\Delta E = \\dfrac{mgR}{2}\\left(\\dfrac{1}{4} - \\dfrac{1}{5}\\right) = \\dfrac{3.136\\times10^{10}}{40} = 7.84\\times10^8\\ \\text{J}.$$ The potential energy goes up by twice this, and the kinetic energy goes down by this much. The energy comes from the engine.\n\nThe lab works from G and the mass of the Earth instead of gR², so its energies are about 0.3% smaller in size. Either way is right.',
      },
      check(12, 'satellite-energy', {
        prompt: 'A satellite in a low circular orbit meets a little air. Very slowly it moves to lower and lower orbits, each nearly a circle. What happens to its speed and to its total mechanical energy?',
        options: [
          { id: 'a', text: 'The speed increases and the total energy decreases.' },
          { id: 'b', text: 'The speed decreases and the total energy decreases.' },
          { id: 'c', text: 'The speed increases and the total energy stays the same.' },
          { id: 'd', text: 'The speed stays the same and the total energy decreases.' },
        ],
        answer: 'a',
        conventions: ['Take the potential energy as zero at infinity.'],
        hints: ['r gets smaller. Use v = √(GM/r) and E = −GMm/(2r).'],
        working: [{ title: 'Smaller r', text: 'v = √(GM/r) grows. E = −GMm/(2r) gets more negative, so it falls: the air takes energy away as heat.' }],
        explanation: 'The potential energy falls by twice as much as the kinetic energy rises; the difference becomes heat.',
        errors: [
          { value: 'b', mistake: 'Let the air drag slow the satellite down', why: 'As it comes lower, gravity speeds it up by more than the drag slows it: v = √(GM/r) is larger in a lower orbit.', misconceptionId: 'drag-slows-satellite', key: true },
          { value: 'c', mistake: 'Kept the mechanical energy constant', why: 'The drag does negative work, and the energy becomes heat, so the total falls.', misconceptionId: 'drag-no-loss' },
          { value: 'd', mistake: 'Used the same speed for every orbit', why: 'v = √(GM/r) depends on the radius of the orbit.', misconceptionId: 'speed-unchanged-lower' },
        ],
      }),
      { type: 'exam', md: 'Two- and three-mark items ask for K, U and E of a satellite, or for the energy to move it to a higher orbit. State the zero of potential energy, write r = R + h, and keep the sign of E. If asked what a negative total energy means, write that the satellite is bound to the Earth.' },
    ],
  },
];
