# Rulings 2: examiner, XII-4 Moving Charges and Magnetism (`phy12-04`)

Examined 2026-11-28 against the 2026-27 reprint (checked privately, never quoted), `docs/research/cbse-physics.md`
(§3.1 row 4 and the NCERT-vs-CBSE row for chapter 4), `docs/content-plan.md` §3.2 (row 4) and §4,
`docs/briefs/em-authoring.md` and `docs/house-rules-physics.md`. Each ruling gives the point, the decision and the
reason. Rulings that become general are copied into the house rules.

## R2-01 Crossed E and B (v = E/B) is a CBSE item

- **Point.** `crossed-fields` (2 marks, practice), item 5 and item 33 are tagged cbse12, the lesson works an example
  and the lab's default view is a charge in E and B. The reprint has no velocity-selector section (it was cut), and
  the cyclotron appears only in its text and summary.
- **Decision.** CBSE, as written. The items stay at practice and board stages; no change.
- **Reason.** The CBSE content line is "force on a moving charge in uniform magnetic **and electric** fields". The
  balance qE = qvB needs only the Lorentz force of reprint 4.2.2, F = q(E + v × B), and the cross product: the path is
  straight, so nothing of 4.3 (motion in B, Entrance) is used. The pack never names a "velocity selector" to the
  learner (the lab's view is "Charge in E and B"; the model's internal names are not shown), so it does not teach a
  device the reprint dropped. Every item states the three directions (v to the right, E down, B into the page), so
  the balance is checkable, and the probes solve q(E + v × B) = 0 on the vectors.

## R2-02 The shunt formula S = IgG/(I − Ig) is CBSE

