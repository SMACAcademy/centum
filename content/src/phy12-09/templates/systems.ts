import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { traceSystem, traceThinElement } from '@centum/optics-sim';
import { CARTESIAN, CHAPTER, ENTRANCE, NAMES, agreesTraced, bisect, n, near, numeric, readNumbers, show, signedConventions, tx } from './kit';

/**
 * Systems of separated elements and the displacement method (concept `lens-systems`, an Entrance extra with no
 * NCERT section). Every answer is traced element by element (@centum/optics-sim).
 */

const lensKind = (f: number) => (f > 0 ? ('convex-lens' as const) : ('concave-lens' as const));

/** Two-lens rows with a real first image, a second object well clear of the second lens and its focus, and a final image within reach. */
const TWO_LENS = [10, 12, 15, 20, 25].flatMap((f1) =>
  (['concave', 'convex'] as const).flatMap((second) =>
    [10, 15, 20, 30, 40].flatMap((F2) =>
      [5, 8, 10, 15, 20, 25, 30].flatMap((s) =>
        [15, 20, 25, 30, 40, 50, 60].flatMap((a) => {
          if (a <= f1 * 1.05) return [];
          const f2 = second === 'concave' ? -F2 : F2;
          const u2 = 1 / (1 / f1 - 1 / a) - s;
          if (Math.abs(u2) < 2 || Math.abs(u2 + f2) < 2) return [];
          const v2 = 1 / (1 / f2 + 1 / u2);
          return Math.abs(v2) > 300 || Math.abs(v2) < 2 ? [] : [{ f1, second, F2, s, a }];
        }),
      ),
    ),
  ),
);

