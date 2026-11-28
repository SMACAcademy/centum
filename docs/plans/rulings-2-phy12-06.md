# Rulings 2: examiner, XII-6 Electromagnetic Induction (`phy12-06`)

Examined 2026-11-28 against the 2026-27 reprint (checked privately, never quoted), `docs/research/cbse-physics.md`
(§3.1 row 6 and the NCERT-versus-CBSE row for Ch 6), `docs/content-plan.md` §3.2 row 6 and §4,
`docs/house-rules-physics.md` and `docs/briefs/em-authoring.md`. Each ruling gives the point, the decision and the
reason. Probes are in `content/src/phy12-06/probes.test.ts`.

## R2-01 Scope of motional emf

- **Point.** The content plan says motional emf (NCERT 6.6) "is not named by CBSE but is core for the entrance
  exams", and the pack tagged the concept, its five templates, its lesson check and hw:23 Entrance only. No CBSE
  learner ever practised Blv.
- **Decision.** Motional emf is in CBSE scope. The concept and all five templates (`motional-emf`, `rod-force`,
  `rod-polarity`, `rotating-rod`, `loop-exit`) carry cbse12 at foundation or practice stage. They are drawn by Easy,
  Guided and Medium practice instead of Entrance form. hw:23 moves to Recognise the idea, and a new 3-mark board
  answer (hw:29) derives Blv from the change of flux and shows that Fv = I²R. The depth tag is
  `derivation-required`. The lesson, cards, quick sheet, syllabus line, glossary and lab view drop the Entrance label.
  The calculator line is gone from `rotating-rod`, whose numbers work by hand. `loop-exit` is now a 2-mark medium
  item (see R2-08). Versions are raised.
- **Reason.**
  - Section 6.6 is in the 2026-27 reprint and is not marked as excluded. The CBSE note says only excluded NCERT
    content is not tested.
  - The CBSE line "induced emf and current" covers it, since the reprint presents Blv as an induced emf.
  - Its exercises 6.4–6.6 are all motional, and CBSE board papers have repeatedly asked for the Blv derivation and the
    rotating-rod emf.
  - Leaving it Entrance only would leave CBSE learners unprepared for a likely board item. Including it takes nothing
    out of scope.
  - Not verified: whether the 2026 board paper itself asked it. The research file does not list that paper's EMI
    items question by question.

## R2-02 Energy stored in an inductor

- **Point.** Is ½LI² (and the energy density B²/2μ₀) CBSE content, and at what depth?
- **Decision.** CBSE, with the derivation (`derivation-required`), as written. It stays in the CBSE levels: Easy,
  Guided, Medium, Complex, board form (hw:16) and the checkpoint (`solenoid-energy`). No change.
- **Reason.**
  - The reprint derives it in 6.7.2, from the work done against the back emf, and works the solenoid's energy density
    as an example.
  - The CBSE line "self and mutual induction" carries no restriction like the capacitor's "formulae only, no
    derivation" in Ch 2.

## R2-03 The AC generator

- **Point.** NCERT 6.8 has the generator; CBSE lists it under Ch 7.
- **Decision.** No change. Here it stays Entrance form only (JEE and NEET). Its labels point to XII-7, where it
  carries cbse12.
- **Reason.** This follows content-plan row 6 and the em-authoring scope note. A CBSE learner meets it once, in the
  chapter where CBSE marks it.

## R2-04 Eddy currents and LR circuits

- **Point.** Do the extras stay out of every CBSE level?
- **Decision.** Confirmed, no change.
  - Eddy currents: JEE Main and NEET only, qualitative. They are not in the reprint (no mention in the chapter text).
  - LR growth and decay: JEE Advanced only. They are not in the reprint either.
- **Reason.** Content-plan row 6. A probe runs 30 sessions of every CBSE level and the checkpoint, and walks their
  whole pools: none draws an extra, a generator item or an entrance-stage item.

## R2-05 `inductor-energy`: the named mistakes taught a misconception

- **Point.** The why-lines said "the back emf grows with the current from 0, so the average push is half". They also
  said "both the back emf and the charge moved grow with I". The back emf is L di/dt and does not grow with i. What
  grows from 0 is the current, and so the rate of doing work, Li di/dt.
- **Decision.** The why-lines are rewritten from ∫Li di: starting from 0 gives the half, and the work grows as I².
  Version 2.
- **Reason.** House rules: an explanation must never teach a misconception.

## R2-06 LR decay prompt: the battery

- **Point.** The decay form of `lr-growth` said the coil "carries the steady current of a 12 V battery". The steady
  current is E/R only if the battery has no internal resistance, and only the growth form said so.
