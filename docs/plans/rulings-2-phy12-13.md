# Rulings 2: examiner, XII-13 Nuclei (`phy12-13`)

Examined 2026-12-15 against the 2026-27 reprint of chapter 13 (checked privately for facts and masses, never quoted),
`docs/content-plan.md` (row 13), `docs/briefs/examiner-brief.md`, `docs/house-rules-physics.md` and the chapter map
`docs/chapters/physics-12-13.md`. The lab was run against `packages/physics-models/src/nucleus.ts` and drawn with
`packages/lab-render/src/nucleus/renderer.ts`. Each ruling gives the point, the decision and the reason. R2-01, R2-03,
R2-04, R2-07, R2-09 and R2-10 answer the author's six questions. The probes are in
`content/src/phy12-13/probes.test.ts`.

## R2-01 Helium is set as `\text{He}`; the harness's pronoun rule reads prose only

- **Point.** The pronoun rule matched a whole-word "he" anywhere in a question's text, TeX included, so the chapter
  set helium as `\text{H}\text{e}` and wrote it out in words in prose. That is a workaround for a harness fault, and
  it would bite every later chapter with helium (or Hf, Hg, Ho in prose).
- **Decision.** Fix the harness, test first (`packages/generators/src/harness.test.ts`, "the pronoun rule reads prose
  only"). The rule now tests the prose (maths already replaced by `§`), and in that prose a capital `He` written as a
  nuclide or ion (⁴He, He²⁺, He-4) is not a pronoun. "He stops.", "Her speed" and "what she measures" are still
  flagged. `nuc()` emits `\text{He}` like any symbol, and the lessons, hand-written items and comments follow.
- **Reason.** A rule about English wording should read English, not TeX. The fix is narrow: the lower-case and
  sentence-initial pronoun is still caught, and only a symbol bound to a mass number, charge or hyphenated A escapes.

## R2-02 The kit's repeat filter is relative, so tiny energies are not taken for repeats

- **Point.** The brief asks each examiner to check the kit for the absolute floor found elsewhere. `numeric()` dropped
  a wrong value as a repeat when it was within `1e-9 × max(1, |v|)` of one already kept, so any two values below 10⁻⁹
  counted as equal. In `fission-q`'s joule branch the "mass difference in u taken as MeV" slip (3.0 × 10⁻¹⁴ J) was
  dropped as a repeat of the eV-for-MeV slip (2.8 × 10⁻¹⁷ J): every seed of that branch offered one slip, not two.
- **Decision.** The test is relative only, `1e-9 × max(|v|, |e|)`, tested first in `templates/kit.test.ts`. A probe
  checks that a slip missing from any question is either within 2% of the answer or a true repeat; the joule branch now
  always offers both slips.
- **Reason.** Energies in joules and masses in kilograms are this chapter's everyday numbers; a filter for repeats
  must not depend on the unit.

## R2-03 The curve's `reactions` layer draws the lab's own fusion, not D–T

- **Point.** The `reactions` layer always drew ²H + ³H → ⁴He arrows. The reprint's fusions are the Sun's
  proton–proton cycle and D + D; D–T is not in it, and the lab does not offer the model's D–T reaction.
- **Decision.** The renderer now follows the `reaction` parameter, tested first in
  `packages/lab-render/src/nucleus.test.ts`: for the Sun's reaction and for fission (the lab's default) one fusion
  arrow climbs from ¹H to ⁴He; the two D–T arrows are drawn only when the D–T reaction is chosen, which this lab never
  does. The fission arrows (²³⁵U to ¹⁴¹Ba and ⁹²Kr) are unchanged.
- **Reason.** The picture should show the reaction the learner studies. Hydrogen to helium is the one the reprint
  teaches and the one the lab's reaction selector offers.

## R2-04 The model curve peaks at A = 61: keep it, and say "broad top", with the reprint's A = 56 for the exam

- **Point.** The dashed model curve (a smooth five-term fit) peaks at A = 61 (8.84 MeV) and gives 8.84 MeV at 56 too.
  The lab said "a peak near A = 60"; the lessons and the reprint say about 8.75 MeV near A = 56.
- **Decision.** Acceptable, relabelled. The curve is flat-topped (the values at 56 and 61 differ by 0.005 MeV) and
  real nuclei are most tightly bound from ⁵⁶Fe to ⁶²Ni, so A = 61 is not wrong for a smooth model; hiding the curve
  would lose the lab's point. The Watch step now says "a broad peak near A = 56" and puts the marker at 56 (a probe
  checks that `atPeak` is 1 there), the curve preset is 56 instead of 60, and the "top of the curve" challenge's
  success text calls the top broad and tells the learner to quote the reprint's about 8.75 MeV near A = 56 in the
  exam. The ⁵⁶Fe Watch step adds that the reprint rounds its 8.79 MeV to about 8.75. The "up to about A = 126" claim
  of the second challenge was checked: the model gives 8.50 MeV at 126 and the last A ≥ 120 with more than 8.5 MeV is
  within one of 126.
