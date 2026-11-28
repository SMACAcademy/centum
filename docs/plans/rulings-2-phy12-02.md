# Rulings 2: examiner, XII-2 Electrostatic Potential and Capacitance (`phy12-02`)

Examined 2026-11-29 against:

- the 2026-27 reprint (checked privately, never quoted);
- `docs/research/cbse-physics.md` (§3.1 row 2, the NCERT-versus-CBSE row for Ch 2, §5.3–5.4 and §7);
- `docs/content-plan.md` §3.2 row 2 and §4;
- `docs/house-rules-physics.md` and `docs/briefs/es-authoring.md`.

Each ruling gives the point, the decision and the reason. The probes are in `content/src/phy12-02/probes.test.ts`.

## R2-01 No CBSE item derives the energy stored in a capacitor

- **Point.** CBSE 2026-27 limits the stored energy to "no derivation, formulae only". The reprint derives it in 2.15.
  Does any CBSE-tagged item derive it, and is that pinned?
- **Decision.** Sound as written. No change.
  - The only derivation of U = Q²/2C is in two places, both labelled Entrance:
    - hw:35, an order question tagged jee-main, jee-adv and neet at entrance stage;
    - the storyboard `sb-capacitor-energy`, and its quick-sheet entry.
  - The CBSE items use the formula only: `stored-energy`, `energy-dielectric`, `energy-density`, `share-charge`,
    hw:20, hw:30(b), hw:32 and the lesson check chk:12.
  - The concept's depth is `formula-only`. The battery's work QV (`battery-work`, hw:36) is Entrance.
  - `chapter.test.ts` pins this. It fails on any CBSE item about the capacitor's energy that is an order question or
    asks to derive, show or obtain it. It also requires the Entrance derivation to exist, and any energy storyboard
    or quick-sheet derivation to be titled Entrance.
  - The probes add a stricter text check: no CBSE item's text builds the charge up step by step (dQ′, Q′/C, ∫₀^Q).
- **Reason.** This is the CBSE restriction (content-plan §3.2 row 2). Entrance papers do ask the derivation, so it is
  taught there.

## R2-02 The conducting sphere in an outside field (the lab's `shell` arrangement)

- **Point.** The sphere in a steady outside field, with its distorted field and V measured from the plane x = 0, goes
  beyond 2.9. Is it Entrance-only or absent?
- **Decision.** Entrance-only, as written.
  - The choice is labelled "(Entrance)". So are the `conductor` mode, the `conductor-field-entrance` equation, the
    `shielded` observe task and the `conductor` Explain card.
  - No Predict, challenge, Watch step, template or hand-written item uses it. Both the chapter test and the probes
    pin this.
  - Its readouts name their stand-ins: V, V_A and q₀V are measured from the plane x = 0; E inside is 0 by the
    conductor rule.
  - One wording fix (R2-09): the Explain card no longer reads P's potential as the conductor's when P is outside.
- **Reason.**
  - The CBSE line covers conductors, free and bound charges, and (with 2.9) shielding. All of these are taught for
    CBSE in the lesson, hw:13, hw:14, hw:27 and `conductor-potential`.
  - The induced field outside a sphere is not in the reprint.

## R2-03 E = −dV/dl is a CBSE item

- **Point.** Should E = −dV/dl (2.6.1) be CBSE, and are the items on it sound?
- **Decision.** CBSE.
  - The storyboard `sb-field-potential`, `field-from-potential` and hw:31 stay cbse12.
  - hw:31 was corrected. Its model moved a unit charge "from the surface at V + dV to the one at V … against E".
    That is right only if dV is the change in V going along E (so negative). The prompt did not say so. It now
    states that convention, matching the storyboard.
- **Reason.**
  - The 2026-27 sample paper's Q31(B) asks this relation (research §7.1), under the CBSE line "equipotential
    surfaces".
  - 2.6.1 is in the reprint and is not excluded.
  - Without the stated sign of dV, a careful student would find the derivation's direction wrong.

## R2-04 `verify` routes that are approximate

