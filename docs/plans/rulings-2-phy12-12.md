# Rulings 2: examiner, XII-12 Atoms (`phy12-12`)

Examined 2026-12-15 against the 2026-27 reprint of chapter 12 (checked privately, never quoted beyond a few words),
`docs/research/cbse-physics.md` (the chapter 12 rows in §3.1, the sample-paper map with Q11, Q13 and Q21 A/B, and the
NCERT-vs-CBSE table), `docs/briefs/modern-authoring.md`, `docs/house-rules-physics.md` and the Review Focus of the
phase 2D plan. The lab was run against `packages/physics-models/src/hydrogen.ts` and drawn by
`packages/lab-render/src/hydrogen/renderer.ts`. Each ruling gives the point, the decision and the reason. R2-01 to
R2-07 answer the six questions put to the examiner.

## R2-01 `line-count` and `electron-impact` stay CBSE

- **Point.** The reprint does not print n(n − 1)/2 or a rule for the lines after electron bombardment. Are the two
  items CBSE or Entrance?
- **Decision.** CBSE (`cbse12` with the entrance tags), as written. `line-count` stays in L06, L07 and the practice
  pool; `electron-impact` stays in L08 and the checkpoint. Card 11 and the quick sheet keep n(n − 1)/2.
- **Reason.** Both follow in one step from Bohr's third postulate (hν = Eᵢ − E_f for every pair of levels), which is
  in the syllabus line "Bohr model of hydrogen", and the reprint's own exercises ask what lines hydrogen gives when an
  electron beam excites it, which is `electron-impact`'s question. Neither asks a wavelength, so the "line spectra
  qualitative only" restriction is kept: the answer is a count. Board papers set both forms.

## R2-02 Series names and regions are acceptable for CBSE, qualitatively

- **Point.** CBSE items name Lyman, Balmer and Paschen and their regions; the lab's `series` label says which level
  each lands on, which the reprint's text does not state.
- **Decision.** Acceptable. CBSE items may name a series and its region (hand-written item 7, card 10, the line-spectra
  lesson); no CBSE item asks which level a series ends on, or any number about a series. The lab's label "Balmer
  (lands on n = 2)" stays, as a reading of the diagram the learner is looking at.
- **Reason.** The chapter map records that the reprint names the three series only in a figure (its extracted text
  names none; the figure itself was not inspected here), and "which series is visible" is a qualitative fact of the
  kind the restriction allows. Which level a jump lands on is shown, not asserted: the
  arrow in the lab ends on that level. The landing-level rule as a fact to recall stays in the Entrance lesson.

## R2-03 Closest approach is checked through `@centum/em-sim`: acceptable

- **Point.** `closest-approach`, `closest-approach-change` and `alpha-energy` verify with `turningPoint` (em-sim's
  `potentialOfCharges` and bisection), not with modern-sim.
- **Decision.** Acceptable as an independent check.
- **Reason.** The check solves the energy balance K = 2e·V(d) numerically from the numbers printed in the prompt, with
  em-sim's potential of a point charge; it never uses d = 2Zke²/K. A wrong charge (e for 2e), a missing square or a
  unit slip in the generator cannot agree with it. The closest approach is electrostatics, which is what em-sim
  models; modern-sim has no route for it. The probes recompute every value from the prompt a third way.

## R2-04 The stated values in the kit are acceptable

- **Point.** 13.6 eV, r₁ = 5.3 × 10⁻¹¹ m, v₁ = 2.2 × 10⁶ m/s and R = 1.097 × 10⁷ m⁻¹ (Entrance) are named constants in
  the kit, not facts, checked against `BOHR_PRECISE`.
- **Decision.** Acceptable as they are.
- **Reason.** They are values the reprint states (R excepted, which it does not print and which only Entrance items
  use), not measured constants, so `@centum/facts` is not their home. Every prompt that uses one states it
  (`chapter.test.ts` checks this word for word), `kit.test.ts` checks each against modern-sim's precise orbit (13.6 to
  1 part in 10³; r₁ and v₁ to 1%; R to 1 part in 10³), and every answer built on one is verified against
  `BOHR_PRECISE`, so a wrong stated value cannot pass.

## R2-05 `energy-from-constants` giving E₁ = −2.16 × 10⁻¹⁸ J is acceptable

- **Point.** With the stated h, mₑ, e and ε₀, mₑe⁴/(8ε₀²h²) is 2.163 × 10⁻¹⁸ J; the reprint prints −2.18 × 10⁻¹⁸ J.
- **Decision.** Acceptable, as written: the prompt states the four constants, the answer is what they give, and the
  explanation says that the reprint's −2.18 × 10⁻¹⁸ J uses more precise ones. A probe pins −2.16 × 10⁻¹⁸ J for n = 1.
