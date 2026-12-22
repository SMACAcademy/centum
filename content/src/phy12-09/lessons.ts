import type { ChapterPack, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/** Lessons for XII-9: 3–6 teaching blocks per concept, each with an exam note. Original wording (ADR 0005). */

const check = (n: number, conceptId: string, q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>): { type: 'check'; question: McqQuestion } => ({
  type: 'check',
  question: { id: `chk:${CH}:${String(n).padStart(2, '0')}`, templateId: null, chapterId: CH, conceptId, kind: 'mcq', difficulty: 'easy', learningStage: 'foundation', exams: ['cbse12', 'jee-main', 'neet'], marks: 1, ...q },
});

const LAB = `${CH}.lab.mirrors-lenses`;
const CARTESIAN = 'Use the Cartesian sign convention.';

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'mirrors',
    blocks: [
      {
        type: 'text',
        md: 'At every point of a mirror, flat or curved, the angle of reflection equals the angle of incidence, and the incident ray, the reflected ray and the normal lie in one plane. For a **spherical** mirror the normal at a point is the radius through it, the line from the centre of curvature C.\n\nThe **pole** P is the middle of the mirror; the **principal axis** joins P and C. Rays close to the axis and at small angles to it are **paraxial**: only for them does a spherical mirror form a sharp image.',
      },
      {
        type: 'steps',
        title: 'The Cartesian sign convention',
        steps: [
          { title: 'Origin', md: 'Measure every distance from the pole of the mirror (or the optical centre of a lens), along the principal axis.' },
          { title: 'Direction', md: 'Distances in the direction of the incident light are positive; distances against it are negative. With light drawn going left to right, a real object has $u < 0$.' },
          { title: 'Heights', md: 'Heights above the axis are positive; heights below it are negative.' },
          { title: 'Mirrors', md: 'The focus of a concave mirror is in front of it, against the light: $f < 0$. A convex mirror has its focus behind: $f > 0$.' },
        ],
      },
      {
        type: 'why',
        md: 'A ray parallel to the axis meets the mirror at M, at a small angle θ to the normal CM. It reflects at θ on the other side, so it crosses the axis at F with $\\angle MFP = 2\\theta$. For small angles $\\tan\\theta \\approx \\theta$, which gives $FP = CP/2$: $$f = \\dfrac{R}{2}$$',
      },
      { type: 'lab', labId: LAB, mode: 'mirrors' },
      check(1, 'mirrors', {
        prompt: 'A round sticker is stuck over the middle of a large concave mirror, leaving a ring of mirror round it. What happens to the real image of a distant street lamp formed by the mirror?',
        options: [
          { id: 'a', text: 'The whole image still forms, but it is dimmer' },
          { id: 'b', text: 'The image forms with a dark hole in its middle' },
          { id: 'c', text: 'Only the edges of the image form' },
          { id: 'd', text: 'No image forms at all' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Every point of the uncovered ring still receives rays from every point of the lamp.'],
        working: [{ title: 'Rays', text: 'Each point of the lamp sends rays to the whole uncovered ring, and they still meet at its image point. Fewer rays arrive, so the image is fainter.' }],
        explanation: 'Covering part of a mirror reduces the light, not the picture.',
        errors: [{ value: 'b', mistake: 'Thought each part of the mirror makes one part of the image', why: 'Every part of the mirror forms the whole image.', misconceptionId: 'half-mirror-half-image', key: true }],
      }),
      { type: 'exam', md: 'Start every mirror answer by writing the convention and the signed values: “Cartesian sign convention: $u = -30$ cm, $f = -15$ cm.” For f, write $f = R/2$ and give its sign from where the centre of curvature is.' },
    ],
  },
  {
    conceptId: 'mirror-equation',
    blocks: [
      {
        type: 'text',
        md: 'For any spherical mirror, with every distance signed: $$\\dfrac{1}{v} + \\dfrac{1}{u} = \\dfrac{1}{f}, \\qquad m = \\dfrac{h\'}{h} = -\\dfrac{v}{u}$$ A negative $v$ means the image is in front of the mirror, where the light really goes: a **real** image. A negative $m$ means **inverted**.',
      },
      {
        type: 'storyboard',
        id: 'sb-mirror-equation',
        title: 'The mirror equation from similar triangles',
        steps: [
          { md: 'Draw a concave mirror with an object AB beyond C and its real image A′B′. Take the ray from A parallel to the axis (it reflects through F) and the ray from A to the pole P (it reflects at an equal angle).', changed: ['ray diagram'], marks: 1 },
          { md: 'The triangles A′B′F and MPF are similar (MP is nearly straight for paraxial rays, and MP = AB): $\\dfrac{B\'A\'}{BA} = \\dfrac{B\'F}{FP}$.', changed: ['first ratio'], marks: 0.5 },
          { md: 'The triangles A′B′P and ABP are similar (equal angles at P): $\\dfrac{B\'A\'}{BA} = \\dfrac{B\'P}{BP}$.', changed: ['second ratio'], marks: 0.5 },
          { md: 'Equate, with $B\'F = B\'P - FP$: $\\dfrac{B\'P - FP}{FP} = \\dfrac{B\'P}{BP}$.', changed: ['magnitudes'], marks: 0.5 },
          { md: 'Apply the convention: $B\'P = -v$, $FP = -f$, $BP = -u$. Then $\\dfrac{-v + f}{-f} = \\dfrac{-v}{-u}$, so $\\dfrac{v}{f} - 1 = \\dfrac{v}{u}$.', changed: ['signs'], marks: 0.5 },
          { md: 'Divide by $v$: $$\\dfrac{1}{v} + \\dfrac{1}{u} = \\dfrac{1}{f}$$ The second pair of triangles also gives $\\dfrac{-h\'}{h} = \\dfrac{-v}{-u}$, so $m = -\\dfrac{v}{u}$.', changed: ['mirror equation', 'm'], marks: 1 },
        ],
      },
      {
        type: 'table',
        caption: 'Images formed by a concave mirror (object distance compared with f and R = 2f)',
        head: ['Object', 'Image', 'Nature'],
        rows: [
          ['Far away (at infinity)', 'At F', 'Real, inverted, point-sized'],
          ['Beyond C', 'Between F and C', 'Real, inverted, diminished'],
          ['At C', 'At C', 'Real, inverted, same size'],
          ['Between C and F', 'Beyond C', 'Real, inverted, magnified'],
          ['At F', 'At infinity', 'Real, inverted, very large'],
          ['Between F and P', 'Behind the mirror', 'Virtual, erect, magnified'],
        ],
      },
      {
        type: 'example',
        title: 'A shaving mirror',
        md: 'A face is 12 cm from a concave mirror of focal length 20 cm. ' + CARTESIAN + ' $u = -12$ cm, $f = -20$ cm: $$\\dfrac{1}{v} = \\dfrac{1}{-20} - \\dfrac{1}{-12} = \\dfrac{-3 + 5}{60} = \\dfrac{1}{30}$$ so $v = +30$ cm, behind the mirror, and $m = -\\dfrac{30}{-12} = +2.5$: virtual, erect and two and a half times as large.',
      },
      {
        type: 'why',
        md: 'A convex mirror always has $f > 0$ and a real object $u < 0$, so $\\dfrac{1}{v} = \\dfrac{1}{f} - \\dfrac{1}{u} = \\dfrac{1}{f} + \\dfrac{1}{|u|}$ is positive and larger than $\\dfrac{1}{f}$: $v$ is positive and smaller than $f$. The image is always virtual, erect, diminished and between P and F. That wide, small view is why vehicles carry convex side mirrors.',
      },
      { type: 'exam', md: 'Numericals earn ½ for the formula, ½ for the signed substitution and ½–1 for v (or m) with its sign, unit and nature. The derivation needs the labelled ray diagram (1 mark) before the triangles.' },
    ],
  },
  {
    conceptId: 'refraction',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.mirrors-lenses`, mode: 'interface' },
      {
        type: 'text',
        md: '**Snell’s law:** the incident ray, the refracted ray and the normal lie in one plane, and $$\\dfrac{\\sin i}{\\sin r} = n_{21}$$ the refractive index of medium 2 with respect to medium 1. It depends on the pair of media and on the colour of the light, not on the angle. Also $n_{12} = 1/n_{21}$, and for a medium against vacuum $n = c/v$.',
      },
      {
        type: 'table',
        caption: 'Which way the ray bends',
        head: ['Going', 'Compared with i', 'Example'],
        rows: [
          ['Into an optically denser medium ($n_{21} > 1$)', 'r < i: towards the normal', 'Air into glass'],
          ['Into an optically rarer medium ($n_{21} < 1$)', 'r > i: away from the normal', 'Water into air'],
          ['Along the normal', 'r = i = 0: no bending', 'Any pair'],
        ],
      },
      {
        type: 'why',
        md: 'Optical density is about the speed of light, not about mass. Kerosene floats on water, so it is less dense in mass, yet light is slower in kerosene, so it is optically denser.\n\nA **parallel-sided slab** turns the ray back to its first direction at the second face, so the ray comes out parallel to the incident ray but shifted sideways (lateral shift).',
      },
      {
        type: 'example',
        title: 'How deep is the bucket?',
        md: 'A coin lies at the bottom of a bucket of water 40 cm deep, with $n = 1.33$. Seen from straight above, rays from the coin bend away from the normal as they leave the water, so the coin seems to be at $$d\' = \\dfrac{d}{n} = \\dfrac{40}{1.33} \\approx 30\\,\\text{cm}$$ about 10 cm higher than it is.',
      },
      { type: 'exam', md: 'State both laws of refraction in full. For apparent depth say “viewed near the normal”, and remember the rise is $d(1 - 1/n)$, which does not depend on where a slab is placed.' },
    ],
  },
  {
    conceptId: 'tir',
    blocks: [
      {
        type: 'text',
        md: 'When light goes from a denser to a rarer medium it bends away from the normal. As $i$ grows, $r$ reaches 90° at the **critical angle** $C$; beyond it there is no refracted ray at all and all the light is reflected: **total internal reflection**. For light leaving a medium of index $n$ into air, $$\\sin C = \\dfrac{1}{n}$$',
      },
      {
        type: 'table',
        caption: 'Critical angles with air',
        head: ['Medium', 'n', 'C'],
        rows: [
          ['Water', '1.33', 'about 49°'],
          ['Glass (typical)', '1.5', 'about 42°'],
          ['Crown glass', '1.52', 'about 41°'],
          ['Dense flint glass', '1.62', 'about 38°'],
          ['Diamond', '2.42', 'about 24°'],
        ],
      },
      {
        type: 'why',
        md: 'Ordinary reflection always lets some light through; total internal reflection sends back all of it. That is why:\n- a right-angled glass prism (C below 45°) can turn light through 90° or 180°, or invert an image without changing its size;\n- an **optical fibre** carries light for kilometres: its core is denser than its cladding, so light meeting the wall beyond C is reflected again and again, even round bends;\n- a cut diamond sparkles, trapping light by many internal reflections.',
      },
      { type: 'lab', labId: LAB, mode: 'interface' },
      check(2, 'tir', {
        prompt: 'In an optical fibre, how do the refractive indices of the core and the cladding compare?',
        options: [
          { id: 'a', text: 'The core has the larger refractive index' },
          { id: 'b', text: 'The cladding has the larger refractive index' },
          { id: 'c', text: 'They are equal' },
          { id: 'd', text: 'It does not matter' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Total internal reflection needs light going from a denser to a rarer medium.'],
        working: [{ title: 'Condition', text: 'Light in the core must meet a rarer medium at the wall to be totally reflected, so the core is optically denser.' }],
        explanation: 'A denser core and a rarer cladding keep the light inside by total internal reflection.',
        errors: [{ value: 'b', mistake: 'Put the denser medium outside', why: 'Total internal reflection happens only going from denser to rarer.', misconceptionId: 'fibre-cladding-denser', key: true }],
      }),
      { type: 'exam', md: 'Give both conditions for total internal reflection: light going from a denser to a rarer medium, and an angle of incidence greater than the critical angle. Draw a fibre with the ray zig-zagging along the core and label core, cladding and the angle at the wall.' },
    ],
  },
  {
    conceptId: 'spherical-surface',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.mirrors-lenses`, mode: 'interface' },
      {
        type: 'text',
        md: 'A single curved boundary between media $n_1$ (where the light comes from) and $n_2$ also forms images. For paraxial rays from an axial point: $$\\dfrac{n_2}{v} - \\dfrac{n_1}{u} = \\dfrac{n_2 - n_1}{R}$$ $R$ is positive when the centre of curvature is on the side the light goes to.',
      },
      {
        type: 'storyboard',
        id: 'sb-refraction-surface',
        title: 'Refraction at a convex spherical surface',
        steps: [
          { md: 'An axial object O in medium $n_1$ sends a ray to N on a convex surface with centre C in medium $n_2$; it refracts to meet the axis at the image I. Drop NM perpendicular to the axis.', changed: ['figure'], marks: 0.5 },
          { md: 'For small angles: $\\angle NOM \\approx \\dfrac{MN}{OM}$, $\\angle NCM \\approx \\dfrac{MN}{MC}$, $\\angle NIM \\approx \\dfrac{MN}{MI}$.', changed: ['angles'], marks: 0.5 },
          { md: 'In triangle NOC, $i$ is an exterior angle: $i = \\dfrac{MN}{OM} + \\dfrac{MN}{MC}$. In triangle NCI: $r = \\dfrac{MN}{MC} - \\dfrac{MN}{MI}$.', changed: ['i', 'r'], marks: 0.5 },
          { md: 'Snell’s law for small angles: $n_1 i = n_2 r$, so $\\dfrac{n_1}{OM} + \\dfrac{n_2}{MI} = \\dfrac{n_2 - n_1}{MC}$.', changed: ['magnitudes'], marks: 0.5 },
          { md: 'Apply the convention: $OM = -u$, $MI = +v$, $MC = +R$: $$\\dfrac{n_2}{v} - \\dfrac{n_1}{u} = \\dfrac{n_2 - n_1}{R}$$', changed: ['signed result'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'A glass bead',
        md: 'A lamp in air is 30 cm from a convex glass surface ($n = 1.5$) of radius 10 cm. ' + CARTESIAN + ' $$\\dfrac{1.5}{v} = \\dfrac{0.5}{10} + \\dfrac{1}{-30} = \\dfrac{1}{60}$$ so $v = +90$ cm: a real image inside the glass.',
      },
      { type: 'exam', md: 'The derivation (3 marks) needs a labelled figure with O, N, M, C and I, the three small-angle relations, Snell’s law $n_1 i = n_2 r$, and the signs $OM = -u$, $MI = +v$, $MC = +R$ at the end.' },
    ],
  },
  {
    conceptId: 'thin-lens',
    blocks: [
      {
        type: 'text',
        md: 'For a thin lens, with all distances from the optical centre O: $$\\dfrac{1}{v} - \\dfrac{1}{u} = \\dfrac{1}{f}, \\qquad m = \\dfrac{h\'}{h} = \\dfrac{v}{u}$$ A convex lens has $f > 0$, a concave lens $f < 0$. A positive $v$ means a real image on the far side; positive $m$ means erect.',
      },
      {
        type: 'steps',
        title: 'Three rays for a lens diagram',
        steps: [
          { title: 'Parallel ray', md: 'A ray parallel to the axis leaves through the second focus F₂ (convex lens), or as if it came from the first focus F₁ (concave lens).' },
          { title: 'Central ray', md: 'A ray through the optical centre O goes on without turning.' },
          { title: 'Focal ray', md: 'A ray through F₁ of a convex lens (or heading for F₂ of a concave lens) leaves parallel to the axis.' },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'lenses' },
      {
        type: 'example',
        title: 'A projector lens',
        md: 'A slide is 16 cm in front of a convex lens of focal length 15 cm. ' + CARTESIAN + ' $$\\dfrac{1}{v} = \\dfrac{1}{15} + \\dfrac{1}{-16} = \\dfrac{1}{240}$$ so $v = +240$ cm and $m = \\dfrac{240}{-16} = -15$: a real picture on the wall, fifteen times as large and upside down, which is why slides go in inverted.',
      },
      {
        type: 'why',
        md: 'A real image does not need a screen: the rays really cross there and spread out again. A screen only scatters some of them towards your eye. In a laser show the images hang in the air.',
      },
      { type: 'exam', md: 'Ray diagrams carry 1–1½ marks: arrows on every ray, the image drawn dashed if virtual, F₁, F₂ and O labelled. In numericals write the convention, the signed u and f, the formula, and v with its sign and nature.' },
    ],
  },
  {
    conceptId: 'lens-maker',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.mirrors-lenses`, mode: 'lenses' },
      {
        type: 'text',
        md: 'A thin lens of index $n_2$ in a medium of index $n_1$, with faces of radii $R_1$ (the face the light meets first) and $R_2$: $$\\dfrac{1}{f} = \\left(\\dfrac{n_2}{n_1} - 1\\right)\\left(\\dfrac{1}{R_1} - \\dfrac{1}{R_2}\\right)$$ In air this is $(n - 1)(1/R_1 - 1/R_2)$. For a biconvex lens $R_1 > 0$ and $R_2 < 0$; for a biconcave lens the other way round, which makes $f < 0$.',
      },
      {
        type: 'storyboard',
        id: 'sb-lens-maker',
        title: 'The lens maker’s formula from two refracting surfaces',
        steps: [
          { md: 'A thin biconvex lens of index $n_2$ sits in a medium $n_1$. The first face ABC (centre $C_1$) forms an image $I_1$ of the object O; the second face ADC (centre $C_2$) takes $I_1$ as its object and forms the final image I. Draw the labelled figure.', changed: ['figure'], marks: 0.5 },
          { md: 'First face, from $n_1$ into $n_2$: $$\\dfrac{n_1}{OB} + \\dfrac{n_2}{BI_1} = \\dfrac{n_2 - n_1}{BC_1}$$', changed: ['first surface'], marks: 0.5 },
          { md: 'Second face, from $n_2$ back into $n_1$, with $I_1$ as a virtual object: $$-\\dfrac{n_2}{DI_1} + \\dfrac{n_1}{DI} = \\dfrac{n_2 - n_1}{DC_2}$$', changed: ['second surface'], marks: 0.5 },
          { md: 'The lens is thin, so $BI_1 = DI_1$. Adding the two equations cancels the $n_2$ terms: $$\\dfrac{n_1}{OB} + \\dfrac{n_1}{DI} = (n_2 - n_1)\\left(\\dfrac{1}{BC_1} + \\dfrac{1}{DC_2}\\right)$$', changed: ['sum'], marks: 1 },
          { md: 'An object at infinity ($OB \\to \\infty$) has its image at the focus, $DI = f$: $$\\dfrac{n_1}{f} = (n_2 - n_1)\\left(\\dfrac{1}{BC_1} + \\dfrac{1}{DC_2}\\right)$$', changed: ['focus'], marks: 0.5 },
          { md: 'Apply the convention: $BC_1 = +R_1$ and $DC_2 = -R_2$. So $$\\dfrac{1}{f} = \\left(\\dfrac{n_2}{n_1} - 1\\right)\\left(\\dfrac{1}{R_1} - \\dfrac{1}{R_2}\\right)$$ This is the lens maker’s formula; with $OB = -u$ and $DI = v$ the same sum gives the lens formula $\\dfrac{1}{v} - \\dfrac{1}{u} = \\dfrac{1}{f}$.', changed: ['lens maker’s formula'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Grinding a reading lens',
        md: 'An equiconvex lens of glass ($n = 1.5$) needs a focal length of 25 cm. With $R_1 = R$ and $R_2 = -R$: $\\dfrac{1}{25} = 0.5\\times\\dfrac{2}{R}$, so $R = 25$ cm. For $n = 1.5$ an equiconvex lens has $f = R$.',
      },
      {
        type: 'why',
        md: 'Put a glass lens in a liquid and $n_2/n_1$ falls towards 1, so the lens weakens. In a liquid of the same index it vanishes: $1/f = 0$. In a liquid denser than the glass, $n_2/n_1 < 1$ and a convex lens **diverges** light.',
      },
      check(3, 'lens-maker', {
        prompt: 'A convex glass lens (n = 1.5) is dipped in a transparent oil whose refractive index is 1.6. How does it now behave?',
        options: [
          { id: 'a', text: 'As a diverging lens' },
          { id: 'b', text: 'As a converging lens of shorter focal length' },
          { id: 'c', text: 'As a converging lens of the same focal length' },
          { id: 'd', text: 'As a flat sheet of glass' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Look at the sign of n_glass/n_oil − 1.'],
        working: [{ title: 'Sign', text: '$\\dfrac{1.5}{1.6} - 1 < 0$, so $1/f$ changes sign: the lens diverges.' }],
        explanation: 'Whether a lens converges depends on the medium around it as well as on its shape.',
        errors: [{ value: 'b', mistake: 'Kept the lens converging', why: 'With the oil denser than the glass, n₂/n₁ − 1 is negative.', misconceptionId: 'lens-always-converging', key: true }],
      }),
      { type: 'exam', md: 'The derivation (3 marks) earns ½ for the figure, ½ for each surface equation, 1 for adding them with $BI_1 = DI_1$, and the rest for the signs $R_1$, $-R_2$ and the final form. Say which face is $R_1$.' },
    ],
  },
  {
    conceptId: 'power-combination',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.mirrors-lenses`, mode: 'lenses' },
      {
        type: 'text',
        md: 'The **power** of a lens measures how strongly it converges or diverges light: $$P = \\dfrac{1}{f}$$ with $f$ in metres; the unit is the dioptre, $1\\,\\text{D} = 1\\,\\text{m}^{-1}$. Converging lenses have $P > 0$, diverging lenses $P < 0$.',
      },
      {
        type: 'steps',
        title: 'Thin lenses in contact',
        steps: [
          { title: 'First lens', md: '$\\dfrac{1}{v_1} - \\dfrac{1}{u} = \\dfrac{1}{f_1}$' },
          { title: 'Second lens', md: 'Its object is the first image: $\\dfrac{1}{v} - \\dfrac{1}{v_1} = \\dfrac{1}{f_2}$' },
          { title: 'Add', md: '$\\dfrac{1}{v} - \\dfrac{1}{u} = \\dfrac{1}{f_1} + \\dfrac{1}{f_2}$, so the pair is one lens with $\\dfrac{1}{f} = \\dfrac{1}{f_1} + \\dfrac{1}{f_2}$, $P = P_1 + P_2$' },
          { title: 'Magnification', md: 'The image of one is the object of the next, so $m = m_1 m_2$.' },
        ],
      },
      {
        type: 'example',
        title: 'Spectacles from two lenses',
        md: 'A +6 D lens against a −2 D lens acts as one lens of $P = +4$ D, focal length $f = 1/4$ m $= 25$ cm, converging.',
      },
      {
        type: 'why',
        md: 'Combinations let a designer get a power no single lens offers and correct defects: camera and microscope lenses are stacks of thin lenses.',
      },
      { type: 'exam', md: 'Convert f to metres before $P = 1/f$; keep each sign. In a combination question show $P = P_1 + P_2$ (or $1/f$) as a line of working, then f with its sign and the nature of the pair.' },
    ],
  },
  {
    conceptId: 'prism',
    blocks: [
      {
        type: 'text',
        md: 'A ray through a prism of angle A refracts at both faces, each time bending towards the base. With $r_1$ and $r_2$ the angles inside: $$r_1 + r_2 = A, \\qquad \\delta = i + e - A$$ The deviation first falls and then rises as $i$ grows; at its least value $D_m$ the ray passes symmetrically.',
      },
      {
        type: 'storyboard',
        id: 'sb-prism-minimum',
        title: 'Refractive index from the minimum deviation',
        steps: [
          { md: 'Draw the ray PQRS through the prism ABC, with the normals at Q and R meeting at N. In the quadrilateral AQNR the angles at Q and R are right angles, so $\\angle A + \\angle QNR = 180°$.', changed: ['figure'], marks: 0.5 },
          { md: 'In triangle QNR, $r_1 + r_2 + \\angle QNR = 180°$. Comparing: $r_1 + r_2 = A$.', changed: ['r₁ + r₂'], marks: 0.5 },
          { md: 'The deviation is the sum of the turns at the faces: $\\delta = (i - r_1) + (e - r_2) = i + e - A$.', changed: ['δ'], marks: 0.5 },
          { md: 'At minimum deviation $i = e$, so $r_1 = r_2 = r$: then $2r = A$, $r = \\dfrac{A}{2}$, and $D_m = 2i - A$, $i = \\dfrac{A + D_m}{2}$.', changed: ['symmetric ray'], marks: 0.5 },
          { md: 'Snell’s law at the first face: $$n = \\dfrac{\\sin i}{\\sin r} = \\dfrac{\\sin\\frac{A + D_m}{2}}{\\sin\\frac{A}{2}}$$ For a thin prism the sines become angles: $D_m = (n - 1)A$.', changed: ['n'], marks: 1 },
        ],
      },
      { type: 'lab', labId: LAB, mode: 'prism' },
      {
        type: 'why',
        md: 'Every deviation except $D_m$ comes from two angles of incidence, because the path can be reversed: swapping $i$ and $e$ gives the same $\\delta$. Glass has a slightly larger index for violet than for red, so a prism splits white light into colours (dispersion).',
      },
      { type: 'exam', md: 'Sketch the δ–i graph: a U-shaped curve with its lowest point at $D_m$. For the formula derivation show $r_1 + r_2 = A$ from the quadrilateral, $\\delta = i + e - A$, then the symmetric case.' },
    ],
  },
  {
    conceptId: 'microscope',
    blocks: [
      {
        type: 'text',
        md: 'A **simple microscope** is a convex lens of short focal length held close to the eye, with the object at or inside F. With the image at the near point $D = 25$ cm: $$m = 1 + \\dfrac{D}{f}$$ With the image at infinity (relaxed eye) the angular magnification is $$m = \\dfrac{D}{f}$$',
      },
      {
        type: 'text',
        md: 'A **compound microscope** has two convex lenses. The **objective**, near the object, forms a real, inverted, magnified image near the focus of the **eyepiece**, which magnifies it again like a simple microscope. With the tube length $L$ (between the objective’s second focus and the eyepiece’s first) and the final image at infinity: $$m = m_o m_e = \\dfrac{L}{f_o}\\cdot\\dfrac{D}{f_e}$$',
      },
      { type: 'lab', labId: LAB, mode: 'instruments' },
      {
        type: 'example',
        title: 'A school microscope',
        md: 'An objective of 0.5 cm and an eyepiece of 2.5 cm, with $L = 16$ cm, in normal adjustment: $m = \\dfrac{16}{0.5}\\times\\dfrac{25}{2.5} = 32\\times10 = 320$. The final image is inverted.',
      },
      {
        type: 'why',
        md: 'A magnifier gives the image the same angle as the object has at the lens; it helps because it lets you hold the object far closer than 25 cm and still see it sharply. Very short focal lengths are hard to make without aberrations, so a single lens stops at about 9×: the compound microscope multiplies two magnifications.',
      },
      { type: 'exam', md: 'The ray diagram of a compound microscope (2 marks) shows the object just beyond $F_o$, the real inverted first image at $F_e$ (normal adjustment) or just inside it (final image at the near point), and the final image. Write $m = m_o m_e$ and state where the final image is (near point or infinity).' },
    ],
  },
  {
    conceptId: 'telescope',
    blocks: [
      {
        type: 'text',
        md: 'An **astronomical (refracting) telescope** has an objective of long focal length and large aperture and an eyepiece of short focal length. The objective forms a real image of a distant object at its focus; the eyepiece magnifies it. In **normal adjustment** (final image at infinity): $$m = \\dfrac{\\beta}{\\alpha} = \\dfrac{f_o}{f_e}, \\qquad L = f_o + f_e$$ The final image is inverted.\n\nIf the eyepiece is moved in a little so that the final image is at the near point $D$, the eyepiece works as a magnifier with its image at $D$, and $$m = \\dfrac{f_o}{f_e}\\left(1 + \\dfrac{f_e}{D}\\right)$$ slightly more, at the cost of a strained eye.',
      },
      {
        type: 'table',
        caption: 'What the objective decides',
        head: ['Property', 'Depends on', 'So'],
        rows: [
          ['Magnifying power', 'f_o/f_e', 'Long objective, short eyepiece'],
          ['Light-gathering power', 'Area of the objective', 'Fainter stars need a wider objective'],
          ['Resolving power', 'Diameter of the objective', 'Close stars are separated by a wider objective'],
        ],
      },
      {
        type: 'why',
        md: 'Big lenses are heavy, held only by their rims, and give coloured fringes (chromatic aberration). A **reflecting telescope** uses a concave mirror as the objective: a mirror has no chromatic aberration and can be supported over its whole back. In the **Cassegrain** design a small convex secondary mirror sends the light back through a hole in the primary, giving a long focal length in a short tube.',
      },
      { type: 'lab', labId: LAB, mode: 'instruments' },
      { type: 'exam', md: 'Draw the telescope in normal adjustment (2 marks): parallel rays from the distant object, the image at the common focus, parallel rays leaving the eyepiece, α and β marked. For a reflecting telescope, give two advantages over a refractor.' },
    ],
  },
  {
    conceptId: 'lens-systems',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.mirrors-lenses`, mode: 'instruments' },
      {
        type: 'text',
        md: 'When elements are apart, trace one at a time. The image formed by the first is the object of the second, **measured from the second element**. If the light is still converging when it reaches the second lens, its object is virtual and lies along the light: $u_2 > 0$.',
      },
      {
        type: 'example',
        title: 'Two lenses 10 cm apart',
        md: 'Use the Cartesian sign convention. An object 30 cm in front of a +15 cm lens gives $v_1 = +30$ cm. A −20 cm lens 10 cm beyond sees an object at $u_2 = 30 - 10 = +20$ cm (virtual). Then $\\dfrac{1}{v_2} = \\dfrac{1}{-20} + \\dfrac{1}{20} = 0$: the light leaves parallel, and the final image is at infinity.',
      },
      {
        type: 'why',
        md: 'The **displacement method**: with an object and a screen D apart (D > 4f), a convex lens gives a sharp image at two positions d apart, with u and v swapped between them. Then $f = \\dfrac{D^2 - d^2}{4D}$, and the two image sizes multiply to the square of the object’s.',
      },
      { type: 'exam', md: 'Entrance questions chain elements: write $u_2 = v_1 - d$ (with signs) as a separate line, and check whether the second object is real or virtual before using the formula.' },
    ],
  },
];