export const twoLens: Template<NumericQuestion> = {
  id: `${CHAPTER}.two-lens`,
  chapterId: CHAPTER,
  conceptId: 'lens-systems',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const second = rng.bool(0.5) ? 'concave' : 'convex';
    const { f1, F2, s, a } = rng.pick(TWO_LENS.filter((c) => c.second === second));
    const f2 = second === 'concave' ? -F2 : F2;
    const v1 = 1 / (1 / f1 - 1 / a);
    const u2 = v1 - s;
    const v2 = 1 / (1 / f2 + 1 / u2);
    const virtualObject = u2 > 0;
    return numeric({
      prompt: `An object is ${a} cm in front of a thin convex lens of focal length ${f1} cm. A thin ${second} lens of focal length ${F2} cm stands ${s} cm beyond the first, on the same axis. Find the position of the final image, as the image distance v measured from the second lens.`,
      conventions: [CARTESIAN, 'A calculator may be used. Give v with its sign, to 3 significant figures.'],
      hints: ['Find the image formed by the first lens alone.', `Measure that image from the second lens: it is the second lens’s object${virtualObject ? ', a virtual one beyond the lens, so u₂ > 0' : ''}.`],
      working: [
        { title: 'First lens', text: `$\\dfrac{1}{v_1} = \\dfrac{1}{${f1}} + \\dfrac{1}{-${a}}$, so $v_1 = ${show(v1, 4).tex}\\,\\text{cm}$` },
        { title: 'Object for the second lens', text: `$u_2 = v_1 - ${s} = ${show(u2, 4).tex}\\,\\text{cm}$${virtualObject ? ' (a virtual object)' : ''}` },
        { title: 'Second lens', text: `$\\dfrac{1}{v_2} = \\dfrac{1}{${tx(f2)}} + \\dfrac{1}{${tx(Number(u2.toFixed(3)), 3)}}$` },
        { title: 'Answer', text: `$v_2 = ${show(v2, 3).tex}\\,\\text{cm}$ from the second lens` },
      ],
      explanation: 'Each lens acts on the light it receives: the image of the first is the object of the second, measured from the second lens with its own sign.',
      exact: v2,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: 1 / (1 / f1 + 1 / f2 - 1 / a), mistake: 'Treated the lenses as in contact', why: `The lenses are ${s} cm apart; 1/f = 1/f₁ + 1/f₂ holds only for lenses in contact.`, misconceptionId: 'separated-as-contact' },
        { value: 1 / (1 / f2 + 1 / v1), mistake: 'Did not measure the first image from the second lens', why: 'u₂ is the distance from the second lens to the first image: v₁ − separation.', misconceptionId: 'gap-not-subtracted' },
        ...(virtualObject ? [{ value: 1 / (1 / f2 - 1 / u2), mistake: 'Gave the virtual object a negative u₂', why: 'The light is still converging to a point beyond the second lens: that object is along the light, u₂ > 0.', misconceptionId: 'virtual-object-sign' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [a, f1, F2, s] = readNumbers(q.prompt);
    const f2 = q.prompt.includes('thin concave') ? -F2! : F2!;
    const r = traceSystem(
      [
        { kind: 'convex-lens', f: f1!, x: 0 },
        { kind: lensKind(f2), f: f2, x: s! },
      ],
      -a!,
    );
    return agreesTraced(q, r.v);
  },
};

/** Object–screen distances and the gap between the two sharp positions (cm), never the textbook exercise's pair. */
const DISPLACEMENT = [
  [80, 20],
  [80, 40],
  [100, 20],
  [100, 40],
  [100, 60],
  [120, 30],
  [120, 60],
  [150, 30],
  [150, 50],
  [160, 40],
  [160, 80],
  [200, 40],
  [200, 100],
] as const;

export const displacement: Template<NumericQuestion> = {
  id: `${CHAPTER}.displacement`,
  chapterId: CHAPTER,
  conceptId: 'lens-systems',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const [Dist, d] = rng.pick(DISPLACEMENT);
    const f = (Dist * Dist - d * d) / (4 * Dist);
    return numeric({
      prompt: `${rng.pick(NAMES)} fixes a lamp and a screen ${Dist} cm apart. Moving a convex lens between them, sharp images appear on the screen at two positions of the lens ${d} cm apart. Find the focal length of the lens.`,
      conventions: signedConventions(3, 'Give f'),
      hints: ['The two positions are mirror images of each other: u and v swap, so the lens positions are (D ± d)/2 from the lamp.', 'Use the lens formula at one position: f = (D² − d²)/4D.'],
      working: [
        { title: 'Positions', text: `$|u| = \\dfrac{D + d}{2} = ${n((Dist + d) / 2)}\\,\\text{cm}$, $v = \\dfrac{D - d}{2} = ${n((Dist - d) / 2)}\\,\\text{cm}$` },
        { title: 'Lens formula', text: `$\\dfrac{1}{f} = \\dfrac{1}{${n((Dist - d) / 2)}} + \\dfrac{1}{${n((Dist + d) / 2)}}$` },
        { title: 'Answer', text: `$f = \\dfrac{D^2 - d^2}{4D} = ${show(f, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: 'Because light paths can be reversed, an object at u giving an image at v also gives a sharp image with the two distances swapped. That needs D ≥ 4f.',
      exact: f,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: (Dist - d) / 4, mistake: 'Used (D − d)/4', why: 'f = (D² − d²)/4D: the squares matter.', misconceptionId: 'displacement-formula' },
        { value: (Dist * Dist + d * d) / (4 * Dist), mistake: 'Added the squares', why: 'f = (D² − d²)/4D, from the product of (D + d)/2 and (D − d)/2 over D.', misconceptionId: 'displacement-formula' },
        { value: Dist / 4, mistake: 'Used D/4', why: 'D = 4f only when the two positions merge (d = 0).', misconceptionId: 'displacement-formula' },
      ],
    });
  },
  verify: (q) => {
    const [Dist, d] = readNumbers(q.prompt);
    const f = q.exact!;
    // The lens x from the lamp makes a sharp image when its image distance equals the rest of the way to the screen.
    const miss = (x: number) => traceThinElement({ kind: 'convex-lens', f, u: -x }).v - (Dist! - x);
    const x1 = bisect(miss, f * (1 + 1e-9), Dist! / 2);
    const x2 = bisect(miss, Dist! / 2, Dist! * (1 - 1e-9));
    return agreesTraced(q, f) && near(x2 - x1, d!, 1e-6);
  },
};

export const systemTemplates = [twoLens, displacement] as Template[];
