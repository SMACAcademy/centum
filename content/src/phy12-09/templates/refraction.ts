import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { OPTICAL_MEDIA, fact } from '@centum/facts';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, ENTRANCE, NAMES, agrees, agreesTraced, axisCrossing, bisect, mcq, n, near, numeric, readNumbers, refract, show, snellDeg, traceSurfaces } from './kit';

/**
 * Refraction at a plane surface (concept `refraction`) and total internal reflection (concept `tir`). Depths and
 * shifts are checked by tracing a ray through the surfaces with Snell's law; the critical angle by searching for
 * the angle at which Snell's law stops having a solution.
 */

const MEDIA = [OPTICAL_MEDIA.water, OPTICAL_MEDIA.glass, OPTICAL_MEDIA.crownGlass, OPTICAL_MEDIA.denseFlint, OPTICAL_MEDIA.diamond] as const;
const c = fact('c').value;
const cTex = show(c, 1).tex;
const lower = (name: string) => name.toLowerCase();

export const lightSpeed: Template<NumericQuestion> = {
  id: `${CHAPTER}.light-speed`,
  chapterId: CHAPTER,
  conceptId: 'refraction',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const m = rng.pick(MEDIA);
      const v = c / m.n;
      return numeric({
        prompt: `The refractive index of ${lower(m.name)} is ${m.n}. Taking the speed of light in vacuum as $${cTex}$ m s⁻¹, find the speed of light in ${lower(m.name)}.`,
        hints: ['The refractive index of a medium is the speed of light in vacuum over the speed in the medium.'],
        working: [
          { title: 'Formula', text: '$n = \\dfrac{c}{v}$, so $v = \\dfrac{c}{n}$' },
          { title: 'Substitute', text: `$v = \\dfrac{${cTex}}{${m.n}}$` },
          { title: 'Answer', text: `$v = ${show(v, 3).tex}\\,\\text{m s}^{-1}$` },
        ],
        explanation: 'Light is slower in an optically denser medium, so its speed there is c divided by n.',
        exact: v,
        sig: 3,
        unit: 'm/s',
        errors: [{ value: c * m.n, mistake: 'Multiplied c by n', why: 'Light slows down in a medium: v = c/n, smaller than c.', misconceptionId: 'n-speed-inverted' }],
      });
    }
    // Speeds that give the indices real clear plastics have (about 1.33 to 1.56; house rules §16), exact to 3 figures.
    const mant = rng.pick([1.92, 2, 2.2, 2.25]);
    const v = mant * 1e8;
    const index = c / v;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} reads that light travels through a transparent plastic at $${show(v, 3).tex}$ m s⁻¹. Taking the speed of light in vacuum as $${cTex}$ m s⁻¹, find the refractive index of the plastic.`,
      hints: ['The refractive index compares the speed of light in vacuum with the speed in the medium.'],
      working: [
        { title: 'Formula', text: '$n = \\dfrac{c}{v}$' },
        { title: 'Substitute', text: `$n = \\dfrac{${cTex}}{${show(v, 3).tex}}$` },
        { title: 'Answer', text: `$n = ${show(index, 3).tex}$ (no unit)` },
      ],
      explanation: 'A refractive index is a ratio of two speeds, so it has no unit, and it is more than 1 for any material.',
      exact: index,
      sig: 3,
      unit: '1',
      errors: [{ value: v / c, mistake: 'Divided v by c', why: 'n = c/v, which is more than 1 because light is slower in the medium.', misconceptionId: 'n-speed-inverted' }],
    });
  },
  verify: (q) => {
    // Either "n, then c" (find v = c/n) or "v, then c" (find n = c/v): both are the second number over the first.
    const [first, second] = readNumbers(q.prompt);
    return agrees(q, second! / first!);
  },
};

/** The apparent position of a point under a plane surface, viewed from the far side near the normal, by tracing a ray. */
function apparent(depth: number, index: number): number {
  // Light goes up from the object (at x = −depth, in the medium) through the surface at x = 0 into air.
  return -traceSurfaces(-depth, [{ x0: 0, R: Infinity, n1: index, n2: 1 }], depth);
}

const POOLS = [
  { m: OPTICAL_MEDIA.water, what: 'a coin at the bottom of a bucket of water', depths: [20, 26.6, 40, 53.2, 60, 66.5, 80] },
  { m: OPTICAL_MEDIA.glass, what: 'an ink dot under a glass block', depths: [3, 4.5, 6, 7.5, 9, 12, 15] },
  { m: OPTICAL_MEDIA.water, what: 'a pebble on the floor of a clear pond', depths: [1.33, 2.66, 3.99, 5.32] },
] as const;

export const apparentDepth: Template<NumericQuestion> = {
  id: `${CHAPTER}.apparent-depth`,
  chapterId: CHAPTER,
  conceptId: 'refraction',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const mode = rng.pick(['apparent', 'raised', 'index'] as const);
    if (mode === 'index') {
      const [ratio, label, stuff] = rng.pick([
        [4 / 3, 'a layer of clear liquid', 'liquid'],
        [1.5, 'a glass block', 'glass'],
        [1.6, 'a plastic block', 'plastic'],
      ] as const);
      const app = rng.pick([3, 4.5, 6, 7.5, 9, 12, 15]);
      const real = Number((app * ratio).toFixed(2));
      const index = real / app;
      return numeric({
        prompt: `A mark under ${label} ${n(real)} cm thick, looked at from directly above, appears to be only ${n(app)} cm below the top surface. Find the refractive index of the ${stuff}.`,
        hints: ['Viewed near the normal, apparent depth = real depth/n.'],
        working: [
          { title: 'Formula', text: '$n = \\dfrac{\\text{real depth}}{\\text{apparent depth}}$' },
          { title: 'Substitute', text: `$n = \\dfrac{${n(real)}}{${n(app)}}$` },
          { title: 'Answer', text: `$n = ${show(index, 3).tex}$` },
        ],
        explanation: 'Rays from the mark bend away from the normal as they leave into air, so they seem to come from a point nearer the surface.',
        exact: index,
        sig: 3,
        unit: '1',
        errors: [{ value: app / real, mistake: 'Divided the apparent depth by the real depth', why: 'The mark looks raised, so the real depth is the larger: n = real/apparent, more than 1.', misconceptionId: 'apparent-depth-times-n' }],
      });
    }
    const pool = rng.pick(POOLS);
    const d = rng.pick(pool.depths);
    const unit = pool.m === OPTICAL_MEDIA.water && d < 10 ? 'm' : 'cm';
    const app = d / pool.m.n;
    const raised = d - app;
    const want = mode === 'apparent' ? app : raised;
    return numeric({
      prompt: `${rng.pick(NAMES)} looks from directly above at ${pool.what}, ${n(d)} ${unit} below the surface. The refractive index of ${lower(pool.m.name)} is ${pool.m.n}. ${mode === 'apparent' ? 'How far below the surface does it appear to be?' : 'By how much does it appear to be raised?'}`,
      hints: ['Viewed near the normal, apparent depth = real depth/n.', ...(mode === 'raised' ? ['The rise is the real depth minus the apparent depth.'] : [])],
      working: [
        { title: 'Apparent depth', text: `$d' = \\dfrac{d}{n} = \\dfrac{${n(d)}}{${pool.m.n}} = ${show(app, 3).tex}\\,\\text{${unit}}$` },
        ...(mode === 'raised' ? [{ title: 'Rise', text: `$d - d' = ${n(d)} - ${show(app, 3).tex} = ${show(raised, 3).tex}\\,\\text{${unit}}$` }] : []),
        { title: 'Answer', text: `$${show(want, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'Light from the object bends away from the normal as it leaves the denser medium, so it seems to come from a point raised towards the surface by d(1 − 1/n).',
      exact: want,
      sig: 3,
      unit,
      errors:
        mode === 'apparent'
          ? [
              { value: d * pool.m.n, mistake: 'Multiplied the depth by n', why: 'The object looks nearer the surface, so the apparent depth is d/n, smaller than d.', misconceptionId: 'apparent-depth-times-n' },
              { value: raised, mistake: 'Gave the rise instead', why: 'The question asks where the object appears: d/n below the surface.', misconceptionId: 'shift-is-apparent' },
            ]
          : [
              { value: app, mistake: 'Gave the apparent depth instead', why: 'The rise is d − d/n, the difference between the real and apparent depths.', misconceptionId: 'shift-is-apparent' },
              { value: d * (pool.m.n - 1), mistake: 'Used d(n − 1)', why: 'The apparent depth is d/n, so the rise is d(1 − 1/n).', misconceptionId: 'apparent-depth-times-n' },
            ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    if (q.prompt.includes('Find the refractive index')) {
      const [real, app] = nums;
      return agreesTraced(q, real! / app!) && near(apparent(real!, q.exact!), app!, 1e-6);
    }
    const [d, index] = nums;
    const app = apparent(d!, index!);
    return agreesTraced(q, q.prompt.includes('raised') ? d! - app : app);
  },
};

export const slabShift: Template<NumericQuestion> = {
  id: `${CHAPTER}.slab-shift`,
  chapterId: CHAPTER,
  conceptId: 'refraction',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const [m, layer] = rng.pick([
      [OPTICAL_MEDIA.glass, 'a glass block'],
      [OPTICAL_MEDIA.water, 'a layer of water in a clear tray'],
    ] as const);
    // Not a 15 cm glass slab of n = 1.5: that is the reprint's exercise.
    const t = rng.pick(m === OPTICAL_MEDIA.glass ? [3, 4.5, 6, 7.5, 9, 12] : [3, 4.5, 6, 7.5, 9, 12, 15]);
    const shift = t * (1 - 1 / m.n);
    const thing = rng.pick(['a stamp lying on a desk', 'a printed letter on a sheet', 'a small scratch on a tabletop']);
    return numeric({
      prompt: `${rng.pick(NAMES)} views ${thing} from directly above. Then ${layer} ${n(t)} cm thick, of refractive index ${m.n}, is placed over it, the viewer staying put. By how much does the mark now appear to be raised?`,
      hints: ['Only the part of the path inside the layer is shortened in appearance.', 'The rise through a layer of thickness t is t(1 − 1/n), wherever the layer sits.'],
      working: [
        { title: 'Formula', text: '$\\Delta = t\\left(1 - \\dfrac{1}{n}\\right)$' },
        { title: 'Substitute', text: `$\\Delta = ${n(t)}\\left(1 - \\dfrac{1}{${m.n}}\\right)$` },
        { title: 'Answer', text: `$\\Delta = ${show(shift, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: 'The layer makes its own thickness look like t/n, so the mark appears raised by t − t/n. The distance between the layer and the mark does not matter.',
      exact: shift,
      sig: 3,
      unit: 'cm',
      errors: [
        { value: t / m.n, mistake: 'Gave t/n', why: 't/n is how thick the layer looks; the rise is t − t/n.', misconceptionId: 'slab-shift-no-one-minus' },
        { value: t * (m.n - 1), mistake: 'Used t(n − 1)', why: 'The apparent thickness is t/n, so the rise is t(1 − 1/n), not t(n − 1).', misconceptionId: 'apparent-depth-times-n' },
      ],
    });
  },
  verify: (q) => {
    const [t, index] = readNumbers(q.prompt);
    // The mark at x = 0, the layer from x = 2 to 2 + t, the viewer far along +x.
    const ray = refract(refract({ p: [0, 0], d: [1, 1e-6] }, 2, Infinity, 1, index!)!, 2 + t!, Infinity, index!, 1)!;
    return agreesTraced(q, axisCrossing(ray));
  },
};

