import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/** Lessons for XII-1: 3–6 teaching blocks per concept, each with an exam note. Original wording (ADR 0005). */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

const check = (n: number, conceptId: string, q: CheckBody, entrance = false): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: {
    id: `chk:${CH}:${String(n).padStart(2, '0')}`,
    templateId: null,
    chapterId: CH,
    conceptId,
    kind: 'mcq',
    difficulty: 'easy',
    learningStage: entrance ? 'entrance' : 'foundation',
    exams: entrance ? ENTRANCE : CBSE,
    marks: 1,
    ...q,
  },
});

const LAB = `${CH}.lab.fields`;

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'charge',
    blocks: [
      {
        type: 'text',
        md: 'Rub a plastic comb on dry hair and it picks up bits of paper. Rubbing has **electrified** it: it carries an **electric charge**. There are exactly two kinds, called **positive** and **negative**:\n- like charges **repel**;\n- unlike charges **attract**.\n\nBy convention, a glass rod rubbed with silk is positive and the silk negative. Matter is full of charge (electrons and protons), but in a **neutral** body the two kinds balance exactly. Charging a body means upsetting that balance: in solids it is loosely bound **electrons** that move. A body that **loses** electrons becomes positive; one that **gains** them becomes negative.',
      },
      {
        type: 'why',
        md: '**Conductors and insulators.** In a **conductor** (metals, the earth, the human body) some electrons are free to move, so charge put on it spreads over its whole surface. In an **insulator** (glass, plastic, nylon, wood) charge stays where it is put. That is why a plastic comb charges on rubbing but a metal spoon held in the hand does not seem to: its charge leaks through the hand to the earth. Hold the metal by a plastic handle and it charges too.\n\nA charged body attracts a **neutral** one as well (a comb picks up uncharged paper), so attraction alone does not prove that both are charged. **Repulsion** does.',
      },
      {
        type: 'steps',
        title: 'Charge is conserved',
        steps: [
          { title: 'Rubbing moves charge', md: 'When glass is rubbed with silk, electrons move from the glass to the silk. No charge is made: the glass becomes exactly as positive as the silk becomes negative.' },
          { title: 'The total stays the same', md: 'The total charge of an **isolated system** never changes. Charge can move from one body to another inside the system, but the sum, with signs, stays fixed.' },
          { title: 'Even when particles change', md: 'Charged particles can be created or destroyed, as when a neutron turns into a proton and an electron, but always in amounts that keep the total the same: here +e and −e from 0.' },
        ],
      },
      check(1, 'charge', {
        prompt: 'A glass rod is rubbed with a silk cloth and becomes positively charged. What has happened?',
        options: [
          { id: 'a', text: 'Electrons have moved from the rod to the silk' },
          { id: 'b', text: 'Protons have moved from the silk to the rod' },
          { id: 'c', text: 'Rubbing has created positive charge on the rod' },
          { id: 'd', text: 'The rod has gained electrons from the silk' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['In solids, which charges are free enough to move from one body to another?'],
        working: [{ title: 'Transfer', text: 'Loosely bound electrons leave the glass for the silk: the rod is left with more protons than electrons.' }],
        explanation: 'The silk gains exactly the charge the rod loses, so the total is unchanged.',
        errors: [
          { value: 'b', mistake: 'Moved protons', why: 'Protons are held in the nuclei; it is electrons that move in rubbing.', misconceptionId: 'positive-gains-protons', key: true },
          { value: 'c', mistake: 'Thought rubbing creates charge', why: 'Charge is conserved: rubbing only moves electrons.', misconceptionId: 'rubbing-creates-charge' },
          { value: 'd', mistake: 'Had the rod gain electrons', why: 'Gaining electrons would make it negative.', misconceptionId: 'positive-means-gained' },
        ],
      }),
      { type: 'exam', md: 'One-mark items ask: why a metal held in the hand does not charge on rubbing (its charge leaks through the body to the earth), which test proves a body is charged (repulsion), and what conservation of charge means (the total charge of an **isolated** system is constant). Write “electrons are transferred”, never “charge is produced”.' },
    ],
  },
  {
    conceptId: 'quantisation',
    blocks: [
      {
        type: 'text',
        md: '**NCERT only.** The 2026-27 text teaches this section, but the CBSE syllabus does not name it; JEE and NEET do ask it.\n\n**Additivity.** Charge is a scalar and adds like real numbers, signs included: charges $+2q$, $-5q$ and $+q$ make $-2q$ in all. (Mass is always positive; charge can be either.)\n\n**Quantisation.** Every charge is a whole number of the **elementary charge** $e = 1.6\\times10^{-19}$ C: $$q = ne, \\qquad n = 0, \\pm1, \\pm2, \\ldots$$ A body that has lost n electrons carries $+ne$; one that has gained n carries $-ne$.',
      },
      {
        type: 'why',
        md: 'Why does charge look continuous? A charge of 1 µC is $10^{-6}/1.6\\times10^{-19} \\approx 6\\times10^{12}$ electrons’ worth. Adding or removing one electron changes it by about one part in $10^{13}$, far too little to notice. At the scale of laboratory charges, quantisation can be ignored; at the scale of atoms it cannot.',
      },
      {
        type: 'example',
        title: 'Counting electrons',
        md: 'A comb ends up with $-3.2\\times10^{-9}$ C. It has gained $$n = \\dfrac{3.2\\times10^{-9}}{1.6\\times10^{-19}} = 2\\times10^{10}$$ electrons. A charge of $2.4\\times10^{-19}$ C, which is 1.5e, could never be found on any body.',
      },
      check(2, 'quantisation', {
        prompt: 'Which of these charges could a body carry?',
        options: [
          { id: 'a', text: '4.8 × 10⁻¹⁹ C' },
          { id: 'b', text: '2.4 × 10⁻¹⁹ C' },
          { id: 'c', text: '0.8 × 10⁻¹⁹ C' },
          { id: 'd', text: '4.0 × 10⁻¹⁹ C' },
        ],
        answer: 'a',
        conventions: ['Take e = 1.6 × 10⁻¹⁹ C.'],
        hints: ['A charge must be a whole number of e.'],
        working: [{ title: 'Divide by e', text: '4.8/1.6 = 3, a whole number; 2.4/1.6 = 1.5, 0.8/1.6 = 0.5 and 4.0/1.6 = 2.5 are not.' }],
        explanation: 'Only 3e is a whole number of elementary charges.',
        errors: [
          { value: 'b', mistake: 'Allowed 1.5e', why: 'No body can carry a fraction of e.', misconceptionId: 'fraction-of-e', key: true },
          { value: 'c', mistake: 'Allowed half of e', why: 'Charge comes only in whole numbers of e.', misconceptionId: 'fraction-of-e' },
          { value: 'd', mistake: 'Allowed 2.5e', why: '4.0/1.6 = 2.5 is not a whole number.', misconceptionId: 'fraction-of-e' },
        ],
      }, true),
      { type: 'exam', md: 'Entrance form only: n = q/e with q in coulombs, and the sign tells you whether electrons were removed (+) or added (−). A CBSE answer may still use q = ne inside a longer question, but this section has no CBSE item of its own here.' },
    ],
  },
  {
    conceptId: 'coulomb',
    blocks: [
      {
        type: 'text',
        md: 'Two **point charges** $q_1$ and $q_2$ a distance r apart in vacuum push or pull on each other along the line joining them with a force $$F = k\\,\\dfrac{|q_1q_2|}{r^2}, \\qquad k = \\dfrac{1}{4\\pi\\varepsilon_0} \\approx 9\\times10^{9}\\ \\text{N m}^2\\,\\text{C}^{-2}$$ ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻² is the **permittivity of free space**. Like charges repel, unlike charges attract. In vector form the force on $q_2$ due to $q_1$ is $\\mathbf F_{21} = \\dfrac{kq_1q_2}{r^2}\\,\\hat{\\mathbf r}_{21}$, with $\\hat{\\mathbf r}_{21}$ the unit vector from $q_1$ to $q_2$: a positive product means repulsion.',
      },
      {
        type: 'why',
        md: '**Equal and opposite.** $\\mathbf F_{12} = -\\mathbf F_{21}$: a 1 µC charge pulls a 5 µC charge exactly as hard as the 5 µC pulls the 1 µC (Newton’s third law).\n\n**Inverse square.** Double the distance and the force is a quarter; triple it and it is a ninth.\n\n**The unit of charge.** One coulomb is the charge that, placed 1 m from an equal charge in vacuum, repels it with $9\\times10^{9}$ N: an enormous force, which is why laboratory charges are microcoulombs. Between two protons the electric force is about $10^{36}$ times their gravitational pull.',
      },
      {
        type: 'example',
        title: 'Two charged beads',
        md: 'Beads of $+4\\ \\mu$C and $-2\\ \\mu$C, 30 cm apart in air: $$F = \\dfrac{9\\times10^{9}\\times4\\times10^{-6}\\times2\\times10^{-6}}{(0.30)^2} = \\dfrac{0.072}{0.09} = 0.8\\ \\text{N}$$ an attraction, of the same size on each bead.',
      },
      { type: 'lab', labId: LAB, mode: 'forces' },
      check(3, 'coulomb', {
        prompt: 'The force between two point charges is F. Both charges are doubled and the distance between them is also doubled. What is the force now?',
        options: [
          { id: 'a', text: 'F' },
          { id: 'b', text: '2F' },
          { id: 'c', text: '4F' },
          { id: 'd', text: 'F/2' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['F ∝ q₁q₂/r².'],
        working: [{ title: 'Ratio', text: '$\\dfrac{2\\times2}{2^2} = 1$, so the force is unchanged.' }],
        explanation: 'The charges multiply the force by 4 and the distance divides it by 4.',
        errors: [
          { value: 'b', mistake: 'Divided by the distance, not its square', why: 'F goes as 1/r²: doubling r quarters the force.', misconceptionId: 'distance-scales-linearly', key: true },
          { value: 'c', mistake: 'Left out the change in distance', why: 'The distance doubled too, dividing the force by 4.', misconceptionId: 'change-ignored' },
          { value: 'd', mistake: 'Doubled the force for only one of the charges', why: 'Both charges doubled, so the force is multiplied by 2 × 2.', misconceptionId: 'only-one-charge-scaled' },
        ],
      }),
      { type: 'exam', md: 'State Coulomb’s law in words (size proportional to the product of the charges and inversely to the square of the distance, along the line joining them) and write it in vector form. In numericals convert µC to $10^{-6}$ C and cm to m before substituting, and say whether the force is attractive or repulsive.' },
    ],
  },
  {
    conceptId: 'superposition',
    blocks: [
      {
        type: 'text',
        md: 'With several charges, the force on one of them is found by the **principle of superposition**: each other charge exerts its own Coulomb force, exactly as if the rest were not there, and the net force is their **vector sum**: $$\\mathbf F_1 = \\mathbf F_{12} + \\mathbf F_{13} + \\cdots + \\mathbf F_{1n}$$ Find each force’s size from Coulomb’s law and its direction from the signs (away from a like charge, towards an unlike one), then add by the parallelogram law or by components.',
      },
      {
        type: 'figure',
        figure: { type: 'charges', scene: 'triangle', params: { s1: 1, s2: 1, s3: 1 }, labels: { q1: '3 µC', q2: '3 µC', q3: '3 µC', a: '30 cm' }, ariaSummary: 'An equilateral triangle of side 30 cm with a positive charge of 3 microcoulomb at each corner.' },
      },
      {
        type: 'example',
        title: 'Three equal charges on a triangle',
        md: 'Each pair of the charges in the figure repels with $F = \\dfrac{9\\times10^{9}\\times(3\\times10^{-6})^2}{(0.3)^2} = 0.9$ N. On the top charge the two pushes make 60° with each other, so $$F_{\\text{net}} = \\sqrt{F^2 + F^2 + 2F^2\\cos60^\\circ} = \\sqrt3\\,F \\approx 1.56\\ \\text{N}$$ pointing straight up, away from the base. Make one bottom charge negative and the angle becomes 120°: the net force is then just F, along the base.',
      },
      { type: 'lab', labId: LAB, mode: 'forces' },
      check(4, 'superposition', {
        prompt: 'Charges of +q are fixed at two corners of an equilateral triangle. A third charge +q at the top corner feels a force F from each. What is the size of the net force on it?',
        options: [
          { id: 'a', text: '√3 F' },
          { id: 'b', text: '2F' },
          { id: 'c', text: 'F' },
          { id: 'd', text: '√2 F' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Both are pushes; what angle do they make with each other?'],
        working: [{ title: 'Parallelogram', text: 'The pushes are along the two sides from the top corner, 60° apart: $\\sqrt{F^2 + F^2 + 2F^2\\cos60^\\circ} = \\sqrt3F$.' }],
        explanation: 'Equal forces at 60° add to √3 times one of them.',
        errors: [
          { value: 'b', mistake: 'Added the sizes', why: 'The forces are at an angle; add them as vectors.', misconceptionId: 'scalar-sum', key: true },
          { value: 'c', mistake: 'Used 120° between the forces', why: 'Two pushes away from the base corners are 60° apart.', misconceptionId: 'parallelogram-wrong-angle' },
          { value: 'd', mistake: 'Used √2', why: '√2 belongs to forces at 90°; the triangle gives 60°.', misconceptionId: 'root2-for-root3' },
        ],
      }),
      { type: 'exam', md: 'Draw the force diagram before any arithmetic: mark each force on the charge with its direction, then add. Board answers earn ½ mark for each Coulomb force, ½ for the angle used and 1 for the resultant with its direction. A third charge never changes the force between the other two.' },
    ],
  },
  {
    conceptId: 'field',
    blocks: [
      {
        type: 'text',
        md: 'A charge Q changes the space round it: any other charge placed there feels a force. The **electric field** at a point is the force per unit positive test charge $q_0$ there: $$\\mathbf E = \\dfrac{\\mathbf F}{q_0}, \\qquad \\text{unit N/C}$$ The test charge is taken small so that it does not disturb Q; the field belongs to Q and the point, not to the test charge. For a point charge, $$E = \\dfrac{k|Q|}{r^2}$$ pointing radially **away** from a positive Q and **towards** a negative one. A charge q placed in a field feels $\\mathbf F = q\\mathbf E$: along E if q is positive, against it if negative.',
      },
      {
        type: 'why',
        md: '**Several charges.** Fields add as vectors, just as forces do: $\\mathbf E = \\mathbf E_1 + \\mathbf E_2 + \\cdots$. Between two equal like charges they cancel at the midpoint; between unlike charges they add.\n\n**Why bother with a field?** It separates the problem in two: the charges make the field, and the field acts on whatever is placed in it. When charges move, news of the change spreads at the speed of light, and the field carries it.',
      },
      {
        type: 'steps',
        title: 'Electric field lines',
        steps: [
          { title: 'What a line shows', md: 'A field line is drawn so that its **tangent** at every point is along E there, with an arrow for the direction. Lines are radially outward from a single + charge and inward to a single − charge.' },
          { title: 'Density', md: 'Where the lines crowd together the field is strong; where they spread out it is weak. Round a point charge their number through unit area falls as 1/r², like E.' },
          { title: 'The rules', md: 'Lines start on positive charges and end on negative ones (or at infinity); they are continuous in a charge-free region; **two lines never cross** (E would have two directions at the crossing); and electrostatic field lines **never form closed loops**.' },
          { title: 'Not paths', md: 'A field line is not the path a charge follows: it gives the direction of the force, and a moving charge’s path also depends on its velocity.' },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'field' },
      check(5, 'field', {
        prompt: 'Why can two electric field lines never cross?',
        options: [
          { id: 'a', text: 'At the crossing the field would have two directions at once' },
          { id: 'b', text: 'Field lines are the paths of charges, which cannot collide' },
          { id: 'c', text: 'Field lines always form closed loops' },
          { id: 'd', text: 'They can cross where the field is strong' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['A field line’s tangent gives the direction of E.'],
        working: [{ title: 'Tangents', text: 'Two lines crossing would give two tangents, and so two directions of E, at one point: impossible, since E has one value there.' }],
        explanation: 'The field at a point has a single direction, so only one line can pass through it.',
        errors: [
          { value: 'b', mistake: 'Took field lines as paths', why: 'They show the direction of the force, not the path a charge takes.', misconceptionId: 'lines-are-paths', key: true },
          { value: 'c', mistake: 'Took lines to form loops', why: 'Electrostatic field lines start on + and end on −; they never close.', misconceptionId: 'lines-closed' },
          { value: 'd', mistake: 'Allowed crossings in a strong field', why: 'A strong field shows as crowded lines, never as crossing ones.', misconceptionId: 'lines-cross' },
        ],
      }),
      { type: 'exam', md: 'Define E as force per unit positive test charge, give its SI unit (N/C) and say it is a vector. Draw field lines for +q alone, for +q and −q, and for +q and +q (with a neutral point midway). One-mark items ask why lines do not cross and why they are not closed loops.' },
    ],
  },
  {
    conceptId: 'flux',
    blocks: [
      {
        type: 'text',
        md: 'The **electric flux** through a surface counts the field passing through it, much as the flow of water counts what crosses a ring held in a stream. A small flat area ΔS is treated as a vector $\\Delta\\mathbf S$ along its **normal**. For a flat surface of area A in a uniform field, $$\\Phi = \\mathbf E\\cdot\\mathbf A = EA\\cos\\theta$$ θ being the angle between E and the normal. Its SI unit is N m² C⁻¹. Nothing physical flows: flux is a count of field lines, not a current.',
      },
      {
        type: 'table',
        caption: 'Flux through a flat surface of area A',
        head: ['Angle between E and the normal', 'Flux', 'What it looks like'],
        rows: [
          ['0°', '$EA$, the most', 'The field goes straight through, face-on'],
          ['60°', '$EA/2$', 'Only the part of E along the normal counts'],
          ['90°', '0', 'The field grazes along the surface'],
          ['180°', '$-EA$', 'The field goes in through the face the normal leaves'],
        ],
      },
      {
        type: 'why',
        md: 'For a **closed** surface the normal at every point is taken **outward**. Field lines leaving the surface give positive flux and lines entering give negative flux. Hold a closed cube in a uniform field with two of its faces at right angles to E: the field enters one of them (−EA), leaves the opposite one (+EA) and grazes the other four (0 each), so the total is zero. There is no charge inside, and that is no accident: Gauss’s theorem, next.',
      },
      { type: 'lab', labId: LAB, mode: 'flux' },
      check(6, 'flux', {
        prompt: 'A flat surface of area 200 cm² is in a uniform field of 500 N/C. The field makes 30° with the plane of the surface. What is the flux through it?',
        options: [
          { id: 'a', text: '5 N m²/C' },
          { id: 'b', text: '8.66 N m²/C' },
          { id: 'c', text: '10 N m²/C' },
          { id: 'd', text: '5 × 10⁴ N m²/C' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['θ in Φ = EA cos θ is measured from the normal, not from the plane.'],
        working: [{ title: 'Angle with the normal', text: '$A = 200\\times10^{-4} = 0.02$ m² and $\\theta = 90^\\circ - 30^\\circ = 60^\\circ$, so $\\Phi = 500\\times0.02\\times\\cos60^\\circ = 5$ N m²/C.' }],
        explanation: 'A field at 30° to the plane is at 60° to its normal.',
        errors: [
          { value: 'b', mistake: 'Used the angle with the plane', why: 'cos 30° belongs to the angle with the normal; here 30° is measured from the plane.', misconceptionId: 'angle-with-surface', key: true },
          { value: 'c', mistake: 'Took the field as face-on', why: 'Only the component along the normal goes through.', misconceptionId: 'grazing-maximum' },
          { value: 'd', mistake: 'Left the area in cm²', why: '200 cm² = 0.02 m².', misconceptionId: 'area-in-cm2' },
        ],
      }),
      { type: 'exam', md: 'Define flux as $\\Phi = \\mathbf E\\cdot\\Delta\\mathbf S$ summed over the surface, give its unit (N m² C⁻¹) and say it is a scalar. When a question gives the angle with the **surface**, change it to the angle with the **normal** first, and say which you used.' },
    ],
  },
  {
    conceptId: 'dipole',
    blocks: [
      {
        type: 'text',
        md: 'An **electric dipole** is a pair of equal and opposite charges, $-q$ and $+q$, a small distance 2a apart. Its **dipole moment** is $$\\mathbf p = q\\times2a\\,\\hat{\\mathbf p}$$ pointing from **−q to +q** along the axis; its unit is C m. The total charge is zero, but the field is not: the two charges are at different places, so their fields do not cancel. Molecules such as water carry a permanent dipole moment; others get one when a field pulls their charges apart.',
      },
      {
        type: 'storyboard',
        id: 'sb-dipole-axial',
        title: 'Field on the axis of a dipole',
        steps: [
          { md: 'Draw −q at A and +q at B, 2a apart, with centre O. Take P on the axis at distance r from O, on the side of +q. Then BP = r − a and AP = r + a.', changed: ['diagram'], marks: 0.5 },
          { md: 'The field of +q at P points away from B, along $\\hat{\\mathbf p}$: $E_{+q} = \\dfrac{kq}{(r - a)^2}$. The field of −q points towards A, against $\\hat{\\mathbf p}$: $E_{-q} = \\dfrac{kq}{(r + a)^2}$.', changed: ['the two fields'], marks: 0.5 },
          { md: 'They lie along one line, so $E = kq\\left[\\dfrac{1}{(r - a)^2} - \\dfrac{1}{(r + a)^2}\\right] = \\dfrac{kq\\cdot4ar}{(r^2 - a^2)^2}$.', changed: ['subtract'], marks: 0.5 },
          { md: 'With $p = q\\times2a$: $$\\mathbf E = \\dfrac{2kpr}{(r^2 - a^2)^2}\\,\\hat{\\mathbf p}$$ along p.', changed: ['in terms of p'], marks: 0.5 },
          { md: 'For $r \\gg a$, $(r^2 - a^2)^2 \\approx r^4$, so $$\\mathbf E = \\dfrac{2k\\mathbf p}{r^3}$$ falling as $1/r^3$.', changed: ['far away'], marks: 1 },
        ],
      },
      {
        type: 'storyboard',
        id: 'sb-dipole-equatorial',
        title: 'Field on the equatorial line of a dipole',
        steps: [
          { md: 'Take P on the perpendicular bisector of AB, at distance r from O. Each charge is $\\sqrt{r^2 + a^2}$ from P.', changed: ['diagram'], marks: 0.5 },
          { md: 'So the two fields have the same size, $E_{+q} = E_{-q} = \\dfrac{kq}{r^2 + a^2}$: away from +q and towards −q.', changed: ['equal sizes'], marks: 0.5 },
          { md: 'Resolve them. The parts along OP cancel. The parts parallel to the axis both point from the +q end towards the −q end, against $\\hat{\\mathbf p}$, and add: each is $E_{+q}\\cos\\theta$ with $\\cos\\theta = \\dfrac{a}{\\sqrt{r^2 + a^2}}$.', changed: ['components'], marks: 1 },
          { md: '$$\\mathbf E = -\\dfrac{2kqa}{(r^2 + a^2)^{3/2}}\\,\\hat{\\mathbf p} = -\\dfrac{k\\mathbf p}{(r^2 + a^2)^{3/2}}$$', changed: ['resultant'], marks: 0.5 },
          { md: 'For $r \\gg a$: $\\mathbf E = -\\dfrac{k\\mathbf p}{r^3}$, half the axial field at the same distance and opposite to p.', changed: ['far away'], marks: 0.5 },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'field' },
      check(7, 'dipole', {
        prompt: 'At the same large distance r from a short dipole, how does the field on its axis compare with the field on its equatorial line?',
        options: [
          { id: 'a', text: 'Twice as large, and in the opposite direction' },
          { id: 'b', text: 'Half as large, and in the opposite direction' },
          { id: 'c', text: 'Twice as large, and in the same direction' },
          { id: 'd', text: 'Both are zero, since the total charge is zero' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Axis: 2kp/r³ along p. Equator: kp/r³ against p.'],
        working: [{ title: 'Compare', text: '$\\dfrac{2kp/r^3}{kp/r^3} = 2$; the axial field is along p and the equatorial field against it.' }],
        explanation: 'Both fall as 1/r³; the axial one is twice as strong and points the other way.',
        errors: [
          { value: 'b', mistake: 'Swapped the axial and equatorial fields', why: 'The axial field is the larger one: 2kp/r³.', misconceptionId: 'axial-equatorial-swapped', key: true },
          { value: 'c', mistake: 'Took the equatorial field to be along p', why: 'On the equatorial line the field is opposite to p.', misconceptionId: 'equatorial-along-p' },
          { value: 'd', mistake: 'Took zero total charge to mean zero field', why: 'The two charges are at different places, so their fields do not cancel.', misconceptionId: 'zero-net-charge-zero-field' },
        ],
      }),
      { type: 'exam', md: 'The derivations are 3-mark items: a labelled diagram (½), the two fields with directions (½ to 1), their sum (½ to 1) and the result with the $r \\gg a$ form (½ to 1). Always state the direction: **along p** on the axis, **opposite to p** on the equatorial line. Define p with its direction (−q to +q) and unit (C m).' },
    ],
  },
  {
    conceptId: 'dipole-torque',
    blocks: [
      {
        type: 'text',
        md: 'Put a dipole in a **uniform** field E. The force on +q is $q\\mathbf E$ and on −q it is $-q\\mathbf E$: they cancel, so the **net force is zero**. But they act at different points, so they form a **couple** that turns the dipole. If p makes an angle θ with E, the perpendicular distance between the two forces is 2a sin θ, and $$\\tau = qE\\times2a\\sin\\theta = pE\\sin\\theta, \\qquad \\boldsymbol\\tau = \\mathbf p\\times\\mathbf E$$',
      },
      {
        type: 'storyboard',
        id: 'sb-dipole-torque',
        title: 'Torque on a dipole in a uniform field',
        steps: [
          { md: 'Diagram: the dipole AB with p at angle θ to a uniform field E; force $q\\mathbf E$ on +q along E and $-q\\mathbf E$ on −q against E.', changed: ['diagram'], marks: 0.5 },
          { md: 'Net force: $q\\mathbf E + (-q\\mathbf E) = 0$, so the dipole’s centre does not accelerate.', changed: ['no net force'], marks: 0.5 },
          { md: 'The two forces are equal, opposite and not on one line: a couple. Its arm is the perpendicular distance between them, $2a\\sin\\theta$.', changed: ['the couple'], marks: 0.5 },
          { md: '$\\tau = \\text{force}\\times\\text{arm} = qE\\times2a\\sin\\theta = pE\\sin\\theta$; in vector form $\\boldsymbol\\tau = \\mathbf p\\times\\mathbf E$, perpendicular to the plane of p and E.', changed: ['torque'], marks: 1 },
          { md: 'It turns p towards E: greatest, pE, at θ = 90°; zero at θ = 0° (stable equilibrium) and at θ = 180° (unstable).', changed: ['extremes'], marks: 0.5 },
        ],
      },
      {
        type: 'why',
        md: '**A field that is not uniform** also pushes the dipole as a whole: with p along E, towards where the field is stronger. That is why a charged comb picks up neutral paper. The comb’s field is strongest close to it, the paper becomes a dipole lined up with the field, and the stronger pull on the near end wins.',
      },
      { type: 'lab', labId: LAB, mode: 'dipole' },
      check(8, 'dipole-torque', {
        prompt: 'A dipole sits in a uniform electric field with its moment at 90° to the field. Which statement is correct?',
        options: [
          { id: 'a', text: 'The net force is zero and the torque is the largest it can be' },
          { id: 'b', text: 'The net force is zero and the torque is zero' },
          { id: 'c', text: 'There is a net force along the field and no torque' },
          { id: 'd', text: 'There is a net force along the field and the torque is the largest it can be' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['In a uniform field the two forces cancel; τ = pE sin θ.'],
        working: [{ title: 'Check each', text: '$q\\mathbf E - q\\mathbf E = 0$; $\\tau = pE\\sin90^\\circ = pE$, the most.' }],
        explanation: 'A uniform field turns a dipole without moving its centre.',
        errors: [
          { value: 'b', mistake: 'Thought equal and opposite forces cannot turn it', why: 'They act at different points, so they form a couple.', misconceptionId: 'forces-cancel-no-torque', key: true },
          { value: 'c', mistake: 'Gave the dipole a net force', why: 'In a uniform field qE and −qE cancel exactly.', misconceptionId: 'uniform-field-net-force' },
          { value: 'd', mistake: 'Gave the dipole a net force as well', why: 'There is a torque but no net force in a uniform field.', misconceptionId: 'uniform-field-net-force' },
        ],
      }),
      { type: 'exam', md: 'Derive τ = pE sin θ with a labelled diagram, write $\\boldsymbol\\tau = \\mathbf p\\times\\mathbf E$, and state both results: **net force zero** in a uniform field, and the torque tends to **align p with E**. Then say when τ is greatest (θ = 90°) and when it is zero (θ = 0° or 180°). For the direction, apply the right-hand rule to p × E in your own figure: with E to the right and p turned anticlockwise from it, τ points into the page and turns p clockwise, back towards E.' },
    ],
  },
  {
    conceptId: 'continuous',
    blocks: [
      {
        type: 'text',
        md: 'When charge is spread over a wire, a sheet or a volume, it is described by a **charge density**:\n- **linear**, $\\lambda = \\dfrac{\\Delta Q}{\\Delta l}$, in C/m, along a wire;\n- **surface**, $\\sigma = \\dfrac{\\Delta Q}{\\Delta S}$, in C/m², over a surface;\n- **volume**, $\\rho = \\dfrac{\\Delta Q}{\\Delta V}$, in C/m³, through a volume.\n\nEach element is small on the everyday scale but still holds a very large number of electrons, so the density is a smoothed average that ignores quantisation, just as the density of water ignores its molecules.',
      },
      {
        type: 'why',
        md: '**Finding the field.** Split the distribution into elements. The element of charge ρΔV at distance $r_1$ from the point P gives a field $\\dfrac{k\\rho\\Delta V}{r_1^2}$ along the line from the element to P, exactly as a point charge would. By superposition, the field at P is the **vector sum** over all the elements. In general that sum is hard; for distributions with symmetry, Gauss’s theorem does it in a line or two.',
      },
      {
        type: 'example',
        title: 'Densities of a rod and a disc',
        md: 'A rod 0.5 m long holding 3 µC spread evenly has $\\lambda = \\dfrac{3\\times10^{-6}}{0.5} = 6\\times10^{-6}$ C/m. A flat plate of area 0.2 m² holding 4 µC on one face has $\\sigma = \\dfrac{4\\times10^{-6}}{0.2} = 2\\times10^{-5}$ C/m².',
      },
      check(9, 'continuous', {
        prompt: 'A thin wire 2 m long carries 8 µC spread evenly along it. What is its linear charge density?',
        options: [
          { id: 'a', text: '4 × 10⁻⁶ C/m' },
          { id: 'b', text: '8 × 10⁻⁶ C/m' },
          { id: 'c', text: '1.6 × 10⁻⁵ C/m' },
          { id: 'd', text: '4 × 10⁻⁶ C/m²' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['λ is the charge per unit length.'],
        working: [{ title: 'Density', text: '$\\lambda = \\dfrac{8\\times10^{-6}}{2} = 4\\times10^{-6}$ C/m' }],
        explanation: 'Divide the charge by the length; a line density is in C/m.',
        errors: [
          { value: 'b', mistake: 'Used the whole charge as λ', why: 'λ is the charge on each metre.', misconceptionId: 'density-is-total', key: true },
          { value: 'c', mistake: 'Multiplied by the length', why: 'λ = Q/L.', misconceptionId: 'density-multiplied' },
          { value: 'd', mistake: 'Gave a surface density’s unit', why: 'A charge per unit length is in C/m.', misconceptionId: 'density-units' },
        ],
      }),
      { type: 'exam', md: 'Define λ, σ and ρ with their SI units in one line each. CBSE does not ask the field of a general distribution by integration; it asks the densities and the three Gauss’s-theorem results that use them.' },
    ],
  },
  {
    conceptId: 'gauss-law',
    blocks: [
      {
        type: 'text',
        md: '**Gauss’s theorem.** The electric flux through any closed surface S equals $\\dfrac{1}{\\varepsilon_0}$ times the total charge q enclosed by S: $$\\oint_S \\mathbf E\\cdot d\\mathbf S = \\dfrac{q}{\\varepsilon_0}$$ CBSE asks this as a **statement**, used to find fields; it does not ask a proof. A check: for a point charge at the centre of a sphere of radius r, E is radial and the same everywhere on it, so the flux is $\\dfrac{kq}{r^2}\\times4\\pi r^2 = 4\\pi kq = \\dfrac{q}{\\varepsilon_0}$: the r cancels.',
      },
      {
        type: 'steps',
        title: 'What the theorem says, point by point',
        steps: [
          { title: 'Any surface', md: 'It holds for a closed surface of **any shape or size**. Such a surface, chosen to find a field, is a **Gaussian surface**.' },
          { title: 'Only the charge inside', md: 'q is the **total** charge inside, signs included, wherever it sits inside. Charges outside add nothing to the net flux: their lines go in on one side and out on the other.' },
          { title: 'But all the field', md: 'The field E on the surface is due to **all** the charges, inside and outside. Zero net flux does not mean zero field.' },
          { title: 'A care', md: 'A Gaussian surface must not pass through a point charge, where the field is not defined; it may pass through a spread-out charge.' },
          { title: 'Why it works', md: 'It rests on the inverse-square law of Coulomb: a departure from Gauss’s theorem would mean a departure from 1/r².' },
        ],
      },
      {
        type: 'example',
        title: 'A charge in a cube',
        md: 'A charge of +6 nC sits at the centre of a cube. The flux out of the whole cube is $\\dfrac{6\\times10^{-9}}{8.854\\times10^{-12}} \\approx 678$ N m²/C, whatever the cube’s size. By symmetry each of the six faces passes a sixth of it, about 113 N m²/C.',
      },
      { type: 'lab', labId: LAB, mode: 'gauss' },
      check(10, 'gauss-law', {
        prompt: 'A closed surface encloses charges of +3 µC and −3 µC, and a charge of +5 µC lies just outside it. Which statement is correct?',
        options: [
          { id: 'a', text: 'The net flux out of the surface is zero, though the field on it is not' },
          { id: 'b', text: 'The net flux is 5 µC/ε₀, from the charge just outside' },
          { id: 'c', text: 'The net flux is 6 µC/ε₀' },
          { id: 'd', text: 'The field is zero everywhere on the surface' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Only charge inside counts in the flux; all the charges make the field.'],
        working: [{ title: 'Charge inside', text: '$q = +3 - 3 = 0$, so $\\Phi = 0$; the outside charge still has a field on the surface.' }],
        explanation: 'Zero flux means the charge inside adds to zero, not that the field vanishes.',
        errors: [
          { value: 'b', mistake: 'Counted the outside charge', why: 'Charges outside send as much flux in as out.', misconceptionId: 'outside-charges-counted', key: true },
          { value: 'c', mistake: 'Added the charges without their signs', why: '+3 µC and −3 µC add to zero.', misconceptionId: 'enclosed-signs-dropped' },
          { value: 'd', mistake: 'Took zero flux to mean zero field', why: 'The field on the surface comes from every charge, inside and out.', misconceptionId: 'zero-flux-zero-field' },
        ],
      }),
      { type: 'exam', md: 'State Gauss’s theorem in one sentence with the equation, and say what q is (the net charge **enclosed**). One-mark items: the flux through a closed surface with charges inside and outside; whether the flux changes when the surface is enlarged (it does not); the flux through one face of a cube with a charge at its centre (q/6ε₀).' },
    ],
  },
  {
    conceptId: 'gauss-applications',
    blocks: [
      {
        type: 'storyboard',
        id: 'sb-gauss-line',
        title: 'Field of an infinitely long straight wire',
        steps: [
          { md: 'A long thin straight wire carries charge λ per metre. By symmetry its field at every point is **radial** (outward for λ > 0) and its size depends only on the distance r from the wire.', changed: ['symmetry'], marks: 0.5 },
          { md: 'Gaussian surface: a cylinder of radius r and length l with the wire as its axis (draw it).', changed: ['Gaussian surface'], marks: 0.5 },
          { md: 'Flux: through the flat ends zero, since E lies along them; through the curved side E is normal and constant, so $\\Phi = E\\times2\\pi rl$.', changed: ['flux'], marks: 1 },
          { md: 'Charge enclosed: $\\lambda l$. Gauss: $E\\times2\\pi rl = \\dfrac{\\lambda l}{\\varepsilon_0}$, so $$E = \\dfrac{\\lambda}{2\\pi\\varepsilon_0r} = \\dfrac{2k\\lambda}{r}$$ radial, falling as 1/r.', changed: ['result'], marks: 1 },
        ],
      },
      {
        type: 'storyboard',
        id: 'sb-gauss-sheet',
        title: 'Field of a uniformly charged infinite plane sheet',
        steps: [
          { md: 'An infinite flat sheet carries charge σ per square metre. By symmetry its field is **normal** to the sheet, away from it on both sides for σ > 0, the same size at equal distances on the two sides.', changed: ['symmetry'], marks: 0.5 },
          { md: 'Gaussian surface: a cylinder (or box) through the sheet, its flat faces of area A parallel to the sheet, one on each side (draw it).', changed: ['Gaussian surface'], marks: 0.5 },
          { md: 'Flux: E is along the curved side, so zero there; each flat face gives EA outward: $\\Phi = 2EA$.', changed: ['flux'], marks: 1 },
          { md: 'Charge enclosed: σA. Gauss: $2EA = \\dfrac{\\sigma A}{\\varepsilon_0}$, so $$E = \\dfrac{\\sigma}{2\\varepsilon_0}$$ the same at every distance from the sheet.', changed: ['result'], marks: 1 },
        ],
      },
      {
        type: 'storyboard',
        id: 'sb-gauss-shell',
        title: 'Field of a uniformly charged thin spherical shell',
        steps: [
          { md: 'A thin shell of radius R carries charge q spread evenly. By symmetry the field at distance r from the centre is radial and depends only on r.', changed: ['symmetry'], marks: 0.5 },
          { md: '**Outside** (r > R): Gaussian sphere of radius r, concentric (draw it). Flux $E\\times4\\pi r^2$; charge enclosed q.', changed: ['outside'], marks: 0.5 },
          { md: 'So $E\\times4\\pi r^2 = \\dfrac{q}{\\varepsilon_0}$: $$E = \\dfrac{q}{4\\pi\\varepsilon_0r^2} = \\dfrac{kq}{r^2}$$ as if the whole charge were at the centre.', changed: ['field outside'], marks: 1 },
          { md: '**Inside** (r < R): a Gaussian sphere of radius r encloses **no** charge, so $E\\times4\\pi r^2 = 0$ and $$E = 0$$ everywhere inside the shell.', changed: ['field inside'], marks: 1 },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'sources' },
      check(11, 'gauss-applications', {
        prompt: 'A thin spherical shell of radius 10 cm carries a charge Q spread evenly. Which is true of its electric field?',
        options: [
          { id: 'a', text: 'It is zero at 5 cm from the centre and kQ/(0.2)² at 20 cm' },
          { id: 'b', text: 'It is greatest at the centre' },
          { id: 'c', text: 'It is kQ/(0.1)² at every point outside' },
          { id: 'd', text: 'It is kQ/(0.05)² at 5 cm from the centre' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Inside, a Gaussian sphere encloses no charge. Outside, the shell acts as a point charge at its centre.'],
        working: [{ title: 'Inside and out', text: 'r = 5 cm: no charge enclosed, E = 0. r = 20 cm: $E = kQ/r^2 = kQ/(0.2)^2$.' }],
        explanation: 'The field is zero inside and falls as 1/r² outside, measured from the centre.',
        errors: [
          { value: 'b', mistake: 'Thought the field is strongest at the centre', why: 'Inside the shell the field is zero everywhere.', misconceptionId: 'shell-inside-nonzero', key: true },
          { value: 'c', mistake: 'Used the shell’s radius for every outside point', why: 'Outside, E = kQ/r² with r the point’s distance from the centre.', misconceptionId: 'shell-uses-radius' },
          { value: 'd', mistake: 'Gave an inside point a point-charge field', why: 'A Gaussian sphere inside encloses no charge, so E = 0.', misconceptionId: 'shell-inside-nonzero' },
        ],
      }),
      { type: 'exam', md: 'Each application is a 2–3 mark derivation in four moves: the symmetry and direction of E, the Gaussian surface drawn, the flux, then the charge enclosed and Gauss’s theorem. Draw the graph of E against r for the shell: zero up to R, then falling as 1/r². CBSE stops at these three: the wire, the sheet and the thin shell.' },
    ],
  },
  {
    conceptId: 'beyond',
    blocks: [
      {
        type: 'text',
        md: '**Entrance extras.** The 2026-27 text has no section on these; JEE and NEET ask them.\n\n**A ring on its axis.** A thin ring of radius R carries Q spread evenly. Every element is $\\sqrt{R^2 + x^2}$ from a point P on the axis at distance x from the centre, and makes the same angle with the axis. The components across the axis cancel round the ring; those along it add: $$E = \\dfrac{kQx}{(R^2 + x^2)^{3/2}}$$ It is zero at the centre, greatest at $x = R/\\sqrt2$, and for $x \\gg R$ becomes $kQ/x^2$, a point charge’s field.',
      },
      {
        type: 'why',
        md: '**A charge fired across a field.** An electron enters a uniform field E at right angles, with speed v. Along its original direction nothing pushes it, so x = vt. Across the field it accelerates at $a = eE/m$ from rest, so $y = \\tfrac12at^2$. Eliminating t, $$y = \\dfrac{eE}{2mv^2}\\,x^2$$ a parabola, like a ball thrown sideways under gravity, with eE/m in place of g. Gravity itself is about $10^{14}$ times weaker here and is ignored.',
      },
      { type: 'lab', labId: LAB, mode: 'plates' },
      check(12, 'beyond', {
        prompt: 'Where on the axis of a uniformly charged ring is its electric field zero?',
        options: [
          { id: 'a', text: 'At the centre of the ring' },
          { id: 'b', text: 'Nowhere: the field is greatest at the centre' },
          { id: 'c', text: 'At every point of the axis, since opposite elements always cancel' },
          { id: 'd', text: 'Only at a very large distance, as for a point charge at the centre' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['At the centre, every element has a partner exactly opposite.'],
        working: [{ title: 'Centre', text: 'With x = 0, $E = kQx/(R^2 + x^2)^{3/2} = 0$: opposite elements’ fields cancel.' }],
        explanation: 'The field rises from zero at the centre to a maximum at x = R/√2, then falls.',
        errors: [
          { value: 'b', mistake: 'Thought the field is greatest at the centre', why: 'Opposite elements cancel there exactly.', misconceptionId: 'ring-centre-greatest', key: true },
          { value: 'c', mistake: 'Cancelled the parts along the axis too', why: 'Only the parts across the axis cancel; away from the centre the parts along it add.', misconceptionId: 'ring-all-cancel' },
          { value: 'd', mistake: 'Treated the ring as a point charge at its centre', why: 'A point charge’s field is never zero; the ring’s is zero at its centre.', misconceptionId: 'ring-as-point' },
        ],
      }, true),
      { type: 'exam', md: 'Entrance form only. Remember kQx/(R² + x²)^{3/2} with its maximum at R/√2, and y = eEx²/(2mv²) for a charge crossing a field. Neither is in a CBSE answer.' },
    ],
  },
];
