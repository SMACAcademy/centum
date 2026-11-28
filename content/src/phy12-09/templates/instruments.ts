import type { NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import type { Template } from '@centum/generators';
import { traceSystem, traceThinElement } from '@centum/optics-sim';
import { CARTESIAN, CHAPTER, INSTRUMENTS, NAMES, agrees, agreesTraced, bisect, n, near, numeric, readNumbers, show } from './kit';

/**
 * Optical instruments (concepts `microscope` and `telescope`): CBSE, JEE Main and NEET, not JEE Advanced
 * (content-plan §3.2 row 9). Each answer is re-found by tracing the lenses (@centum/optics-sim): the object is placed
 * by searching for the position that puts an image where the instrument needs it, and magnifying powers come from
 * the traced image heights and angles.
 */

const D = fact('D_near').value;
const NEAR = `the least distance of distinct vision, D = ${D} cm`;

/** The object position (negative) for which a convex lens of focal length f puts its image at v, found by searching. */
function objectFor(f: number, v: number): number {
  const image = (u: number) => traceThinElement({ kind: 'convex-lens', f, u }).v;
  // Virtual images (v < 0) need the object inside F; real ones (v > f) need it beyond F.
  return v < 0 ? bisect((u) => image(u) - v, -f * (1 - 1e-12), -1e-9 * f) : bisect((u) => image(u) - v, -1e6 * f, -f * (1 + 1e-12));
}

export const magnifier: Template<NumericQuestion> = {
  id: `${CHAPTER}.magnifier`,
  chapterId: CHAPTER,
  conceptId: 'microscope',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: INSTRUMENTS,
  version: 1,
  marks: 1,
  generate(rng) {
    const f = rng.pick([2, 2.5, 4, 6.25, 8, 10, 12.5]);
    const near = rng.bool();
    const m = near ? 1 + D / f : D / f;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} reads fine print through a convex lens of focal length ${n(f)} cm held close to the eye, with the image ${near ? `at ${NEAR}` : 'at infinity, so the eye is relaxed'}. Find the magnifying power.`,
      hints: [near ? 'With the image at the near point, m = 1 + D/f.' : 'With the image at infinity, m = D/f.', 'D = 25 cm for a normal eye.'],
      working: [
        { title: 'Formula', text: near ? '$m = 1 + \\dfrac{D}{f}$' : '$m = \\dfrac{D}{f}$' },
        { title: 'Substitute', text: near ? `$m = 1 + \\dfrac{${D}}{${n(f)}}$` : `$m = \\dfrac{${D}}{${n(f)}}$` },
        { title: 'Answer', text: `$m = ${show(m, 3).tex}$` },
      ],
      explanation: 'The lens lets the object come much closer to the eye than 25 cm, so it subtends a larger angle. Pushing the image out to infinity is more comfortable and costs only 1 in magnifying power.',
      exact: m,
      sig: 3,
      unit: '1',
      errors: [
        { value: near ? D / f : 1 + D / f, mistake: near ? 'Used D/f, the result for an image at infinity' : 'Used 1 + D/f, the result for an image at the near point', why: near ? 'With the image at D the magnification is one more: 1 + D/f.' : 'With the image at infinity the angular magnification is D/f.', misconceptionId: 'magnifier-near-vs-infinity' },
        { value: f / D, mistake: 'Divided f by D', why: 'A shorter focal length magnifies more: m grows as D/f.', misconceptionId: 'magnifier-f-over-d' },
      ],
    });
  },
  verify: (q) => {
    const [f] = readNumbers(q.prompt);
    if (q.prompt.includes('at infinity')) {
      // An object just inside F: the image is far away and subtends h/|u| at the lens; compare with h/D.
      const u = -f! * (1 - 1e-9);
      const img = traceThinElement({ kind: 'convex-lens', f: f!, u });
      return agreesTraced(q, Math.abs(img.hi / img.v) / (1 / D));
    }
    // Image at the near point: the linear magnification of the traced image.
    return agreesTraced(q, traceThinElement({ kind: 'convex-lens', f: f!, u: objectFor(f!, -D) }).m);
  },
};

export const microscope: Template<NumericQuestion> = {
  id: `${CHAPTER}.microscope`,
  chapterId: CHAPTER,
  conceptId: 'microscope',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: INSTRUMENTS,
  version: 1,
  marks: 2,
  generate(rng) {
    const fo = rng.pick([0.5, 1, 1.25, 1.5, 2]);
    const fe = rng.pick([2, 2.5, 5]);
    const L = rng.pick([15, 16, 18, 20]);
    if (fo === 1 && fe === 2 && L === 20) return null;
    const mo = L / fo;
    const me = D / fe;
    const M = mo * me;
    return numeric({
      prompt: `A compound microscope has an objective of focal length ${n(fo)} cm and an eyepiece of focal length ${n(fe)} cm, with a tube length of ${L} cm (from the second focus of the objective to the first focus of the eyepiece). Find its magnifying power in normal adjustment, taking ${NEAR}.`,
      hints: ['The objective magnifies by L/f_o and the eyepiece, as a magnifier with its image at infinity, by D/f_e.', 'Multiply the two.'],
      working: [
        { title: 'Objective', text: `$m_o = \\dfrac{L}{f_o} = \\dfrac{${L}}{${n(fo)}} = ${n(mo, 3)}$` },
        { title: 'Eyepiece', text: `$m_e = \\dfrac{D}{f_e} = \\dfrac{${D}}{${n(fe)}} = ${n(me, 3)}$` },
        { title: 'Answer', text: `$m = m_o m_e = ${show(M, 3).tex}$` },
      ],
      explanation: 'The two lenses act one after the other, so their magnifications multiply. Short focal lengths for both give a large magnifying power.',
      exact: M,
      sig: 3,
      unit: '1',
      errors: [
        { value: mo + me, mistake: 'Added the two magnifications', why: 'The eyepiece magnifies the image the objective has already magnified: multiply.', misconceptionId: 'microscope-add' },
        { value: mo * (1 + D / fe), mistake: 'Used 1 + D/f_e for the eyepiece', why: 'In normal adjustment the final image is at infinity, so the eyepiece gives D/f_e.', misconceptionId: 'magnifier-near-vs-infinity' },
      ],
    });
  },
  verify: (q) => {
    const [fo, fe, L] = readNumbers(q.prompt);
    // Place the object so that the objective's image lands at the eyepiece's focus, f_o + L from the objective.
    const mo = traceThinElement({ kind: 'convex-lens', f: fo!, u: objectFor(fo!, fo! + L!) }).m;
    // That image, of height m_o h, at the eyepiece's focus sends a parallel beam at angle |m_o| h/f_e; the object at D subtends h/D.
    return agreesTraced(q, (Math.abs(mo) / fe!) * D);
  },
};

export const microscopeObject: Template<NumericQuestion> = {
  id: `${CHAPTER}.microscope-object`,
  chapterId: CHAPTER,
  conceptId: 'microscope',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: INSTRUMENTS,
  version: 1,
  marks: 3,
  generate(rng) {
    const fo = rng.pick([1, 1.5, 2, 2.5]);
    const fe = rng.pick([2.5, 4, 5]);
    const s = rng.pick([12, 14, 16, 17, 18, 20]);
    const v1 = s - fe;
    const u = 1 / (1 / v1 - 1 / fo);
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} sets up a compound microscope with an objective of focal length ${n(fo)} cm and an eyepiece of focal length ${n(fe)} cm, ${s} cm apart, and adjusts it so that the final image is at infinity. How far from the objective is the object? Find the object distance u.`,
      conventions: [CARTESIAN, 'Give u with its sign, to 3 significant figures.'],
      hints: ['For a final image at infinity the objective’s image must sit at the eyepiece’s focus: v = (separation − f_e) from the objective.', 'Then the lens formula for the objective gives u.'],
      working: [
        { title: 'First image', text: `$v_o = ${s} - ${n(fe)} = ${n(v1)}\\,\\text{cm}$ beyond the objective` },
        { title: 'Lens formula', text: `$\\dfrac{1}{u} = \\dfrac{1}{v_o} - \\dfrac{1}{f_o} = \\dfrac{1}{${n(v1)}} - \\dfrac{1}{${n(fo)}}$` },
        { title: 'Answer', text: `$u = ${show(u, 3).tex}\\,\\text{cm}$: the object is just beyond the objective’s focus.` },
      ],
      explanation: 'The object sits just outside the objective’s focus, so that its real, magnified image falls at the eyepiece’s focus.',
      exact: u,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'mm'],
      errors: [
        { value: 1 / (1 / s - 1 / fo), mistake: 'Put the first image at the eyepiece', why: 'The first image must be at the eyepiece’s focus, f_e before it, not at the eyepiece.', misconceptionId: 'tube-length-separation' },
        { value: -fo, mistake: 'Put the object at the objective’s focus', why: 'An object at F_o sends its image to infinity, never to the eyepiece’s focus.', misconceptionId: 'microscope-object-at-f' },
        { value: -u, mistake: 'Gave u as positive', why: 'The object is in front of the objective, against the incident light: u is negative.', misconceptionId: 'microscope-sign-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [fo, fe, s] = readNumbers(q.prompt);
    const r = traceSystem(
      [
        { kind: 'convex-lens', f: fo!, x: 0 },
        { kind: 'convex-lens', f: fe!, x: s! },
      ],
      q.exact!,
    );
    return agreesTraced(q, q.exact!) && near(r.stages[0]!.v, s! - fe!, 1e-9) && Math.abs(r.v) > 1e6;
  },
};

/** A telescope's objective and eyepiece in normal adjustment, traced with a distant object at a small angle. */
const telescopeTrace = (fo: number, fe: number, gap = fo + fe) =>
  traceSystem(
    [
      { kind: 'convex-lens', f: fo, x: 0 },
      { kind: 'convex-lens', f: fe, x: gap },
    ],
    -Infinity,
    { angle: 1e-3 },
  );

export const telescope: Template<NumericQuestion> = {
  id: `${CHAPTER}.telescope`,
  chapterId: CHAPTER,
  conceptId: 'telescope',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: INSTRUMENTS,
  version: 1,
  marks: 1,
  generate(rng) {
    const fo = rng.pick([50, 60, 75, 80, 90, 120, 150, 180, 200]);
    const fe = rng.pick([2, 2.5, 3, 4, 5, 10]);
    const power = rng.bool();
    const want = power ? fo / fe : fo + fe;
    return numeric({
      prompt: `A small astronomical telescope has an objective of focal length ${fo} cm and an eyepiece of focal length ${n(fe)} cm. In normal adjustment, find ${power ? 'its magnifying power' : 'the distance between the two lenses'}.`,
      hints: [power ? 'In normal adjustment m = f_o/f_e.' : 'The objective’s image is at its focus, which is also the eyepiece’s focus.'],
      working: power
        ? [
            { title: 'Formula', text: '$m = \\dfrac{f_o}{f_e}$' },
            { title: 'Answer', text: `$m = \\dfrac{${fo}}{${n(fe)}} = ${show(want, 3).tex}$` },
          ]
        : [
            { title: 'Formula', text: '$L = f_o + f_e$' },
            { title: 'Answer', text: `$L = ${fo} + ${n(fe)} = ${show(want, 3).tex}\\,\\text{cm}$` },
          ],
      explanation: 'A long objective and a short eyepiece give a large magnifying power; the tube is as long as the two focal lengths together.',
      exact: want,
      sig: 3,
      unit: power ? '1' : 'cm',
      errors: power
        ? [{ value: fe / fo, mistake: 'Divided f_e by f_o', why: 'The objective has the long focal length: m = f_o/f_e is large.', misconceptionId: 'telescope-ratio-inverted' }]
        : [{ value: fo - fe, mistake: 'Took f_o − f_e', why: 'The eyepiece is beyond the common focus, so the lengths add.', misconceptionId: 'telescope-length-difference' }],
    });
  },
  verify: (q) => {
    const [fo, fe] = readNumbers(q.prompt);
    if (q.prompt.includes('magnifying power')) return agreesTraced(q, Math.abs(telescopeTrace(fo!, fe!).angular!));
    // With the lenses q.exact apart, a parallel beam leaves parallel (the final image is at infinity).
    return agrees(q, fo! + fe!) && Math.abs(telescopeTrace(fo!, fe!, q.exact!).v) > 1e6;
  },
};

export const telescopeImage: Template<NumericQuestion> = {
  id: `${CHAPTER}.telescope-image`,
  chapterId: CHAPTER,
  conceptId: 'telescope',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: INSTRUMENTS,
  version: 2,
  marks: 3,
  generate(rng) {
    const fo = rng.pick([80, 120, 150, 160, 200, 240]);
    const fe = rng.pick([4, 5, 8]);
    const H = rng.pick([20, 30, 40, 45, 50, 60, 75]);
    const X = rng.pick([1, 1.5, 2, 2.5, 4, 5]);
    const thing = rng.pick(['a water tank on a hill', 'a mobile-phone mast', 'a lighthouse', 'a temple gopuram']);
    const alpha = H / (X * 1000);
    const hi = fo * alpha;
    return numeric({
      prompt: `A telescope has an objective of focal length ${fo} cm and an eyepiece of focal length ${fe} cm. It is pointed at ${thing} ${H} m tall, ${n(X)} km away. Find the size of the image formed by the objective.`,
      conventions: ['Give the size of the image as a length, without a sign, to 3 significant figures.'],
      hints: ['The object is so far away that its image forms in the objective’s focal plane.', 'The object and its image subtend the same angle at the objective: h/f_o = H/X, with the angle in radians.'],
      working: [
        { title: 'Angle', text: `$\\alpha = \\dfrac{H}{X} = \\dfrac{${H}\\,\\text{m}}{${n(X * 1000)}\\,\\text{m}} = ${n(alpha, 5)}\\,\\text{rad}$` },
        { title: 'Image height', text: `$h = f_o\\,\\alpha = ${fo}\\,\\text{cm}\\times${n(alpha, 5)}$` },
        { title: 'Answer', text: `$h = ${show(hi, 3).tex}\\,\\text{cm}$ in size (the image is inverted)` },
      ],
      explanation: 'Only the objective forms this first image; the eyepiece then magnifies it as a magnifier would.',
      exact: hi,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm', 'mm'],
      errors: [
        { value: fe * alpha, mistake: 'Used the eyepiece’s focal length', why: 'The objective forms the first image, in its own focal plane: h = f_o α.', misconceptionId: 'image-size-uses-fe' },
        { value: fo * alpha * (180 / Math.PI), mistake: 'Used the angle in degrees', why: 'h = f α holds with α in radians.', misconceptionId: 'angle-not-radians' },
      ],
    });
  },
  verify: (q) => {
    const [fo, , H, X] = readNumbers(q.prompt);
    const r = traceSystem([{ kind: 'convex-lens', f: fo!, x: 0 }], -Infinity, { angle: H! / (X! * 1000) });
    return agreesTraced(q, Math.abs(r.stages[0]!.hi));
  },
};

export const telescopeNear: Template<NumericQuestion> = {
  id: `${CHAPTER}.telescope-near`,
  chapterId: CHAPTER,
  conceptId: 'telescope',
  kind: 'numeric',
  difficulty: 'medium',
  // In the reprint's exercises and in CBSE board papers, so a CBSE practice item, not an entrance extra (rulings-2-phy12-09 R2-04).
  learningStage: 'practice',
  exams: INSTRUMENTS,
  version: 2,
  marks: 2,
  generate(rng) {
    const fo = rng.pick([60, 75, 90, 120, 150, 200]);
    const fe = rng.pick([2.5, 4, 5, 6.25, 10]);
    const M = (fo / fe) * (1 + fe / D);
    return numeric({
      prompt: `An astronomical telescope has an objective of focal length ${fo} cm and an eyepiece of focal length ${n(fe)} cm. The eyepiece is adjusted so that the final image is at ${NEAR}. Find the magnifying power.`,
      hints: ['The eyepiece now works as a magnifier with its image at D: it magnifies by (1 + f_e/D) more than in normal adjustment.', 'm = (f_o/f_e)(1 + f_e/D).'],
      working: [
        { title: 'Formula', text: '$m = \\dfrac{f_o}{f_e}\\left(1 + \\dfrac{f_e}{D}\\right)$' },
        { title: 'Substitute', text: `$m = \\dfrac{${fo}}{${n(fe)}}\\left(1 + \\dfrac{${n(fe)}}{${D}}\\right)$` },
        { title: 'Answer', text: `$m = ${show(M, 3).tex}$` },
      ],
      explanation: 'Bringing the final image in from infinity to the near point raises the magnifying power a little, at the cost of a strained eye.',
      exact: M,
      sig: 3,
      unit: '1',
      errors: [
        { value: fo / fe, mistake: 'Used the normal-adjustment result', why: 'With the final image at D the eyepiece magnifies a little more: multiply by (1 + f_e/D).', misconceptionId: 'telescope-near-factor' },
        { value: (fo / fe) * (1 + D / fe), mistake: 'Used (1 + D/f_e)', why: 'The correction factor is (1 + f_e/D), close to 1.', misconceptionId: 'telescope-near-factor' },
      ],
    });
  },
  verify: (q) => {
    const [fo, fe, Dq] = readNumbers(q.prompt);
    // Slide the eyepiece until the final image is D in front of it, then read the traced angular magnification.
    const finalV = (gap: number) => telescopeTrace(fo!, fe!, gap).v;
    const gap = bisect((x) => finalV(x) + Dq!, fo! + 1e-9 * fe!, fo! + fe! * (1 - 1e-9));
    return agreesTraced(q, Math.abs(telescopeTrace(fo!, fe!, gap).angular!));
  },
};

export const microscopeTemplates = [magnifier, microscope, microscopeObject] as Template[];
export const telescopeTemplates = [telescope, telescopeImage, telescopeNear] as Template[];
