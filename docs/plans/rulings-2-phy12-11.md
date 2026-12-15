# Rulings 2: examiner, XII-11 Dual Nature of Radiation and Matter (`phy12-11`)

Examined 2026-12-15 against the 2026-27 reprint of chapter 11 (checked privately, never quoted beyond a few words),
`docs/research/cbse-physics.md` (the chapter 11 rows, the sample-paper map with Q30 as the case study, and the
NCERT-vs-CBSE table), `docs/briefs/modern-authoring.md`, `docs/house-rules-physics.md` and the Review Focus of the
phase 2D plan. The lab was run against `packages/physics-models/src/photoelectric.ts`. Each ruling gives the point,
the decision and the reason. R2-01 to R2-05 answer the author's five questions.

## R2-01 `debroglie-energy` stays CBSE: λ = h/√(2mK) and λ = h/√(2meV)

- **Point.** The reprint prints λ = h/p, K = ½mv² (as p²/2m in the working of its examples) and "an electron
  accelerated through V gains eV", but does not print λ = h/√(2mK) or λ = h/√(2meV) as formulas. Is an item built on
  them in CBSE scope?
- **Decision.** In. The concept, `debroglie-voltage`, `debroglie-kinetic`, `debroglie-ratio` and their lesson and
  cards keep `cbse12`. Every prompt says the particle starts from rest and states h, e and mₑ.
- **Reason.** Each is two steps from relations the reprint prints (p = √(2mK), then λ = h/p), the reprint's own worked
  examples take exactly those steps for an electron and for an accelerated particle, and CBSE papers set "an electron
  accelerated through V: find λ" every few years. Depth is application, not a new formula.

## R2-02 The lab's work functions are acceptable as "this lab's values"

- **Point.** The reprint no longer prints a table of work functions; caesium's 2.14 eV appears only in a worked
  example. The lab's Cs 2.14, K 2.30, Na 2.75, Ca 3.20, Cu 4.65 and Pt 5.65 eV come from nowhere a learner can check.
- **Decision.** Acceptable. They are typical measured values, the metal selector already calls them this lab's
  values, every generated or hand-written question states its own φ₀, and caesium's agrees with the reprint. Two
  wording fixes: "What this lab simplifies" no longer calls them "round values" (they are not round), and the model's
  comment no longer says they are the reprint's table.
- **Reason.** No assessed answer depends on a value the learner was not given.

## R2-03 At a fixed power the lab's saturation current falls as the frequency rises: acceptable, with wording fixed

- **Point.** The model frees one electron per 100 photons, so at a fixed power in mW a higher frequency (fewer photons
  per joule) gives a smaller saturation current. The reprint compares frequencies at the same intensity and draws one
  saturation current for all of them.
- **Decision.** Acceptable as it stands, because no item, prediction, challenge or Watch step relies on it (a probe
  now checks that none asks what the wavelength does to the current) and "What this lab simplifies" says so. That
  card now drops "slightly" (the current more than doubles from 250 to 550 nm), tells the learner to answer exam
  questions from the reprint's figure, and also states the lab's second departure: every freed electron is collected
  at 0 V, so the current is at saturation there, whereas a real photocell's current levels off only at some positive
  potential (hand-written item 5 and the lesson describe the real tube). The Watch step on saturation says the same.
- **Reason.** A simplification is fair when it is named and nothing marked depends on it. A constant-photon-flux
  option in the model would remove the difference; that is a platform item, not a blocker.

## R2-04 Explain cards hide only for the readouts they fill

- **Point.** Every Explain card hid while `emits = 0` or `noElectrons = 1`, including the photon card, "In the exam"
  and "What this lab simplifies".
- **Decision.** Not right for every card. A card hides while a flag is set only if it fills a readout whose
  `unavailable` rule that flag triggers (`kMax`, `stoppingPotential`, `vMax`, `collected`). The photon card fills
  only photon energy, threshold wavelength and photons per second, which are real below the threshold, so it shows in
  the photons view whenever the light is on (power above 0), below the threshold too: that is when the learner most
  needs "one photon, one electron". "What this lab simplifies" is true in every state and has no condition. The
  Einstein, current, line and exam cards fill flagged readouts and keep hiding. `current` and `saturationCurrent`
  reading 0 below the threshold are measured zeros, not stand-ins. The chapter test now checks each card against the
  readouts it fills instead of hiding all of them.