- **Point.** Two generators check against an approximate independent route. Is each independent, and tight enough?
- **Decision.**
  - **`dipole-potential`: sound as written.**
    - The verify sums the exact potentials of the two charges and allows 2 × 10⁻⁴.
    - The short-dipole formula's truncation is of order (a/r)². Its largest value here is 1.0 × 10⁻⁴ (a = 1 mm at
      r = 10 cm, on the axis), so the bound has a factor of 2 to spare.
    - The comment now says this. The probes check the formula itself at 1e-9.
  - **`conductor-potential`: corrected.**
    - The verify puts the charge on 4000 points of a Fibonacci sphere and allowed 10⁻³.
    - The measured error is 1.5 × 10⁻⁶ at R/2, 2R and 3R, and zero at the centre.
    - A 0.1% slip, enough to change a 3 s.f. answer, would have passed. The tolerance is now 10⁻⁵.
  - Every other verify uses em-sim (nodal solves, superposition, plates region by region, `dipole`) at 1e-6 or
    tighter.
- **Reason.** A verify must be independent of the generator's formula and tight enough to catch a slip that would
  change the printed answer.

## R2-05 Originality of hand-written item 6

- **Point.** hw:06 put +q, −q, +q and −q in order round a square and asked for V and E at its centre.
- **Decision.** Rewritten. Hand-written items carry no version.
  - The arrangement is the reprint's worked example on the energy of four charges at the corners of a square
    (2.7). The example's second part rests on V = 0 at the centre.
  - The item now puts the two +q on adjacent corners and the two −q on the other two. V at the centre is still 0, but
    E is 2√2 kq/r², from the + side to the − side. The answer is "V = 0 but E is not zero". The wrong options are
    "V = 0 and E = 0" (the key: V = 0 read as E = 0), signs ignored, and sizes added.
  - The probes recompute V and E by vector sum.
- **Reason.**
  - The old item was the same configuration at the same point as a reprint worked example, with no change but the
    added field.
  - The new one tests the misconception it names more directly.

## R2-06 The 5-mark answers

- **Point.** Do the marks per point add up, and do they follow the 2026-27 sample paper? The sample paper prints
  sub-part marks, split 3 + 2 or 2 + 2 + 1, in half-mark steps, with a labelled figure for a derivation.
- **Decision.** Corrected.
  - **hw:30 (slab capacitor and a network).**
    - The split was 2.5 + 2.5, and the derivation had no figure.
    - It now asks for the labelled diagram (½ mark) and prints [3 marks] for (a) and [2 marks] for (b).
    - (a): diagram ½, σ and E₀ ½, the slab's field ½, V 1, C ½.
    - (b): C₂₃ ½, C_eq ½, Q ½, U ½.
  - **hw:31 (E = −dV/dl).**
    - The split was 2.5 + 0.5 + 2. The parts are now derivation [2], numerical [2] and sketch [1].
    - Each conclusion and each element of the sketch has its own half mark.
  - Both still total 5. The probes recompute every number and check the printed and model part marks match.
  - The other long answers (hw:24–29, 32, 33) add up to their stated marks in half-mark steps. No change.
- **Reason.** Research §5.3 and §7 (sample paper and 2026 marking scheme).

## R2-07 `zero-potential` could rebuild two reprint problems

- **Point.** With the charges only scaled (nC for 10⁻⁸ C), the generator could print a 3 : 2 pair 15 cm apart, or a
  5 : 3 pair 16 cm apart. Each gives the same answer as one of the reprint's zero-potential problems (a worked
  example and an exercise).
- **Decision.** Those seeds are rejected (version 2). The probes check they never appear. hw:33 (+8 nC and −2 nC,
  15 cm) and the lesson example (6 : 2, 16 cm) differ in ratio, so they stay.
- **Reason.** House rule 14 and the brief: original pattern twins only, never the book's exercise in other units.

## R2-08 Wording that read oddly or ran on with the reprint