- **Point.** The reprint shows the shunt in parallel (and the meter's resistance R_G r_s/(R_G + r_s) ≈ r_s) but never
  prints S = IgG/(I − Ig). `shunt`, `ammeter-resistance`, item 32 (b), item 34 and the storyboard `sb-meters` use it as
  CBSE.
- **Decision.** CBSE, as written. The storyboard derives it in one line from the equal p.d. across coil and shunt,
  which is how a board answer earns it. `shunt` now asks only ranges of at least 200 Ig (version 2): there the
  common shortcut S ≈ IgG/I (taking I − Ig as I) is within 0.5% and is marked right. Before, at 50 Ig it was 2%
  off: marked wrong with no feedback, since the kit drops errors within 2%.
- **Reason.** The CBSE line is "conversion to ammeter and voltmeter", and practical A5 is "galvanometer to voltmeter
  of a desired range, or to ammeter, and verify": a desired range needs the formula. It is a direct use of Chapter 3
  (parallel resistors), not new physics.

## R2-03 A named mistake must lie outside the marking tolerance

- **Point.** Numeric answers are marked right within 1% (or the last shown digit), and the kit drops errors within 2%.
  In `series-resistance` 169 of 291 accepted parameter sets put "forgot to take away G" within 3% of the answer (for
  example 15 V at 1 mA with G = 20 Ω: 15 000 against 14 980), so the item's key mistake was marked right. In
  `voltmeter-range` 188 of 440 did the same for "scaled the series resistor alone". In `ammeter-resistance` the two
  errors G + S and G were within 0.1% of each other in most seeds, so one typed value matched both.
- **Decision.** `series-resistance` draws V only from ranges with G more than 3% of R; `voltmeter-range` draws the two
  ranges as a pair with the scaled mistake more than 3% away; `ammeter-resistance` has one error, "in series (or gave
  the coil's own G)". All three are version 2. Rejection rates stay under 10%.
- **Reason.** House rules §6 (wrong options at least 3% apart). An item whose key mistake scores full marks tests
  nothing. The probes check, for 200 seeds each, that the key mistake is offered and is more than 3% away.

## R2-04 Voltage sensitivity is NAB/kG; the reprint's symbols are named

- **Point.** The lesson, card 23, the quick sheet and item 22 wrote the voltage sensitivity as NAB/kR, while R on the
  same pages is the voltmeter's series resistor. The reprint writes the coil's resistance R_G (and R in its
  sensitivity equation) and the shunt r_s; the pack uses G and S.
- **Decision.** NAB/kG everywhere, with G named as the coil's resistance. The galvanometer lesson says once that the
  reprint writes R_G and r_s and that these pages use G and S, as the CBSE marking schemes do. The quick sheet's trap
  says "1 gauss" so that G means one thing on that page.
- **Reason.** Notation that clashes on one screen teaches a wrong formula; the marking schemes use G and S, so the
  pack keeps them and points to the book's symbols.

## R2-05 Scope: no CBSE level or the checkpoint can reach an Entrance item

- **Point.** Entrance extras are charge motion in B (`charge-sense`, `charge-radius`, `charge-period`, `helix`,
  `radius-from-voltage`, items 35 and 36, check 3) and the solenoid's arithmetic (`solenoid-field`, item 37, card 17).
  Board form (L09) named hand-written items only; the planner reads a source with no template filter as every
  template, so if that list ever fell below its count of 6 it would draw from all 30, Entrance ones included.
- **Decision.** L09 now also names `stages: ['board']` (no change to today's sessions: 16 items for 6 places). Every
  other level was already safe: L04–L08 and the checkpoint L13 list template ids, all CBSE; L11 and L12 filter by the
  practice and board stages, which hold no Entrance template. The CBSE solenoid items (14, 15, card 16, the lesson)
  are qualitative. The cyclotron and the toroid are absent from the lab (as the brief requires), and the cyclotron is
  named only in three Entrance explanations, with no numbers.
- **Reason.** content-plan §3.2 row 4 and house rules §20. A probe checks each non-Entrance level's whole possible
  pool (as if its hand-written list had run short) and 40 planned sessions per level.

## R2-06 The lab: Explain cards scoped to their view, and one more stand-in

- **Point.** The lab was run against `packages/physics-models/src/lorentz.ts`. Every Watch number, Predict outcome,
  Challenge target and the experiment's insight is right and reachable (the probes recompute each). But the Explain
  cards had no view condition: "Round and round" claimed the charge circles while it went straight through the
  E-and-B view, the parallel-currents card read "they no force" with a current at zero, and the coil card said
  "turning" with no current. The model reports `equilibrium` = 0 ("turning") whenever the moment or the field is
  zero. The last Watch step says "with no E" but left E at 100 kV/m.
- **Decision.** Each Explain card shows only in its own mode (the circling card in the two Entrance views), the
  parallel card only when there is a force, the coil card only with a current and a field, and the E-and-B card only
  with E switched on. `equilibrium` gets an `unavailable` rule (no current or no field). The last Watch step sets
  E = 0. The length control's meaning now covers the solenoid, and the side force names its square coil.
- **Reason.** em-authoring (stand-ins carry an `unavailable` rule) and the brief: every Explain card must be true where
  it shows. XII-5, XII-7 and XII-10 already scope their cards by mode.

## R2-07 Smaller corrections

- **Sensitivity working.** The current sensitivity in `sensitivity`'s working was TeX outside math ("2.50\times10^{-3}
  rad per µA" printed raw); it is now inside `$…$` (version 2).
- **Ampère lesson.** A garbled sentence comparing Ampère's law with Gauss's law is rewritten, and the exam note now
  says the storyboard has four steps, not three.

## R2-08 Checked and left as written

- **Numbers.** Every lesson example, card example, hand-written numeric (items 7, 17, 24, 34, 35) and lab number was
  recomputed: all right. The facts match the reprint: Oersted in 1820, the 1946 ampere at 2 × 10⁻⁷ N per metre,
  1 gauss = 10⁻⁴ T, μ₀/4π = 10⁻⁷ T m/A. mₚ = 1.7 × 10⁻²⁷ kg and mₑ = 9.1 × 10⁻³¹ kg come from `@centum/facts` and are
  printed in every charge-motion item.
- **Directions.** Every direction answer (F = qv × B, F = Il × B, the grip rule, dl × r, the sense of a circling charge)
  was re-derived by cross product on the stated axes; every one is right, and so are the model's direction codes.
- **Notation.** The torque storyboard keeps the reprint's labels (AB = CD = b, BC = DA = a, arm a sin θ), and the
  galvanometer keeps k and φ.
- **Originality.** `pnpm audit:originality` with the denylist: 0 findings. A 7-word shingle check against the reprint
  finds only stock phrases ("on the axis of a circular loop", "given by the right-hand thumb rule"); no generator
  can produce an exercise's or example's numbers.
- **Not in any level.** Items 7, 13, 17, 19, 21, 23 and 24 are in no ladder level. They stay in the chapter's bank;
  this is not a defect.