- **Reason.** The model's peak window (61 ± 6) already contains 56; only the words pointed learners at 60.

## R2-05 Each mass, power source and mass loss is paired with something real

- **Point.** `mass-energy-joules` paired its masses with objects at random ("0.50 mg, about that of a small paper
  clip"; a paper clip is about 0.5 g). `mass-from-power` had "a large solar farm" losing mass, but a solar farm's
  output is the Sun's lost mass, not its own. `defect-to-mev` paired its mass losses with settings at random (a
  fission losing 0.0048 u, a nucleus whose defect was 0.212 u).
- **Decision.** Corrected, version 2. Each mass now has one object of about that mass (1.0 mg a coarse grain of sand
  … 5.0 g a sheet of A4 paper); a probe checks every mass always comes with the same object. The solar farm became a
  300 MW small modular reactor. `defect-to-mev` has a pool per setting: fissions 0.186–0.212 u, fusions 0.0186–0.0256 u,
  light-nucleus reactions 0.0048–0.0256 u, and nuclei with the defects of ⁴He, ⁷Li, ⁹Be, ¹¹B and ¹²C; a probe checks
  the energy range of each setting and that a "nucleus" defect is one of a real light nucleus.
- **Reason.** House rules: a setting is part of the physics, and a wrong-sized object teaches a wrong sense of scale.

## R2-06 The fission slips say what they compute

- **Point.** `fission-q`'s "Left the neutrons out of the mass sums" was computed with the incoming neutron still
  counted and only the three freed neutrons left out (≈ 2992 MeV). The joule branch's "Turned the mass difference in u
  straight into joules" was Δm(u) × 1.6 × 10⁻¹³, i.e. the 931.5 left out. `fission-estimate`'s "Gave the gain per
  nucleon" and "Counted all A nucleons as bound" were vague.
- **Decision.** Reworded to the computation, version 2: "Left out the three neutrons that come out"; "Left out the
  931.5: took the mass difference in u as MeV"; "Gave the average gain per nucleon"; "Multiplied the average gain per
  nucleon by all A nucleons". The probes recompute each from the printed masses. `neutron-separation`'s sign slip now
  reads "Took the mass before minus the mass after".
- **Reason.** A diagnosis is only useful if the named mistake gives the value shown.

## R2-07 `fuel-energy`: verify is exact, and the coal comparison is true

- **Point.** verify checked the answer only against E = mc² in SI units at a tolerance of 2 × 10⁻³, because the
  prompt's 1 MeV = 1.6 × 10⁻¹³ J differs from SI by 0.14%. The explanation said "a few grams of uranium give as much
  energy as thousands of tonnes of coal"; one gram of ²³⁵U gives about 8 × 10¹⁰ J, several tonnes of coal.
- **Decision.** The tolerance is acceptable only as a second check. verify now first re-solves exactly (1e-9) with
  modern-sim's eV-to-joule route at the stated 1.6 × 10⁻¹⁹ C, and requires the prompt to state the joule value that
  route uses; E = mc² stays at 2 × 10⁻³ as a check of the powers of ten. The explanation now says one gram matches
  several tonnes of coal. Version 2.
- **Reason.** A loose tolerance cannot catch a 0.1% slip; an exact route with the prompt's own constant can.

## R2-08 Every wrong option names a misconception it actually shows

- **Point.** Several tags did not match the mistake: `size-change`'s volume slips were tagged as radius slips and
  "the volume is fixed" as "heavier nuclei are denser"; `binding-joules`' MeV-for-joules slip as "no conversion"; and in
  the lessons and hand-written items, "left out the 931.5" as "divided by 931.5", "the electrons' binding" as "binding
  energy held", "nucleons destroyed" as a per-nucleon slip, "rest mass conserved" as "balanced by atoms", and others.
- **Decision.** Retagged. New misconceptions where none fitted: `volume-not-cubed`, `density-not-ratio`,
  `atom-mostly-nucleus` (nuclear-size), `binding-in-mev`, `binding-electrons` (mass-defect), `u-as-mev` (mass-energy),
  `nucleons-destroyed` (binding-curve), `rest-mass-conserved`, `nucleons-fix-mass` (q-value), `heat-splits-nuclei`
  (fusion), `fusion-chain-reaction`, `fusion-fuel-rare` (controlled-fusion) and `z-not-element` (composition). The
  α-then-β item's "stopped after the α decay" is now `beta-no-change`. Lesson check 4 d ("largest per nucleon for the
  heaviest nuclei", tagged `most-total-most-stable`) is left: the near-miss is the same belief seen from the totals.
- **Reason.** Misconception tags drive the learner's review; a wrong tag sends them to the wrong fix.

## R2-09 Atomic masses as data in the kit, and R₀ = 1.2 fm from modern-sim: acceptable