- **Decision.** Corrected (versions raised).
  - `separate-work`: the to-infinity branch now also says "slowly". Without it, the agent's work is not the change
    in energy.
  - `energy-dielectric`: the disconnected branch read "The battery is disconnected, and then, a slab …".
  - `share-charge`: the loss question ended with a reprint exercise's last sentence word for word.
  - `dielectric-fill`: it opened as a reprint exercise does.
  - hw:17's hint, hw:24's prompt and two lesson sentences followed the reprint's phrasing for ten words or more.
  - What is left in common with the reprint is standard terms only (section titles, the definition of potential,
    "zero at infinity").
  - Misconception tags:
    - `conductor-potential`: "Divided by r²" is now `sphere-potential-inverse-square`.
    - `field-from-potential`: "Added the two potentials" is now `field-from-sum`.
    - `energy-density`: "Left d in millimetres" is now `energy-density-mm`.
    - Each was tagged with another mistake's id and now has its own misconception on its concept.
- **Reason.** House rules 14 and 18. Misconception ids drive the learner's review, so each must name the mistake it
  is attached to.

## R2-09 The lab's `given` values and one Explain card

- **Point.** The runtime applies an activity's `given` to the live lab, not to a fresh one. Three activities set only
  the battery switch:
  - the Predicts `slab-disconnected` and `slab-connected`;
  - the challenge `quarter-voltage`.
  After the learner changes the plates or the voltage, the stated 100 V, 8.85 nC and 35.4 nC do not appear. With
  K = 4 left in the gap, "bring 100 V down to 25 V" needed K = 16, beyond the slider.
- **Decision.** Corrected.
  - Each now also sets area 100 cm², gap 1 mm and voltage 100 V. The two disconnected activities also set K = 1
    before the switch is opened.
  - The probes run them from the Watch's end state and from a fiddled, connected state.
  - The `conductor` Explain card now says "At P it is {{potentialPlane}}". It had attached P's value to "the
    potential is the same throughout".
  - One limit remains, outside the content's reach. The model refuses a direct write of the plates' charge, and a
    `given` cannot both connect and disconnect the battery. So if the learner disconnects the battery by hand at
    other settings before opening these activities, the outcome (V falls, Q rises) is still right, but the quoted
    numbers differ.
  - Every Watch claim, Predict outcome, Explain fill, challenge solution and stand-in rule was re-run on
    `capacitor.ts`, and each is true and reachable:
    - tooClose, ignoring a zero charge;
    - `inside`, read as 0 by the conductor rule;
    - `pairEnergy` unless arrangement = 1;
    - `energyBefore` and `energyLost` unless network = 3;
    - `capQ3` and `capV3` when network = 3;
    - V, V_A and q₀V from the plane x = 0 when arrangement = 2, while W, a difference, is shown.
    - Explain fills carry their units once.
- **Reason.** es-authoring (capacitor stand-ins) and the brief: every lab claim must be true and reachable.

## R2-10 Scope of the levels

- **Point.** Can an Entrance-only or NCERT-only item reach a level that draws cbse12 items, or the checkpoint?
- **Decision.** No, as written. No change.
  - Every level but Entrance form (optional) draws only cbse12 items:
    - Recognise, Easy, Guided, Medium, Complex and the checkpoint by template list;
    - Board form by hand-written list, with stage board;
    - Mixed and Challenge by stage (practice or board).
  - The checkpoint's templates are all CBSE.
  - The probes sample 40 learners at three attempts on every level and find no item without cbse12, and none at
    entrance stage.
  - The chapter has no NCERT-only section (every section, 2.1–2.15, is in a CBSE line). The metal slab, the dielectrics
    side by side and the plate force are not in the reprint and are Entrance.
- **Reason.** Content-plan §3.3.

## Facts checked with no change

- **Constants.**
  - k = 9 × 10⁹ N m² C⁻² and ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻² are stated in every question that needs one. A probe reads
    the constant from the printed conventions.
  - e = 1.6 × 10⁻¹⁹ C. The dielectric strength of air is about 3 × 10⁶ V m⁻¹, as in the reprint.
- **Notation** follows the reprint: K for the dielectric constant, p = q × 2a, θ from p, χₑ and σₚ.
- **The worked numbers in the pack, all re-done:**
  - every lesson example, check, card and quick-sheet formula;
  - the Watch, the exam form and every Explain card.
