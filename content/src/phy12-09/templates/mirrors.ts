import type { McqQuestion, NumericQuestion, OpticsFigure } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { traceThinElement } from '@centum/optics-sim';
import { CARTESIAN, CBSE, CBSE_ADV, CHAPTER, NAMES, agreesTraced, clashes, mcq, mirrorFocusByReflection, n, near, numeric, readNumbers, show, signedConventions, tidy, tx } from './kit';

/**
 * Spherical mirrors (concepts `mirrors` and `mirror-equation`). Every image is re-found in verify by tracing two
 * rays (@centum/optics-sim) or by reflecting a ray off the sphere itself, never by the mirror formula.
 */

type MirrorKind = 'concave-mirror' | 'convex-mirror';
const kindOf = (prompt: string): MirrorKind => (prompt.includes('convex mirror') ? 'convex-mirror' : 'concave-mirror');
/** Signed focal length from the size printed in a prompt. */
const signedF = (kind: MirrorKind, F: number) => (kind === 'concave-mirror' ? -F : F);
/** The mirror formula, used only to generate (verify traces rays). */
const mirrorV = (u: number, f: number) => 1 / (1 / f - 1 / u);

const FOCALS = [10, 12, 15, 18, 20, 24, 25, 30, 40];
const DISTANCES = [5, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 35, 36, 40, 42, 45, 48, 50, 54, 56, 60, 70, 72, 75, 80, 90];

/** Object distance and focal length (sizes, cm) that give a tidy image distance for each kind of mirror. */
function nicePairs(kind: MirrorKind) {
  const out: { a: number; F: number; v: number }[] = [];
  for (const F of FOCALS) {
    for (const a of DISTANCES) {
      // Never the reprint's exercise (a candle 27 cm from a concave mirror of R = 36 cm).
      if (a === F || (kind === 'concave-mirror' && a === 27 && F === 18)) continue;
      const v = mirrorV(-a, signedF(kind, F));
      if (tidy(v) && Math.abs(v) >= 4 && Math.abs(v) <= 300) out.push({ a, F, v });
    }
  }
  return out;
}
const PAIRS: Record<MirrorKind, ReturnType<typeof nicePairs>> = { 'concave-mirror': nicePairs('concave-mirror'), 'convex-mirror': nicePairs('convex-mirror') };

/** A mirror figure with the object, the pole, F and the given distances; never the image (Review Focus 2). */
function mirrorFigure(kind: MirrorKind, a: number, F: number, extra: Partial<Record<'h', string>> = {}, h = 1): OpticsFigure {
  return {
    type: 'optics',
    scene: kind,
    params: { u: -a, f: signedF(kind, F), h, rays: 1 },
    labels: { object: 'O', P: 'P', F: 'F', u: `${a} cm`, f: `${F} cm`, ...extra },
    ariaSummary: `A ${kind === 'concave-mirror' ? 'concave' : 'convex'} mirror with pole P and focus F; the object O stands ${a} cm in front of it, and the focal length is ${F} cm.`,
  };
}

const article = (kind: MirrorKind) => (kind === 'concave-mirror' ? 'a concave' : 'a convex');

