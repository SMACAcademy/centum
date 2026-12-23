import type { ChapterPack, ExamTag, GraphFigure, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-8 Mechanical Properties of Solids: the teaching blocks and one check per concept. Seven lessons
 * open on a lab mode (docs/chapters/physics-11-08.md names the mode of each lesson). The stress–strain curve,
 * the energy of a stretched wire and the shape of a beam are storyboards whose marks equal their exam notes' and their
 * long answers' or ordering item's. The shear modulus and the applications are qualitative for CBSE: their calculations
 * are marked as entrance. No number here is a case, or the ratio of a case, that a generator can draw or a hand-written
 * question sets. Checked against the 2026-27 reprint, whose wording, examples and figures are not used (ADR 0005).
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const IDS = ['a', 'b', 'c', 'd'] as const;
const ALL: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
/** Poisson's ratio, the energy of a wire and the applications: named by CBSE alone. */
const BOARD_ONLY: ExamTag[] = ['cbse11'];

/** A check is written with the right answer first; it is moved to position k mod 4, so answers are spread over a to d. */
const check = (k: number, conceptId: string, q: CheckBody, exams: ExamTag[] = ALL): { type: 'check'; question: McqQuestion } => {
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
      learningStage: 'foundation',
      exams,
      marks: 1,
      ...q,
      options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
      answer: relabel.get(q.answer)!,
      errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
    },
  };
};