- **Reason.** House rules §7: the question gives the values that change its answer, and the answer follows them. A
  learner who works with 9.11 × 10⁻³¹ kg and 1.602 × 10⁻¹⁹ C lands within 1% of the key, inside the default tolerance.

## R2-06 The lab reads −13.6, −3.40 and −1.51 eV

- **Point.** The `hydrogen` model built its levels from hc·R with the rounded facts, so the ground state was
  −13.634 eV and n = 2 read −3.41 eV where the reprint prints −3.40; n = 5 drew as −0.55 eV against the lesson's −0.54.
  The renderer printed energies to 2 decimals (−13.63, −3.41), ignoring the spec's 3 significant figures.
- **Decision.** Fixed, tests first.
  - The model's levels are Eₙ = −13.6 Z²/n² eV, from the named constant `GROUND_STATE_EV = 13.6` with a comment citing
    the reprint. The wavelengths still come from R, so H-α stays at 656 nm and E·λ = 13.6 eV/R = 1240.0 eV nm. The
    frequency readout (c/λ) is within 0.3% of photon energy/h with h = 6.63 × 10⁻³⁴ J s; no activity checks it.
  - The renderer prints every energy and wavelength to the significant figures in `visualization.options.figures`
    (3 by default; a value that is not a whole number from 1 to 6 falls back to 3). The CBSE lab sets it from the same
    constant as its energy readouts, and `chapter.test.ts` checks the two agree. The levels now read −13.6, −3.40,
    −1.51, −0.850, −0.544 and −0.378 eV, the 2 → 1 jump 10.2 eV and the 3 → 1 jump 12.1 eV.
  - `modern-authoring.md` and the chapter map say so. Every other lab passes unchanged; no other lab uses this model.
- **Reason.** A Discover lab must show the numbers the learner will write in the exam.

## R2-07 The CBSE lab draws no series limit; wavelengths stay as observations

- **Point.** The spectrum layer always drew a dashed series-limit marker labelled "limit", and labelled the line's
  wavelength and the strip's wavelength scale. Line spectra are qualitative for CBSE.
- **Decision.** A renderer option `seriesLimit` (on by default, so an Entrance lab can still use it) hides the marker
  and its label; the CBSE lab sets `seriesLimit: false`. The line's wavelength, the scale and the UV, visible and IR
  bands stay.
- **Reason.** Series limits are excluded for CBSE outright (modern-authoring, CBSE depth), and the spec already leaves
  out the `seriesLimit` readout, so the canvas should not draw what the readouts omit. A wavelength shown beside a line
  is an observation, not a calculation: modern-authoring allows wavelength readouts as qualitative observations, the
  spec already shows the `wavelength` readout, and the reprint itself has a figure of hydrogen's emission lines. No
  activity, prediction or challenge checks a wavelength or a frequency (`chapter.test.ts`).

## R2-08 The kit's repeat check is relative; no two slips share a value

- **Point.** As in XII-11 (rulings-2-phy12-11 R2-06), `numeric()` treated two wrong values as repeats when they
  differed by less than 10⁻⁹ × max(1, |v|). Every wrong value in metres, J s or joules is far below 10⁻⁹, so only the
  first survived (counted over seeds 1–300): `orbit-radius` lost "divided by n²", `angular-momentum` lost two of its
  three slips, `radius-from-constants` lost "n for n²" and, above n = 1, "e for e²", `orbit-debroglie` lost "r₁ for
  every orbit", `energy-from-constants` lost both of its slips, `hydrogenic-ion` (radius) lost "divided by Z²" in most
  seeds, `closest-approach` lost "MeV used as joules" and `alpha-energy` lost "left the distance in fm". In `angular-momentum` at n = 2, "used n²" (4h/2π) and
  "divided by π" (2h/π) are the same number.
- **Decision.** The check is relative only (10⁻⁹ × the larger size), tested first in `kit.test.ts`. At n = 2,
  `angular-momentum` offers only the π slip. A probe checks every numeric template for repeats and for wrong values
  within 2% of the answer, and each template's slips one by one. Versions raised.
- **Reason.** A named mistake the generator writes must reach the learner, and one value cannot name two mistakes.

## R2-09 Wrong options tagged with the mistake they show

- **Item 24** (L = 3h/2π) tagged its options `any-orbit` and `quantised-energy-postulate`, neither of which is the slip
  shown. It moves to `bohr-orbits` (whose subject, L = nh/2π, it shares) and tags `L-no-2pi`, `L-proportional-n2` and
  `L-same`; it stays in L04.
- **Item 22** (λ against n): "λ ∝ n²" is the one-wave-per-orbit slip and "λ ∝ 1/n" is the r₁-for-every-orbit slip
  (2πr₁/n); they were tagged the other way round and as "radius not circumference". Relabelled, with the working in
  the feedback.
- **Items 10 and 11** (derivations in order) tagged a wrong order `radius-proportional-n` and `energy-positive`. New
  misconceptions `radius-derivation-order` (bohr-orbits) and `energy-derivation-order` (bohr-energy) name the slip.
