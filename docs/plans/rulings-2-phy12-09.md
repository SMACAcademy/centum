# Rulings 2: examiner, XII-9 Ray Optics and Optical Instruments (`phy12-09`)

Examined 2026-11-28 against the 2026-27 reprint (checked privately, never quoted), `docs/research/cbse-physics.md`,
`docs/content-plan.md` §3.2 row 9 and §4, `docs/house-rules-physics.md` and `docs/briefs/optics-authoring.md`.
Each ruling gives the point, the decision and the reason. Probes are in `content/src/phy12-09/probes.test.ts`.

## R2-01 Sign convention and answer form

- **Point.** Every mirror and lens question must state the Cartesian sign convention, and say whether it wants a
  signed value or a size.
- **Decision.** Confirmed for every template. One correction: `telescope-image` (see R2-05).
- **Reason.** Every signed generator prints the convention and "Give v (u, f, h′, P) with its sign". A probe checks
  that any template whose answer can be negative says so on every seed. Magnifying powers, depths, shifts and
  angles are asked for as sizes, which the book also does.

## R2-02 Exam tags of the non-instrument templates

- **Point.** Easy and medium mirror, lens, refraction and prism templates carry cbse12, JEE Main and NEET but not
  JEE Advanced; only the complex board items carry JEE Advanced.
- **Decision.** No change.
- **Reason.** This is the convention XII-3 set (`CBSE` and `CBSE_ADV` in the kit), so that JEE Advanced mocks draw
  only complex items. It does not take any content out of scope. Instruments never carry JEE Advanced (row 9).

## R2-03 Book examples and exercises reproduced by generators

- **Point.** Some seeds printed the reprint's own numbers:
  - Exercise 9.1 (27 cm from a concave mirror of R = 36 cm) in `mirror-image` and `mirror-height`;
  - Example 9.7 in `lens-maker-n` (faces of 10 and 15 cm, f = 12 cm), `lens-in-liquid` (20 cm, n = 1.5, in water)
    and `lens-power` (f = 0.5 m);
  - Exercise 9.10 (30 cm convex with 20 cm concave) in `contact-pair`;
  - Exercise 9.16 (a 15 cm slab of n = 1.5) in `slab-shift`.

  The mirror lesson's check (lower half of a concave mirror covered) restated Example 9.1.
- **Decision.** Exclude each case, raise each template to version 2, and rewrite the check to cover the middle of
  the mirror. Probes fail if any seed prints these numbers, or the numbers of Exercises 9.6, 9.13, 9.19 or 9.27.
- **Reason.** ADR 0005: nothing may reproduce the book's examples or exercises. `pnpm audit:originality` with the
  real denylist found nothing. Note: the script reads the denylist's terms from `ORIGINALITY_DENYLIST`, not a path
  to the file, so the file's contents were passed in.

## R2-04 Telescope with the final image at the near point

- **Point.** `telescope-near`, m = (f_o/f_e)(1 + f_e/D), was an Entrance item (JEE Main and NEET only).
- **Decision.** Make it a CBSE practice item: cbse12, JEE Main and NEET (still not JEE Advanced), 2 marks, in
  Medium practice instead of Entrance form. The telescope lesson and the quick sheet now give the formula. Version 2.
- **Reason.** The reprint asks it in its exercises (9.27(b)). The CBSE line is "astronomical telescopes … and their
  magnifying powers", which includes it, and board papers ask it. By contrast, separated lenses and the
  displacement method stay Entrance: they appear only as exercises and the CBSE syllabus names only "thin lenses in
  contact".

## R2-05 `telescope-image`: size or signed height

- **Point.** It asked for "the height of the image formed by the objective". That image is inverted, so its height
  is negative in the Cartesian convention, but the answer was positive and the prompt did not say which form.
- **Decision.** Ask for "the size of the image", and add the convention "as a length, without a sign". Version 2.
- **Reason.** The answer form must be stated (house rules §9, the optics brief).

## R2-06 Refractive index of a plastic

- **Point.** `light-speed` gave a "transparent plastic" n = 2.4, 2.0 or 1.2.
- **Decision.** Use speeds of 1.92, 2.00, 2.20 and 2.25 × 10⁸ m s⁻¹: n from 1.36 to 1.56. Version 2.
- **Reason.** House rules §16 (believable values): clear plastics lie near 1.3 to 1.6. The speeds are exact to 3
  figures, so the printed prompt gives the answer, and they divide 3 by hand.

