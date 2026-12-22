import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XII-2: 3–6 teaching blocks per concept, each with an exam note. Original wording (ADR 0005).
 * k = 1/(4πε₀) = 9 × 10⁹ N m² C⁻² and ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻² wherever a number needs them. The energy stored
 * in a capacitor is taught as a formula; its derivation is shown once, labelled Entrance (CBSE asks the formula only).
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];

const check = (n: number, conceptId: string, q: CheckBody): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: {
    id: `chk:${CH}:${String(n).padStart(2, '0')}`,
    templateId: null,
    chapterId: CH,
    conceptId,
    kind: 'mcq',
    difficulty: 'easy',
    learningStage: 'foundation',
    exams: CBSE,
    marks: 1,
    ...q,
  },
});

const LAB = `${CH}.lab.capacitors`;

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'potential',
    blocks: [
      {
        type: 'text',
        md: 'The force between charges at rest is **conservative**, like gravity: the work done against it in taking a charge between two points is fixed by those points alone, whatever the path. So a charge q in a field has a **potential energy**, and the work an outside agent does in carrying it slowly (with no gain in kinetic energy) from R to P is $$W_{RP} = U_P - U_R$$ Dividing by the charge gives a property of the field alone, the **potential difference** $$V_P - V_R = \\dfrac{W_{RP}}{q}$$ Taking V = 0 at infinity, the **potential** at P is the work done in bringing a unit positive charge, without acceleration, from infinity to P. Its unit is the volt: 1 V = 1 J C⁻¹.',
      },
      {
        type: 'why',
        md: 'Only differences of potential can be measured, just as only differences of height matter for the work done on a ball. The zero at infinity is a choice. The work done **by the field** is the negative of the agent’s: when the agent does +5 J, the field does −5 J.',
      },
      {
        type: 'example',
        title: 'Work between two points',
        md: 'Point A is at 250 V and point B at 100 V. Carrying a charge of +4 µC from A to B, an outside agent does $$W = q(V_B - V_A) = 4\\times10^{-6}\\times(100 - 250) = -6\\times10^{-4}\\ \\text{J}$$ The field does +0.6 mJ: a positive charge moves towards lower potential on its own.',
      },
      { type: 'lab', labId: LAB, mode: 'potential' },
      check(1, 'potential', {
        prompt: 'A charge is carried from point X to point Y along two different paths in an electrostatic field. How do the amounts of work done compare?',
        options: [
          { id: 'a', text: 'They are equal, because the work depends only on X and Y' },
          { id: 'b', text: 'The longer path needs more work' },
          { id: 'c', text: 'The shorter path needs more work' },
          { id: 'd', text: 'Both are zero, because the charge starts and ends at rest' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Is the electrostatic force conservative?'],
        working: [{ title: 'Path independence', text: 'For a conservative force the work between two points is $q(V_Y - V_X)$, the same on every path.' }],
        explanation: 'That is what lets us define a potential at each point at all.',
        errors: [
          { value: 'b', mistake: 'Thought a longer path needs more work', why: 'The electrostatic force is conservative: the work depends only on the end points.', misconceptionId: 'work-path-dependent', key: true },
          { value: 'c', mistake: 'Thought the shorter path needs more work', why: 'The path does not matter at all.', misconceptionId: 'work-path-dependent' },
          { value: 'd', mistake: 'Thought no work is done when the speed does not change', why: 'The agent does work against the field; it is stored as potential energy.', misconceptionId: 'work-zero-at-rest' },
        ],
      }),
      { type: 'exam', md: 'Define potential in one sentence with all four parts: **work done**, **per unit positive charge**, **brought from infinity**, **without acceleration**. Then write $V = W/q$ and the unit (1 V = 1 J/C). Say whose work you mean (the outside agent’s), and keep the sign of q in $W = q\\,\\Delta V$.' },
    ],
  },
  {
    conceptId: 'point-potential',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.capacitors`, mode: 'potential' },
      {
        type: 'text',
        md: 'For a point charge Q at the origin, bring a unit positive charge in along a radius (the path does not matter). The result is $$V(r) = \\dfrac{1}{4\\pi\\varepsilon_0}\\,\\dfrac{Q}{r}$$ It holds for either sign of Q: near a negative charge the potential is negative, because the field does positive work pulling a positive charge in. V falls as **1/r**; the field falls faster, as **1/r²**.',
      },
      {
        type: 'storyboard',
        id: 'sb-point-potential',
        title: 'Potential due to a point charge, from the work done',
        steps: [
          { md: 'Charge Q at O. At a distance r′ the force on a unit positive charge is $\\dfrac{Q}{4\\pi\\varepsilon_0 r\'^2}$, along OP (away from O for Q > 0).', changed: ['force on a unit charge'], marks: 0.5 },
          { md: 'To move it in by $dr\'$ without acceleration, an outside agent applies an equal and opposite force and does work $dW = -\\dfrac{Q}{4\\pi\\varepsilon_0 r\'^2}\\,dr\'$ (positive, since dr′ < 0 coming in).', changed: ['work in a small step'], marks: 0.5 },
          { md: 'Add up the steps from infinity to r: $W = -\\displaystyle\\int_\\infty^r \\dfrac{Q}{4\\pi\\varepsilon_0 r\'^2}\\,dr\' = \\left[\\dfrac{Q}{4\\pi\\varepsilon_0 r\'}\\right]_\\infty^r$', changed: ['integral'], marks: 1 },
          { md: 'So $W = \\dfrac{Q}{4\\pi\\varepsilon_0 r}$, and by definition this work per unit charge is the potential: $$V(r) = \\dfrac{1}{4\\pi\\varepsilon_0}\\,\\dfrac{Q}{r}$$ valid for either sign of Q, with V = 0 at infinity.', changed: ['potential'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'A quick number',
        md: 'With k = 9 × 10⁹ N m² C⁻², a charge of 1 nC gives $9\\times10^9\\times10^{-9}/r = 9/r$ volts with r in metres: 900 V at 1 cm, 90 V at 10 cm. So +5 nC at 15 cm gives $9\\times5/0.15 = 300$ V.',
      },
      {
        type: 'table',
        caption: 'A point charge Q: potential against field',
        head: ['', 'Potential V', 'Field E'],
        rows: [
          ['Formula', '$kQ/r$', '$kQ/r^2$'],
          ['Kind', 'scalar, with the sign of Q', 'vector, along the radius'],
          ['Distance doubled', 'halved', 'quartered'],
        ],
      },
      check(2, 'point-potential', {
        prompt: 'At a point 20 cm from a small charged ball the potential is 450 V. What is the potential 60 cm from the ball?',
        options: [
          { id: 'a', text: '150 V' },
          { id: 'b', text: '50 V' },
          { id: 'c', text: '1350 V' },
          { id: 'd', text: '450 V' },
        ],
        answer: 'a',
        conventions: ['Take the potential to be zero at infinity.'],
        hints: ['V ∝ 1/r.'],
        working: [{ title: 'Ratio', text: 'Three times as far: $V = 450/3 = 150$ V.' }],
        explanation: 'The potential falls in proportion to 1/r; it would be the field that falls nine times.',
        errors: [
          { value: 'b', mistake: 'Used 1/r²', why: 'That is how the field falls; V goes as 1/r.', misconceptionId: 'potential-inverse-square', key: true },
          { value: 'c', mistake: 'Multiplied by 3', why: 'V falls as you move away from the charge.', misconceptionId: 'potential-falls-like-field' },
          { value: 'd', mistake: 'Kept it the same', why: 'V depends on the distance from the charge.', misconceptionId: 'potential-falls-like-field' },
        ],
      }),
      { type: 'exam', md: 'The derivation is a 2–3 mark item: the force on a unit charge, the work in a small step with its sign, the integral from ∞ to r, and the result with the remark that it holds for Q < 0 too. In numericals, turn cm into m and nC or µC into C before using 9 × 10⁹.' },
    ],
  },
  {
    conceptId: 'dipole-potential',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.capacitors`, mode: 'potential' },
      {
        type: 'text',
        md: 'A dipole is +q and −q a distance 2a apart, with moment p = q × 2a from −q to +q. Its potential at P is the sum of the two charges’ potentials. Far away (r ≫ a), $$V = \\dfrac{1}{4\\pi\\varepsilon_0}\\,\\dfrac{p\\cos\\theta}{r^2} = \\dfrac{1}{4\\pi\\varepsilon_0}\\,\\dfrac{\\vec p\\cdot\\hat r}{r^2}$$ where θ is the angle between OP and p. On the axis it is $\\pm kp/r^2$; on the **equatorial plane** (θ = 90°) it is **zero**.',
      },
      {
        type: 'storyboard',
        id: 'sb-dipole-potential',
        title: 'Potential due to an electric dipole',
        steps: [
          { md: 'Charges +q at A and −q at B, 2a apart, centre O. P is at distance r from O, with OP at θ to p. By superposition, $V = \\dfrac{q}{4\\pi\\varepsilon_0}\\left(\\dfrac{1}{r_1} - \\dfrac{1}{r_2}\\right)$, r₁ and r₂ the distances of P from +q and −q.', changed: ['superposition'], marks: 0.5 },
          { md: 'From the geometry, $r_1^2 = r^2 + a^2 - 2ar\\cos\\theta$ and $r_2^2 = r^2 + a^2 + 2ar\\cos\\theta$.', changed: ['distances'], marks: 0.5 },
          { md: 'For r ≫ a, keep terms to first order in a/r: $\\dfrac{1}{r_1} \\approx \\dfrac{1}{r}\\left(1 + \\dfrac{a\\cos\\theta}{r}\\right)$ and $\\dfrac{1}{r_2} \\approx \\dfrac{1}{r}\\left(1 - \\dfrac{a\\cos\\theta}{r}\\right)$ (binomial expansion).', changed: ['approximation'], marks: 1 },
          { md: 'Subtract: $V = \\dfrac{q}{4\\pi\\varepsilon_0}\\,\\dfrac{2a\\cos\\theta}{r^2} = \\dfrac{1}{4\\pi\\varepsilon_0}\\,\\dfrac{p\\cos\\theta}{r^2}$. Axis (θ = 0 or 180°): $\\pm\\dfrac{kp}{r^2}$. Equatorial plane (θ = 90°): V = 0.', changed: ['result'], marks: 1 },
        ],
      },
      {
        type: 'why',
        md: 'Zero potential on the equatorial plane does **not** mean zero field there. Every point of the plane is equally far from +q and −q, so their potentials cancel; but their fields add to $kp/r^3$, pointing opposite to p. A charge carried along that plane needs no work, yet it is pushed sideways the whole time.',
      },
      check(3, 'dipole-potential', {
        prompt: 'How does the potential of a short electric dipole fall off at a large distance r along a fixed direction?',
        options: [
          { id: 'a', text: 'As 1/r²' },
          { id: 'b', text: 'As 1/r' },
          { id: 'c', text: 'As 1/r³' },
          { id: 'd', text: 'It does not fall off along the axis' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['V = kp cos θ/r².'],
        working: [{ title: 'Formula', text: '$V \\propto p\\cos\\theta/r^2$: at fixed θ, V ∝ 1/r².' }],
        explanation: 'The two charges’ 1/r potentials nearly cancel, leaving one power of r more in the denominator.',
        errors: [
          { value: 'b', mistake: 'Gave a dipole the potential law of one charge', why: '+q and −q nearly cancel; what is left falls as 1/r².', misconceptionId: 'dipole-potential-inverse-r', key: true },
          { value: 'c', mistake: 'Used the law of the dipole’s field', why: 'The field goes as 1/r³; the potential as 1/r².', misconceptionId: 'dipole-potential-inverse-cube' },
          { value: 'd', mistake: 'Thought the axial potential stays fixed', why: 'Along the axis V = kp/r², which still falls with r.', misconceptionId: 'dipole-potential-inverse-r' },
        ],
      }),
      { type: 'exam', md: 'Draw the dipole with +q, −q, 2a, O, P, r and θ labelled (often ½ mark), write the two distances, expand to first order, and end with $V = kp\\cos\\theta/r^2$ and the two special cases. State the condition r ≫ a.' },
    ],
  },
  {
    conceptId: 'system-potential',
    blocks: [
      {
        type: 'text',
        md: 'Potential obeys superposition, and it is a **scalar**: the potential at P due to charges q₁, q₂, …, qₙ is $$V = \\dfrac{1}{4\\pi\\varepsilon_0}\\left(\\dfrac{q_1}{r_{1P}} + \\dfrac{q_2}{r_{2P}} + \\dots + \\dfrac{q_n}{r_{nP}}\\right)$$ an ordinary sum with the signs of the charges, with no directions to resolve. A uniformly charged **spherical shell** of radius R and charge q has $V = kq/r$ outside it and $V = kq/R$ on it and everywhere inside it (the field inside is zero, so V does not change there).',
      },
      {
        type: 'example',
        title: 'Where is V zero?',
        md: 'Charges +6 nC and −2 nC are 16 cm apart. Between them, at x cm from the +6 nC charge, $\\dfrac{6}{x} = \\dfrac{2}{16 - x}$, so x = 12 cm. Beyond the −2 nC charge, at y cm from it, $\\dfrac{6}{16 + y} = \\dfrac{2}{y}$, so y = 8 cm. Both points lie nearer the smaller charge; k cancels.',
      },
      {
        type: 'why',
        md: 'Because potentials have no direction, symmetry often does the work. Equal like charges at the corners of a square give a large V at the centre although the field there is zero; equal and opposite charges at alternate corners give V = 0 at the centre.',
      },
      { type: 'lab', labId: LAB, mode: 'potential' },
      check(4, 'system-potential', {
        prompt: 'Two equal positive charges are fixed some distance apart. At the midpoint of the line joining them, which is true?',
        options: [
          { id: 'a', text: 'E = 0 but V is not zero' },
          { id: 'b', text: 'V = 0 but E is not zero' },
          { id: 'c', text: 'Both E and V are zero' },
          { id: 'd', text: 'Neither E nor V is zero' },
        ],
        answer: 'a',
        conventions: ['Take the potential to be zero at infinity.'],
        hints: ['Fields are vectors; potentials are numbers.'],
        working: [{ title: 'Midpoint', text: 'The two fields are equal and opposite: E = 0. The two potentials are both +kq/r: V = 2kq/r.' }],
        explanation: 'The fields cancel as vectors, but positive potentials can only add.',
        errors: [
          { value: 'b', mistake: 'Swapped the behaviour of E and V', why: 'V = 0 at the midpoint happens for equal and opposite charges, not equal like ones.', misconceptionId: 'zero-v-means-zero-e', key: true },
          { value: 'c', mistake: 'Took V = 0 wherever E = 0', why: 'Zero field means V is not changing there, not that V is zero.', misconceptionId: 'zero-v-means-zero-e' },
          { value: 'd', mistake: 'Added the fields', why: 'At the midpoint the two fields point opposite ways and cancel.', misconceptionId: 'potential-added-as-vectors' },
        ],
      }),
      { type: 'exam', md: 'Write each term kqᵢ/rᵢ with its sign before adding, and say “potential is a scalar” in a reason. For the point of zero potential on a line, check both regions (between the charges and beyond the smaller one).' },
    ],
  },
  {
    conceptId: 'equipotentials',
    blocks: [
      {
        type: 'text',
        md: 'An **equipotential surface** has the same potential everywhere on it. For a point charge they are concentric spheres; for a uniform field, parallel planes at right angles to the field; for a dipole and for two equal charges, closed curves round each charge. Since no work is done moving a charge along such a surface, **the field is normal to every equipotential** at every point, and two equipotentials can never cross (the field would have two directions there).',
      },
      {
        type: 'storyboard',
        id: 'sb-field-potential',
        title: 'Field from potential: E = −dV/dl',
        steps: [
          { md: 'Take two equipotential surfaces close together: A at V and B at V + dV, with dV the change of V in the direction of E. Let δl be the perpendicular distance between them at a point P of B.', changed: ['two equipotentials'], marks: 0.5 },
          { md: 'Move a unit positive charge from B to A along the normal, against the field. The work done on it is |E| δl.', changed: ['work against E'], marks: 0.5 },
          { md: 'That work equals the potential difference $V_A - V_B = V - (V + dV) = -dV$.', changed: ['potential difference'], marks: 0.5 },
          { md: 'So $|E|\\,\\delta l = -dV$, that is $|E| = -\\dfrac{dV}{dl} = +\\dfrac{|dV|}{\\delta l}$. Conclusions: E points the way V falls fastest, and its size is the fall of potential per unit distance along the normal.', changed: ['E = −dV/dl'], marks: 0.5 },
        ],
      },
      {
        type: 'example',
        title: 'Spacing tells strength',
        md: 'In a uniform field the 60 V and 20 V planes are 4 cm apart: $E = (60 - 20)/0.04 = 1000$ V/m, pointing from the 60 V plane towards the 20 V plane. Where equipotentials crowd together, the field is strong.',
      },
      { type: 'lab', labId: LAB, mode: 'potential' },
      check(5, 'equipotentials', {
        prompt: 'At some point the electric field points due east. In which direction does the potential fall most quickly from that point?',
        options: [
          { id: 'a', text: 'Due east' },
          { id: 'b', text: 'Due west' },
          { id: 'c', text: 'Due north, along the equipotential' },
          { id: 'd', text: 'It does not change in any direction' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['E = −dV/dl: E points down the potential.'],
        working: [{ title: 'Direction', text: 'The field points in the direction of the steepest fall of V: east.' }],
        explanation: 'Along the equipotential V does not change at all; against the field it rises.',
        errors: [
          { value: 'b', mistake: 'Took the field to point up the potential', why: 'The minus sign in E = −dV/dl means E points the way V decreases.', misconceptionId: 'field-towards-higher-v', key: true },
          { value: 'c', mistake: 'Chose a direction along the equipotential', why: 'Along an equipotential V stays the same; the field crosses it at right angles.', misconceptionId: 'field-along-equipotential' },
          { value: 'd', mistake: 'Thought V is constant near a point with a field', why: 'Where there is a field, V changes along it.', misconceptionId: 'equipotential-work-nonzero' },
        ],
      }),
      { type: 'exam', md: 'Sketch equipotentials as dashed lines and field lines as solid arrows crossing them at right angles (1 mark a sketch). For E = −dV/dl (asked in the 2026-27 sample paper), draw the two surfaces and the normal, then write the work, the potential difference and the conclusion in that order.' },
    ],
  },
  {
    conceptId: 'pe-system',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.capacitors`, mode: 'potential' },
      {
        type: 'text',
        md: 'Bring q₁ from infinity: no work, as nothing else is there. Then bring q₂ to a distance r₁₂: the work is q₂ times q₁’s potential there. That work is stored as the **potential energy of the pair**, $$U = \\dfrac{1}{4\\pi\\varepsilon_0}\\,\\dfrac{q_1q_2}{r_{12}}$$ For three charges, add one term per pair: $$U = \\dfrac{1}{4\\pi\\varepsilon_0}\\left(\\dfrac{q_1q_2}{r_{12}} + \\dfrac{q_1q_3}{r_{13}} + \\dfrac{q_2q_3}{r_{23}}\\right)$$ The order of assembly does not matter.',
      },
      {
        type: 'why',
        md: 'Like charges (q₁q₂ > 0) repel, so positive work is needed to push them together: U > 0. Unlike charges attract, so it is pulling them **apart** that needs work: U < 0, and to separate them completely you must supply −U.',
      },
      {
        type: 'example',
        title: 'Pulling a pair apart',
        md: 'Charges +3 µC and −4 µC sit 30 cm apart: $U = 9\\times10^9\\times3\\times10^{-6}\\times(-4\\times10^{-6})/0.3 = -0.36$ J. Moving them infinitely far apart takes $W = 0 - (-0.36) = 0.36$ J.',
      },
      check(6, 'pe-system', {
        prompt: 'Three charges are placed at the corners of a triangle. How many terms does the expression for their electrostatic potential energy have?',
        options: [
          { id: 'a', text: 'Three, one for each pair' },
          { id: 'b', text: 'Six, one for each charge acting on each other charge' },
          { id: 'c', text: 'Two, since the first charge needs no work' },
          { id: 'd', text: 'One, the product of all three charges' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Bring the charges in one at a time and count the work in each step.'],
        working: [{ title: 'Pairs', text: 'q₂ works against q₁ (1 term); q₃ against q₁ and q₂ (2 terms): three pairs in all.' }],
        explanation: 'Each pair is counted once, whatever the order of assembly.',
        errors: [
          { value: 'b', mistake: 'Counted each pair twice', why: 'The energy of q₁ with q₂ is the same term as that of q₂ with q₁.', misconceptionId: 'pe-double-counted', key: true },
          { value: 'c', mistake: 'Left out a pair', why: 'The third charge works against both charges already in place.', misconceptionId: 'pe-missing-pair' },
          { value: 'd', mistake: 'Multiplied all three charges', why: 'Energies come in pairs: kqᵢqⱼ/rᵢⱼ.', misconceptionId: 'pe-missing-pair' },
        ],
      }),
      { type: 'exam', md: 'Write $U = kq_1q_2/r$ with the signs in, and state what a negative answer means (work must be done to separate them). For work to change a separation, write $W = U_{\\text{final}} - U_{\\text{initial}}$.' },
    ],
  },
  {
    conceptId: 'pe-external',
    blocks: [
      {
        type: 'text',
        md: 'In a field set up by **outside** sources, a charge q at a point of potential V(r) has energy $qV(\\vec r)$, where V is the potential of the outside charges only. Crossing a potential difference ΔV, a free charge gains kinetic energy $|q|\\Delta V$; for a charge e across 1 V that is **1 electron volt**, 1 eV = 1.6 × 10⁻¹⁹ J. Two charges in an outside field have $$U = q_1V(\\vec r_1) + q_2V(\\vec r_2) + \\dfrac{q_1q_2}{4\\pi\\varepsilon_0 r_{12}}$$',
      },
      {
        type: 'storyboard',
        id: 'sb-dipole-energy',
        title: 'Potential energy of a dipole in a uniform field',
        steps: [
          { md: 'A dipole of moment p in a uniform field E feels no net force but a torque of size $pE\\sin\\theta$ that turns p towards E.', changed: ['torque'], marks: 0.5 },
          { md: 'An outside torque equal and opposite to it turns the dipole slowly from θ₀ to θ₁. Its work is $W = \\displaystyle\\int_{\\theta_0}^{\\theta_1} pE\\sin\\theta\\,d\\theta = pE(\\cos\\theta_0 - \\cos\\theta_1)$.', changed: ['work by the torque'], marks: 1 },
          { md: 'This work is stored as potential energy. Choose U = 0 at θ₀ = 90° (where the work against the field on +q and −q cancels).', changed: ['zero of energy'], marks: 0.5 },
          { md: 'Then $U(\\theta) = -pE\\cos\\theta = -\\vec p\\cdot\\vec E$: least (−pE, stable) along E, greatest (+pE, unstable) against it.', changed: ['U = −p·E'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Turning a dipole round',
        md: 'A dipole of moment 4 × 10⁻⁹ C m lies along a field of 5 × 10⁴ N/C, so pE = 2 × 10⁻⁴ J. Turning it to 120°: $W = pE(\\cos0^\\circ - \\cos120^\\circ) = 2\\times10^{-4}\\times1.5 = 3\\times10^{-4}$ J.',
      },
      check(7, 'pe-external', {
        prompt: 'An alpha particle, of charge 2e, is accelerated from rest through a potential difference of 300 V. How much kinetic energy does it gain?',
        options: [
          { id: 'a', text: '600 eV' },
          { id: 'b', text: '300 eV' },
          { id: 'c', text: '150 eV' },
          { id: 'd', text: '9.6 × 10⁻¹⁷ V' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['K = qΔV, and q = 2e.'],
        working: [{ title: 'Energy', text: '$K = 2e\\times300\\ \\text{V} = 600$ eV $= 9.6\\times10^{-17}$ J.' }],
        explanation: 'A charge e across 1 V gains 1 eV, so a charge 2e across 300 V gains 600 eV.',
        errors: [
          { value: 'b', mistake: 'Used a charge e', why: 'The alpha particle carries 2e.', misconceptionId: 'ev-charge-ignored', key: true },
          { value: 'c', mistake: 'Divided by the charge number', why: 'The energy is qΔV: multiply by 2.', misconceptionId: 'ev-charge-ignored' },
          { value: 'd', mistake: 'Found the energy in joules but wrote volts', why: 'qΔV is an energy: 9.6 × 10⁻¹⁷ J, or 600 eV.', misconceptionId: 'ev-is-volt' },
        ],
      }),
      { type: 'exam', md: 'For $U = -pE\\cos\\theta$, show the work done by the outside torque, the choice U = 0 at 90°, and the result; state which position is stable. Do not confuse it with the torque $pE\\sin\\theta$.' },
    ],
  },
  {
    conceptId: 'conductors',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.capacitors`, mode: 'conductor' },
      {
        type: 'text',
        md: 'In a metal the valence electrons are **free** to move through it (but not to leave it), while the positive ions stay fixed; in an insulator the charges are **bound** to their atoms. In the static state a conductor, charged or not and in any outside field, has:\n\n1. **E = 0 everywhere inside** (otherwise the free electrons would still be drifting);\n2. **E normal to the surface** just outside (a part along the surface would move charge);\n3. **no excess charge inside**: it sits on the surface (Gauss’s law round any small volume inside gives zero);\n4. **the same potential throughout and on the surface**;\n5. **E = σ/ε₀** along the outward normal just outside, from a pill-box Gaussian surface.',
      },
      {
        type: 'why',
        md: '**Electrostatic shielding.** The field inside a cavity of a conductor, with no charge in the cavity, is zero whatever the conductor’s charge and whatever field is outside. Sensitive instruments are kept in metal cases for this reason, and a car’s metal body keeps the people inside safe from a lightning strike. It does not work the other way: a charge put inside the cavity does make a field outside.',
      },
      {
        type: 'example',
        title: 'A charged metal sphere',
        md: 'A metal sphere of radius 10 cm carries +4 nC. Outside, it acts as a point charge at its centre: at 20 cm, V = 9 × 10⁹ × 4 × 10⁻⁹/0.2 = 180 V. On the surface and at every point inside, V = 9 × 10⁹ × 4 × 10⁻⁹/0.1 = 360 V, while E = 0.',
      },
      check(8, 'conductors', {
        prompt: 'A hollow metal sphere is given a positive charge. Which statement about the region inside it is correct?',
        options: [
          { id: 'a', text: 'The field is zero and the potential equals the potential of the surface' },
          { id: 'b', text: 'The field is zero and the potential is zero' },
          { id: 'c', text: 'The field points outwards and the potential is the same as on the surface' },
          { id: 'd', text: 'The field and the potential both grow towards the centre' },
        ],
        answer: 'a',
        conventions: ['Take the potential to be zero at infinity.'],
        hints: ['No field means no work to move a charge about inside.'],
        working: [{ title: 'Inside', text: 'E = 0, so V does not change from the surface inwards: V = kQ/R throughout.' }],
        explanation: 'Zero field fixes the potential as constant, not as zero.',
        errors: [
          { value: 'b', mistake: 'Took zero field to mean zero potential', why: 'V stays at the surface value, kQ/R.', misconceptionId: 'conductor-potential-zero-inside', key: true },
          { value: 'c', mistake: 'Gave the inside a field', why: 'Free charges move until the field inside a conductor is zero.', misconceptionId: 'conductor-field-inside' },
          { value: 'd', mistake: 'Treated the inside like a point charge’s neighbourhood', why: 'The charge is all on the surface; inside there is no field.', misconceptionId: 'conductor-field-inside' },
        ],
      }),
      { type: 'exam', md: 'A 2–3 mark question asks for the electrostatic properties of a conductor: give each with its one-line reason (free charges would move; Gauss’s law; no work inside). For shielding, name the result (field in a charge-free cavity is zero) and one use.' },
    ],
  },
  {
    conceptId: 'dielectrics',
    blocks: [
      {
        type: 'text',
        md: 'A **dielectric** is an insulator: its charges cannot flow through it. A **non-polar** molecule (O₂, H₂) has its positive and negative charge centred on one point; a field pulls the two apart, inducing a dipole along the field. A **polar** molecule (H₂O, HCl) has a permanent dipole; with no field the dipoles point every way (thermal agitation), and a field partly lines them up. Either way the dielectric is **polarised**: it gains a dipole moment per unit volume, the **polarisation** $$\\vec P = \\varepsilon_0\\chi_e\\vec E$$ for a linear isotropic dielectric, χₑ being its electric susceptibility.',
      },
      {
        type: 'why',
        md: 'Inside a uniformly polarised slab, the + end of each molecular dipole sits beside the − end of the next, so there is no charge in the volume. But at the two faces normal to the field the ends are left over: **bound surface charges ±σₚ**. Their field opposes the applied one, so the field inside is **reduced**, never cancelled as in a conductor. That is why a dielectric raises a capacitor’s capacitance.',
      },
      { type: 'lab', labId: LAB, mode: 'capacitor' },
      check(9, 'dielectrics', {
        prompt: 'A slab of dielectric is placed in a uniform electric field. What happens to the field inside the slab?',
        options: [
          { id: 'a', text: 'It is reduced, but not to zero' },
          { id: 'b', text: 'It becomes zero, as in a conductor' },
          { id: 'c', text: 'It is increased by the bound charges' },
          { id: 'd', text: 'It is unchanged, since a dielectric has no free charges' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which way does the field of the bound surface charges point inside the slab?'],
        working: [{ title: 'Bound charges', text: '+σₚ on the far face, −σₚ on the near face: their field inside opposes the applied field, so it partly cancels it.' }],
        explanation: 'Only a conductor’s free charges can move far enough to cancel the field completely.',
        errors: [
          { value: 'b', mistake: 'Treated the dielectric like a conductor', why: 'Bound charges shift only slightly; they reduce the field but cannot cancel it.', misconceptionId: 'dielectric-cancels-field', key: true },
          { value: 'c', mistake: 'Thought the bound charges strengthen the field', why: 'The induced dipoles point along the field, so the surface charges oppose it.', misconceptionId: 'polarisation-against-field' },
          { value: 'd', mistake: 'Thought only free charges can change the field', why: 'Bound charges still separate a little, and their surface charges make a field.', misconceptionId: 'dielectric-free-charges' },
        ],
      }),
      { type: 'exam', md: 'Explain polarisation in three points: polar against non-polar molecules (with one example each), the net dipole moment per unit volume P, and the bound surface charges that reduce the field. A labelled sketch of a polarised slab earns a mark.' },
    ],
  },
  {
    conceptId: 'capacitance',
    blocks: [
      {
        type: 'text',
        md: 'A **capacitor** is two conductors separated by an insulator, holding charges +Q and −Q with a potential difference V. The field between them, and so V, is proportional to Q, so $$C = \\dfrac{Q}{V}$$ is a constant, set only by the shape, size and separation of the conductors and by the medium between them. 1 F = 1 C V⁻¹ is huge: practical capacitors are µF, nF or pF. A large C stores much charge at a small V, keeping the field below the dielectric strength of the medium (about 3 × 10⁶ V m⁻¹ for air).',
      },
      {
        type: 'storyboard',
        id: 'sb-parallel-plate',
        title: 'Capacitance of a parallel-plate capacitor',
        steps: [
          { md: 'Plates of area A, d apart (d² ≪ A), carry +Q and −Q: surface charge densities σ = Q/A and −σ.', changed: ['set-up'], marks: 0.5 },
          { md: 'Each plate acts as a large sheet with field σ/2ε₀. Outside the plates the two fields cancel; between them they add: $E = \\dfrac{\\sigma}{2\\varepsilon_0} + \\dfrac{\\sigma}{2\\varepsilon_0} = \\dfrac{\\sigma}{\\varepsilon_0} = \\dfrac{Q}{\\varepsilon_0A}$, uniform, from + to −.', changed: ['field between the plates'], marks: 1 },
          { md: 'For a uniform field the potential difference is $V = Ed = \\dfrac{Qd}{\\varepsilon_0A}$.', changed: ['potential difference'], marks: 0.5 },
          { md: 'So $C = \\dfrac{Q}{V} = \\dfrac{\\varepsilon_0A}{d}$, which depends only on the geometry. With a dielectric filling the gap, the field is reduced K times and $C = \\dfrac{\\varepsilon_0KA}{d} = KC_0$.', changed: ['C = ε₀A/d'], marks: 1 },
        ],
      },
      {
        type: 'storyboard',
        id: 'sb-dielectric-slab',
        title: 'Capacitance with a dielectric slab of thickness t',
        steps: [
          { md: 'Plates of area A, d apart, with charges ±Q. A slab of dielectric constant K and thickness t (< d) lies parallel to them.', changed: ['set-up'], marks: 0.5 },
          { md: 'In the air the field is $E_0 = \\dfrac{\\sigma}{\\varepsilon_0} = \\dfrac{Q}{\\varepsilon_0A}$; inside the slab the polarisation reduces it to $E = \\dfrac{E_0}{K}$.', changed: ['fields in each region'], marks: 1 },
          { md: 'The potential difference adds over the two regions: $V = E_0(d - t) + \\dfrac{E_0}{K}\\,t = \\dfrac{Q}{\\varepsilon_0A}\\left(d - t + \\dfrac{t}{K}\\right)$.', changed: ['potential difference'], marks: 1 },
          { md: 'So $C = \\dfrac{Q}{V} = \\dfrac{\\varepsilon_0A}{d - t + t/K}$. For t = d this is $KC_0$; for t = 0 it is $C_0$.', changed: ['C with the slab'], marks: 0.5 },
        ],
      },
      {
        type: 'why',
        md: 'Slide a slab in **with the battery connected**: V is held, so Q = CV rises K times (the battery supplies more charge). **Disconnect the battery first**: Q has nowhere to go, so V = Q/C and the field fall K times. Decide which quantity is fixed before you calculate.',
      },
      { type: 'lab', labId: LAB, mode: 'capacitor' },
      check(10, 'capacitance', {
        prompt: 'A charged parallel-plate capacitor is disconnected from its battery, and its plates are then pulled further apart. What happens to the charge Q and the potential difference V?',
        options: [
          { id: 'a', text: 'Q stays the same and V increases' },
          { id: 'b', text: 'Q decreases and V stays the same' },
          { id: 'c', text: 'Q stays the same and V decreases' },
          { id: 'd', text: 'Both stay the same' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Disconnected: the charge cannot leave the plates.', 'C = ε₀A/d falls as d grows.'],
        working: [{ title: 'Fixed Q', text: 'C falls as d rises, so $V = Q/C$ rises in proportion to d.' }],
        explanation: 'With the battery connected instead, V would stay fixed and Q would fall.',
        errors: [
          { value: 'b', mistake: 'Treated it as still connected', why: 'Only a connected battery holds V fixed.', misconceptionId: 'disconnected-v-fixed', key: true },
          { value: 'c', mistake: 'Thought a wider gap raises C', why: 'C = ε₀A/d: a wider gap lowers C, so V rises.', misconceptionId: 'c-times-d' },
          { value: 'd', mistake: 'Thought C does not depend on the gap', why: 'C depends on d, so V must change.', misconceptionId: 'c-depends-on-q' },
        ],
      }),
      { type: 'exam', md: 'The parallel-plate derivation (3 marks) needs the labelled diagram, E = σ/ε₀ between the plates (and zero outside), V = Ed, and C = ε₀A/d. With a slab, show the field in each region before adding the two parts of V. Put A in m² and d in m.' },
    ],
  },
  {
    conceptId: 'combinations',
    blocks: [
      {
        type: 'storyboard',
        id: 'sb-series',
        title: 'Capacitors in series',
        steps: [
          { md: 'C₁ and C₂ are joined end to end across a battery. The outer plates take +Q and −Q from the battery; the inner plates take −Q and +Q by induction, so **each capacitor carries the same charge Q**.', changed: ['same charge'], marks: 0.5 },
          { md: 'The potential differences add: $V = V_1 + V_2 = \\dfrac{Q}{C_1} + \\dfrac{Q}{C_2}$.', changed: ['voltages add'], marks: 0.5 },
          { md: 'For one capacitor C taking the same Q at the same V, $V = Q/C$. Compare: $\\dfrac{1}{C} = \\dfrac{1}{C_1} + \\dfrac{1}{C_2}$, and for n capacitors $\\dfrac{1}{C} = \\dfrac{1}{C_1} + \\dfrac{1}{C_2} + \\dots + \\dfrac{1}{C_n}$.', changed: ['series formula'], marks: 1 },
        ],
      },
      {
        type: 'storyboard',
        id: 'sb-parallel',
        title: 'Capacitors in parallel',
        steps: [
          { md: 'C₁ and C₂ are joined across the same two points, so **each has the same potential difference V**.', changed: ['same voltage'], marks: 0.5 },
          { md: 'Their charges are $Q_1 = C_1V$ and $Q_2 = C_2V$, and the battery supplies $Q = Q_1 + Q_2$.', changed: ['charges add'], marks: 0.5 },
          { md: 'For one capacitor C taking Q at V: $CV = C_1V + C_2V$, so $C = C_1 + C_2$, and for n capacitors $C = C_1 + C_2 + \\dots + C_n$.', changed: ['parallel formula'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'A mixed network',
        md: 'C₁ = 4 µF in series with C₂ = 3 µF ∥ C₃ = 9 µF, across 16 V. The pair makes 12 µF; with C₁, $C = \\dfrac{4\\times12}{4 + 12} = 3$ µF. The charge is Q = 3 × 16 = 48 µC on C₁ (so V₁ = 12 V) and on the pair (so V₂₃ = 4 V): Q₂ = 12 µC and Q₃ = 36 µC.',
      },
      { type: 'lab', labId: LAB, mode: 'combinations' },
      check(11, 'combinations', {
        prompt: 'Capacitors of 2 µF and 6 µF are joined in series across a 16 V battery. What is the potential difference across the 2 µF capacitor?',
        options: [
          { id: 'a', text: '12 V' },
          { id: 'b', text: '4 V' },
          { id: 'c', text: '16 V' },
          { id: 'd', text: '8 V' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['C = 2 × 6/8 = 1.5 µF, so Q = 24 µC on each.'],
        working: [{ title: 'Share', text: '$Q = 1.5\\times16 = 24$ µC; $V = Q/C = 24/2 = 12$ V (and 4 V across the 6 µF).' }],
        explanation: 'In series the smaller capacitor takes the larger share of the voltage.',
        errors: [
          { value: 'b', mistake: 'Gave the larger share to the larger capacitor', why: 'Same Q on each, so V = Q/C is larger for the smaller C.', misconceptionId: 'series-voltage-larger-c', key: true },
          { value: 'c', mistake: 'Gave it the whole battery voltage', why: 'In series the voltages add up to 16 V.', misconceptionId: 'series-same-voltage' },
          { value: 'd', mistake: 'Shared the voltage equally', why: 'Equal shares need equal capacitances.', misconceptionId: 'series-same-voltage' },
        ],
      }),
      { type: 'exam', md: 'For a series or parallel derivation, draw the circuit with the charges on every plate, say what is common (Q in series, V in parallel), and add what adds. In a network, redraw it step by step and write C_eq of each part before the charges.' },
    ],
  },
  {
    conceptId: 'capacitor-energy',
    blocks: [
      {
        type: 'text',
        md: 'Charging a capacitor stores energy in the electric field between its plates. CBSE asks for the **formulas only**: $$U = \\dfrac{Q^2}{2C} = \\tfrac12CV^2 = \\tfrac12QV$$ and, between the plates of a parallel-plate capacitor, an **energy density** (energy per unit volume) of $$u = \\tfrac12\\varepsilon_0E^2$$ which holds for any electric field. Choose the form that fits the data: ½CV² when V is fixed by a battery, Q²/2C when Q is fixed.',
      },
      {
        type: 'example',
        title: 'Sharing charge loses energy',
        md: 'A 4 µF capacitor at 30 V (120 µC, 1.8 mJ) is joined to an uncharged 2 µF capacitor. The charge spreads until both are at $V = \\dfrac{120}{6} = 20$ V, and the energy left is $\\tfrac12\\times6\\times10^{-6}\\times20^2 = 1.2$ mJ. Charge is conserved, but 0.6 mJ has gone as heat in the wires and as radiation while the charge flowed.',
      },
      {
        type: 'storyboard',
        id: 'sb-capacitor-energy',
        title: 'Where U = Q²/2C comes from (Entrance; CBSE asks the formula only)',
        steps: [
          { md: 'Move charge from one plate to the other bit by bit. When the plates hold ±Q′, the potential difference is Q′/C.', changed: ['intermediate state'], marks: 0.5 },
          { md: 'Moving a further dQ′ takes work $dW = \\dfrac{Q\'}{C}\\,dQ\'$.', changed: ['work in a small step'], marks: 0.5 },
          { md: 'Add up from 0 to Q: $W = \\displaystyle\\int_0^Q \\dfrac{Q\'}{C}\\,dQ\' = \\dfrac{Q^2}{2C}$, stored as potential energy: $U = \\dfrac{Q^2}{2C} = \\tfrac12CV^2 = \\tfrac12QV$.', changed: ['integral'], marks: 1 },
          { md: 'For parallel plates, with Q = σA and C = ε₀A/d: $U = \\dfrac{\\sigma^2Ad}{2\\varepsilon_0} = \\tfrac12\\varepsilon_0E^2\\times Ad$, so the energy per unit volume is $\\tfrac12\\varepsilon_0E^2$.', changed: ['energy density'], marks: 1 },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'combinations' },
      check(12, 'capacitor-energy', {
        prompt: 'A charged capacitor is disconnected from its battery, and a slab of dielectric constant K is slid in to fill the gap. What happens to the energy stored?',
        options: [
          { id: 'a', text: 'It falls to 1/K of its value' },
          { id: 'b', text: 'It rises K times' },
          { id: 'c', text: 'It stays the same, since no charge is lost' },
          { id: 'd', text: 'It falls to 1/K² of its value' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['With the battery off, Q is fixed: use U = Q²/2C.'],
        working: [{ title: 'Fixed Q', text: 'C becomes KC, so $U = Q^2/2KC$: 1/K of the energy before.' }],
        explanation: 'The field does work pulling the slab in, so the stored energy falls. With the battery connected it would rise K times instead.',
        errors: [
          { value: 'b', mistake: 'Used ½CV² with V held fixed', why: 'V is fixed only while the battery stays connected.', misconceptionId: 'energy-dielectric-disconnected-rises', key: true },
          { value: 'c', mistake: 'Thought fixed charge means fixed energy', why: 'U = Q²/2C also depends on C, which rises K times.', misconceptionId: 'energy-dielectric-unchanged' },
          { value: 'd', mistake: 'Squared the factor K', why: 'U = Q²/2C is in inverse proportion to C itself.', misconceptionId: 'energy-q2c-inverted' },
        ],
      }),
      { type: 'exam', md: 'CBSE: write the three forms of U and use the right one; no derivation is asked. Give the energy lost when capacitors share charge as U_before − U_after, and say where it goes (heat and electromagnetic radiation). Entrance papers do ask the derivation and the work done by the battery (QV, twice the energy stored).' },
    ],
  },
];
