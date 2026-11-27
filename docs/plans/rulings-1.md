# Rulings 1: examiner, XII-3 Current Electricity (`phy12-03`)

Examined 2026-11-27 against the 2026-27 reprint (checked privately, never quoted), `docs/research/cbse-physics.md`,
`docs/content-plan.md` §3–4 and `docs/house-rules-physics.md`. Each ruling gives the point, the decision and the
reason. Rulings that become general are copied into the house rules.

## R1-01 Wheatstone bridge naming

- **Point.** The chapter names the arms R₂ = AB, R₄ = BC, R₁ = AD, R₃ = DC, with the galvanometer from B to D, the
  cell from A to C and balance R₂/R₁ = R₄/R₃. The naming was inferred from the book's loop equations.
- **Decision.** Confirmed. No change.
- **Reason.** The book's junction rule at D and B gives I₁ = I₃ and I₂ = I₄. Its loop equation for ADBA has the
  current term in R₁ falling and the one in R₂ rising, and its loop for CBDC has R₄ rising and R₃ falling. With the
  cell driving current from A to C, that fixes R₁ on AD, R₂ on AB, R₃ on DC and R₄ on BC. The balance it prints is
  R₂/R₁ = R₄/R₃, with the summary's equivalent form R₁/R₂ = R₃/R₄. Lessons, storyboard, cards, quick sheet, the lab
  labels (bound to the model's r1 = AB, r2 = BC, r3 = AD, box = DC), the `wheatstone` scene in
  `packages/content-schema/src/types.ts` and `packages/lab-render/src/figures.ts` (cell + at A), and the generators
  all agree. The model's galvanometer current runs from B to D with A positive, as the lab says.

## R1-02 Copper's temperature coefficient

- **Point.** The reprint prints no resistivity table, so ρ₀ and α come from `@centum/facts`. Copper α was changed
  from the old table's 6.8 × 10⁻³ to 3.9 × 10⁻³ per °C.
- **Decision.** Right. Keep 3.9 × 10⁻³ per °C. The facts comment now says that this α, like ρ₀ = 1.7 × 10⁻⁸ Ω m,
  is the value near 20 °C (referred to 0 °C copper's α is about 4.3 × 10⁻³).
- **Reason.** 6.8 × 10⁻³ is not copper's coefficient at any reference temperature; it would teach a wrong fact. No
  question in the chapter reads copper's stored α: the three temperature generators and the hand-written items
  print their own α, and `wire-resistance` uses ρ₀ only (printed in the prompt). The `dccircuit` model labels its
  reference temperature 0 °C; no lab of this chapter shows the wire circuit, so nothing a learner sees depends on
  it. A later wire lab must state its reference temperature.

## R1-03 Scope

- **Point.** Series and parallel resistors and the metre bridge are entrance extras; the potentiometer and RC
  circuits are absent; every CBSE 2026-27 line is covered.
- **Decision.** Confirmed, with one labelling fix: the cards for the two entrance concepts now say "(Entrance)" on
  their fronts, as their concepts and lessons already do.
- **Reason.** `resistor-combination` and `metre-bridge` carry no `cbse12`; their templates (`series-parallel`,
  `mixed-network`, `metre-bridge`, `metre-swap`) and hand-written items 27–28 appear only in the optional Entrance
  level, and the ladder test confirms no CBSE level draws them. No content mentions a potentiometer or an RC
  circuit; the model keeps those circuits but no lab exposes them. All 13 CBSE lines for chapter 3 map to concepts,
  storyboards, labs and levels in `syllabus.ts`. The chapter map's fourth lab ("drift and wire") is not built; no
  syllabus line depends on it, as ρ against T is taught in the lesson table and cards.

## R1-04 Exam form of the long answers

- **Point.** Marks per point and derivation steps against the CBSE pattern (½-mark steps; numericals formula ½,
  substitution ½, result ½–1; derivations ½–1 per step with a labelled figure; Section E split 2+2+1 or 3+2).
- **Decision.** Items 19–23, 25 and 26 and the three storyboards match. Item 24 (5 marks) was split 1½ + 2 + 1½,
  which no CBSE paper uses, and its numerical gave ½ for formula and substitution together. It is now 2 + 2 + 1,
  with the marks printed on each part: four ½-steps for the derivation, 1 for each explanation, and ½ + ½ for the
  numerical.
- **Reason.** research §5.3 and §7.1.

## R1-05 Believable values and conventions in the generators

- **Point.** House rule 16 (believable values), and wording a learner sees.
- **Decision.**
  - `mobility` (v2) rejects seeds whose mobility exceeds 1 × 10⁻² m² V⁻¹ s⁻¹; some seeds gave 3.6 × 10⁻², eight
    times copper's, for "free electrons in a wire". Its wires are now 10–40 m long, so that the harness's 25%
    reject limit holds.
  - `temp-find-t` (v2) was an oven heating element with α of 2–5 × 10⁻³ per °C, but heating elements are nichrome,
    whose α the lesson itself says is tiny. It is now a motor coil of a stated metal α, run hot (rise at most
    150 °C).
  - `terminal-voltage`, `internal-resistance`, `loop-two-cells` and `metre-bridge` (v2) printed "a 8 Ω"; they now
    print "an 8 Ω"; `wire-resistance` (v2) printed "A aluminium wire" and now prints "An aluminium wire".
  - `cell-reversed` (v2): the key mistake's reason said the row "loses 2ε", which is wrong when two cells are
    reversed. It now says each reversed cell costs 2ε.
- **Reason.** Re-working seeds by hand and reading the report.

## R1-06 Watch and labs

- **Point.** The bridge lab's last Watch step said the galvanometer current "reverses" when R₃ is raised from the
  balance to 30 Ω, but the learner had last seen it deflect the same way (D to B) at R₃ = 40 Ω.
- **Decision.** The step now lowers R₃ below the balance to 10 Ω, where the current really reverses (B to D).
- **Reason.** V_B = 3.6 V throughout; V_D is 4.8 V at 40 Ω, 4.5 V at 30 Ω and 3.0 V at 10 Ω.

## R1-07 Originality

- **Point.** `pnpm audit:originality` (run with the private denylist) finds nothing. A shingle comparison with the
  private text finds only standard phrases (definitions of mobility and n), plus one echo.
- **Decision.** The hint of hand-written item 10 echoed the book's worked answer on why a lamp lights at once; it is
  reworded. Item 24(c) and the lesson's drift example both used the cross-section of an end-of-chapter exercise with
  the same copper data; they now use other areas and currents with the same answers.
- **Reason.** ADR 0005 and house rule 14: no reuse of the book's examples or exercises.

## R1-09 Rounding boundaries hidden by float noise

- **Point.** House rule 4: a generator rejects a seed whose answer sits exactly on a rounding boundary. The probes
  found `mobility` printing 2.4 V across 20 m with a drift of 1.5 × 10⁻⁴ m s⁻¹ and showing 1.3 × 10⁻³: the true
  value is 1.25 × 10⁻³, which the book's parity rule rounds to 1.2 × 10⁻³. The kit computed 0.0012500000000000002,
  so its boundary test missed it.
- **Decision.** The kit tests the boundary on the value rounded to 12 significant figures. That removes such seeds
  from `drift-speed` and `temp-resistance` (now v2) and from `mobility` and `wire-resistance` (already v2 here).
- **Reason.** The learner works from the printed numbers, not from the float.

## R1-08 Misconception tags

- **Point.** Hand-written item 8 tagged "changed one arm" with `balance-needs-emf`.
- **Decision.** Retagged `balance-ratio-wrong`.
- **Reason.** The mistake is about the ratio, not the cell.