- **Lesson check 3**: "added the sizes of K and U" was offered as E = 2K, but K + 2K = 3K. The option is now E = 3K.
- **Reason.** A distractor must be the number its named mistake gives, and its tag must name that mistake.

## R2-10 `kinetic-potential` gives only energies a hydrogen orbit has (v2)

- **Point.** The total energies included −6.8, −2.5 and −4.2 eV, which are no level of hydrogen (Eₙ = −13.6/n² eV),
  and −13.6 eV, which with "find K and U" is the reprint's own exercise.
- **Decision.** The totals are hydrogen's n = 2 to 6 levels to 3 figures: −3.4, −1.51, −0.85, −0.544 and −0.378 eV.
- **Reason.** A prompt must not describe a hydrogen atom the chapter has just shown cannot exist.

## R2-11 Originality: three items twinned the reprint (v2)

- **Point.** `alpha-energy` with gold and 30 fm is the reprint's closest-approach example run backwards;
  `transition-frequency` with a 2.3 eV gap is its exercise on the frequency for a stated gap; `electron-impact` with
  12.5 eV electrons on room-temperature hydrogen is its exercise number for number.
- **Decision.** 30 fm, the 2.3 eV gap and the 12.5 eV beam are no longer drawn (35 fm, 2.8 eV and 12.3 eV take their
  places). The reprint's 7.7 MeV is not among `closest-approach`'s energies. The probes check none appears.
- **Wording.** A word-run comparison of every pack string with the reprint found four lines sharing 7 to 13 words with
  it: lesson check 1's key, the opening of the bohr-limitations lesson, item 23's assertion and card 3's example. All
  four are reworded. What remains are runs of 8 words or fewer of plain physics phrasing ("the total energy of the
  electron in", the section title "de Broglie's explanation of Bohr's second postulate").
- **Reason.** House rules §14: original numbers and settings.

## R2-12 `electron-impact`'s working compares to 4 figures (v2)

- **Point.** At 13.1 eV the working read "E₅ − E₁ = 13.1 eV ≤ 13.1 eV < E₆ − E₁": true for 13.056 eV, but not as
  printed.
- **Decision.** The gaps in the working are shown to 4 figures (13.06 ≤ 13.1 < 13.22). A probe reads the printed
  comparison back and checks it holds.
- **Reason.** A worked solution must be right as the learner reads it.

## Checked and left as written

- Every generator re-worked by hand at report seeds 1–3, and by the probes at seeds 4–203 from the printed prompt
  (`probes.test.ts`), with k = 9 × 10⁹ N m² C⁻², e = 1.6 × 10⁻¹⁹ C, h = 6.63 × 10⁻³⁴ J s, mₑ = 9.1 × 10⁻³¹ kg,
  ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻², Eₙ = −13.6/n² eV, r₁ = 5.3 × 10⁻¹¹ m, v₁ = 2.2 × 10⁶ m/s and R = 1.097 × 10⁷ m⁻¹ as
  stated. Every branch is forced. With the stated constants r₁ = 5.32 × 10⁻¹¹ m and v₁ = 2.18 × 10⁶ m/s.
- Facts against the reprint: Thomson 1898; Geiger and Marsden with 5.5 MeV alpha particles from bismuth-214 on gold
  foil 2.1 × 10⁻⁷ m thick; about 0.14% turned by more than 1° and about 1 in 8000 by more than 90°; nucleus 10⁻¹⁵ to
  10⁻¹⁴ m, atom 10⁻¹⁰ m; Bohr in Rutherford's laboratory in 1912 and his model in 1913; Balmer's formula in 1885; de
  Broglie's explanation in 1923, ten years after Bohr; −13.6, −3.40 and −1.51 eV; 10.2 and 12.09 eV; the failure for
  helium and for line intensities. Card 3's "gold about 50 times heavier than an alpha particle" is 197/4.
- Scope: no CBSE item names the Rydberg constant, a series limit, wavenumbers, He⁺ or Li²⁺, or asks a hydrogen line's
  wavelength (`chapter.test.ts`); L10 is Entrance and optional. The reprint's exercises do ask a photon's wavelength for
  one jump; the chapter keeps to modern-authoring's rule that CBSE items give energies and frequencies only, which
  the syllabus's "qualitative only" supports. De Broglie's explanation is a CBSE board item (item 16, sample paper
  Q21 B).
- The lab: the 3 → 2 jump 1.89 eV; 3 → 5 raises it to 2.86 eV; 5 → 1 gives 13.1 eV in the ultraviolet and 5 → 3
  0.97 eV in the infrared; 4 → 3 (0.66 eV) is the least energetic jump the controls allow; n²|Eₙ| = 13.6 eV and
  r ∝ n²; every Watch step, prediction, challenge and the exam form agree with the model (probes).