export const mirrorFocal: Template<NumericQuestion> = {
  id: `${CHAPTER}.mirror-focal`,
  chapterId: CHAPTER,
  conceptId: 'mirrors',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const kind: MirrorKind = rng.bool(0.6) ? 'concave-mirror' : 'convex-mirror';
    const R = rng.pick([16, 20, 24, 28, 30, 36, 40, 44, 50, 60, 70, 80]);
    const f = signedF(kind, R / 2);
    const where = kind === 'concave-mirror' ? 'in front of the mirror' : 'behind the mirror';
    return numeric({
      prompt: `${rng.pick(NAMES)} measures the radius of curvature of ${article(kind)} mirror as ${R} cm. What is its focal length f? Give f with its sign.`,
      conventions: signedConventions(3),
      hints: ['For paraxial rays the focus lies halfway between the pole and the centre of curvature.', `The centre of curvature of ${article(kind)} mirror is ${where}: which sign does that give?`],
      working: [
        { title: 'Formula', text: '$f = \\dfrac{R}{2}$' },
        { title: 'Sign', text: `The centre of curvature is ${where}, so $R = ${n(2 * f)}\\,\\text{cm}$.` },
        { title: 'Answer', text: `$f = \\dfrac{${tx(2 * f)}}{2} = ${show(f, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: `A ray parallel to the axis reflects through (or as if from) the point halfway to the centre of curvature. Against the incident light the distance is negative, so a concave mirror has f < 0 and a convex mirror f > 0.`,
      exact: f,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: 2 * f, mistake: 'Took f equal to R', why: 'The focus is halfway to the centre of curvature: f = R/2.', misconceptionId: 'f-is-r' },
        { value: 4 * f, mistake: 'Took f = 2R', why: 'f is half of R, not twice it.', misconceptionId: 'f-double' },
        { value: -f, mistake: 'Gave the wrong sign', why: `The focus of ${article(kind)} mirror is ${where}; measured from the pole that is ${f < 0 ? 'against' : 'along'} the incident light.`, misconceptionId: 'f-sign-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [R] = readNumbers(q.prompt);
    const kind = kindOf(q.prompt);
    // The centre of a concave mirror is in front (against the light): signed R < 0.
    return agreesTraced(q, mirrorFocusByReflection(kind === 'concave-mirror' ? -R! : R!));
  },
};

const NATURES = {
  beyond: 'Real, inverted and diminished, between F and C',
  atC: 'Real, inverted and the same size, at C',
  between: 'Real, inverted and magnified, beyond C',
  inside: 'Virtual, erect and magnified, behind the mirror',
  convex: 'Virtual, erect and diminished, between P and F behind the mirror',
} as const;

/** The nature of an image from a ray trace: real or virtual, erect or inverted, and its size. */
function natureFromTrace(kind: MirrorKind, a: number, F: number): string {
  const img = traceThinElement({ kind, f: signedF(kind, F), u: -a });
  const size = Math.abs(img.m);
  if (kind === 'convex-mirror') return !img.real && img.m > 0 && size < 1 ? NATURES.convex : '';
  if (!img.real) return img.m > 1 ? NATURES.inside : '';
  if (Math.abs(size - 1) < 1e-9) return NATURES.atC;
  return size < 1 ? NATURES.beyond : NATURES.between;
}

export const mirrorNature: Template<McqQuestion> = {
  id: `${CHAPTER}.mirror-nature`,
  chapterId: CHAPTER,
  conceptId: 'mirror-equation',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const F = rng.pick([10, 12, 15, 20, 25]);
    const region = rng.pick(['beyond', 'atC', 'between', 'inside', 'convex'] as const);
    const kind: MirrorKind = region === 'convex' ? 'convex-mirror' : 'concave-mirror';
    const a = region === 'beyond' ? rng.pick([3, 4]) * F : region === 'atC' ? 2 * F : region === 'between' ? 1.5 * F : region === 'inside' ? 0.5 * F : rng.pick([1, 2, 3]) * F;
    const correct = NATURES[region];
    const wrong = (key: keyof typeof NATURES, isKey: boolean, why: string, misconceptionId: string) => ({ value: NATURES[key], mistake: 'Matched the wrong region of object positions', why, misconceptionId, ...(isKey ? { key: true as const } : {}) });
    const compare = 'Compare the object distance with f and with 2f = R before naming the image.';
    // The key mistake for each region: the neighbouring region's image (or a real image where there is none).
    const KEY: Record<typeof region, keyof typeof NATURES> = { beyond: 'between', atC: 'beyond', between: 'beyond', inside: 'between', convex: 'beyond' };
    const errors =
      region === 'convex'
        ? [
            wrong('beyond', true, 'A convex mirror spreads the light out, so the reflected rays never meet in front of it: the image is always virtual.', 'convex-image-real'),
            wrong('inside', false, 'The image of a convex mirror is erect and virtual, but always smaller than the object.', 'nature-region-confused'),
            wrong('atC', false, 'Only a concave mirror gives a same-size image, with the object at C.', 'nature-region-confused'),
          ]
        : (['beyond', 'atC', 'between', 'inside'] as const)
            .filter((k) => k !== region)
            .map((k) => wrong(k, k === KEY[region], region === 'inside' && k !== 'inside' ? 'Inside F the reflected rays spread out; they only seem to meet, behind the mirror.' : compare, region === 'inside' ? 'concave-always-real' : 'nature-region-confused'));
    return mcq(rng, {
      prompt: `An object is placed ${n(a)} cm in front of ${article(kind)} mirror of focal length ${F} cm. Which describes the image?`,
      conventions: [CARTESIAN],
      hints: ['Compare the object distance with the focal length and with the radius of curvature, R = 2f.', 'Is the object beyond C, at C, between C and F, or between F and the pole?'],
      working: [
        { title: 'Where the object is', text: kind === 'convex-mirror' ? 'Any real object in front of a convex mirror.' : `Object at ${n(a)} cm, with $f = ${F}$ cm and $R = ${2 * F}$ cm.` },
        { title: 'Image', text: correct },
      ],
      explanation: 'A concave mirror forms real, inverted images of objects beyond F and a virtual, erect, magnified image of an object inside F; a convex mirror always forms a virtual, erect, diminished image.',
      correct,
      errors,
    });
  },
  verify: (q) => {
    const [a, F] = readNumbers(q.prompt);
    return q.options.find((o) => o.id === q.answer)?.text === natureFromTrace(kindOf(q.prompt), a!, F!);
  },
};

export const mirrorImage: Template<NumericQuestion> = {
  id: `${CHAPTER}.mirror-image`,
  chapterId: CHAPTER,
  conceptId: 'mirror-equation',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const kind: MirrorKind = rng.bool(0.65) ? 'concave-mirror' : 'convex-mirror';
    const { a, F, v } = rng.pick(PAIRS[kind]);
    const u = -a;
    const f = signedF(kind, F);
    const where = v < 0 ? `${n(-v)} cm in front of the mirror: real` : `${n(v)} cm behind the mirror: virtual`;
    return numeric({
      prompt: `An object stands ${a} cm in front of ${article(kind)} mirror of focal length ${F} cm. Find the image distance v.`,
      ...(clashes(v, [a, F]) ? {} : { figure: mirrorFigure(kind, a, F) }),
      conventions: signedConventions(3, 'Give v with its sign'),
      hints: ['Write u and f with their signs first: the object is in front, against the incident light.', 'Use 1/v + 1/u = 1/f and solve for 1/v, then take the reciprocal.'],
      working: [
        { title: 'Signs', text: `$u = ${n(u)}\\,\\text{cm}$, $f = ${n(f)}\\,\\text{cm}$` },
        { title: 'Formula', text: '$\\dfrac{1}{v} + \\dfrac{1}{u} = \\dfrac{1}{f}$, so $\\dfrac{1}{v} = \\dfrac{1}{f} - \\dfrac{1}{u}$' },
        { title: 'Substitute', text: `$\\dfrac{1}{v} = \\dfrac{1}{${tx(f)}} - \\dfrac{1}{${tx(u)}}$` },
        { title: 'Answer', text: `$v = ${show(v, 3).tex}\\,\\text{cm}$, so the image is ${where}.` },
      ],
      explanation: 'With every distance signed, one formula serves concave and convex mirrors and real and virtual images. A negative v puts the image in front of the mirror, where the light really goes.',
      exact: v,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: mirrorV(a, f), mistake: 'Put u in as a positive number', why: 'The object is in front of the mirror, against the incident light, so u is negative.', misconceptionId: 'mirror-sign-dropped' },
        { value: 1 / (1 / f + 1 / u), mistake: 'Used the lens formula', why: 'A mirror obeys 1/v + 1/u = 1/f; the lens formula has a minus sign.', misconceptionId: 'mirror-uses-lens-formula' },
        { value: -v, mistake: 'Gave v the wrong sign', why: v < 0 ? 'The image is real, in front of the mirror, against the incident light: v is negative.' : 'The image is virtual, behind the mirror, along the incident light: v is positive.', misconceptionId: 'v-sign-flipped' },
        { value: 1 / v, mistake: 'Gave 1/v as v', why: 'The formula gives 1/v; take the reciprocal.', misconceptionId: 'reciprocal-not-taken' },
      ],
    });
  },
  verify: (q) => {
    const [a, F] = readNumbers(q.prompt);
    const kind = kindOf(q.prompt);
    return agreesTraced(q, traceThinElement({ kind, f: signedF(kind, F!), u: -a! }).v);
  },
};

export const mirrorHeight: Template<NumericQuestion> = {
  id: `${CHAPTER}.mirror-height`,
  chapterId: CHAPTER,
  conceptId: 'mirror-equation',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const kind: MirrorKind = rng.bool(0.6) ? 'concave-mirror' : 'convex-mirror';
    const { a, F, v } = rng.pick(PAIRS[kind]);
    const h = rng.pick([1, 1.5, 2, 2.5, 3, 4, 5, 6]);
    const u = -a;
    const m = -v / u;
    const hi = m * h;
    const thing = rng.pick(['candle flame', 'pencil', 'toy figure', 'matchstick']);
    return numeric({
      prompt: `A ${thing} ${n(h)} cm tall stands upright on the axis, ${a} cm in front of ${article(kind)} mirror of focal length ${F} cm. Find the height h′ of its image.`,
      ...(clashes(hi, [a, F, h]) ? {} : { figure: mirrorFigure(kind, a, F, { h: `${n(h)} cm` }, h) }),
      conventions: signedConventions(3, 'Give h′ with its sign (negative means inverted)'),
      hints: ['Find v from 1/v + 1/u = 1/f with the signs of u and f.', 'Then m = h′/h = −v/u.'],
      working: [
        { title: 'Image distance', text: `$\\dfrac{1}{v} = \\dfrac{1}{${tx(signedF(kind, F))}} - \\dfrac{1}{${tx(u)}}$, so $v = ${show(v, 3).tex}\\,\\text{cm}$` },
        { title: 'Magnification', text: `$m = -\\dfrac{v}{u} = -\\dfrac{${tx(v)}}{${tx(u)}} = ${show(m, 3).tex}$` },
        { title: 'Answer', text: `$h' = mh = ${show(m, 3).tex}\\times${n(h)} = ${show(hi, 3).tex}\\,\\text{cm}$ (${hi < 0 ? 'inverted' : 'erect'})` },
      ],
      explanation: 'For a mirror m = −v/u. A real image (v < 0, u < 0) gives m < 0: inverted. A virtual image gives m > 0: erect.',
      exact: hi,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: (h * v) / u, mistake: 'Used m = v/u', why: 'For a mirror m = −v/u; the minus sign makes a real image inverted.', misconceptionId: 'mirror-m-no-minus' },
        { value: Math.abs(hi), mistake: 'Left out the sign', why: 'An inverted image has a negative height in the Cartesian convention.', misconceptionId: 'height-no-sign' },
        { value: (-h * u) / v, mistake: 'Turned the ratio upside down', why: 'm = −v/u: image distance over object distance.', misconceptionId: 'm-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [h, a, F] = readNumbers(q.prompt);
    const kind = kindOf(q.prompt);
    return agreesTraced(q, traceThinElement({ kind, f: signedF(kind, F!), u: -a!, h: h! }).hi);
  },
};

export const mirrorObject: Template<NumericQuestion> = {
  id: `${CHAPTER}.mirror-object`,
  chapterId: CHAPTER,
  conceptId: 'mirror-equation',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    const F = rng.pick([8, 10, 12, 15, 16, 18, 20, 24, 30]);
    const k = rng.pick([2, 3, 4, 5]);
    const real = rng.bool();
    const f = -F;
    const m = real ? -k : k;
    // m = −v/u and 1/v + 1/u = 1/f give u = f(m − 1)/m.
    const u = (f * (m - 1)) / m;
    const use = real ? `a real image ${k} times the size of the object on a screen` : `an erect image ${k} times the size of the object`;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} wants ${use}, using a concave mirror of focal length ${F} cm. Where must the object be placed? Find the object distance u.`,
      conventions: signedConventions(3, 'Give u with its sign'),
      hints: [`A ${real ? 'real image is inverted' : 'virtual image is erect'}, so m = ${real ? '−' : '+'}${k}.`, 'Put v = −mu into 1/v + 1/u = 1/f and solve for u.'],
      working: [
        { title: 'Magnification', text: `$m = ${m}$, and $m = -\\dfrac{v}{u}$ gives $v = ${tx(-m)}u$` },
        { title: 'Mirror formula', text: `$\\dfrac{1}{${tx(-m)}u} + \\dfrac{1}{u} = \\dfrac{1}{${tx(f)}}$, so $\\dfrac{1}{u}\\left(1 - \\dfrac{1}{${m}}\\right) = \\dfrac{1}{${tx(f)}}$` },
        { title: 'Answer', text: `$u = ${tx(f)}\\times\\left(1 - \\dfrac{1}{${m}}\\right) = ${show(u, 3).tex}\\,\\text{cm}$: ${n(-u)} cm in front of the mirror.` },
      ],
      explanation: real ? 'A real magnified image needs the object between F and C.' : 'An erect magnified image needs the object between the pole and F.',
      exact: u,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: f * (1 + 1 / m), mistake: 'Used m = v/u (or the wrong sign of m)', why: real ? 'An image on a screen is real and inverted, and for a mirror m = −v/u: so m = −k and v = ku.' : 'An erect image has m = +k, and for a mirror m = −v/u: so v = −ku.', misconceptionId: 'mirror-m-no-minus' },
        { value: -u, mistake: 'Gave u the wrong sign', why: 'The object is in front of the mirror, against the incident light: u is negative.', misconceptionId: 'mirror-sign-dropped' },
        { value: f * (m - 1), mistake: 'Did not divide by m', why: 'From (1/u)(1 − 1/m) = 1/f, u = f(1 − 1/m) = f(m − 1)/m.', misconceptionId: 'reciprocal-not-taken' },
      ],
    });
  },
  verify: (q) => {
    const [k, F] = readNumbers(q.prompt);
    const want = q.prompt.includes('real image') ? -k! : k!;
    const img = traceThinElement({ kind: 'concave-mirror', f: -F!, u: q.exact! });
    return near(img.m, want, 1e-9) && agreesTraced(q, q.exact!);
  },
};

export const mirrorTemplates = [mirrorFocal, mirrorNature, mirrorImage, mirrorHeight, mirrorObject] as Template[];