- **Decision.** Both forms state "negligible internal resistance". Version 2.
- **Reason.** A convention the answer depends on must be stated in the prompt.

## R2-07 Answer lines that repeat themselves

- **Point.** When the unit asked for was the SI unit, the working ended "L = 1.20 H = 1.20 H" or "U = 9.00 J = 9.00 J".
  This affected `self-find-l`, `solenoid-l`, `inductor-energy` and `energy-current`.
- **Decision.** A kit helper (`answerLine`) leaves out the second half when the units agree. Versions raised. A probe
  checks every template's working on 60 seeds.
- **Reason.** Presentation: the line reads as a slip.

## R2-08 `loop-exit` difficulty

- **Point.** It was a 3-mark complex item, but its time form is t = b/v and its emf form is one substitution in
  B l v.
- **Decision.** Medium, practice, 2 marks (made with R2-01).
- **Reason.** House rules §17: complex items are multi-step.

## R2-09 JEE Advanced tags on easy and medium items

- **Point.** Every CBSE template carried JEE Advanced. XII-3, XII-5, XII-8, XII-9 and XII-10 tag only complex CBSE
  items for JEE Advanced, so that its mocks draw complex items.
- **Decision.** Follow that convention. Easy and medium CBSE templates carry cbse12, JEE Main and NEET. The three
  complex CBSE templates keep JEE Advanced. Entrance items are unchanged. Versions raised. A probe checks the rule.
- **Reason.** Consistency across chapters for mock assembly. No content leaves any exam's scope.

## R2-10 `induced-charge` (q = NΔΦ/R) at entrance stage

- **Point.** The lesson, card 6 and the quick sheet teach q = NΔΦ/R in CBSE levels, but the numeric template is
  Entrance form only.
- **Decision.** No change.
- **Reason.**
  - The result is one line from Faraday's law and Ohm's law, so teaching it to CBSE learners is harmless and useful.
  - The 4-mark numerical, with its "whatever the time" trap, is entrance in style.
  - The CBSE levels already give enough Faraday numericals.

## R2-11 Directions and viewpoints

- **Point.** Every Lenz and rod answer depends on a viewpoint and on field directions.
- **Decision.** Confirmed, no change.
  - `lenz-magnet` states "seen from the side of the magnet".
  - `lenz-loop` states "as seen on the page" and the field with ⊗ or ⊙.
  - `rod-polarity` states the field, the motion and what "up" means.
- **Reason.** The probes recompute every seed by a separate route from the generator's:
  - for the Lenz items, the induced field from the change of flux, then the grip rule for the stated viewer;
  - for the rod, q v × B as a cross product with x right, y up and z out of the page.

  They also check that each wrong option is its named mistake. All four branches of each item appear.

## R2-12 Originality

- **Point.** Do any seeds print the reprint's worked examples or exercises?
- **Decision.** None does, and no change is needed. A probe over 400 seeds fails if one appears. It checks for:
  - the solenoid of Exercise 6.3, the loop of 6.4, the rod of 6.5, the self-inductance of 6.7 and the coil pair of 6.8;
  - the coils of Examples 6.2, 6.3 and 6.10.

  `pnpm audit:originality` with the real denylist gives 0 findings. The probe file's labels avoid the book's own
  numbering, which the generic rule flags.
- **Reason.** ADR 0005.

## R2-13 The lab

- **Point.** Every Watch claim, Predict outcome, Explain card and Challenge must be true and reachable on
  `packages/physics-models/src/induction.ts`, and every stand-in readout must carry an `unavailable` rule.
- **Decision.** Confirmed. Only the rod view's label changes (R2-01).
- **Reason.**
  - Probes run the model and check:
    - flux of 5.0 → 2.5 mWb;
    - north face and repulsion pushed in, south face and attraction pulled out, twice the emf at twice the speed;
    - L ≈ 10.05 mH and a back emf of about 20 mV;
    - M ≈ 1.005 mH and about 2 mV;
    - the Predict ratios (×4; 5.0 → 2.5 mWb; 2.51 → 10.05 mH);
    - the experiment's proportionality;
    - every Observe goal;
    - the Challenges at tilt 75° or 76°, at 4.5 A (0.102 J) and at 5 A/s (5.03 mV).
  - The stand-in readouts carry rules: the magnet emfs and coil current (`moving`), the rod's emf, current, force and
    powers (`rodSense`), and the back and secondary emfs and dI/dt (`changing`).
  - The probes check that no Explain card shows one of them outside the condition that makes it real. With a still
    magnet, a resting rod and a steady current, only the twin cards show.
