import type { McqQuestion, NumericQuestion, OpticsFigure } from '@centum/content-schema';
import { OPTICAL_MEDIA } from '@centum/facts';
import type { Template } from '@centum/generators';
import { traceThinElement } from '@centum/optics-sim';
import { CARTESIAN, CBSE, CHAPTER, NAMES, agreesTraced, clashes, mcq, n, near, numeric, readNumbers, show, signedConventions, tidy, traceSurfaces, tx } from './kit';

/**
 * One spherical refracting surface (concept `spherical-surface`) and thin lenses (concept `thin-lens`). The surface
 * is checked by tracing a ray through it with Snell's law; lenses by tracing two rays (@centum/optics-sim).
 */

type LensKind = 'convex-lens' | 'concave-lens';
const lensOf = (prompt: string): LensKind => (prompt.includes('concave lens') ? 'concave-lens' : 'convex-lens');
const signedF = (kind: LensKind, F: number) => (kind === 'convex-lens' ? F : -F);
/** The lens formula, used only to generate (verify traces rays). */
const lensV = (u: number, f: number) => 1 / (1 / f + 1 / u);

const FOCALS = [10, 12, 15, 18, 20, 24, 25, 30, 40];
const DISTANCES = [5, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 35, 36, 40, 42, 45, 48, 50, 54, 56, 60, 70, 72, 75, 80, 90];

function nicePairs(kind: LensKind) {
  const out: { a: number; F: number; v: number }[] = [];
  for (const F of FOCALS) {
    for (const a of DISTANCES) {
      if (a === F) continue;
      const v = lensV(-a, signedF(kind, F));
      if (tidy(v) && Math.abs(v) >= 4 && Math.abs(v) <= 300) out.push({ a, F, v });
    }
  }
  return out;
}
const PAIRS: Record<LensKind, ReturnType<typeof nicePairs>> = { 'convex-lens': nicePairs('convex-lens'), 'concave-lens': nicePairs('concave-lens') };
const article = (kind: LensKind) => (kind === 'convex-lens' ? 'a convex' : 'a concave');

/** A lens figure with the object, O, both foci and the given distances; never the image (Review Focus 2). */
function lensFigure(kind: LensKind, a: number, F: number, extra: Partial<Record<'h', string>> = {}, h = 1): OpticsFigure {
  return {
    type: 'optics',
    scene: kind,
    params: { u: -a, f: signedF(kind, F), h, rays: 1 },
    labels: { object: 'AB', O: 'O', F1: 'F₁', F2: 'F₂', u: `${a} cm`, f: `${F} cm`, ...extra },
    ariaSummary: `A ${kind === 'convex-lens' ? 'convex' : 'concave'} lens with optical centre O and foci F₁ and F₂; the object AB stands ${a} cm in front of it, and the focal length is ${F} cm.`,
  };
}

const GLASS = OPTICAL_MEDIA.glass.n;
const SURFACE_RADII = [5, 8, 10, 12, 15, 20, 25, 30];
const SURFACE_PAIRS = SURFACE_RADII.flatMap((R) =>
  DISTANCES.flatMap((d) => {
    const v = GLASS / ((GLASS - 1) / R - 1 / d);
    return tidy(v) && Math.abs(v) >= 4 && Math.abs(v) <= 400 ? [{ R, d, v }] : [];
  }),
);