## R2-07 Hand arithmetic in CBSE generators

- **Point.** Some CBSE numericals divide by 1.33, 1.62, 2.42 or 0.423 (for example c/n and apparent depth).
- **Decision.** No change.
- **Reason.** Content-plan §4 asks for numbers that work out by hand, not integers. Division to 3 significant
  figures is a board skill. Every prompt prints the values it uses, and sines are printed. Entrance items that need
  roots say a calculator may be used; a probe checks that no CBSE item says so.

## R2-08 `lens-maker-f`: R₂-sign feedback

- **Point.** For a biconcave lens, the wrong-sign option said "the second face of a biconvex lens … R₂ < 0".
- **Decision.** The reason now depends on the shape: R₂ > 0 for a biconcave lens. Version 2.
- **Reason.** Feedback must explain the learner's own case; for the biconcave lens the old text was wrong.

## R2-09 Hand-written items

- **Point.** Three items:
  - In hw:12, option d (diverging, 2 cm) was not what "read 1/P as centimetres" gives.
  - In hw:30, option d (10 cm beyond the concave lens) was labelled "did not measure from the second lens", which
    gives 20 cm in front.
  - hw:18 listed the two pairs of similar triangles as separate steps in a fixed order, though either may come
    first.
- **Decision.**
  - hw:12 option d becomes 0.5 cm.
  - hw:30 option d is named "ignored the second lens", with a new misconception `second-lens-ignored`.
  - hw:18 merges the two triangle steps into one.
- **Reason.** Every wrong option must be the result of its named mistake, and an order item must have one right
  order. In hw:19 the last step produces 1/f, which needs the object-at-infinity step before it, so that order is
  unique and stays.

## R2-10 Lab Explain cards on placeholder values

- **Point.** The `rayoptics` model reports placeholder values in four cases: f = 0 for a plane mirror or a pair of
  no power, v = 0 for an image at infinity, r = 0 under total internal reflection, and δ = 0 for a ray that does not
  emerge. The Explain cards printed these as facts. For example, during the Watch step at 45° in glass the card said
  the refracted ray makes 0° with the normal. All four cases can be reached: the object passes through F when the
  play button walks it in.
- **Decision.** Each card now has a `when` that keeps it to the states where its numbers hold. New cards cover the
  plane mirror, an object at the focus, total internal reflection, a ray trapped inside the prism and a prism that
  no ray gets through.
- **Reason.** Every Explain card must be true and reachable. The probes run the model at each of these states. Every
  Watch step, Predict explanation, Challenge success line and the experiment's f = −15 cm were checked on the model
  and are right.

## R2-11 Facts

- **Point.** The lesson gave dense flint glass (n = 1.62) a critical angle of about 37°. Card 16 put a concave lens's
  image "between −f and 0". Card 13 left out n. The microscope exam note put the first image inside F_e.
- **Decision.**
  - The lesson gives 38°, and its table gains glass of n = 1.5 (about 42°).
  - Card 16: the image is between f and 0, within |f| of the lens on the object's side.
  - Card 13 states n = 1.5.
  - The exam note says "at F_e (normal adjustment) or just inside it".
- **Reason.**
  - sin⁻¹(1/1.62) = 38.1°. The reprint's table prints 37.31°, which does not follow from its own n.
  - −f > 0 is behind a concave lens.
  - In normal adjustment the first image is at F_e.

## R2-12 Things checked and left as they are

- **Point.** Checked and found right:
  - the derivations' marks and signs (mirror equation, spherical surface, lens maker, prism);
  - the long answers' totals;
  - kerosene for the book's turpentine example;
  - the claim that a simple magnifier reaches only about 9×, and that focal lengths far below 1 cm are hard to make
    (both are the book's facts, reworded);
  - the passing remark on dispersion in the prism lesson, which nothing tests (the misconception
    `red-deviates-more` is unused);
  - mirror-image and lens-image, where "u put in as positive" and "the other element's formula" give the same value
    and the harness keeps one.
- **Decision.** No change.
- **Reason.** Each agrees with the reprint and with recomputation. The duplicated value is still the result of the
  mistake it names.