/** The critical angle (degrees) found as the edge of the angles at which Snell's law into air still has a solution. */
const criticalBySearch = (index: number) => bisect((i) => (snellDeg(index, 1, i) === null ? 1 : -1), 0, 90);

export const criticalIndex: Template<NumericQuestion> = {
  id: `${CHAPTER}.critical-index`,
  chapterId: CHAPTER,
  conceptId: 'tir',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const C = rng.pick([30, 45, 60]);
      const s = Math.sin((C * Math.PI) / 180);
      const index = 1 / s;
      const sTex = C === 30 ? '\\tfrac{1}{2}' : C === 45 ? '\\tfrac{1}{\\sqrt{2}}' : '\\tfrac{\\sqrt{3}}{2}';
      return numeric({
        prompt: `The critical angle for light going from a transparent material into air is ${C}°. Find the refractive index of the material.`,
        hints: ['At the critical angle the refracted ray grazes the surface: r = 90°.', 'So n sin C = 1.'],
        working: [
          { title: 'Formula', text: '$n = \\dfrac{1}{\\sin C}$' },
          { title: 'Substitute', text: `$\\sin ${C}^\\circ = ${sTex}$` },
          { title: 'Answer', text: `$n = ${show(index, 3).tex}$` },
        ],
        explanation: 'The smaller the critical angle, the larger the refractive index: diamond, with n about 2.42, has a critical angle of only about 24°.',
        exact: index,
        sig: 3,
        unit: '1',
        errors: [{ value: s, mistake: 'Took n = sin C', why: 'Snell’s law at the critical angle gives n sin C = 1, so n = 1/sin C.', misconceptionId: 'critical-sine-inverted' }],
      });
    }
    const index = rng.pick([1.25, 1.6, 2, 2.5]);
    const s = 1 / index;
    return numeric({
      prompt: `A transparent material has a refractive index of ${index}. What is the sine of its critical angle for light going from the material into air?`,
      hints: ['At the critical angle the refracted ray grazes the surface: r = 90°.'],
      working: [
        { title: 'Formula', text: '$\\sin C = \\dfrac{1}{n}$' },
        { title: 'Substitute', text: `$\\sin C = \\dfrac{1}{${index}}$` },
        { title: 'Answer', text: `$\\sin C = ${show(s, 3).tex}$` },
      ],
      explanation: 'Snell’s law n sin C = 1 × sin 90° gives sin C = 1/n, which is less than 1 only for light leaving a denser medium.',
      exact: s,
      sig: 3,
      unit: '1',
      errors: [{ value: index, mistake: 'Took sin C = n', why: 'A sine cannot exceed 1: sin C = 1/n.', misconceptionId: 'critical-sine-inverted' }],
    });
  },
  verify: (q) => {
    const [x] = readNumbers(q.prompt);
    if (q.prompt.startsWith('The critical angle')) return agrees(q, 1 / Math.sin((x! * Math.PI) / 180)) && near(criticalBySearch(q.exact!), x!, 1e-9);
    return near(q.exact!, Math.sin((criticalBySearch(x!) * Math.PI) / 180), 1e-9) && agreesTraced(q, q.exact!);
  },
};