- **Point.** `templates/kit.ts` holds the chapter's atomic masses as literals, and R₀ comes from modern-sim's default.
- **Decision.** Acceptable. The masses agree with standard mass tables to six decimals, every prompt prints the masses
  it uses (verify reads them back from the prompt), and a probe checks the kit's masses equal the nucleus model's for
  all twelve nuclides both hold, and that every kit nuclide has a positive defect and a binding energy per nucleon on
  the real curve. R₀ = 1.2 fm is the reprint's value and is stated in every prompt that uses it. Moving the masses into
  `@centum/facts` (one table for kit, model and checker) is a platform item, not a blocker.
- **Reason.** No answer depends on a number the learner was not given, and the two copies are tested equal.

## R2-10 No decay-law or half-life items: agreed for CBSE; a platform gap for JEE Advanced

- **Point.** The chapter has α/β/γ decay items but none on N = N₀e^(−λt) or half-lives.
- **Decision.** Agreed. Radioactivity (13.6) is NCERT-only for CBSE 2026-27 and the reprint teaches no decay law;
  the content plan (row 13, "+decay law") marks quantitative decay as a JEE Advanced extra. It needs a decay route in
  modern-sim for verify, which does not exist, so it is a follow-up, not a fault here. Note for the content plan: this
  chapter tags `radioactivity` and `controlled-fusion` for JEE Main and NEET as the plan says; whether those syllabi
  still list radioactivity is a content-plan question for the platform.
- **Reason.** An item without an independent checker cannot be added under the house rules.

## R2-11 Two facts corrected: 26.7 MeV and "a million times"

- **Point.** Card 23, the lesson's fusion table and hand-written item 26's model answer said four protons give
  helium-4, two positrons and two neutrinos "releasing 26.7 MeV". Four protons alone release about 24.7 MeV; 26.7 MeV
  is for four hydrogen atoms, the positrons annihilating with electrons. Card 21 and a quick-sheet trap said fission
  gives "about a million times" a chemical reaction per atom; 200 MeV against a few eV is about 5 × 10⁷.
- **Decision.** The 26.7 MeV lines now count the positrons' annihilation (four hydrogen atoms, 26.7 MeV in all);
  card 21 and the quick sheet say "tens of millions of times". Lesson check 9 ("some ten million times") stands.
- **Reason.** Both are the kind of number a learner carries into an exam.

## R2-12 `q-value` and `q-sign` state mₙ even when no neutron takes part: left

- **Point.** Every Q-value prompt ends "Take mₙ = 1.008665 u and 1 u = 931.5 MeV/c²", including reactions without a
  neutron.
- **Decision.** Left. The constants sentence is uniform, the extra constant costs nothing, and board papers routinely
  give a list of masses larger than the question needs. Making it conditional would touch `CONSTANTS_USED` and the
  chapter test for no gain.
- **Reason.** Not an error; a style choice.

## Checked and left as written

- Every template re-worked by hand at report seeds 1–3 and at seeds 4–5, and by the probes at seeds 4–203 from the
  printed prompt, every branch forced: fission-q in MeV, J and per nucleon; size-change radius, volume and density;
  Q positive and negative; α, β⁻ and β⁺ decay; every defect-to-mev setting. Hand-written item 11 (⁴⁰Ca: 0.36707 u,
  341.9 MeV, 8.55 MeV), item 15 (162 MeV) and item 20 (18.35 MeV) re-worked by hand.
- Facts against the reprint: R₀ = 1.2 fm; nuclear density about 2.3 × 10¹⁷ kg/m³; 1 u = 931.5 MeV; the peak of about
  8.75 MeV near A = 56 and 7.6 MeV for uranium; the Coulomb barrier of about 400 keV for two protons; the Sun's core at
  about 1.5 × 10⁷ K and helium burning near 10⁸ K; 1 kg of uranium about 10¹⁴ J against 1 kg of coal about 10⁷ J.
- Originality: no reprint worked nuclide (¹⁶O, ¹⁴N, ⁵⁶Fe, ²⁰⁹Bi, ⁶³Cu) in a binding-energy item, no reprint fusion
  (p + p, D + D) in a Q-value or fusion item, the fission reaction uses ¹⁴¹Ba + ⁹²Kr + 3n (not the reprint's three), no
  240 → 2 × 120 estimate, no 1 g → 9 × 10¹³ J and no 1 kg fuel item; each is a probe. The originality audit passes.
- The lab: O-16 3.0 fm, U-238 7.4 fm, the same density for every nucleus, ⁴He 0.0304 u and 28.3 MeV, ⁵⁶Fe 8.79 MeV
  (the highest in the lab), ²³⁸U 7.57 MeV, fission 0.19 u and 173 MeV, the Sun 26.7 MeV and over five times fission's
  energy per nucleon; every Watch step, prediction and challenge agrees with the model.
- `radius-ratio` draws ten different pairs over the probe seeds; the report's seeds 1–3 happened to share one.