/** A typical curve for a ductile metal, not to scale: O (0, 0), A (1, 3), B (1.6, 3.8), C (4, 4.6), D (7, 5), E (9, 4.4). */
const CURVE: GraphFigure = {
  type: 'graph',
  xLabel: 'strain',
  yLabel: 'stress',
  xUnit: 'not to scale',
  yUnit: 'not to scale',
  x: [0, 10],
  y: [0, 6],
  gridStep: [1, 1],
  series: [
    { label: 'O to A: straight line', points: [[0, 0], [1, 3]], style: 'solid' },
    { label: 'A to B (yield point): bends, but still returns', points: [[1, 3], [1.2, 3.35], [1.4, 3.63], [1.6, 3.8]], style: 'dashed' },
    { label: 'B through C and D (greatest stress) to E (breaks)', points: [[1.6, 3.8], [2.2, 4.1], [3, 4.38], [4, 4.6], [5.5, 4.87], [7, 5], [8, 4.85], [9, 4.4]], style: 'solid' },
    { label: 'load removed at C: a set stays', points: [[4, 4.6], [2.47, 0]], style: 'dashed' },
  ],
  ariaSummary: 'Stress against strain for a ductile metal, not to scale. From O to A the graph is a straight line through the origin. From A to B, the yield point, it bends. From B through C it rises slowly to its highest point D, then falls a little to E, where the wire breaks. A dashed line from C, parallel to O A, shows the load being removed: it reaches zero stress at a strain that is not zero.',
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'elasticity',
    blocks: [
      {
        type: 'text',
        md: 'No solid is perfectly rigid. A **deforming force** changes the size or the shape of a body, even if you cannot see it: a shelf bends a little under a single cup.\n\n- **Elasticity** is the property of a body by which it gets its original size and shape back when the deforming force is removed. The change is then an elastic deformation.\n- **Plasticity** is the opposite: the body keeps the change. Dough and putty are very nearly plastic.\n\nNo real body is perfectly elastic or perfectly plastic. The same steel wire is elastic under a small load and keeps a stretch after a very large one. The greatest stress from which a body still returns is its **elastic limit**.',
      },
      {
        type: 'why',
        md: '**Why does a solid return?** Its atoms sit at places where the forces on them balance, as if they were joined by tiny springs. Pull the solid, and the atoms move slightly apart: the forces between them now pull them back. Press it, and the forces push them apart again. These are the **restoring forces**.\n\nWhile the body is at rest, the restoring force is **equal and opposite to the deforming force**. When the deforming force goes, the restoring force brings the atoms back. After a very large deformation some layers of atoms have slipped past others and found new places, so the shape does not come back.',
      },
      {
        type: 'example',
        title: 'Which is more elastic, steel or rubber?',
        md: 'In daily speech “elastic” means “easy to stretch”. In physics it is the other way round. Hang the same load from a steel wire and from a rubber cord of the same length and thickness. The rubber stretches thousands of times as much. So for the **same change of length** the steel needs, and sets up, a much larger restoring force. Steel is the **more elastic** material.\n\nThe question to ask is not “How far does it stretch?” but “How strongly does it resist and pull back?”. Rubber has another property: it can be stretched very far without passing its elastic limit.',
      },
      check(1, 'elasticity', {
        prompt: 'Each of these is pressed gently between two fingers and then let go. Which one behaves most nearly like a perfectly plastic body?',
        options: [
          { id: 'a', text: 'A lump of wet clay' },
          { id: 'b', text: 'A rubber eraser' },
          { id: 'c', text: 'A glass marble' },
          { id: 'd', text: 'A steel paper clip' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Look for the body that keeps the change when the force is gone.'],
        working: [{ title: 'After the force', text: 'The clay keeps the dents of the fingers. The other three get their shape back when the gentle force is removed.' }],
        explanation: 'Plastic means that the change stays, not that the body is soft.',
        errors: [
          { value: 'b', mistake: 'Took a soft body as a plastic one', why: 'The eraser is easy to deform, but it returns to its shape: that is elastic behaviour.', misconceptionId: 'easy-means-plastic', key: true },
          { value: 'c', mistake: 'Took a brittle body as a plastic one', why: 'Glass breaks under a large force, but a gentle one deforms it elastically by a tiny amount.', misconceptionId: 'brittle-means-plastic' },
          { value: 'd', mistake: 'Thought that a clip which can be bent for good is plastic under any force', why: 'A gentle press stays within its elastic limit, so it springs back.', misconceptionId: 'elastic-or-plastic-for-ever' },
        ],
      }),
      { type: 'exam', md: 'One-mark items ask you to define elasticity or plasticity, or to say why steel is more elastic than rubber. For the second, compare the **restoring force for the same change** (or the change for the same force), and name the conclusion. Write “tends to regain its size and shape when the force is removed”; “can be stretched” earns nothing.' },
    ],
  },
  {
    conceptId: 'stress',
    blocks: [
      {
        type: 'text',
        md: 'A thin wire snaps under a load that a thick one of the same metal holds easily. What counts is the force on each unit of area. **Stress** is the restoring force per unit area. In a body at rest the restoring force equals the applied force F, so $$\\text{stress} = \\dfrac{F}{A}.$$ Its unit is N/m², or pascal (Pa); its dimensions are $[\\text{ML}^{-1}\\text{T}^{-2}]$. 1 MPa = 10⁶ Pa is the pull of 1 N on each mm².\n\nStress is **not a vector**. The force on one side of a section has a direction; the stress in the body belongs to both sides and has no single direction.',
      },
      {
        type: 'table',
        caption: 'The kinds of stress',
        head: ['Kind', 'How the force acts', 'What changes'],
        rows: [
          ['Tensile (longitudinal)', 'pulls at right angles to the section', 'longer'],
          ['Compressive (longitudinal)', 'pushes at right angles to the section', 'shorter'],
          ['Shearing (tangential)', 'along the section, opposite on opposite faces', 'the shape, not the volume'],
          ['Hydraulic', 'a fluid presses at right angles to the surface everywhere', 'the volume, not the shape'],
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A hanging load.** A 12 kg load hangs from a rod with a section of 0.6 cm². $F = 12\\times9.8 = 117.6$ N and $A = 0.6\\times10^{-4}\\ \\text{m}^2$, so the stress is $\\dfrac{117.6}{0.6\\times10^{-4}} = 1.96\\times10^6$ Pa.\n\n**F or 2F?** The support pulls the rod up with F, and the load pulls it down with F. Cut the rod in thought anywhere: the lower part is held by the tension at the cut, and this is F. So the stress is F/A, **not 2F/A**. The same is true for a wire pulled with F at each end.\n\n**From the diameter.** A wire of diameter 3 mm is pulled with 141.3 N. The radius is 1.5 mm, so $A = 3.14\\times(1.5\\times10^{-3})^2 = 7.065\\times10^{-6}\\ \\text{m}^2$, and the stress is $2.00\\times10^7$ Pa. The area goes as the **square** of the diameter: a wire of 3 times the diameter has 9 times the area.',
      },
      check(2, 'stress', {
        prompt: 'A load hangs from a wire and sets up a stress S in it. The same load is now hung from a wire of half the diameter. What is the stress in this wire?',
        options: [
          { id: 'a', text: '4S' },
          { id: 'b', text: '2S' },
          { id: 'c', text: 'S/4' },
          { id: 'd', text: 'S' },
        ],
        answer: 'a',
        conventions: ['Ignore the weight of the wires.'],
        hints: ['How does the area change when the diameter is halved?'],
        working: [{ title: 'Area', text: 'A = πd²/4, so half the diameter gives a quarter of the area. The same force on a quarter of the area is 4 times the stress.' }],
        explanation: 'Thin wires are loaded much more than they look.',
        errors: [
          { value: 'b', mistake: 'Halved the area along with the diameter', why: 'The area goes as the square of the diameter: (1/2)² = 1/4.', misconceptionId: 'area-not-squared', key: true },
          { value: 'c', mistake: 'Made the stress smaller with the area', why: 'Stress is F/A: a smaller area gives a larger stress.', misconceptionId: 'area-direct' },
          { value: 'd', mistake: 'Looked only at the load', why: 'The load is the same, but stress is the force on each unit of area.', misconceptionId: 'stress-is-force' },
        ],
      }),
      { type: 'exam', md: 'Definitions with the unit and dimensions earn 1 mark, and so does one example of a kind of stress. In numericals change the area to m² on a line of its own (1 cm² = 10⁻⁴ m², 1 mm² = 10⁻⁶ m²), and halve a diameter before you square it. If asked for a reason why stress is not a vector, say that it has no single direction.' },
    ],
  },
  {
    conceptId: 'strain',
    blocks: [
      {
        type: 'text',
        md: 'An extension of 1 mm is a lot for a short wire and little for a long one. **Strain** measures the change fairly: it is the change divided by the original size. $$\\text{longitudinal strain} = \\dfrac{\\Delta L}{L}, \\qquad \\text{shearing strain} = \\dfrac{x}{L} = \\tan\\theta\\approx\\theta, \\qquad \\text{volume strain} = \\dfrac{\\Delta V}{V}.$$ For the shearing strain, x is the sideways shift of one face and L its distance from the fixed face; θ is the small angle, in radians, through which the sides lean.\n\nStrain is a ratio of like quantities, so it has **no unit and no dimensions**. It is often given as a percentage: 0.2% means 0.002.',
      },
      {
        type: 'why',
        md: '**Edges and volume.** Press a cube of edge a equally on all sides, so that each edge shrinks by a small fraction e. The new volume is $a^3(1 - e)^3\\approx a^3(1 - 3e)$, because e² and e³ are far too small to matter. So $$\\dfrac{\\Delta V}{V} = 3\\times\\dfrac{\\Delta a}{a}.$$ The same holds for the radius of a ball. To go from the volume back to an edge or a radius, divide by 3. (For an area the factor is 2.)\n\n**A loaded washing line (entrance).** A straight wire has its middle, at a distance a from each end, pulled down by a small x. Each half becomes $\\sqrt{a^2 + x^2}\\approx a\\left(1 + \\dfrac{x^2}{2a^2}\\right)$, so its strain is $\\dfrac{x^2}{2a^2}$. For a = 2.5 m and x = 10 cm this is $\\tfrac{1}{2}\\times0.04^2 = 8\\times10^{-4}$: far less than x/a.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A wire.** A wire of 1.4 m becomes 0.7 mm longer. Write both lengths in mm: $\\dfrac{0.7}{1400} = 5.0\\times10^{-4}$, which is 0.05%.\n\n**Backwards.** For the extension multiply: a strain of 0.05% in 1.4 m is $5.0\\times10^{-4}\\times1400\\ \\text{mm} = 0.7$ mm.\n\n**A cube.** Each edge of a cube shrinks by 0.1%. The volume shrinks by 3 × 0.1% = 0.3%.\n\n**A block that leans.** The lower face of a block is fixed. The upper face, 10 cm above it, shifts by 0.4 mm. The shearing strain is $\\dfrac{0.4}{100} = 0.004$, and the sides lean by 0.004 rad, about a quarter of a degree.',
      },
      check(3, 'strain', {
        prompt: 'A block of jelly is 20 cm long and 6 cm high, and its lower face is stuck to a plate. A push along the upper face, parallel to the length, moves that face 3 mm sideways. What is the shearing strain?',
        options: [
          { id: 'a', text: '0.05' },
          { id: 'b', text: '0.015' },
          { id: 'c', text: '0.5' },
          { id: 'd', text: '20' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which length is the distance between the fixed face and the face that moves?'],
        working: [{ title: 'Shift over height', text: '$\\dfrac{x}{L} = \\dfrac{3\\ \\text{mm}}{60\\ \\text{mm}} = 0.05$.' }],
        explanation: 'The sides lean by about 0.05 rad, nearly 3°.',
        errors: [
          { value: 'b', mistake: 'Divided by the length of the block', why: '3/200 = 0.015 uses the wrong length. L is the distance between the two faces that slide past each other: the height.', misconceptionId: 'shear-wrong-length', key: true },
          { value: 'c', mistake: 'Divided millimetres by centimetres', why: '3/6 = 0.5 mixes the units: 6 cm = 60 mm.', misconceptionId: 'units-not-matched' },
          { value: 'd', mistake: 'Divided the height by the shift', why: 'Strain is the change over the original size, 3/60 and not 60/3.', misconceptionId: 'strain-inverted' },
        ],
      }),
      { type: 'exam', md: 'One-mark items ask why strain has no unit, or for a strain from two lengths. Most lost marks come from mm divided by m. When a percentage is given, write it as a fraction first. For a change of volume say “each of three dimensions changes by the same fraction” before you write 3 × ΔL/L.' },
    ],
  },
  {
    conceptId: 'hookes-law',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wire`, mode: 'stretch' },
      {
        type: 'text',
        md: '**Hooke’s law**: for small deformations, the stress is proportional to the strain, $$\\text{stress} = k\\times\\text{strain}.$$ The constant k is the **modulus of elasticity**. Because strain has no unit, k has the unit of stress, N/m² or Pa.\n\n- k depends on the **material** and on the kind of strain, not on the load, the length or the thickness of the body.\n- A large k means a stiff material: a large stress makes only a small strain.\n- The law is found by experiment. It holds for most solids up to the **proportional limit** and fails beyond it: in the lab above the graph then begins to bend. A few materials, such as rubber and the tissue of blood vessels, do not follow it over most of their range, although they return when the force is removed.',
      },
      {
        type: 'why',
        md: '**For one wire, the extension goes with the load.** The length and the area of the wire hardly change, so stress ∝ F and strain ∝ ΔL. Hence $$F\\propto\\Delta L, \\qquad \\dfrac{\\Delta L_2}{\\Delta L_1} = \\dfrac{F_2}{F_1},$$ just as for a spring. Two warnings:\n\n- It is the **extension**, measured from the length without a load, that is proportional to the load, and **not the length** itself.\n- Doubling the load does not double k. Stress and strain both double, and their ratio stays.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Another load.** A load of 30 N makes a wire 0.9 mm longer. With 70 N, still within the proportional limit, it is $0.9\\times\\dfrac{70}{30} = 2.1$ mm longer than without a load.\n\n**The length without a load (entrance).** A light cord that follows Hooke’s law is 26 cm long under a pull of 2 N and 32 cm long under 5 N. The extra 3 N adds 6 cm, so each newton adds 2 cm. Under 2 N the cord is stretched by 4 cm, so without a pull it is 26 − 4 = 22 cm long. In symbols, $L_0 = \\dfrac{L_1F_2 - L_2F_1}{F_2 - F_1}$.',
      },
      check(4, 'hookes-law', {
        prompt: 'A small load makes a wire 0.3 mm longer. The load is made 4 times as large, and the stress is still within the proportional limit. How much longer is the wire now than without any load?',
        options: [
          { id: 'a', text: '1.2 mm' },
          { id: 'b', text: '4.8 mm' },
          { id: 'c', text: '0.9 mm' },
          { id: 'd', text: '0.075 mm' },
        ],
        answer: 'a',
        conventions: ['Ignore the weight of the wire.'],
        hints: ['Which quantity is proportional to the load?'],
        working: [{ title: 'Proportion', text: '4 times the load gives 4 times the extension: $4\\times0.3 = 1.2$ mm.' }],
        explanation: 'The wire is 0.9 mm longer than under the first load, and 1.2 mm longer than without one.',
        errors: [
          { value: 'b', mistake: 'Used the square of the load', why: '16 × 0.3 mm would need the extension to go as the square of the load. Hooke’s law is a simple proportion.', misconceptionId: 'extension-squared' },
          { value: 'c', mistake: 'Gave only the extra extension', why: '0.9 mm is the change from the first load. The question starts from the wire without a load.', misconceptionId: 'extra-only', key: true },
          { value: 'd', mistake: 'Used an inverse proportion', why: 'A larger load cannot stretch the wire less.', misconceptionId: 'inverse-proportion' },
        ],
      }),
      { type: 'exam', md: 'State the law with its condition: “for small deformations” or “within the proportional limit”. Without it the mark is lost. Add that k is the modulus of elasticity and give its unit. If a question gives lengths under two loads, subtract the length without a load first; never put lengths in a proportion.' },
    ],
  },
  {
    conceptId: 'stress-strain-curve',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wire`, mode: 'curves' },
      { type: 'figure', figure: CURVE },
      {
        type: 'storyboard',
        id: 'sb-curve',
        title: 'Reading the stress–strain curve of a ductile metal',
        steps: [
          { md: '**The test**: a wire is pulled harder and harder. The stress F/A is plotted against the strain ΔL/L until the wire breaks.', changed: ['stress', 'strain'] },
          { md: '**O to A**: a straight line. Stress ∝ strain, so Hooke’s law holds; A is the proportional limit. The slope of OA, stress/strain, is the **Young’s modulus** of the metal.', changed: ['O', 'A'], marks: 1 },
          { md: '**A to B**: the graph bends, but the wire still returns to its first length. B is the **yield point** or elastic limit; its stress is the **yield strength**.', changed: ['B', 'yield strength'], marks: 1 },
          { md: '**Beyond B**: the strain grows fast. If the load is removed at C, a strain stays, the **permanent set**: the change is plastic. D is the **ultimate tensile strength**, the greatest stress. After D the wire thins at one place and breaks at E.', changed: ['C', 'D', 'E'], marks: 1 },
        ],
      },
      {
        type: 'text',
        md: '**Materials differ in the shape of the curve.**\n\n- **Ductile**: D and E are far apart. The metal yields and stretches a lot before it breaks, so it can be drawn into wire (copper, soft steel).\n- **Brittle**: D and E are close together. It breaks almost without warning (glass, cast iron).\n- **Elastomers** (rubber, the tissue of the aorta): they return even after very large strains, but the graph is hardly straight anywhere and has no clear plastic part.\n\nTwo different questions: the **steeper** the straight part, the **stiffer** the material (the larger its Young’s modulus); the **higher** the curve goes, the **stronger** it is. To compare two moduli from a graph, compare the slopes, stress/strain.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Slope of the straight part.** At a strain of $0.45\\times10^{-3}$ the stress is 90 MPa. $Y = \\dfrac{90\\times10^6}{0.45\\times10^{-3}} = 2.0\\times10^{11}$ Pa. Mind the powers of ten on both axes.\n\n**A safe load.** Machines are never loaded near the breaking stress. The safe stress is the breaking stress divided by a **safety factor**. A wire with a section of 3 mm² breaks at 600 MPa; with a factor of 6 its stress must stay below 100 MPa, or 100 N on each mm². So the largest weight is $100\\times3 = 300$ N, and the largest mass at rest is $\\dfrac{300}{9.8} = 30.6$ kg.',
      },
      check(5, 'stress-strain-curve', {
        prompt: 'For a certain wire the stress is proportional to the strain up to 180 MPa. The yield point is at 240 MPa, and the greatest stress the wire can bear is 400 MPa. The wire is loaded slowly to 220 MPa, and then the load is removed. What happens?',
        options: [
          { id: 'a', text: 'It returns to its first length, although stress was not proportional to strain all the way.' },
          { id: 'b', text: 'It keeps a permanent set, because Hooke’s law no longer held.' },
          { id: 'c', text: 'It returns to its first length, because stress was proportional to strain all the way.' },
          { id: 'd', text: 'It breaks, because 220 MPa is above the proportional limit.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Compare 220 MPa with each of the three given stresses.'],
        working: [{ title: 'Between the two limits', text: '220 MPa is above 180 MPa, so the graph has begun to bend; but it is below 240 MPa, the yield point, so the wire is still elastic.' }],
        explanation: 'Elastic and proportional are not the same: a wire can be elastic beyond the straight part.',
        errors: [
          { value: 'b', mistake: 'Took the end of the straight part as the elastic limit', why: 'The set begins only beyond the yield point, 240 MPa here.', misconceptionId: 'yield-as-proportional', key: true },
          { value: 'c', mistake: 'Thought Hooke’s law holds up to the yield point', why: 'The wire does return, but above 180 MPa the stress is no longer proportional to the strain.', misconceptionId: 'hooke-up-to-yield' },
          { value: 'd', mistake: 'Mixed up the end of proportionality with breaking', why: 'It would break only after a stress of 400 MPa.', misconceptionId: 'yield-is-break' },
        ],
      }),
      { type: 'exam', md: 'A labelled curve with its explanation is worth 3 marks: OA with Hooke’s law, the yield point B, and the plastic part with the greatest stress and fracture. Draw OA straight through the origin and mark the points with letters. One- and two-mark items ask which of two curves belongs to the stiffer, the stronger or the more ductile material.' },
    ],
  },
  {
    conceptId: 'youngs-modulus',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wire`, mode: 'stretch' },
      {
        type: 'text',
        md: '**Young’s modulus** is the longitudinal stress divided by the longitudinal strain, for a pull or a push within the proportional limit: $$Y = \\dfrac{F/A}{\\Delta L/L} = \\dfrac{FL}{A\\,\\Delta L}, \\qquad \\Delta L = \\dfrac{FL}{AY}.$$ Its unit is N/m² or Pa. Typical values: steel 2 × 10¹¹, copper 1.1 × 10¹¹, aluminium 0.7 × 10¹¹ Pa; wood, bone and concrete have about a tenth of this.\n\nY belongs to the **material**. Cut a wire in two, or take a thicker one: Y stays the same, although the extension changes. Try it in the lab above and watch the readout of Y. Steel is preferred in bridges and machines because its large Y keeps the changes of size small.',
      },
      {
        type: 'why',
        md: '**What makes a wire stretch more?** Read it from $\\Delta L = FL/(AY)$:\n\n- a larger load and a longer wire: in proportion;\n- a thicker wire: less, as 1/A and so as 1/(diameter)²;\n- a stiffer metal: less, as 1/Y.\n\nFor two wires of one metal with the same load, $\\dfrac{\\Delta L_1}{\\Delta L_2} = \\dfrac{L_1}{L_2}\\left(\\dfrac{d_2}{d_1}\\right)^2$. A wire 10 times as long and 5 times as thick stretches $\\dfrac{10}{5^2} = \\dfrac{2}{5}$ as much. For the **same extension**, turn it round: F = YAΔL/L, so a short, thick piece needs a much larger pull.',
      },
      {
        type: 'text',
        md: '**Two wires together.**\n\n- **End to end**, with one load below: each wire carries the **whole** load, so the tension is the same. Find each extension and **add** them.\n- **Side by side**, with a bar that stays level: the **extensions** are the same, and the tensions add up to the load. For equal lengths they share it as $\\dfrac{T_1}{T_2} = \\dfrac{Y_1A_1}{Y_2A_2}$.\n\n**Entrance forms.** (1) A wire of length L and density ρ that hangs by itself is pulled at each point by the part below it. The stress grows from 0 at the lower end to ρgL at the top; its average is half of this, so $\\Delta L = \\dfrac{\\rho gL^2}{2Y}$, for any thickness. (2) If the load accelerates, find the tension first: T = m(g + a) for an upward acceleration, m(g − a) for a downward one.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**One wire.** An aluminium wire (Y = 7 × 10¹⁰ Pa) of length 3.5 m and diameter 3 mm is pulled with 141.3 N. $A = 7.065\\times10^{-6}\\ \\text{m}^2$, so the stress is $2.0\\times10^7$ Pa and $\\Delta L = \\dfrac{2.0\\times10^7\\times3.5}{7\\times10^{10}} = 1.0\\times10^{-3}$ m, or 1.0 mm.\n\n**End to end.** A load of 15 N hangs from 4 m of steel (2 × 10¹¹ Pa) joined to 4.5 m of brass (9 × 10¹⁰ Pa), both of 1.5 mm². The stress is 10⁷ Pa in both. The extensions are 0.2 mm and 0.5 mm: together 0.7 mm.\n\n**Side by side.** Steel and copper wires of equal length and thickness hold a level bar with 62 N. The tensions are as 2 : 1.1, or 20 : 11: 40 N in the steel, 22 N in the copper.\n\n**Its own weight.** 60 m of steel wire (7800 kg/m³) stretches by $\\dfrac{7800\\times9.8\\times60^2}{2\\times2\\times10^{11}} = 6.9\\times10^{-4}$ m, about 0.7 mm. **In a lift** that accelerates upwards at 3 m/s², the wire of a 10 kg lamp pulls with 10 × 12.8 = 128 N.',
      },
      check(6, 'youngs-modulus', {
        prompt: 'A load stretches a wire by x. The wire is replaced by one of the same metal that has 3 times the length and 3 times the diameter. By how much does the same load stretch the new wire?',
        options: [
          { id: 'a', text: 'x/3' },
          { id: 'b', text: 'x' },
          { id: 'c', text: '3x' },
          { id: 'd', text: '27x' },
        ],
        answer: 'a',
        conventions: ['Ignore the weight of the wires. The stress stays within the proportional limit.'],
        hints: ['ΔL = FL/(AY). How many times as large is the area?'],
        working: [{ title: 'Compare', text: 'The length is 3 times and the area 3² = 9 times as large, so $\\Delta L = \\dfrac{3}{9}x = \\dfrac{x}{3}$.' }],
        explanation: 'The thickness wins, because the diameter counts squared.',
        errors: [
          { value: 'b', mistake: 'Did not square the diameter', why: '3/3 = 1 takes the area as proportional to the diameter; it goes as its square.', misconceptionId: 'area-not-squared', key: true },
          { value: 'c', mistake: 'Counted only the length', why: 'The new wire is also thicker, which makes the stress smaller.', misconceptionId: 'thickness-ignored' },
          { value: 'd', mistake: 'Multiplied by the area', why: '3 × 9 = 27 puts the area in the numerator; a thicker wire stretches less.', misconceptionId: 'area-direct' },
        ],
      }),
      { type: 'exam', md: 'The definition with the formula Y = FL/(AΔL) and its unit is worth up to 3 marks. In numericals write A = πr² on a line of its own, with r half the diameter. For wires joined end to end write “the tension is the same in both” before you calculate; that sentence earns a mark. Check the size: Y of a metal is near 10¹¹ Pa.' },
    ],
  },
  {
    conceptId: 'shear-modulus',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.moduli`, mode: 'shear' },
      {
        type: 'text',
        md: 'Lay your hand on a thick pile of paper and push it sideways: the pile leans, but it does not get smaller. A solid does the same under a **shearing stress**. Its shape changes; its volume does not.\n\nThe **shear modulus** or **modulus of rigidity** is $$G = \\dfrac{\\text{shearing stress}}{\\text{shearing strain}} = \\dfrac{F/A}{\\theta},$$ with A the area of the face **along** which the force acts. Its unit is N/m² or Pa. The larger G is, the harder it is to push a body out of shape. G is smaller than Young’s modulus: for most metals roughly one third of it, or a little more.',
      },
      {
        type: 'why',
        md: '**Only solids have a shear modulus.** A solid has a shape of its own and resists a change of shape. Push along the top of a layer of water, and it simply flows: at rest a liquid or a gas can hold no shearing stress. It takes the shape of its vessel without any restoring force.\n\n**Where shear appears.** Twist a rod, and each slice of it is turned a little past the next one: this is shear. A **helical spring** is a wire wound into rings. When you pull the spring, its wire is hardly made longer at all; it is **twisted**. So the stiffness of a coil spring is decided by the shear modulus of its wire, not by Young’s modulus.',
      },
      {
        type: 'example',
        title: 'Entrance form: how far does the top face move?',
        md: 'CBSE asks only for the idea; JEE and NEET also set numbers. The lower face of a rubber pad 30 cm × 20 cm, 12 cm high, is fixed. A force of 900 N acts along the upper face; G = 1.0 × 10⁶ Pa.\n\n1. The area is that of the **upper face**, along which the force acts: $0.3\\times0.2 = 0.06\\ \\text{m}^2$. The stress is $\\dfrac{900}{0.06} = 1.5\\times10^4$ Pa.\n2. The strain is $\\dfrac{1.5\\times10^4}{1.0\\times10^6} = 0.015$.\n3. The shift is strain × height: $0.015\\times12\\ \\text{cm} = 0.18$ cm, or 1.8 mm.\n\nIn symbols, x = Fh/(AG). To compare two blocks, remember that both the height h and the area A of the face depend on the size.',
      },
      check(7, 'shear-modulus', {
        prompt: 'A steel block and a rubber block have the same size, and their lower faces are fixed. The same small force acts along the upper face of each. Which statement is right?',
        options: [
          { id: 'a', text: 'The rubber block leans more, because its shear modulus is smaller.' },
          { id: 'b', text: 'The rubber block leans more, because its shear modulus is larger.' },
          { id: 'c', text: 'Both lean by the same angle, because the stress is the same.' },
          { id: 'd', text: 'The steel block leans more, because its shear modulus is larger.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['θ = stress/G. Which of these is the same for both blocks?'],
        working: [{ title: 'Same stress', text: 'The forces and the faces are equal, so the shearing stress is the same. θ = stress/G is larger for the smaller G, and rubber has a far smaller G than steel.' }],
        explanation: 'A modulus measures how strongly a material resists a change.',
        errors: [
          { value: 'b', mistake: 'Took a large modulus as a sign of a large change', why: 'Rubber does lean more, but the strain is stress/G: a large strain means a small G.', misconceptionId: 'larger-g-leans-more', key: true },
          { value: 'c', mistake: 'Took equal stresses to mean equal strains', why: 'The stresses are equal, but the materials resist differently.', misconceptionId: 'same-stress-same-strain' },
          { value: 'd', mistake: 'Let the stiffer block lean more', why: 'Steel does have the larger G; just for that reason it leans less.', misconceptionId: 'larger-g-leans-more' },
        ],
      }),
      { type: 'exam', md: 'For CBSE learn the definition, the unit, and the reasons: why a liquid has no shear modulus, and why a coil spring depends on G. No numericals are set by the board on this modulus. In entrance questions find the face **along** which the force acts; the end face against which one seems to push is the usual trap.' },
    ],
  },
  {
    conceptId: 'bulk-modulus',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.moduli`, mode: 'squeeze' },
      {
        type: 'text',
        md: 'Sink a solid ball deep in the sea. The water presses on it from all sides with the same pressure, and its volume becomes a little smaller while its shape stays. The stress here is the **pressure** p (the increase over the pressure at which its volume was V). The **bulk modulus** is $$B = -\\dfrac{p}{\\Delta V/V}.$$ **Why the minus sign?** When the pressure goes up, the volume goes down, so ΔV is negative. The minus sign makes B a **positive** number. If you work with the size of the decrease, leave the sign out: decrease = pV/B. The unit of B is N/m² or Pa.',
      },
      {
        type: 'why',
        md: '**Compressibility** is the reciprocal, $$k = \\dfrac{1}{B} = -\\dfrac{1}{p}\\,\\dfrac{\\Delta V}{V}:$$ the fraction by which the volume shrinks for each unit of extra pressure. Large k, easy to compress.\n\nA bulk modulus exists for **solids, liquids and gases**, because all of them have a volume. (Young’s modulus and the shear modulus need a length or a shape of their own, so only solids have them.)\n\n- **Solids** have the largest B, around 10¹¹ Pa for metals: each atom is held tightly by its neighbours.\n- **Liquids**: about 10⁹ Pa. The molecules are held less tightly.\n- **Gases**: about 10⁵ Pa for air at ordinary pressure. The molecules are far apart, so there is much empty space to squeeze.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Water in a press.** B = 2.2 × 10⁹ Pa. A pressure of 4.4 MPa on 1000 cm³ of water makes it smaller by $\\dfrac{4.4\\times10^6}{2.2\\times10^9}\\times1000 = 2\\ \\text{cm}^3$.\n\n**From a percentage.** An extra pressure of 3.6 MPa makes a liquid 0.18% smaller. The strain is 0.0018, so $B = \\dfrac{3.6\\times10^6}{0.0018} = 2.0\\times10^9$ Pa. The percentage is that of the volume; no factor of 3 comes in.\n\n**At a depth.** 100 m below the surface of a lake the extra pressure is $h\\rho g = 100\\times1000\\times9.8 = 9.8\\times10^5$ Pa. Water there is compressed by $\\dfrac{9.8\\times10^5}{2.2\\times10^9} = 4.5\\times10^{-4}$, or 0.045%. For the reverse question find p = B × strain first, then h = p/(ρg).',
      },
      check(8, 'bulk-modulus', {
        prompt: 'Two solid balls P and Q have the same volume. The bulk modulus of P is 3 times that of Q. Both are lowered to the same depth in the sea. How does the decrease in the volume of P compare with that of Q?',
        options: [
          { id: 'a', text: 'It is one third of it.' },
          { id: 'b', text: 'It is 3 times as large.' },
          { id: 'c', text: 'It is the same.' },
          { id: 'd', text: 'It is 1/27 of it.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The decrease is pV/B. Which of p, V and B differ?'],
        working: [{ title: 'Compare', text: 'p and V are the same for both, so the decrease goes as 1/B: one third for P.' }],
        explanation: 'The larger the bulk modulus, the harder the body is to compress.',
        errors: [
          { value: 'b', mistake: 'Took a larger bulk modulus as a larger change', why: 'B is in the denominator of pV/B: a larger B means a smaller decrease.', misconceptionId: 'bulk-inverted', key: true },
          { value: 'c', mistake: 'Took equal pressures to mean equal changes', why: 'The stress is the same for both, but the strain also depends on the material.', misconceptionId: 'same-pressure-same-change' },
          { value: 'd', mistake: 'Cubed the ratio because a volume is asked', why: 'B is defined with the volume strain itself, so the ratio enters once.', misconceptionId: 'bulk-cubed' },
        ],
      }),
      { type: 'exam', md: 'The definition, the reason for the minus sign and the meaning of compressibility are worth 3 marks together. Say “increase in pressure” and “decrease in volume” in words. Comparisons of solids, liquids and gases need the reason: how tightly the atoms or molecules are held by their neighbours. In numericals write a percentage as a fraction first.' },
    ],
  },
  {
    conceptId: 'poissons-ratio',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.moduli`, mode: 'thinning' },
      {
        type: 'text',
        md: 'Pull a rubber band and watch its width: as it gets longer, it gets narrower. Every wire does this, though you cannot see it in a metal. For a wire of diameter d that shrinks by Δd, $$\\text{lateral strain} = \\dfrac{\\Delta d}{d}.$$ Within the elastic limit the lateral strain is proportional to the longitudinal strain. Their ratio is **Poisson’s ratio**: $$\\sigma = \\dfrac{\\text{lateral strain}}{\\text{longitudinal strain}} = \\dfrac{\\Delta d/d}{\\Delta L/L}.$$ It is a ratio of two strains, a pure number without unit or dimensions.',
      },
      {
        type: 'why',
        md: '**It depends only on the material.** A longer or a thicker wire has other values of ΔL and Δd, but the ratio of the strains is the same. For steel σ is about 0.29; for most metals it lies between 0.25 and 0.4.\n\n**Why is it needed?** A pull in one direction causes strains in other directions as well. Young’s modulus tells only about the direction of the pull; Poisson’s ratio tells about the directions across it. When a rod is **pressed** along its length instead, it gets thicker, and the same ratio holds.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**How much thinner?** A steel rod (σ = 0.29) of length 3 m and diameter 16 mm is stretched by 0.9 mm.\n\n1. Longitudinal strain: $\\dfrac{0.9}{3000} = 3.0\\times10^{-4}$.\n2. Lateral strain: $0.29\\times3.0\\times10^{-4} = 8.7\\times10^{-5}$.\n3. Decrease in diameter: $8.7\\times10^{-5}\\times16\\ \\text{mm} = 1.39\\times10^{-3}$ mm, or 1.39 µm.\n\n**The ratio from measurements.** A rod of length 3 m and diameter 8 mm grows by 1.5 mm and gets 1.6 µm thinner. The strains are $\\dfrac{1.5}{3000} = 5\\times10^{-4}$ and $\\dfrac{1.6\\times10^{-3}}{8} = 2\\times10^{-4}$, so $\\sigma = \\dfrac{2}{5} = 0.4$. Always form the two strains first; the ratio Δd/ΔL alone means nothing.',
      },
      check(
        9,
        'poissons-ratio',
        {
          prompt: 'The longitudinal strain of a stretched wire is 0.002. Poisson’s ratio for its material is 0.25. What is its lateral strain?',
          options: [
            { id: 'a', text: '0.0005' },
            { id: 'b', text: '0.002' },
            { id: 'c', text: '0.008' },
            { id: 'd', text: '0.25' },
          ],
          answer: 'a',
          conventions: ['Give the size of the strain.'],
          hints: ['Poisson’s ratio = lateral strain/longitudinal strain.'],
          working: [{ title: 'Multiply', text: 'Lateral strain = 0.25 × 0.002 = 0.0005.' }],
          explanation: 'The wire gets thinner by 0.05% while it gets longer by 0.2%.',
          errors: [
            { value: 'b', mistake: 'Took the two strains as equal', why: 'The wire gets thinner by a smaller fraction than it gets longer.', misconceptionId: 'lateral-equals-longitudinal' },
            { value: 'c', mistake: 'Divided by Poisson’s ratio', why: '0.002/0.25 = 0.008 would make the lateral strain the larger one. The lateral strain is in the numerator of the ratio.', misconceptionId: 'ratio-inverted', key: true },
            { value: 'd', mistake: 'Gave Poisson’s ratio itself', why: '0.25 is the ratio of the two strains, not one of them.', misconceptionId: 'ratio-as-strain' },
          ],
        },
        BOARD_ONLY,
      ),
      { type: 'exam', md: 'CBSE asks for the definition (1 mark) or for a short numerical (2 marks). Write both strains on lines of their own before you divide. Add “it has no unit, because it is a ratio of two strains” when a definition is asked. The entrance syllabuses do not list this topic.' },
    ],
  },
  {
    conceptId: 'elastic-energy',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.wire`, mode: 'stretch' },
      {
        type: 'text',
        md: 'To stretch a wire you must do work against the forces between its atoms. If the wire stays elastic, none of this work is lost: it is stored in the wire as **elastic potential energy**, and comes back when the wire is let go.\n\nHow much is it? Not force × extension, because the pull is not constant. It must grow from 0 to F while the wire stretches, in proportion to the extension. Its average is ½F, so $$U = \\tfrac{1}{2}F\\,\\Delta L.$$ On a graph of the pull against the extension, U is the area of the triangle under the line: the shaded area in the lab above.',
      },
      {
        type: 'storyboard',
        id: 'sb-energy',
        title: 'The energy stored in a stretched wire',
        steps: [
          { md: '**Set-up**: a wire of length L, area of cross-section A and Young’s modulus Y is stretched slowly from rest to an extension ΔL.', changed: ['L', 'A', 'Y', 'ΔL'] },
          { md: '**Pull at an extension l on the way**: from $Y = \\dfrac{FL}{Al}$, the pull is $F = \\dfrac{YA}{L}\\,l$.', changed: ['F = YAl/L'], marks: 1 },
          { md: '**Work**: for a further small extension dl it is $F\\,dl$. Add up from 0 to ΔL: $W = \\displaystyle\\int_0^{\\Delta L}\\dfrac{YA}{L}\\,l\\,dl = \\dfrac{YA(\\Delta L)^2}{2L}$.', changed: ['W = YA(ΔL)²/2L'], marks: 1 },
          { md: '**Read the result**: $W = \\tfrac{1}{2}\\left(Y\\dfrac{\\Delta L}{L}\\right)\\dfrac{\\Delta L}{L}\\times AL = \\tfrac{1}{2}\\times\\text{stress}\\times\\text{strain}\\times\\text{volume}$. For a unit of volume, $u = \\tfrac{1}{2}\\times\\text{stress}\\times\\text{strain}$.', changed: ['u = ½ stress × strain'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A wire.** A pull that grows slowly to 45 N makes a wire 0.4 mm longer. $U = \\tfrac{1}{2}\\times45\\times0.4\\times10^{-3} = 9.0\\times10^{-3}$ J.\n\n**For each cubic metre.** With stress = Y × strain there are three forms: $$u = \\tfrac{1}{2}\\times\\text{stress}\\times\\text{strain} = \\tfrac{1}{2}Y\\,(\\text{strain})^2 = \\dfrac{(\\text{stress})^2}{2Y}.$$ Steel (Y = 2 × 10¹¹ Pa) at a stress of 50 MPa stores $\\dfrac{(5\\times10^7)^2}{4\\times10^{11}} = 6250\\ \\text{J/m}^3$.\n\n**Stretching further.** For one wire $U\\propto(\\Delta L)^2$. If 0.1 J stretches a wire by 1 mm, then at 1.2 mm it holds $0.1\\times1.2^2 = 0.144$ J: the last 0.2 mm needs 0.044 J more.\n\n**Same extension, different metals.** For wires of equal size the stiffer metal needs the larger pull, so from $U = \\tfrac{1}{2}F\\,\\Delta L$ it stores more. If the **loads** are equal instead, compare the extensions first.',
      },
      check(
        10,
        'elastic-energy',
        {
          prompt: 'A wire that is stretched by a load stores an energy U. The load is made 5 times as large, and the stress is still within the proportional limit. How much energy does the wire store now?',
          options: [
            { id: 'a', text: '25U' },
            { id: 'b', text: '5U' },
            { id: 'c', text: '50U' },
            { id: 'd', text: 'U' },
          ],
          answer: 'a',
          conventions: ['Ignore the weight of the wire.'],
          hints: ['U = ½FΔL. What happens to the extension when the load is 5 times as large?'],
          working: [{ title: 'Both factors change', text: 'The load is 5 times as large, and by Hooke’s law the extension is 5 times as large too: ½ × 5F × 5ΔL = 25U.' }],
          explanation: 'The energy grows much faster than the load.',
          errors: [
            { value: 'b', mistake: 'Changed only one of the two factors', why: 'With 5 times the load the extension is also 5 times as large, so the energy is 5 × 5 times as large.', misconceptionId: 'linear-energy', key: true },
            { value: 'c', mistake: 'Left out the ½ for the new load only', why: '5F × 5ΔL = 50U. The ½ stays, because the pull again grows from zero.', misconceptionId: 'half-forgotten' },
            { value: 'd', mistake: 'Took the energy as fixed by the wire', why: 'The stored energy is the work done in stretching it, and this depends on the load.', misconceptionId: 'energy-fixed' },
          ],
        },
        BOARD_ONLY,
      ),
      { type: 'exam', md: 'The derivation is worth 3 marks: the pull at an extension l, the integral, and the result as ½ × stress × strain × volume. If only the formula is asked, give the reason for the ½: the pull grows from zero. In numericals the extension must be in metres. The entrance syllabuses do not list this topic by name.' },
    ],
  },
  {
    conceptId: 'applications',
    blocks: [
      {
        type: 'text',
        md: '**Ropes.** The rope of a crane must not be stretched beyond its elastic limit, so its area must be at least the load divided by the yield strength. In practice the rope is made several times thicker, because loads jerk and metal wears. A single rod of this thickness could not go round a pulley. So the rope is braided from **many thin wires**: it is flexible, easier to make, and as strong as the rod.\n\n**Pillars.** A pillar whose ends are spread out carries a larger load than one with rounded ends, because the load is shared over a larger area.',
      },
      {
        type: 'storyboard',
        id: 'sb-beam',
        title: 'Why beams have the shape of an I',
        steps: [
          { md: '**The problem**: a beam of length l, breadth b and depth d rests on supports at its ends and holds a load W at its middle. It must not bend much or break.', changed: ['l', 'b', 'd', 'W'] },
          { md: '**What decides the sag**: $\\delta = \\dfrac{Wl^3}{4bd^3Y}$. Choose a material with a large Y and a short span. Depth helps far more than breadth, because d comes in as d³ and b only as b.', changed: ['δ', 'd³'], marks: 1 },
          { md: '**The danger**: a beam that is deep but thin bends out sideways when the load is not exactly in line. This is **buckling**.', changed: ['buckling'], marks: 1 },
          { md: '**The answer**: a wide top and bottom joined by a thin upright part, the section of an I. It is deep, so it sags little; its wide faces bear the load and prevent buckling; and it uses less metal, so it is lighter and cheaper.', changed: ['I-section'], marks: 1 },
        ],
      },
      {
        type: 'why',
        md: '**How high can a mountain be?** At the base of a mountain of height h, the rock above presses down with about ρgh on each unit of area. The sides are free, so this is not a pressure from all sides: the rock at the base is also **sheared**. If the shearing stress passes the elastic limit of rock, the base begins to flow and the mountain sinks. For the rocks of the Earth this happens at a height of about 10 km, a little more than the highest mountains. The limit depends on the rock **and** on g.\n\n**On edge or flat?** Lay a plastic ruler across a gap and press its middle: it bends easily. Turn it on its edge, and it hardly bends. The same material and the same amount of it; only the depth has changed.',
      },
      check(
        11,
        'applications',
        {
          prompt: 'A plank lies across a ditch and sags too much under a load at its middle. Only one thing may be changed. Which change reduces the sag the most?',
          options: [
            { id: 'a', text: 'A plank of twice the depth' },
            { id: 'b', text: 'A plank of twice the breadth' },
            { id: 'c', text: 'A plank of a material with twice the Young’s modulus' },
            { id: 'd', text: 'Half of the load' },
          ],
          answer: 'a',
          conventions: ['Ignore the weight of the plank.'],
          hints: ['Look at the power with which each quantity enters the formula for the sag.'],
          working: [{ title: 'Compare the powers', text: 'The sag goes as W/(bd³Y). Twice the breadth, twice Y or half the load each halve it. Twice the depth divides it by 2³ = 8.' }],
          explanation: 'Depth is the cheapest way to a stiff beam.',
          errors: [
            { value: 'b', mistake: 'Took breadth and depth as equally useful', why: 'The breadth enters once, so twice the breadth only halves the sag; the depth enters as d³.', misconceptionId: 'depth-like-breadth', key: true },
            { value: 'c', mistake: 'Put the material before the shape', why: 'Twice Y halves the sag. Twice the depth makes it 8 times smaller.', misconceptionId: 'material-first' },
            { value: 'd', mistake: 'Put the load before the shape', why: 'Half the load halves the sag. Twice the depth makes it 8 times smaller.', misconceptionId: 'load-first' },
          ],
        },
        BOARD_ONLY,
      ),
      { type: 'exam', md: 'The board asks for reasons, not for numbers. “Why is a girder made with the section of an I?” is worth 3 marks: depth against sag, buckling of a thin deep bar, and the I-section with its saving in metal. For a rope, say why it is made of many thin wires. For mountains, name the shearing stress at the base and the elastic limit of rock.' },
    ],
  },
];