const SINES: Record<number, string> = { 20: '0.342', 30: '0.500', 35: '0.574', 40: '0.643', 45: '0.707', 50: '0.766', 55: '0.819', 60: '0.866', 70: '0.940' };

export const tirCheck: Template<McqQuestion> = {
  id: `${CHAPTER}.tir-check`,
  chapterId: CHAPTER,
  conceptId: 'tir',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const m = rng.pick(MEDIA);
    const i = rng.pick(Object.keys(SINES).map(Number));
    const product = m.n * Number(SINES[i]);
    if (Math.abs(product - 1) < 0.04) return null;
    const total = product > 1;
    const name = lower(m.name);
    const options = {
      tir: `It is totally reflected back into the ${name}`,
      away: 'It passes into the air, bending away from the normal',
      towards: 'It passes into the air, bending towards the normal',
      straight: 'It passes into the air without bending',
    };
    return mcq(rng, {
      prompt: `A ray of light inside ${name} (refractive index ${m.n}) meets a flat boundary with air at an angle of incidence of ${i}°. Take sin ${i}° = ${SINES[i]}. What happens to the ray?`,
      hints: ['Light can be totally reflected only when it goes from a denser to a rarer medium, beyond the critical angle.', 'Compare n sin i with 1: refraction needs sin r = n sin i ≤ 1.'],
      working: [
        { title: 'Snell’s law', text: `$\\sin r = n\\sin i = ${m.n}\\times${SINES[i]} = ${n(product, 3)}$` },
        { title: 'Decide', text: total ? `$${n(product, 3)} > 1$: no angle r has this sine, so there is no refracted ray. The light is totally reflected.` : `$${n(product, 3)} < 1$: the ray is refracted into the air, at r larger than i.` },
      ],
      explanation: total ? 'The angle of incidence is beyond the critical angle, sin C = 1/n.' : 'The angle of incidence is below the critical angle, so some light escapes, bending away from the normal.',
      correct: total ? options.tir : options.away,
      errors: [
        total
          ? { value: options.away, mistake: 'Expected the light to escape', why: `n sin i = ${n(product, 3)} is more than 1, so Snell’s law has no solution: the light cannot leave.`, misconceptionId: 'tir-never-total', key: true }
          : { value: options.tir, mistake: 'Expected total internal reflection', why: `n sin i = ${n(product, 3)} is less than 1: the angle is below the critical angle, so light is refracted out.`, misconceptionId: 'tir-below-critical', key: true },
        { value: options.towards, mistake: 'Bent the ray the wrong way', why: 'Going from a denser medium into air, the ray bends away from the normal.', misconceptionId: 'tir-bends-towards' },
        { value: options.straight, mistake: 'Did not bend the ray', why: 'Only a ray along the normal goes straight through; this one is at an angle.', misconceptionId: 'tir-bends-towards' },
      ],
    });
  },
  verify: (q) => {
    // "index …, incidence i°. Take sin i° = s": the angle is printed twice.
    const [index, i, , s] = readNumbers(q.prompt);
    const total = snellDeg(index!, 1, i!) === null;
    const chosen = q.options.find((o) => o.id === q.answer)?.text ?? '';
    // The printed sine must be the sine of the printed angle, to its 3 decimals.
    return Math.abs(Math.sin((i! * Math.PI) / 180) - s!) < 5e-4 && (total ? chosen.startsWith('It is totally reflected') : chosen === 'It passes into the air, bending away from the normal');
  },
};

