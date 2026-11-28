import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/** Lessons for XII-5: 3–6 teaching blocks per concept, each with an exam note. Original wording (ADR 0005). */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'neet'];

const check = (n: number, conceptId: string, q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>, exams: ExamTag[] = CBSE): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: { id: `chk:${CH}:${String(n).padStart(2, '0')}`, templateId: null, chapterId: CH, conceptId, kind: 'mcq', difficulty: 'easy', learningStage: exams.includes('cbse12') ? 'foundation' : 'entrance', exams, marks: 1, ...q },
});

const LAB = `${CH}.lab.magnets`;

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'bar-magnet',
    blocks: [
      {
        type: 'text',
        md: 'Some facts about magnets are older than any theory of them:\n- a bar magnet hung freely by its middle settles roughly north–south; the end that points to the geographic north is its **north pole (N)**, the other its **south pole (S)**;\n- like poles repel and unlike poles attract;\n- iron filings scattered round a bar magnet cluster thickly near its two ends: the field is strongest at the poles and weakest half-way along.',
      },
      {
        type: 'why',
        md: 'Cut a bar magnet across its length or along it, and each piece is a complete, weaker magnet with a N pole and a S pole of its own. However finely it is cut, no piece is a single pole.\n\nAn isolated N or S pole, a **magnetic monopole**, has never been found. This is the big difference from electricity, where a positive or a negative charge can exist alone.',
      },
      {
        type: 'steps',
        title: 'Which of two identical bars is the magnet?',
        steps: [
          { title: 'Attraction proves little', md: 'A magnet attracts plain iron as well as another magnet, so seeing two bars attract tells you only that at least one is a magnet.' },
          { title: 'Repulsion proves both', md: 'If any pair of ends repels, both bars are magnets: only like poles repel.' },
          { title: 'Finding the one magnet', md: 'Touch an end of one bar to the middle of the other. A magnet’s middle has almost no pull, so if nothing happens there, the bar being touched is the magnet.' },
        ],
      },
      check(1, 'bar-magnet', {
        prompt: 'A long bar magnet is cut into three equal pieces across its length. Which is true of the middle piece?',
        options: [
          { id: 'a', text: 'It is a magnet with a N pole and a S pole' },
          { id: 'b', text: 'It is not magnetised, since the poles were at the ends' },
          { id: 'c', text: 'It is a single N pole' },
          { id: 'd', text: 'It is a single S pole' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Can any piece of a magnet be a single pole?'],
        working: [{ title: 'No monopoles', text: 'Each piece, the middle one included, is a complete magnet: the atomic magnets inside it stay lined up.' }],
        explanation: 'Cutting a magnet only makes more, smaller magnets.',
        errors: [
          { value: 'b', mistake: 'Thought the magnetism lives only at the ends', why: 'The whole bar is magnetised; the ends are only where the field lines leave and enter.', misconceptionId: 'cut-isolates-pole', key: true },
          { value: 'c', mistake: 'Expected a single pole', why: 'Magnetic monopoles do not exist.', misconceptionId: 'monopole-exists' },
        ],
      }),
      { type: 'exam', md: 'One-mark items here ask what cutting a magnet gives, which test proves a bar is magnetised (repulsion), or where the field is strongest. Answer in one clear sentence and name the reason: “no magnetic monopoles exist”.' },
    ],
  },
  {
    conceptId: 'field-lines',
    blocks: [
      {
        type: 'text',
        md: 'A **magnetic field line** is a curve whose tangent at every point is the direction of B there. Iron filings, or a small compass moved from place to place, trace them. Their properties:\n- they form **continuous closed loops**: outside a magnet they run from N to S, and inside it from S back to N;\n- the tangent at a point gives the direction of B;\n- where they crowd together the field is stronger, and where they spread out it is weaker;\n- **no two of them cross**, since at a crossing B would point two ways at once.',
      },
      {
        type: 'table',
        caption: 'Magnetic and electric field lines',
        head: ['', 'Magnetic (bar magnet, solenoid)', 'Electric (charges)'],
        rows: [
          ['Begin and end?', 'Never: closed loops', 'Begin on + charges, end on − charges (or at infinity)'],
          ['Inside the source', 'Continue from S to N', 'There is no “inside” line: they start on the charge'],
          ['Cross?', 'Never', 'Never'],
          ['Show the force on a charge?', 'No: the force qv × B is at right angles to B', 'Yes, for a positive charge'],
        ],
      },
      {
        type: 'why',
        md: 'They are called field lines, not “lines of force”: the force on a moving charge is at right angles to B, so it never points along the line.\n\nA static field line that closes on itself must go round a current. It cannot loop round empty space, and it cannot spring out of a point as an electric line can from a charge.',
      },
      { type: 'lab', labId: LAB, mode: 'dipole' },
      { type: 'exam', md: 'Draw field lines with arrows, closed through the magnet (S to N inside), never crossing, crowded near the poles. Board questions often show a sketch and ask what is wrong with it: look for lines that start or stop, cross, or run N to S inside.' },
    ],
  },
  {
    conceptId: 'equivalent-solenoid',
    blocks: [
      {
        type: 'text',
        md: 'Iron filings round a bar magnet and round a finite current-carrying solenoid make the same pattern: the lines leave one end, loop round and enter the other. A compass moved round each is deflected in the same way. So a bar magnet behaves like a solenoid: the end of the solenoid where the current, seen from outside, goes **anticlockwise** acts as a N pole, and the **clockwise** end as a S pole.',
      },
      {
        type: 'storyboard',
        id: 'sb-equivalent-solenoid',
        title: 'Why a bar magnet behaves like a solenoid (qualitative)',
        steps: [
          { md: 'Draw the field lines of a bar magnet and of a finite solenoid side by side: the patterns match, lines leaving one end and entering the other.', changed: ['two field patterns'], marks: 0.5 },
          { md: 'Ampère’s hypothesis: all magnetism comes from circulating currents. Electrons going round in atoms are tiny current loops, each a magnetic dipole.', changed: ['atomic current loops'], marks: 0.5 },
          { md: 'In a magnet these loops are lined up side by side. Inside, the currents of neighbouring loops run opposite ways and cancel; round the outside surface they add, like the turns of a solenoid.', changed: ['equivalent surface current'], marks: 0.5 },
          { md: 'Cut either one in half and you get two shorter, weaker magnets, each with both poles: cutting a magnet is like cutting a solenoid.', changed: ['cutting'], marks: 0.5 },
          { md: 'Far along the axis, the solenoid’s field works out to the same form as the bar magnet’s, falling as 1/r³ (no numbers are asked for CBSE).', changed: ['far field'], marks: 0.5 },
          { md: 'So a bar magnet is an equivalent solenoid: its magnetic moment equals that of the solenoid that gives the same field, pointing from S to N.', changed: ['equivalent moment'], marks: 0.5 },
        ],
      },
      {
        type: 'why',
        md: 'A solenoid of N turns of area A carrying I has a magnetic moment m = NIA along its axis (Chapter 4). That is the moment of the bar magnet it stands in for. For CBSE the idea is qualitative; entrance papers do ask for m and the torque on a solenoid in a field.',
      },
      { type: 'lab', labId: LAB, mode: 'dipole' },
      check(2, 'equivalent-solenoid', {
        prompt: 'Looking straight at one end of a current-carrying solenoid, you see the current go round clockwise. That end behaves like',
        options: [
          { id: 'a', text: 'the S pole of a bar magnet' },
          { id: 'b', text: 'the N pole of a bar magnet' },
          { id: 'c', text: 'both poles at once' },
          { id: 'd', text: 'no pole: a solenoid has no poles' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Seen from a N end, the current goes anticlockwise.'],
        working: [{ title: 'Right-hand rule', text: 'Curl your right fingers with the current: the thumb points along B inside, towards the N end. A clockwise current seen from an end makes B point into that end: a S pole.' }],
        explanation: 'Anticlockwise: N. Clockwise: S.',
        errors: [
          { value: 'b', mistake: 'Used the rule the wrong way round', why: 'Seen from a N end the current is anticlockwise.', misconceptionId: 'solenoid-pole-rule', key: true },
          { value: 'd', mistake: 'Thought a solenoid has no poles', why: 'Its field lines leave one end and enter the other, as for a bar magnet.', misconceptionId: 'solenoid-unlike-magnet' },
        ],
      }),
      { type: 'exam', md: 'Qualitative only for CBSE: draw the two field patterns, state Ampère’s hypothesis, say what cutting does, and conclude that the magnet’s moment equals the equivalent solenoid’s. No CBSE numerical is set on it.' },
    ],
  },
  {
    conceptId: 'dipole-field',
    blocks: [
      {
        type: 'text',
        md: 'Far from a short bar magnet of moment **m** (at a distance r much larger than its length l) its field is that of a magnetic dipole. Comparing with the electric dipole, replace p by m and 1/4πε₀ by μ₀/4π:\n$$B_{\\text{axial}} = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{2m}{r^3}\\ \\text{(along } \\vec m), \\qquad B_{\\text{equatorial}} = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{m}{r^3}\\ \\text{(against } \\vec m)$$',
      },
      {
        type: 'table',
        caption: 'The magnetic dipole beside the electric dipole',
        head: ['', 'Electric dipole p', 'Magnetic dipole m'],
        rows: [
          ['Constant', '1/4πε₀', 'μ₀/4π'],
          ['Field on the axis', '(1/4πε₀)·2p/r³, along p', '(μ₀/4π)·2m/r³, along m'],
          ['Field on the equator', '(1/4πε₀)·p/r³, against p', '(μ₀/4π)·m/r³, against m'],
          ['Torque in a uniform field', 'p × E', 'm × B'],
          ['Energy in a uniform field', '−p·E', '−m·B'],
        ],
      },
      {
        type: 'why',
        md: 'Trace a field line. It leaves the N pole along the axis (so beyond the N pole B points along m), loops round the side of the magnet running from the N end towards the S end (so on the equator B points against m), and comes back into the S pole along the axis (so beyond the S pole B again points along m, into the magnet).\n\nAt the same distance the axial field is twice the equatorial one, and both fall as 1/r³: twice as far, one eighth of the field.',
      },
      { type: 'lab', labId: LAB, mode: 'dipole' },
      check(3, 'dipole-field', {
        prompt: 'A short bar magnet lies with its N pole pointing east. Considering only the magnet’s field, which way does it point at a point due north of the magnet’s centre, on its equator?',
        options: [
          { id: 'a', text: 'West' },
          { id: 'b', text: 'East' },
          { id: 'c', text: 'North' },
          { id: 'd', text: 'South' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['On the equator the field runs parallel to the magnet, from its N end towards its S end.'],
        working: [{ title: 'Equator', text: 'm points east; on the equator B points against m: west.' }],
        explanation: 'On the axis B is along m; on the equator against it.',
        errors: [
          { value: 'b', mistake: 'Took the equatorial field along m', why: 'Round the side of the magnet the lines run from N back towards S.', misconceptionId: 'equator-along-m', key: true },
          { value: 'c', mistake: 'Pointed the field straight away from the magnet', why: 'At the equator the field is parallel to the magnet’s length.', misconceptionId: 'radial-field' },
        ],
      }),
      { type: 'exam', md: 'For CBSE this is qualitative: the directions on the axis and the equator, “twice as strong on the axis”, and the 1/r³ fall. Numerical values of the axial and equatorial fields are entrance items (JEE Main, NEET): put r in metres and use μ₀/4π = 10⁻⁷ T m A⁻¹.' },
    ],
  },
  {
    conceptId: 'dipole-in-field',
    blocks: [
      {
        type: 'text',
        md: 'In a **uniform** field B, the forces on the two ends of a magnet are equal and opposite, so there is **no net force**, only a torque\n$$\\vec\\tau = \\vec m\\times\\vec B, \\qquad \\tau = mB\\sin\\theta$$\nwhich turns m towards B (θ is the angle between m and B). Its potential energy, with the zero taken at θ = 90°, is\n$$U = -\\vec m\\cdot\\vec B = -mB\\cos\\theta$$',
      },
      {
        type: 'table',
        caption: 'A magnet free to turn in a uniform field',
        head: ['θ', 'Torque', 'Energy', 'Equilibrium'],
        rows: [
          ['0° (m along B)', '0', '−mB, the least', 'Stable'],
          ['90°', 'mB, the largest', '0', 'None: it turns towards B'],
          ['180° (m against B)', '0', '+mB, the greatest', 'Unstable'],
        ],
      },
      {
        type: 'why',
        md: 'An iron nail near a bar magnet is pulled towards it, though a magnet in a uniform field feels no net force. The magnet’s field is **not** uniform: it induces a moment in the nail, whose near end becomes an opposite pole and is pulled harder than the far end is pushed.\n\nTurning a magnet slowly from θ₁ to θ₂ takes work equal to its rise in energy, W = mB(cos θ₁ − cos θ₂).',
      },
      { type: 'lab', labId: LAB, mode: 'torque' },
      check(4, 'dipole-in-field', {
        prompt: 'A compass needle sits in a uniform magnetic field with its moment exactly opposite to the field. Which is true?',
        options: [
          { id: 'a', text: 'No torque acts, but a small nudge makes it swing round: unstable equilibrium' },
          { id: 'b', text: 'No torque acts, and it stays put however it is nudged: stable equilibrium' },
          { id: 'c', text: 'The torque on it is the largest it can be' },
          { id: 'd', text: 'A net force pushes it out of the field' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['τ = mB sin θ and U = −mB cos θ at θ = 180°.'],
        working: [{ title: 'At 180°', text: 'sin 180° = 0, so no torque; U = +mB is the greatest, so any nudge lets the torque swing it round to θ = 0.' }],
        explanation: 'Only θ = 0 is stable.',
        errors: [
          { value: 'b', mistake: 'Called the reversed position stable', why: 'Its energy is the greatest there, so it cannot stay.', misconceptionId: 'stable-antiparallel', key: true },
          { value: 'd', mistake: 'Expected a net force', why: 'A uniform field gives only a torque.', misconceptionId: 'uniform-field-force' },
        ],
      }),
      { type: 'exam', md: 'Qualitative for CBSE: “no net force, only a torque m × B”, the stable and unstable positions, and where U is least and greatest. Numerical torque and work problems (with sin and cos values given) are entrance items.' },
    ],
  },
  {
    conceptId: 'gauss-magnetism',
    blocks: [
      {
        type: 'text',
        md: '**Gauss’s law for magnetism:** the net magnetic flux through any closed surface is zero,\n$$\\Phi_B = \\sum_{\\text{all }\\Delta S} \\vec B\\cdot\\Delta\\vec S = 0$$\nTake any closed surface, round a pole, round a whole magnet, or cutting through one: as many field lines enter it as leave it.',
      },
      {
        type: 'storyboard',
        id: 'sb-gauss-magnetism',
        title: 'Gauss’s law for magnetism from closed field lines',
        steps: [
          { md: 'Draw a closed surface round one pole of a bar magnet, with the field lines that cross it, marking where they leave and where they enter.', changed: ['closed surface'], marks: 0.5 },
          { md: 'Split the surface into small area elements ΔS. The flux through one element is ΔΦ = B·ΔS: positive where lines leave, negative where they enter.', changed: ['flux of an element'], marks: 0.5 },
          { md: 'Magnetic field lines are closed loops, so every line that leaves the surface must come back in through another part of it.', changed: ['closed loops'], marks: 0.5 },
          { md: 'Adding over all the elements, the outward and inward parts cancel: $$\\sum \\vec B\\cdot\\Delta\\vec S = 0$$', changed: ['net flux'], marks: 0.5 },
          { md: 'Contrast: Gauss’s law of electrostatics gives ∑ E·ΔS = q/ε₀, because charges are sources and sinks of E. There are no magnetic monopoles, so B has no sources or sinks, and the right-hand side is zero.', changed: ['contrast'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Flux through a dome',
        md: 'A closed surface is a flat disc of radius 7 cm with a hemispherical dome on top, in a uniform field of 0.3 T at right angles to the disc. The flux through the disc has size $B\\pi r^2 = 0.3\\times\\pi\\times0.07^2 \\approx 4.6\\times10^{-3}$ Wb. Gauss’s law makes the total zero, so the dome carries the same 4.6 mWb the other way. The dome’s larger area does not matter: every line that crosses the disc crosses the dome.',
      },
      { type: 'lab', labId: LAB, mode: 'dipole' },
      { type: 'exam', md: 'The 2026-27 sample paper asks “State Gauss’s law of magnetism”: write the statement in words and the formula, then one line on why it differs from electrostatics (no monopoles). Numericals give the flux through one part of a closed surface and ask for the rest; mind the signs (outward positive).' },
    ],
  },
  {
    conceptId: 'magnetisation',
    blocks: [
      {
        type: 'text',
        md: 'The atoms of a material are tiny magnetic dipoles. Their moments add up to a net moment $m_{\\text{net}}$. The **magnetisation** of a sample is its net magnetic moment per unit volume:\n$$M = \\dfrac{m_{\\text{net}}}{V}$$\nIt is a vector, with unit A m² per m³, that is **A m⁻¹**.',
      },
      {
        type: 'why',
        md: 'Fill a long solenoid (n turns per metre, current I) with a material. Without it the field inside is $B_0 = \\mu_0 nI$. The magnetised material adds its own field, $B_m = \\mu_0 M$, so\n$$B = B_0 + \\mu_0 M$$\nA material magnetised along the field strengthens it; one magnetised against the field weakens it a little.',
      },
      {
        type: 'example',
        title: 'Magnetisation of a rod',
        md: 'A steel rod 10 cm long with a cross-section of 0.5 cm² has a net moment of 0.4 A m². Its volume is $5\\,\\text{cm}^3 = 5\\times10^{-6}$ m³, so $$M = \\dfrac{0.4}{5\\times10^{-6}} = 8\\times10^{4}\\ \\text{A m}^{-1}$$',
      },
      { type: 'lab', labId: LAB, mode: 'materials' },
      { type: 'exam', md: 'Define magnetisation as “net magnetic moment per unit volume” and give its SI unit, A m⁻¹. In numericals convert cm³ to m³ (1 cm³ = 10⁻⁶ m³), and when only a fraction of the atomic moments line up, use only that fraction.' },
    ],
  },
  {
    conceptId: 'intensity-susceptibility',
    blocks: [
      {
        type: 'text',
        md: 'The field inside a material has two parts: one set by the free currents, one by the material. The **magnetic intensity** H separates them:\n$$\\vec H = \\dfrac{\\vec B}{\\mu_0} - \\vec M, \\qquad \\vec B = \\mu_0(\\vec H + \\vec M)$$\nIn a long solenoid H = nI, whatever the core. H has the same unit as M, A m⁻¹.\n\n*Taught from the reprint, tested by JEE Main and NEET; not in the CBSE 2026-27 theory syllabus.*',
      },
      {
        type: 'steps',
        title: 'Susceptibility and permeability',
        steps: [
          { title: 'Susceptibility', md: 'For most materials M is proportional to H: $\\vec M = \\chi\\vec H$. The magnetic susceptibility χ has no unit.' },
          { title: 'Relative permeability', md: '$B = \\mu_0(1 + \\chi)H = \\mu_0\\mu_r H$, with $\\mu_r = 1 + \\chi$, no unit, the magnetic counterpart of the dielectric constant.' },
          { title: 'Permeability', md: '$\\mu = \\mu_0\\mu_r$, in T m A⁻¹, so $B = \\mu H$. Given one of χ, μᵣ and μ, the other two follow.' },
        ],
      },
      {
        type: 'table',
        caption: 'The three classes by susceptibility',
        head: ['Class', 'χ', 'μᵣ', 'μ'],
        rows: [
          ['Diamagnetic', '−1 ≤ χ < 0 (small; −1 for a superconductor)', '0 ≤ μᵣ < 1', 'μ < μ₀'],
          ['Paramagnetic', '0 < χ, small', 'slightly more than 1', 'μ > μ₀'],
          ['Ferromagnetic', 'χ ≫ 1', 'μᵣ ≫ 1 (more than 1000)', 'μ ≫ μ₀'],
        ],
      },
      check(5, 'intensity-susceptibility', {
        prompt: 'A long solenoid with an iron core carries a steady current. The iron is replaced by a wooden core of the same size, with the same current. What happens to H inside?',
        options: [
          { id: 'a', text: 'It stays the same: H = nI' },
          { id: 'b', text: 'It falls by the factor μᵣ of iron' },
          { id: 'c', text: 'It rises by the factor μᵣ of iron' },
          { id: 'd', text: 'It becomes zero' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['H is set by the free current alone.'],
        working: [{ title: 'H', text: 'H = nI depends only on the windings and the current; B and M change with the core, H does not.' }],
        explanation: 'B drops enormously, because M drops, but H is unchanged.',
        errors: [
          { value: 'b', mistake: 'Let the core change H', why: 'The core changes M and B, not H.', misconceptionId: 'h-depends-core', key: true },
          { value: 'c', mistake: 'Let the core change H', why: 'H = nI whatever the core.', misconceptionId: 'h-depends-core' },
        ],
      }, ENTRANCE),
      { type: 'exam', md: 'Not in the CBSE 2026-27 theory syllabus, so no CBSE item uses H, χ or μᵣ. For JEE Main and NEET: H = nI, M = χH = (μᵣ − 1)H, B = μ₀μᵣH; χ and μᵣ have no unit.' },
    ],
  },
  {
    conceptId: 'materials',
    blocks: [
      {
        type: 'table',
        caption: 'Magnetic substances',
        head: ['', 'Diamagnetic', 'Paramagnetic', 'Ferromagnetic'],
        rows: [
          ['In a non-uniform field', 'Pushed weakly towards the weaker field', 'Pulled weakly towards the stronger field', 'Pulled strongly towards the stronger field'],
          ['Field lines', 'Pushed out a little: field inside slightly weaker', 'Crowd in a little: field inside slightly stronger', 'Crowd in strongly: field inside much stronger'],
          ['Magnetised', 'Weakly, against the field', 'Weakly, along the field', 'Strongly, along the field'],
          ['Atoms', 'No net moment of their own', 'Their own moments, randomly turned', 'Their own moments, lined up in domains'],
          ['Examples', 'Bismuth, copper, lead, silicon, water, sodium chloride, nitrogen (STP)', 'Aluminium, sodium, calcium, oxygen (STP), copper chloride', 'Iron, cobalt, nickel, gadolinium, alnico'],
        ],
      },
      {
        type: 'why',
        md: '**Diamagnetism.** In a diamagnetic atom the orbital moments of the electrons cancel. Switch on a field and, by induction (Lenz’s law, Chapter 6), electrons whose moments point along it slow down while those pointing against it speed up. A small net moment appears **against** the field, so the sample is pushed towards a weaker field. Every substance has this effect; in most it is hidden by stronger para- or ferromagnetism.',
      },
      {
        type: 'why',
        md: '**Paramagnetism.** Each atom carries a permanent moment, but thermal motion keeps the moments pointing at random. A strong field, especially at a low temperature, lines some of them up along it, so the sample is weakly magnetised along the field and pulled towards a stronger field.\n\nA **superconductor** is a perfect diamagnet: it expels the field completely (the Meissner effect), and repels a magnet strongly enough to float it.',
      },
      { type: 'lab', labId: LAB, mode: 'materials' },
      check(6, 'materials', {
        prompt: 'A drop of water is placed near one pole of a very strong magnet. What does it do?',
        options: [
          { id: 'a', text: 'It is pushed weakly towards the weaker field' },
          { id: 'b', text: 'It is pulled weakly towards the stronger field' },
          { id: 'c', text: 'It is pulled strongly onto the pole' },
          { id: 'd', text: 'Nothing: water has no magnetic response' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Is water dia-, para- or ferromagnetic?'],
        working: [{ title: 'Diamagnetic', text: 'Water is diamagnetic: it is magnetised weakly against the field and pushed towards the weaker field.' }],
        explanation: 'The push is tiny, but a strong enough field can lift a small water-filled object.',
        errors: [
          { value: 'b', mistake: 'Took water as paramagnetic', why: 'Water is diamagnetic.', misconceptionId: 'example-mixup', key: true },
          { value: 'd', mistake: 'Thought water has no response', why: 'Every substance is at least diamagnetic.', misconceptionId: 'dia-rare' },
        ],
      }),
      { type: 'exam', md: '“Distinguish dia-, para- and ferromagnetic substances” is a common 3-mark question: compare their behaviour in a non-uniform field, what they do to field lines (draw both sketches), and give two examples of each.' },
    ],
  },
  {
    conceptId: 'ferromagnetism',
    blocks: [
      {
        type: 'text',
        md: 'In a ferromagnet the atomic moments interact so strongly that they line up with each other on their own, over regions called **domains**, each about a millimetre across and holding about 10¹¹ atoms. Each domain is magnetised, but in an unmagnetised sample the domains point every which way and their moments cancel.',
      },
      {
        type: 'steps',
        title: 'Magnetising a ferromagnet',
        steps: [
          { title: 'Random domains', md: 'Without a field the domains’ moments point at random: no net magnetisation.' },
          { title: 'Field applied', md: 'The domains turn towards the field, and those already along it grow at the expense of the others.' },
          { title: 'Strong field', md: 'The domains merge into one large domain along the field: the field lines crowd strongly into the sample.' },
        ],
      },
      {
        type: 'table',
        caption: 'Hard and soft ferromagnets',
        head: ['', 'Hard', 'Soft'],
        rows: [
          ['When the field is removed', 'Keeps its magnetisation', 'Loses its magnetisation'],
          ['Examples', 'Alnico (iron, aluminium, nickel, cobalt and copper), lodestone', 'Soft iron'],
          ['Used for', 'Permanent magnets, compass needles', 'Electromagnet cores'],
        ],
      },
      { type: 'lab', labId: LAB, mode: 'materials' },
      { type: 'exam', md: 'Explain ferromagnetism with domains (a sketch of random and aligned domains earns a mark). For “hard or soft?” questions, say what happens when the field is removed and name one use of each.' },
    ],
  },
  {
    conceptId: 'temperature',
    blocks: [
      {
        type: 'text',
        md: 'Heat jostles atomic moments out of line, so temperature matters:\n- **Paramagnets:** lowering the temperature (or raising the field) lines up more moments, so the magnetisation grows, up to saturation when all are aligned. Warming reduces it. For an ideal paramagnet the susceptibility goes as 1/T: **Curie’s law**, $\\chi = C/T$ (an entrance extra).\n- **Ferromagnets:** heated enough, the domain structure breaks up, gradually, and the material becomes paramagnetic. The temperature at which this is complete is its **Curie temperature**.\n- **Diamagnets:** the induced moments hardly depend on temperature.',
      },
      {
        type: 'why',
        md: 'The field tries to line the moments up; thermal motion tries to scramble them. The hotter the sample, the more the scrambling wins. Heat does not destroy the atoms’ moments: it only turns them out of line, so a ferromagnet that cools below its Curie temperature becomes ferromagnetic again.',
      },
      { type: 'lab', labId: LAB, mode: 'materials' },
      check(7, 'temperature', {
        prompt: 'A paramagnetic salt in a steady field is cooled. What happens to its magnetisation?',
        options: [
          { id: 'a', text: 'It increases' },
          { id: 'b', text: 'It decreases' },
          { id: 'c', text: 'It stays the same' },
          { id: 'd', text: 'It reverses direction' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Less thermal jostling lets the field line up more moments.'],
        working: [{ title: 'Cooling', text: 'Colder means less thermal motion, so more atomic moments stay lined up with the field.' }],
        explanation: 'It grows until all the moments are aligned (saturation).',
        errors: [
          { value: 'b', mistake: 'Got the effect of temperature backwards', why: 'Heat scrambles the moments; cooling lets them line up.', misconceptionId: 'heat-increases-m', key: true },
          { value: 'c', mistake: 'Ignored the temperature', why: 'A paramagnet depends on temperature.', misconceptionId: 'temperature-no-effect' },
        ],
      }),
      { type: 'exam', md: 'For CBSE describe the effect in words: paramagnetism weakens as temperature rises; a ferromagnet becomes paramagnetic when heated enough. Entrance papers add Curie’s law, χ₁T₁ = χ₂T₂, with T in kelvin.' },
    ],
  },
];