export const surfaceImage: Template<NumericQuestion> = {
  id: `${CHAPTER}.surface-image`,
  chapterId: CHAPTER,
  conceptId: 'spherical-surface',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const { R, d, v } = rng.pick(SURFACE_PAIRS);
    const u = -d;
    const n1 = 1;
    const n2 = GLASS;
    const where = v > 0 ? `${n(v)} cm inside the glass: real` : `${n(-v)} cm in front of the surface, in the air: virtual`;
    return numeric({
      prompt: `One end of a long glass rod (refractive index ${n2}) is ground into a convex surface of radius of curvature ${R} cm. A point source on the axis in air is ${d} cm from the surface. Find the image distance v, measured from the surface.`,
      conventions: signedConventions(3, 'Give v with its sign'),
      hints: ['The surface bulges towards the incoming light, so its centre of curvature is along the light: R > 0.', 'Use n₂/v − n₁/u = (n₂ − n₁)/R with n₁ = 1 for air.'],
      working: [
        { title: 'Signs', text: `$u = ${n(u)}\\,\\text{cm}$, $R = +${R}\\,\\text{cm}$, $n_1 = ${n1}$, $n_2 = ${n2}$` },
        { title: 'Formula', text: '$\\dfrac{n_2}{v} - \\dfrac{n_1}{u} = \\dfrac{n_2 - n_1}{R}$' },
        { title: 'Substitute', text: `$\\dfrac{${n2}}{v} = \\dfrac{${n(n2 - n1)}}{${R}} + \\dfrac{1}{${tx(u)}}$` },
        { title: 'Answer', text: `$v = ${show(v, 3).tex}\\,\\text{cm}$: the image is ${where}.` },
      ],
      explanation: 'The single surface bends the light by itself; a lens is two such surfaces one after the other.',
      exact: v,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: 1 / ((n2 - n1) / R + n2 / u), mistake: 'Swapped n₁ and n₂', why: 'n₂, the medium the light goes into, goes with v; n₁ goes with u.', misconceptionId: 'surface-n-swapped' },
        { value: n2 / (-(n2 - n1) / R + n1 / u), mistake: 'Took R as negative', why: 'The centre of curvature is inside the glass, along the incident light: R > 0.', misconceptionId: 'surface-r-sign' },
        { value: 1 / ((n2 - n1) / R + n1 / u), mistake: 'Gave the value of n₂/v as 1/v', why: 'The left side is n₂/v; divide n₂ by it to get v.', misconceptionId: 'surface-v-no-n2' },
        { value: n2 / ((n2 - n1) / R - n1 / u), mistake: 'Put u in as a positive number', why: 'The source is in front of the surface, against the incident light: u is negative.', misconceptionId: 'surface-sign-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [n2, R, d] = readNumbers(q.prompt);
    return agreesTraced(q, traceSurfaces(-d!, [{ x0: 0, R: R!, n1: 1, n2: n2! }], R!));
  },
};

const LENS_NATURES = {
  beyond: 'Real, inverted and diminished, between F₂ and 2F₂',
  at2F: 'Real, inverted and the same size, at 2F₂',
  between: 'Real, inverted and magnified, beyond 2F₂',
  inside: 'Virtual, erect and magnified, on the same side as the object',
  concave: 'Virtual, erect and diminished, between F₁ and O',
} as const;

function lensNatureFromTrace(kind: LensKind, a: number, F: number): string {
  const img = traceThinElement({ kind, f: signedF(kind, F), u: -a });
  const size = Math.abs(img.m);
  if (kind === 'concave-lens') return !img.real && img.m > 0 && size < 1 && img.v < 0 && img.v > -F ? LENS_NATURES.concave : '';
  if (!img.real) return img.m > 1 ? LENS_NATURES.inside : '';
  if (Math.abs(size - 1) < 1e-9) return LENS_NATURES.at2F;
  return size < 1 ? LENS_NATURES.beyond : LENS_NATURES.between;
}

export const lensNature: Template<McqQuestion> = {
  id: `${CHAPTER}.lens-nature`,
  chapterId: CHAPTER,
  conceptId: 'thin-lens',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const F = rng.pick([10, 12, 15, 20, 25]);
    const region = rng.pick(['beyond', 'at2F', 'between', 'inside', 'concave'] as const);
    const kind: LensKind = region === 'concave' ? 'concave-lens' : 'convex-lens';
    const a = region === 'beyond' ? rng.pick([3, 4]) * F : region === 'at2F' ? 2 * F : region === 'between' ? 1.5 * F : region === 'inside' ? 0.5 * F : rng.pick([1, 2, 3]) * F;
    const wrong = (key: keyof typeof LENS_NATURES, isKey: boolean, why: string, misconceptionId: string) => ({ value: LENS_NATURES[key], mistake: 'Matched the wrong region of object positions', why, misconceptionId, ...(isKey ? { key: true as const } : {}) });
    const KEY: Record<typeof region, keyof typeof LENS_NATURES> = { beyond: 'between', at2F: 'beyond', between: 'beyond', inside: 'between', concave: 'beyond' };
    const errors =
      region === 'concave'
        ? [
            wrong('beyond', true, 'A concave lens spreads the light out, so the rays never meet beyond it: the image of a real object is always virtual.', 'concave-lens-real'),
            wrong('inside', false, 'The image of a concave lens is erect and virtual, but always smaller than the object.', 'lens-nature-confused'),
            wrong('at2F', false, 'Only a convex lens gives a same-size image, with the object at 2F₁.', 'lens-nature-confused'),
          ]
        : (['beyond', 'at2F', 'between', 'inside'] as const).filter((k) => k !== region).map((k) => wrong(k, k === KEY[region], 'Compare the object distance with f and with 2f before naming the image.', 'lens-nature-confused'));
    return mcq(rng, {
      prompt: `An object is placed ${n(a)} cm in front of ${article(kind)} lens of focal length ${F} cm. Which describes the image?`,
      conventions: [CARTESIAN],
      hints: ['Compare the object distance with f and with 2f.', 'Draw two rays: one parallel to the axis, one through the optical centre.'],
      working: [
        { title: 'Where the object is', text: kind === 'concave-lens' ? 'Any real object in front of a concave lens.' : `Object at ${n(a)} cm, with $f = ${F}$ cm and $2f = ${2 * F}$ cm.` },
        { title: 'Image', text: LENS_NATURES[region] },
      ],
      explanation: 'A convex lens forms real, inverted images of objects beyond F₁ and a virtual, erect, magnified image of an object inside F₁; a concave lens always forms a virtual, erect, diminished image.',
      correct: LENS_NATURES[region],
      errors,
    });
  },
  verify: (q) => {
    const [a, F] = readNumbers(q.prompt);
    return q.options.find((o) => o.id === q.answer)?.text === lensNatureFromTrace(lensOf(q.prompt), a!, F!);
  },
};