export const lightCircle: Template<NumericQuestion> = {
  id: `${CHAPTER}.light-circle`,
  chapterId: CHAPTER,
  conceptId: 'tir',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const m = rng.pick([OPTICAL_MEDIA.water, OPTICAL_MEDIA.water, OPTICAL_MEDIA.glass]);
    const h = m === OPTICAL_MEDIA.water ? rng.pick([0.6, 0.75, 0.9, 1.2, 1.5, 1.8, 2.4]) : rng.pick([0.05, 0.08, 0.1, 0.12]);
    const where = m === OPTICAL_MEDIA.water ? `the floor of a still pool, ${n(h)} m below the water surface` : `a thick glass block, ${n(h)} m below its flat top face`;
    const area = rng.bool();
    const tanC = 1 / Math.sqrt(m.n * m.n - 1);
    const r = h * tanC;
    const sinC = 1 / m.n;
    const want = area ? Math.PI * r * r : r;
    return numeric({
      prompt: `A small lamp sits on ${where}. The refractive index of ${lower(m.name)} is ${m.n}. Light from the lamp leaves through a bright circle on the surface. Find the ${area ? 'area' : 'radius'} of the circle.`,
      conventions: ['A calculator may be used. Give the answer to 3 significant figures.'],
      hints: ['At the edge of the circle the light meets the surface at the critical angle, sin C = 1/n.', 'The radius is h tan C.'],
      working: [
        { title: 'Critical angle', text: `$\\sin C = \\dfrac{1}{${m.n}}$, so $\\tan C = \\dfrac{1}{\\sqrt{n^2 - 1}} = ${n(tanC, 4)}$` },
        { title: 'Radius', text: `$r = h\\tan C = ${n(h)}\\times${n(tanC, 4)} = ${show(r, 3).tex}\\,\\text{m}$` },
        ...(area ? [{ title: 'Area', text: `$A = \\pi r^2 = ${show(want, 3).tex}\\,\\text{m}^2$` }] : []),
      ],
      explanation: 'Rays meeting the surface beyond the critical angle are totally reflected, so only a cone of half-angle C gets out.',
      exact: want,
      sig: 3,
      unit: area ? 'm²' : 'm',
      errors: [
        { value: area ? Math.PI * (h * sinC) ** 2 : h * sinC, mistake: 'Used h sin C', why: 'In the right triangle with the depth h as one side, the radius is h tan C.', misconceptionId: 'circle-uses-sin' },
        { value: area ? Math.PI * (h / tanC) ** 2 : h / tanC, mistake: 'Used h/tan C', why: 'tan C = r/h, so r = h tan C.', misconceptionId: 'circle-uses-sin' },
        { value: area ? r : Math.PI * r * r, mistake: area ? 'Gave the radius' : 'Gave the area', why: area ? 'The area of a circle is πr².' : 'The question asks for the radius, h tan C.', misconceptionId: 'circle-radius-not-area' },
      ],
    });
  },
  verify: (q) => {
    const [h, index] = readNumbers(q.prompt);
    const r = h! * Math.tan((criticalBySearch(index!) * Math.PI) / 180);
    return agreesTraced(q, q.prompt.includes('area') ? Math.PI * r * r : r);
  },
};

export const refractionTemplates = [lightSpeed, apparentDepth, slabShift] as Template[];
export const tirTemplates = [criticalIndex, tirCheck, lightCircle] as Template[];
