import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/** Lessons for XII-10: 3–6 teaching blocks per concept, each with an exam note. Original wording (ADR 0005). */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const check = (k: number, conceptId: string, q: CheckBody, exams: ExamTag[] = ['cbse12', 'jee-main', 'neet']): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: {
    id: `chk:${CH}:${String(k).padStart(2, '0')}`,
    templateId: null,
    chapterId: CH,
    conceptId,
    kind: 'mcq',
    difficulty: 'easy',
    learningStage: exams.includes('cbse12') ? 'foundation' : 'entrance',
    exams,
    marks: 1,
    ...q,
  },
});

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'wavefront',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.ydse`, mode: 'huygens' },
      {
        type: 'text',
        md: 'Drop a pebble in still water and rings spread out; every point on one ring rises and falls together. A **wavefront** is such a surface of constant phase. The wave’s energy travels at right angles to the wavefront, and that direction is the **ray**.\n- A point source gives **spherical** wavefronts.\n- Far from the source a small piece of a sphere is almost flat: a **plane** wavefront.',
      },
      {
        type: 'steps',
        title: 'Huygens’ construction',
        steps: [
          { title: 'Start', md: 'Take the wavefront at time $t = 0$.' },
          { title: 'Wavelets', md: 'Treat every point on it as a source of **secondary wavelets**, spheres growing at the wave’s own speed $v$.' },
          { title: 'Envelope', md: 'After a time $t$ the wavelets have radius $vt$. Their common tangent in the forward direction is the new wavefront.' },
          { title: 'No backwave', md: 'Huygens assumed the wavelets are strongest forwards and zero backwards; the full wave theory justifies leaving out the backwave.' },
        ],
      },
      {
        type: 'why',
        md: 'Huygens’ principle turns “how does a wave move?” into geometry. Given one wavefront, it builds the next one, so it can follow a wave into a new medium or off a mirror, which is how it proves the laws of reflection and refraction.',
      },
      check(1, 'wavefront', {
        prompt: 'A small bulb hangs far above a table. Which best describes a small patch of its wavefront as it reaches the table?',
        options: [
          { id: 'a', text: 'Very nearly plane' },
          { id: 'b', text: 'Cylindrical' },
          { id: 'c', text: 'Converging spherical' },
          { id: 'd', text: 'Exactly the same curvature as close to the bulb' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['The wavefronts of a point source are spheres. What does a small piece of a very large sphere look like?'],
        working: [{ title: 'Far away', text: 'The spheres are huge by the time they reach the table, so a small patch of one is almost flat.' }],
        explanation: 'This is why light from a distant source is treated as a plane wave.',
        errors: [
          { value: 'd', mistake: 'Thought the curvature never changes', why: 'A spherical wavefront flattens as its radius grows.', misconceptionId: 'wavefront-shape-fixed', key: true },
          { value: 'b', mistake: 'Took a line source', why: 'A small bulb is a point source, not a line.', misconceptionId: 'wavefront-shape-fixed' },
          { value: 'c', mistake: 'Took the light as converging', why: 'Light from a bulb spreads out from it.', misconceptionId: 'wavefront-shape-fixed' },
        ],
      }),
      { type: 'exam', md: 'Define a wavefront as “the locus of points oscillating in phase” and state Huygens’ principle in two parts: every point is a source of secondary wavelets; the forward envelope of the wavelets is the new wavefront. Draw both a spherical and a plane wavefront with rays at right angles.' },
    ],
  },
  {
    conceptId: 'huygens-refraction',
    blocks: [
      {
        type: 'text',
        md: 'A plane wavefront AB meets the surface PP′ at angle $i$, its edge A touching first. Let $t$ be the time the far edge B takes to reach C: $BC = v_1t$. In that time the wavelet from A grows in medium 2 to $AE = v_2t$, and CE, the tangent from C, is the refracted wavefront. In the right triangles ABC and AEC: $$\\sin i = \\frac{BC}{AC} = \\frac{v_1t}{AC}, \\qquad \\sin r = \\frac{AE}{AC} = \\frac{v_2t}{AC}$$',
      },
      {
        type: 'storyboard',
        id: 'sb-huygens-refraction',
        title: 'Snell’s law from Huygens’ construction',
        steps: [
          { md: 'Draw the plane wavefront AB meeting the surface PP′ at angle $i$, with the incident rays at right angles to it.', changed: ['AB', 'i'], marks: 0.5 },
          { md: 'In time $t$ the edge B reaches C: $BC = v_1t$. From A draw a wavelet of radius $AE = v_2t$ in medium 2.', changed: ['BC', 'AE'], marks: 0.5 },
          { md: 'The tangent CE from C to this wavelet is the refracted wavefront; the refracted ray AE makes angle $r$ with the normal.', changed: ['CE', 'r'], marks: 0.5 },
          { md: 'Triangle ABC: $\\sin i = \\dfrac{BC}{AC} = \\dfrac{v_1t}{AC}$. Triangle AEC: $\\sin r = \\dfrac{AE}{AC} = \\dfrac{v_2t}{AC}$.', changed: ['sin i', 'sin r'], marks: 0.5 },
          { md: 'Divide: $\\dfrac{\\sin i}{\\sin r} = \\dfrac{v_1}{v_2}$. With $n = c/v$ this is $n_1\\sin i = n_2\\sin r$, Snell’s law.', changed: ['Snell'], marks: 1 },
        ],
      },
      {
        type: 'table',
        caption: 'What changes when light enters a denser medium (n₂ > n₁)',
        head: ['Quantity', 'Change', 'Why'],
        rows: [
          ['Speed', 'Falls: v = c/n', 'The wavelets spread more slowly'],
          ['Wavelength', 'Falls: λ/n', 'v = νλ with ν fixed'],
          ['Frequency', 'Unchanged', 'Set by the source; the atoms oscillate at the incoming frequency'],
          ['Direction', 'Bends towards the normal', 'sin r = (v₂/v₁) sin i is smaller'],
        ],
      },
      {
        type: 'example',
        title: 'Light entering a plastic sheet',
        md: 'Light of wavelength $540\\,\\text{nm}$ enters a sheet of index $1.5$. Speed: $v = c/n = 2.0\\times10^{8}\\,\\text{m s}^{-1}$. Wavelength: $540/1.5 = 360\\,\\text{nm}$. Frequency: $c/\\lambda = 3\\times10^{8}/(540\\times10^{-9}) = 5.6\\times10^{14}\\,\\text{Hz}$, the same inside and outside.',
      },
      {
        type: 'why',
        md: 'The wave model predicts that light **slows** in water, because AE must be shorter than BC for the ray to bend towards the normal. The particle model predicted the opposite. Measurements of the speed of light in water settled it: light is slower in water, as the wave model says. Going into a **rarer** medium, AE is longer, the ray bends away, and beyond the critical angle $\\sin i_c = n_2/n_1$ there is no refracted wave at all.',
      },
      check(2, 'huygens-refraction', {
        prompt: 'Light passes from air into glass. Which of these stays the same?',
        options: [
          { id: 'a', text: 'Its frequency' },
          { id: 'b', text: 'Its speed' },
          { id: 'c', text: 'Its wavelength' },
          { id: 'd', text: 'Its direction, for every angle of incidence' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which quantity is fixed by the source?'],
        working: [{ title: 'Frequency', text: 'The charges in the glass oscillate at the frequency of the light driving them, so the frequency is unchanged; v and λ both fall by n.' }],
        explanation: 'v = νλ: ν fixed, so λ falls with v.',
        errors: [
          { value: 'b', mistake: 'Thought light keeps its speed', why: 'Light slows to c/n in glass.', misconceptionId: 'speed-unchanged', key: true },
          { value: 'c', mistake: 'Thought the wavelength is fixed', why: 'With ν fixed and v smaller, λ = v/ν is smaller.', misconceptionId: 'wavelength-unchanged' },
          { value: 'd', mistake: 'Forgot that the ray bends', why: 'Only at normal incidence does the direction stay the same.', misconceptionId: 'corpuscular-faster' },
        ],
      }),
      { type: 'exam', md: 'The proof is a 3-mark board item: a labelled figure (AB, BC = v₁t, AE = v₂t, CE, angles i and r) earns its own mark, then the two sines, then the ratio and Snell’s law. Say why the frequency does not change: it is fixed by the source.' },
    ],
  },
  {
    conceptId: 'huygens-reflection',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.ydse`, mode: 'huygens' },
      {
        type: 'text',
        md: 'A plane wavefront AB meets a mirror MN at angle $i$. While the edge B travels to C, $BC = vt$, the wavelet from A grows to the **same** radius $AE = vt$, because the wave stays in the same medium. The tangent CE is the reflected wavefront.',
      },
      {
        type: 'storyboard',
        id: 'sb-huygens-reflection',
        title: 'The law of reflection from Huygens’ construction',
        steps: [
          { md: 'Draw the incident wavefront AB at angle $i$ to the mirror MN, with A on the mirror.', changed: ['AB', 'i'], marks: 0.5 },
          { md: 'In time $t$ the edge B reaches C: $BC = vt$. From A draw a wavelet of radius $AE = vt$ in the same medium.', changed: ['BC', 'AE'], marks: 0.5 },
          { md: 'The tangent CE from C to the wavelet is the reflected wavefront, at angle $r$ to the mirror.', changed: ['CE', 'r'], marks: 0.5 },
          { md: 'Triangles EAC and BAC are right-angled (at E and B), share the hypotenuse AC, and have AE = BC, so they are congruent.', changed: ['congruent'], marks: 1 },
          { md: 'So the angles at A and C match: $i = r$, the law of reflection.', changed: ['i = r'], marks: 0.5 },
        ],
      },
      {
        type: 'table',
        caption: 'Wavefronts through common elements',
        head: ['Element', 'Plane wave in', 'What comes out'],
        rows: [
          ['Thin prism', 'Plane', 'Plane, tilted: the part through the thick glass near the base is delayed most'],
          ['Convex lens', 'Plane', 'Spherical, converging to the focus: the thick centre is delayed most'],
          ['Concave mirror', 'Plane', 'Spherical, converging to the focus'],
          ['Concave lens or convex mirror', 'Plane', 'Spherical, diverging from a virtual focus'],
        ],
      },
      {
        type: 'why',
        md: 'Every ray from a point on an object to its image takes the **same time**. Through a convex lens the central ray is shortest but goes through the most glass, where light is slowest; the edge rays go further through air. The delays balance, which is why the wavefront meets at one point.',
      },
      { type: 'exam', md: 'For the reflection proof, the mark-earning step is the congruence: both triangles right-angled, common hypotenuse AC and AE = BC. Draw the wavefronts and the rays at right angles to them, and mark i and r.' },
    ],
  },
  {
    conceptId: 'superposition',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.ydse`, mode: 'double' },
      {
        type: 'text',
        md: 'Where two waves meet, the displacements add (superposition). A **path difference** $\\Delta$ puts one wave behind the other by a **phase difference** $$\\phi = \\frac{2\\pi}{\\lambda}\\,\\Delta$$ With $y_1 = a\\cos\\omega t$ and $y_2 = a\\cos(\\omega t + \\phi)$ the sum is $2a\\cos(\\phi/2)\\cos(\\omega t + \\phi/2)$, so the intensity is $$I = 4I_0\\cos^2\\frac{\\phi}{2}$$',
      },
      {
        type: 'table',
        caption: 'Constructive and destructive interference (two equal waves in phase at the sources)',
        head: ['At the point', 'Path difference', 'Phase difference', 'Intensity'],
        rows: [
          ['Bright (constructive)', 'nλ, n = 0, 1, 2, …', '0, 2π, 4π, …', '4I₀'],
          ['Dark (destructive)', '(n + ½)λ', 'π, 3π, 5π, …', '0'],
          ['Anywhere else', 'other values', 'φ', '4I₀cos²(φ/2)'],
        ],
      },
      {
        type: 'example',
        title: 'Intensity at a quarter-wave point',
        md: 'At a point where the path difference is $\\lambda/4$: $\\phi = \\pi/2$, so $I = 4I_0\\cos^2(\\pi/4) = 2I_0$, half the brightest value.',
      },
      {
        type: 'why',
        md: 'The average of $\\cos^2$ over a fringe is ½, so the average intensity is still $2I_0$, exactly what the two sources give separately. Interference does not create or destroy energy: it moves it from the dark fringes into the bright ones.',
      },
      check(3, 'superposition', {
        prompt: 'Two coherent waves arrive at a point with a phase difference of 3π. What is seen there?',
        options: [
          { id: 'a', text: 'A dark fringe' },
          { id: 'b', text: 'A bright fringe' },
          { id: 'c', text: 'Half the maximum brightness' },
          { id: 'd', text: 'One wave’s brightness, I₀' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['An odd multiple of π means opposite phase.'],
        working: [{ title: 'Phase', text: '$\\phi = 3\\pi$, so $\\cos(\\phi/2) = \\cos(3\\pi/2) = 0$ and $I = 0$.' }],
        explanation: 'A phase difference of 3π is a path difference of 1.5λ.',
        errors: [
          { value: 'b', mistake: 'Took an odd multiple of π as in phase', why: 'In phase needs an even multiple of π.', misconceptionId: 'half-wave-bright', key: true },
          { value: 'c', mistake: 'Thought the cancellation is partial', why: 'Equal waves in opposite phase cancel completely.', misconceptionId: 'partial-at-fringe' },
          { value: 'd', mistake: 'Gave one wave’s intensity', why: 'Both waves are there and they cancel: zero.', misconceptionId: 'intensity-one-wave' },
        ],
      }),
      { type: 'exam', md: 'State the conditions in terms of path difference **and** phase difference. For intensity numericals write $I = I_{max}\\cos^2(\\phi/2)$ with $I_{max} = 4I_0$, find φ first, then substitute.' },
    ],
  },
  {
    conceptId: 'coherence',
    blocks: [
      {
        type: 'text',
        md: 'Two sources are **coherent** when the phase difference between their waves at any point stays constant in time. Then the bright and dark places stay put: a **sustained** interference pattern. If the phase difference changes rapidly and at random, the sources are **incoherent**: the pattern shifts too fast to see and the intensities simply add, $I = 2I_0$ everywhere.',
      },
      {
        type: 'steps',
        title: 'Conditions for sustained interference',
        steps: [
          { title: 'Coherent sources', md: 'A constant phase difference, which in practice means both are taken from one source.' },
          { title: 'Same frequency', md: 'Waves of different frequencies drift in and out of step.' },
          { title: 'Nearly equal amplitudes', md: 'So the dark fringes are truly dark and the contrast is good.' },
          { title: 'Close, narrow sources', md: 'A small d (and narrow slits) gives fringes wide enough to see.' },
        ],
      },
      { type: 'lab', labId: `${CH}.lab.ydse`, mode: 'double' },
      {
        type: 'why',
        md: 'An ordinary lamp emits in short bursts, and its phase jumps at random roughly every $10^{-10}\\,\\text{s}$. Two separate lamps therefore never keep a fixed phase difference. Young locked the phases by lighting both pinholes from **one** small source: any phase jump in it reaches both pinholes together.',
      },
      { type: 'exam', md: 'A favourite 2-mark question: “Why cannot two independent sodium lamps give an interference pattern?” Answer: their phases change at random and independently, so there is no constant phase difference; the intensities just add.' },
    ],
  },
  {
    conceptId: 'ydse',
    blocks: [
      {
        type: 'text',
        md: 'In Young’s experiment two slits S₁ and S₂, a distance $d$ apart and lit by one source, act as coherent sources. On a screen a distance $D$ away, a point P at height $y$ above the centre O (NCERT writes this distance as $x$) receives waves with a path difference $\\Delta \\approx yd/D$. So **for CBSE, learn the final expressions**: $$y_n = \\frac{n\\lambda D}{d}\\ \\text{(bright)}, \\qquad y = \\left(n + \\tfrac12\\right)\\frac{\\lambda D}{d}\\ \\text{(dark, } n = 0, 1, 2, \\dots)$$ $$\\beta = \\frac{\\lambda D}{d}$$',
      },
      {
        type: 'storyboard',
        id: 'sb-ydse',
        title: 'The fringe width (CBSE needs only the final expression; the steps are for understanding and entrance)',
        steps: [
          { md: 'Slits S₁ and S₂ are $d$ apart; the screen is $D$ away; P is at height $y$ above O. Then $(S_2P)^2 - (S_1P)^2 = \\left[D^2 + \\left(y + \\tfrac d2\\right)^2\\right] - \\left[D^2 + \\left(y - \\tfrac d2\\right)^2\\right] = 2yd$.', changed: ['S₂P² − S₁P²'], marks: 0.5 },
          { md: 'So $S_2P - S_1P = \\dfrac{2yd}{S_2P + S_1P}$. With $D \\gg d$ and $D \\gg y$, $S_2P + S_1P \\approx 2D$, giving $\\Delta \\approx \\dfrac{yd}{D}$.', changed: ['Δ'], marks: 0.5 },
          { md: 'Bright fringes where $\\Delta = n\\lambda$: $y_n = \\dfrac{n\\lambda D}{d}$, $n = 0, \\pm1, \\pm2, \\dots$', changed: ['bright'], marks: 0.5 },
          { md: 'Dark fringes where $\\Delta = \\left(n + \\tfrac12\\right)\\lambda$: $y = \\left(n + \\tfrac12\\right)\\dfrac{\\lambda D}{d}$, $n = 0, \\pm1, \\dots$', changed: ['dark'], marks: 0.5 },
          { md: 'Neighbouring bright (or dark) fringes are $\\beta = y_{n+1} - y_n = \\dfrac{\\lambda D}{d}$ apart: the fringes are equally spaced.', changed: ['β'], marks: 1 },
        ],
      },
      { type: 'lab', labId: `${CH}.lab.ydse` },
      {
        type: 'example',
        title: 'Fringes from a laser pointer',
        md: 'Slits $0.30\\,\\text{mm}$ apart, a screen $1.5\\,\\text{m}$ away and $\\lambda = 640\\,\\text{nm}$: $\\beta = \\dfrac{640\\times10^{-9}\\times1.5}{0.30\\times10^{-3}} = 3.2\\times10^{-3}\\,\\text{m} = 3.2\\,\\text{mm}$. The third bright fringe is $3\\beta = 9.6\\,\\text{mm}$ from the centre and the first dark fringe $\\beta/2 = 1.6\\,\\text{mm}$.',
      },
      { type: 'exam', md: 'CBSE 2026-27 asks for the **final expression only**: write $\\beta = \\lambda D/d$, substitute in metres, and give β with its unit. Count bright fringes from the central one (n = 0); in $(n + \\tfrac12)\\lambda D/d$ the first dark fringe is n = 0, so the third dark fringe is $2.5\\beta$ from the centre.' },
    ],
  },
  {
    conceptId: 'fringe-pattern',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.ydse`, mode: 'double' },
      {
        type: 'table',
        caption: 'How the fringes respond (β = λD/d)',
        head: ['Change', 'Fringe width', 'Reason'],
        rows: [
          ['Longer wavelength (red instead of blue)', 'Wider', 'β ∝ λ'],
          ['Screen moved further away', 'Wider', 'β ∝ D'],
          ['Slits moved closer together', 'Wider', 'β ∝ 1/d'],
          ['Whole set-up in a liquid of index n', 'Narrower: β/n', 'λ becomes λ/n'],
          ['One slit covered', 'No two-slit fringes', 'Only one wave'],
          ['White light', 'White centre, coloured fringes', 'Each colour has its own β'],
        ],
      },
      {
        type: 'example',
        title: 'Two colours at once',
        md: 'Light of $600\\,\\text{nm}$ and $400\\,\\text{nm}$ falls on slits $0.40\\,\\text{mm}$ apart with the screen $1.2\\,\\text{m}$ away. Bright fringes coincide where $n_1\\times600 = n_2\\times400$; the smallest whole numbers are $n_1 = 2$, $n_2 = 3$. So $y = \\dfrac{2\\times600\\times10^{-9}\\times1.2}{0.40\\times10^{-3}} = 3.6\\,\\text{mm}$.',
      },
      {
        type: 'why',
        md: 'With white light the centre has zero path difference for every colour, so all colours are bright there and it looks white. Further out, blue fringes (small β) and red fringes (large β) fall in different places, giving coloured edges, and after a few fringes the colours overlap into a uniform white.',
      },
      { type: 'exam', md: 'For “what happens to the fringes if…” questions, write β = λD/d, say which quantity changes and by what factor, and give the new width. For two wavelengths, find the least whole numbers with n₁λ₁ = n₂λ₂ before using y = nλD/d.' },
    ],
  },
  {
    conceptId: 'single-slit',
    blocks: [
      {
        type: 'text',
        md: 'A parallel beam falls normally on a single slit of width $a$. Each part of the wavefront in the slit acts as a source of wavelets, all in phase. On a distant screen the pattern has:\n- a broad, bright **central maximum** at $\\theta = 0$;\n- **minima** at $\\theta \\approx \\pm\\dfrac{\\lambda}{a}, \\pm\\dfrac{2\\lambda}{a}, \\dots$ (that is, $\\theta \\approx n\\lambda/a$);\n- **secondary maxima** near $\\theta \\approx \\left(n + \\tfrac12\\right)\\dfrac{\\lambda}{a}$, growing fainter with n.',
      },
      {
        type: 'table',
        caption: 'Interference (two slits) and diffraction (one slit)',
        head: ['Feature', 'Young’s two slits', 'Single slit'],
        rows: [
          ['Cause', 'Two coherent sources', 'Wavelets from every part of one opening'],
          ['Fringe widths', 'All equal, λD/d', 'Central one twice as wide as the others'],
          ['Brightness', 'Bright fringes nearly equal (narrow slits)', 'Secondary maxima fade quickly'],
          ['Dark at', 'Path difference (n + ½)λ', 'a sin θ = nλ, n ≠ 0'],
        ],
      },
      { type: 'lab', labId: `${CH}.lab.ydse`, mode: 'single' },
      {
        type: 'why',
        md: 'Light bends round the edges of the slit because each part of the opening sends wavelets into the geometrical shadow. Diffraction redistributes energy just as interference does: darker in some places, brighter in others, none lost. The pattern seen in Young’s experiment is really the two-slit fringes inside each slit’s diffraction pattern.',
      },
      { type: 'exam', md: 'Quote the minima as $a\\sin\\theta = n\\lambda$, $n = \\pm1, \\pm2, \\dots$ (θ ≈ nλ/a for small angles), with a sketch of intensity against θ showing the tall central peak and the fading secondary maxima.' },
    ],
  },
  {
    conceptId: 'central-maximum',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.ydse`, mode: 'single' },
      {
        type: 'text',
        md: 'The central maximum runs from the first minimum on one side ($\\theta = -\\lambda/a$) to the first on the other ($+\\lambda/a$). So it spans an angle $2\\lambda/a$, **twice** the angle of each secondary maximum.\n- A **narrower** slit gives a **wider** central maximum.\n- A **longer** wavelength (red) gives a wider one than a shorter one (blue).\n- A farther screen makes it wider on the screen, though its angle is the same.',
      },
      {
        type: 'example',
        title: 'A laser through a calliper gap',
        md: 'Close the jaws of a vernier calliper to a gap of about $0.1\\,\\text{mm}$ and shine a laser pointer through it onto a wall 3 m away (never into anyone’s eyes). The wall shows a bright central patch a few centimetres across, with fainter patches either side. Close the jaws further and the central patch stretches out; at the same gap a green pointer gives a narrower patch than a red one.',
      },
      {
        type: 'why',
        md: 'Everything in the pattern scales with $\\lambda/a$. When the slit is much wider than the wavelength the spread $\\lambda/a$ is tiny and light seems to go straight: that is the limit in which ray optics works.',
      },
      { type: 'exam', md: 'CBSE treats the width of the central maximum **qualitatively**: say it is twice as wide as each secondary maximum, and how it changes with a and λ. Entrance problems use the width $2\\lambda D/a$ on a screen a distance D away.' },
    ],
  },
  {
    conceptId: 'polarisation',
    blocks: [
      {
        type: 'text',
        md: '**Entrance only: not in the CBSE 2026-27 theory syllabus.** In a transverse wave the vibration is at right angles to the direction of travel. If it always lies along one line the wave is **linearly (plane) polarised**; if its direction changes at random it is **unpolarised**. Light is transverse: its electric field is perpendicular to its direction of travel.',
      },
      {
        type: 'steps',
        title: 'Light through polaroids',
        steps: [
          { title: 'One polaroid', md: 'Passes the component of E along its pass-axis: unpolarised light comes out polarised, with **half** the intensity, whichever way the polaroid is turned.' },
          { title: 'A second polaroid', md: 'At angle θ to the first it passes $E\\cos\\theta$, so the intensity is $I = I_0\\cos^2\\theta$ (Malus’s law), $I_0$ being the intensity after the first.' },
          { title: 'Crossed', md: 'At θ = 90° nothing gets through; turning the second polaroid through a full turn gives two maxima and two minima.' },
        ],
      },
      {
        type: 'example',
        title: 'A polaroid between crossed polaroids',
        md: 'Unpolarised light of intensity $64\\,\\text{W m}^{-2}$ meets crossed polaroids with a third between them at $30^\\circ$ to the first. After the first: $32$. After the middle one: $32\\cos^2 30^\\circ = 24$. After the last, at $60^\\circ$ to the middle: $24\\cos^2 60^\\circ = 6\\,\\text{W m}^{-2}$.',
      },
      check(4, 'polarisation', {
        prompt: 'A single polaroid is turned slowly in a beam of unpolarised light. What happens to the light it passes?',
        options: [
          { id: 'a', text: 'It stays at half the incident intensity' },
          { id: 'b', text: 'It goes from full to zero and back each half-turn' },
          { id: 'c', text: 'It stays at the full incident intensity' },
          { id: 'd', text: 'It is zero at every angle' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Unpolarised light has no preferred direction of vibration.'],
        working: [{ title: 'Average', text: 'All directions of E are equally present, so every setting passes the same share, the average of cos², which is ½.' }],
        explanation: 'A change on turning needs light that is already polarised.',
        errors: [
          { value: 'b', mistake: 'Applied Malus’s law to unpolarised light', why: 'cos²θ needs a definite direction of polarisation to measure θ from.', misconceptionId: 'rotation-changes-unpolarised', key: true },
          { value: 'c', mistake: 'Forgot the polaroid absorbs anything', why: 'The component across the pass-axis is absorbed.', misconceptionId: 'malus-forgot-half' },
          { value: 'd', mistake: 'Thought a polaroid blocks unpolarised light', why: 'It passes the component along its axis.', misconceptionId: 'crossed-always-dark' },
        ],
      }, ['jee-main', 'jee-adv', 'neet']),
      { type: 'exam', md: 'Entrance problems chain the steps: ½ at the first polaroid, then cos² of the angle between each pair of neighbouring axes. Longitudinal waves such as sound in air cannot be polarised, so polarisation shows that light is transverse.' },
    ],
  },
  {
    conceptId: 'brewster',
    blocks: [
      {
        type: 'text',
        md: '**Entrance only (JEE Main, NEET): not in the 2026-27 reprint.** Unpolarised light reflected from glass or water is partly polarised. At one angle of incidence, **Brewster’s angle** $i_B$, the reflected light is completely polarised, vibrating parallel to the surface: $$\\tan i_B = n$$ for light arriving from air onto a medium of index n.',
      },
      {
        type: 'example',
        title: 'Brewster’s angle for a plastic of index 1.73',
        md: '$\\tan i_B = 1.73$ gives $i_B \\approx 60^\\circ$. The refracted ray is then at $r = 90^\\circ - 60^\\circ = 30^\\circ$, and indeed $\\sin 60^\\circ / \\sin 30^\\circ = 1.73$.',
      },
      {
        type: 'why',
        md: 'At $i_B$ the reflected and refracted rays are at right angles: $i_B + r = 90^\\circ$. Put $\\sin r = \\cos i_B$ into Snell’s law, $\\sin i_B = n\\sin r$, and $\\tan i_B = n$ follows. Polaroid sunglasses use this: glare off a road or a lake is mostly polarised parallel to the surface, and their pass-axis is set across it.',
      },
      { type: 'exam', md: 'Two facts score: $\\tan i_B = n$ and $i_B + r = 90^\\circ$. Combine with $v = c/n$ when a question asks for the speed of light in the medium.' },
    ],
  },
];