- **Reason.** The rule exists so no stand-in value is ever explained; a card that fills none has nothing to hide.

## R2-05 Hand-written item 23 (the force on a half-reflecting surface) is Entrance, JEE only

- **Point.** Is the Entrance tag right, and should NEET have it?
- **Decision.** Right as tagged: `jee-main`, `jee-adv`, stage `entrance`, in L10 only.
- **Reason.** Radiation pressure is in neither the reprint (chapter 8 gives no momentum of light; chapter 11 gives a
  photon's momentum but no force on a surface) nor the CBSE or NEET syllabus. JEE Main and Advanced set it.

## R2-06 The kit's repeat check is relative (six templates, v2)

- **Point.** `numeric()` treated two wrong values as repeats when they differed by less than 1e-9 × max(1, |v|), an
  absolute floor of 10⁻⁹. Every wrong value in joules, metres or J s is below that, so all of them counted as repeats
  of each other and only the first survived: `electron-volt` lost "½eV", `stopping-from-kmax` lost "multiplied by e",
  `photon-momentum` lost "λ in nm", `photon-energy-wavelength` lost "multiplied by e", `debroglie-kinetic` lost
  "λ in metres", and `two-readings` lost options in its h branch.
- **Decision.** The check is relative only (1e-9 × the larger size), tested first in `kit.test.ts`. Versions raised on
  the six templates whose output changed. The same absolute floor is in the kits of phy12-01, 03, 05, 06, 07 and 08;
  those are left to their own examiners (platform report).
- **Reason.** A named mistake that the generator writes must reach the learner.

## R2-07 Stopping-line options are the result of their named mistakes (`graph-stopping`, `two-readings` v2)

- **Point.** In `graph-stopping`, "Took the line through the origin" was slope × ν₁, which is the photon energy of the
  reading in eV, not a line through the origin; the V₁ option was tagged `threshold-from-slope` and the joules option
  `intercept-sign`. In `two-readings` (work function), "line through the origin" was (V₂/ν₂) × ν₁, which no learner
  computes.
- **Decision.** New misconception `phi-from-reading` on `stopping-line`: "finds φ₀ from one reading on the line (its
  V₀, or the slope times its ν) instead of from where the line meets the axes". `graph-stopping` labels the slope ×
  ν₁ option "multiplied the slope by the reading's frequency, not by ν₀" and tags it and the V₁ option
  `phi-from-reading`. `two-readings` offers slope × ν₁ and V₁ under that misconception. Versions raised.
- **Reason.** A distractor must be the number its named mistake gives, and its tag must name that mistake.

## R2-08 No wrong value of the wrong sign, and no two mistakes on one value

- **Point.** The probes found: `speed-ratio-work-function` offered a work function of −1.5 eV or −1 eV (seeds 1–2);
  `threshold-from-speed`'s mv² slip gave a negative threshold frequency at the fastest speeds; and in
  `saturation-current` one photon in 1000 made "every photon frees one" and "mW taken as W" the same number, so one
  mistake vanished.
- **Decision.** The two slips are offered only where they give a positive value; `saturation-current` no longer draws
  1000. A probe now checks every numeric template for wrong values of the wrong sign and for repeats. Versions raised.
- **Reason.** No learner types a negative work function or threshold, so the feedback would never fire.

## R2-09 Wording and objects

- **`debroglie-kinetic` (v2).** "Gave λ in metres" has its own misconception, `lambda-unit-slip` on
  `debroglie-energy`; it was tagged `ev-as-joule-debroglie`, a different slip.
- **`debroglie-ratio` (v2).** The "left out the square root" feedback mentioned V in the same-K case; it now names only
  what the question compares.
- **`debroglie-object` (v2).** A 400 g marble or a 250 g pebble at 25 m/s is not an everyday object (house rules §16).
  Each object now has masses and speeds it really has (cricket ball 156–160 g at 20–35 m/s, tennis ball 57–58 g,
  marble 5–20 g at 2–4 m/s, pebble, toy car), and no pair repeats the reprint's examples.