/** Real-image readings (object distance, image distance, cm) that give a tidy focal length. */
const UV_PAIRS = DISTANCES.filter((a) => a >= 12).flatMap((a) =>
  [12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90, 120].flatMap((v) => {
    const f = (a * v) / (a + v);
    return Number.isInteger(f) && f >= 6 ? [{ a, v, f }] : [];
  }),
);

export const lensFocalUV: Template<NumericQuestion> = {
  id: `${CHAPTER}.lens-focal-uv`,
  chapterId: CHAPTER,
  conceptId: 'thin-lens',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const { a, v, f } = rng.pick(UV_PAIRS);
    const u = -a;
    return numeric({
      prompt: `On an optical bench, ${rng.pick(NAMES)} gets a sharp image of a lit wire mesh on a screen ${v} cm behind a convex lens when the mesh is ${a} cm in front of it. Find the focal length of the lens.`,
      conventions: signedConventions(3, 'Give f with its sign'),
      hints: ['The image is on the screen, so it is real: v is positive, and u is negative.', 'Use 1/f = 1/v − 1/u.'],
      working: [
        { title: 'Signs', text: `$u = ${n(u)}\\,\\text{cm}$, $v = +${v}\\,\\text{cm}$` },
        { title: 'Formula', text: '$\\dfrac{1}{f} = \\dfrac{1}{v} - \\dfrac{1}{u}$' },
        { title: 'Substitute', text: `$\\dfrac{1}{f} = \\dfrac{1}{${v}} - \\dfrac{1}{${tx(u)}} = \\dfrac{1}{${v}} + \\dfrac{1}{${a}}$` },
        { title: 'Answer', text: `$f = ${show(f, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: 'This is how the focal length of a convex lens is measured: read u and v for a sharp real image and use the lens formula.',
      exact: f,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: (u * v) / (u + v), mistake: 'Used the mirror form f = uv/(u + v)', why: 'For a lens 1/f = 1/v − 1/u, so f = uv/(u − v).', misconceptionId: 'lens-uv-product' },
        { value: a + v, mistake: 'Added the distances', why: 'The reciprocals combine, not the distances.', misconceptionId: 'lens-uv-product' },
        { value: (a * v) / (a - v), mistake: 'Put u in as a positive number', why: 'The mesh is in front of the lens, against the incident light: u is negative.', misconceptionId: 'lens-sign-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [v, a] = readNumbers(q.prompt);
    return agreesTraced(q, q.exact!) && near(traceThinElement({ kind: 'convex-lens', f: q.exact!, u: -a! }).v, v!, 1e-9);
  },
};

export const lensImage: Template<NumericQuestion> = {
  id: `${CHAPTER}.lens-image`,
  chapterId: CHAPTER,
  conceptId: 'thin-lens',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const kind: LensKind = rng.bool(0.65) ? 'convex-lens' : 'concave-lens';
    const { a, F, v } = rng.pick(PAIRS[kind]);
    const u = -a;
    const f = signedF(kind, F);
    const where = v > 0 ? `${n(v)} cm behind the lens: real` : `${n(-v)} cm in front of the lens, on the object’s side: virtual`;
    return numeric({
      prompt: `An object stands ${a} cm in front of ${article(kind)} lens of focal length ${F} cm. Find the image distance v.`,
      ...(clashes(v, [a, F]) ? {} : { figure: lensFigure(kind, a, F) }),
      conventions: signedConventions(3, 'Give v with its sign'),
      hints: [`Write u and f with their signs: u is negative, and f is ${kind === 'convex-lens' ? 'positive for a convex lens' : 'negative for a concave lens'}.`, 'Use 1/v − 1/u = 1/f, so 1/v = 1/f + 1/u.'],
      working: [
        { title: 'Signs', text: `$u = ${n(u)}\\,\\text{cm}$, $f = ${n(f)}\\,\\text{cm}$` },
        { title: 'Formula', text: '$\\dfrac{1}{v} - \\dfrac{1}{u} = \\dfrac{1}{f}$, so $\\dfrac{1}{v} = \\dfrac{1}{f} + \\dfrac{1}{u}$' },
        { title: 'Substitute', text: `$\\dfrac{1}{v} = \\dfrac{1}{${tx(f)}} + \\dfrac{1}{${tx(u)}}$` },
        { title: 'Answer', text: `$v = ${show(v, 3).tex}\\,\\text{cm}$, so the image is ${where}.` },
      ],
      explanation: 'With the signs in place the one lens formula serves convex and concave lenses, real and virtual images. A positive v puts the image beyond the lens, where the light really goes.',
      exact: v,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: lensV(a, f), mistake: 'Put u in as a positive number', why: 'The object is in front of the lens, against the incident light: u is negative.', misconceptionId: 'lens-sign-dropped' },
        { value: 1 / (1 / f - 1 / u), mistake: 'Used the mirror formula', why: 'A lens obeys 1/v − 1/u = 1/f.', misconceptionId: 'lens-uses-mirror-formula' },
        { value: -v, mistake: 'Gave v the wrong sign', why: v > 0 ? 'The image is real, beyond the lens, along the incident light: v is positive.' : 'The image is virtual, on the object’s side, against the incident light: v is negative.', misconceptionId: 'lens-v-sign-flipped' },
        ...(kind === 'concave-lens' ? [{ value: lensV(u, F), mistake: 'Gave the concave lens a positive f', why: 'A concave lens diverges light: f < 0.', misconceptionId: 'lens-f-sign' }] : []),
        { value: 1 / v, mistake: 'Gave 1/v as v', why: 'The formula gives 1/v; take the reciprocal.', misconceptionId: 'lens-reciprocal-not-taken' },
      ],
    });
  },
  verify: (q) => {
    const [a, F] = readNumbers(q.prompt);
    const kind = lensOf(q.prompt);
    return agreesTraced(q, traceThinElement({ kind, f: signedF(kind, F!), u: -a! }).v);
  },
};

export const lensHeight: Template<NumericQuestion> = {
  id: `${CHAPTER}.lens-height`,
  chapterId: CHAPTER,
  conceptId: 'thin-lens',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const kind: LensKind = rng.bool(0.6) ? 'convex-lens' : 'concave-lens';
    const { a, F, v } = rng.pick(PAIRS[kind]);
    const h = rng.pick([1, 1.5, 2, 2.5, 3, 4, 5, 6]);
    const u = -a;
    const m = v / u;
    const hi = m * h;
    const thing = rng.pick(['LED arrow', 'printed letter', 'pin', 'leaf']);
    return numeric({
      prompt: `An upright ${thing} ${n(h)} cm tall is ${a} cm in front of ${article(kind)} lens of focal length ${F} cm, on its axis. Find the height h′ of the image.`,
      ...(clashes(hi, [a, F, h]) ? {} : { figure: lensFigure(kind, a, F, { h: `${n(h)} cm` }, h) }),
      conventions: signedConventions(3, 'Give h′ with its sign (negative means inverted)'),
      hints: ['Find v from 1/v − 1/u = 1/f with the signs of u and f.', 'For a lens m = h′/h = v/u.'],
      working: [
        { title: 'Image distance', text: `$\\dfrac{1}{v} = \\dfrac{1}{${tx(signedF(kind, F))}} + \\dfrac{1}{${tx(u)}}$, so $v = ${show(v, 3).tex}\\,\\text{cm}$` },
        { title: 'Magnification', text: `$m = \\dfrac{v}{u} = \\dfrac{${tx(v)}}{${tx(u)}} = ${show(m, 3).tex}$` },
        { title: 'Answer', text: `$h' = mh = ${show(m, 3).tex}\\times${n(h)} = ${show(hi, 3).tex}\\,\\text{cm}$ (${hi < 0 ? 'inverted' : 'erect'})` },
      ],
      explanation: 'For a lens m = v/u with no minus sign: a real image (v > 0, u < 0) gives m < 0, inverted; a virtual image gives m > 0, erect.',
      exact: hi,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: (-h * v) / u, mistake: 'Used m = −v/u', why: 'That is the mirror’s magnification; for a lens m = v/u.', misconceptionId: 'lens-m-minus' },
        { value: Math.abs(hi), mistake: 'Left out the sign', why: 'An inverted image has a negative height in the Cartesian convention.', misconceptionId: 'lens-height-no-sign' },
        { value: (h * u) / v, mistake: 'Turned the ratio upside down', why: 'm = v/u: image distance over object distance.', misconceptionId: 'lens-m-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [h, a, F] = readNumbers(q.prompt);
    const kind = lensOf(q.prompt);
    return agreesTraced(q, traceThinElement({ kind, f: signedF(kind, F!), u: -a!, h: h! }).hi);
  },
};

export const surfaceTemplates = [surfaceImage] as Template[];
export const lensTemplates = [lensNature, lensFocalUV, lensImage, lensHeight] as Template[];