- **`photon-change` (v2).** Brighter light: the working says the photon energy or momentum "stays the same", not
  "changes by the factor 1".
- **`stopping-multiplied`.** Reworded to cover both directions (J → V and V → J), since both templates use it.

## R2-10 Originality: two items twinned the reprint

- **Point.** `kmax-from-stopping` with 1.5 V was the reprint's exercise number for number, and
  `photon-energy-frequency` at 6.0 × 10¹⁴ Hz "from a laser" was its first worked example in numbers and setting.
- **Decision.** 1.5 V and 6.0 × 10¹⁴ Hz are no longer drawn, and the photon prompt is reworded with sources that can
  give any frequency in the range (a laser, a monochromatic source, a lamp behind a narrow-band filter; an LED or a
  mercury line cannot reach the far ultraviolet). The probes check neither value appears. Versions raised.
- **Reason.** House rules: original numbers and settings.

## R2-11 `wave-theory-failure` builds on a CBSE concept

- **Point.** It built on `phy12-08:em-energy`, an Entrance concept, so a CBSE learner's prerequisite chain ran through
  Entrance content.
- **Decision.** It builds on `phy12-08:field-amplitudes` (CBSE), which carries what the wave argument needs (energy
  spread over the wavefront, set by the amplitude). The chapter doc is updated to match.
- **Reason.** House rules §20: no CBSE path through Entrance-only content.

## R2-12 Hand-written item 25 corrected; item 29 gives the board form a case study

- **Item 25.** Option c, "subtracted the photon energies", was 2.0 eV, but 7.0 − 4.0 = 3.0 eV, which was the answer.
  The numbers are now 4.5 eV and 7.5 eV with speeds v and 2v: key 3.5 eV; 1.5 eV (speed ratio as energy ratio);
  3.0 eV (difference of photon energies taken as φ₀); 1.0 eV (gave K₁). Each is checked by a probe.
- **Item 29.** The 2026-27 sample paper sets this chapter only as the 4-mark case study (Q30), and the chapter had no
  item of that form. Item 29 is an original case (two stopping-potential readings; slope and h, threshold, work
  function, the effect of intensity), four 1-mark parts with constants stated, CBSE board stage, in L09. The schema has
  no case-study kind, so it is a long item marked per part; a case-study kind is a platform item.

## R2-13 The renderer explains no stand-in with the light off

- **Point.** At power 0 above the threshold (`emits = 1`, `noElectrons = 1`) the photocell caption still printed K_max
  and V₀ and the Millikan view plotted a V₀ point, both stand-ins.
- **Decision.** Tested first in `packages/lab-render/src/photoelectric.test.ts`: the caption reads "no light: no
  electrons leave the plate" and no V₀ point is drawn while `noElectrons = 1`.
- **Reason.** Same rule as R2-04, applied to the picture.

## Checked and left as written

- Every template re-worked by hand at report seeds 1–3, and by the probes at seeds 4–203 from the printed prompt, with
  h = 6.63 × 10⁻³⁴ J s, c = 3 × 10⁸ m/s, e = 1.6 × 10⁻¹⁹ C and mₑ = 9.1 × 10⁻³¹ kg as stated (the reprint uses
  9.11; the chapter follows the sample paper's 9.1, and every prompt states its value).
- Facts against the reprint: Hertz, Hallwachs and Lenard; alkali metals respond to visible light; Millikan's
  1906–1916 work on sodium; de Broglie 1924; the photon as a quantum of energy hν and momentum h/λ; one saturation
  current for different frequencies at the same intensity; the stopping potential independent of intensity. The
  reprint has no Davisson–Germer experiment and no radiation pressure; neither is taught at CBSE level here.
- The lab: 0.97 V at 400 nm on caesium, 0.35 V at 500 nm, 2.0 V at 300 nm, 0.41 V per 100 THz, copper's threshold
  267 nm, potassium at 1.00 V near 377 nm; every prediction, challenge and Watch step agrees with the model.
- The ladder: L10 is Entrance and optional; every other level draws only `cbse12` templates and items.
