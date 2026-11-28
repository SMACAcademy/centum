# Rulings 2: examiner, XII-7 Alternating Current (`phy12-07`)

Examined 2026-11-28 against the 2026-27 reprint of chapter 7 and §6.8 of chapter 6 (checked privately, never
quoted), `docs/research/cbse-physics.md` (§3.1 row 7, §6.2 rows 6 and 7, §5.4, §7), `docs/content-plan.md` §3.2
(row 7) and §4, `docs/briefs/em-authoring.md` and `docs/house-rules-physics.md`. Each ruling gives the point, the
decision and the reason. Rulings that become general are copied into the house rules.

## R2-01 The phase convention and NCERT's opposite sign

- **Point.** The chapter takes φ as the angle by which the voltage leads the current (tan φ = (X_L − X_C)/R,
  positive when inductive). The reprint writes i = i_m sin(ωt + φ) with tan φ = (X_C − X_L)/R, so its φ is negative
  for an inductive circuit.
- **Decision.** Keep the chapter's convention; it is the em-sim and accircuit convention and the usual entrance one.
  It is stated, with NCERT's form beside it, in the LCR lesson, card 12, the quick-sheet trap, the lab's phase
  equation and long answer 28. No generator asks for a signed φ (the kit's `PHASE_NOTE` is unused): every phase
  answer is worded "the current lags/leads the voltage by …", which is the same under either sign, and a board
  answer in NCERT's form is marked right. The lab's LCR Explain card read "the current leads the voltage by −84°",
  a sign slip; both phase cards now say "φ, the angle by which the voltage leads the current, is …".
- **Reason.** A student must meet one sign at a time and be told the other exists; words are sign-free.

## R2-02 Sharpness of resonance (Q and bandwidth) stays Entrance

- **Point.** The reprint has no section on the sharpness of resonance; Q = ω₀L/R appears only in its end-of-chapter
  table of quantities. CBSE's content line says only "resonance".
- **Decision.** Q and bandwidth stay the Entrance concept `sharpness` (L10 only; Entrance lesson, card 27, quick
  sheet, check 9). The lesson's "the textbook names Q only in its summary table" is correct. Two things stay CBSE
  because the reprint teaches them without Q: the sketch of i_m against ω for two resistances (smaller R, taller and
  sharper peak, as in the reprint's own figure), and the fact that V_L = IX_L at resonance can be many times the
  supply (`resonance-voltage`, item 30). The lab's LCR-mode resonance caption printed "Q 10.0"; it no longer does,
  and the Q and bandwidth readouts keep their "(Entrance)" names.
- **Reason.** content-plan §3.3: Entrance extras never appear in CBSE levels; the probes check that no CBSE item says
  "quality factor", "bandwidth", "half-power" or "Q =".

## R2-03 LC oscillations: JEE Advanced, though one reprint exercise touches them

- **Point.** research §6.2 says LC oscillations are "in neither" CBSE nor NCERT. The reprint has no section, but one
  end-of-chapter exercise asks the angular frequency of a charged capacitor discharging through a coil.
- **Decision.** Keep `lc-oscillations` as a JEE Advanced extra (content-plan §3.2 row 7). The lesson and the
  syllabus line now say that the text has no section but keeps that one exercise, whose answer is the same
  ω₀ = 1/√(LC) a CBSE student already has from resonance. The lesson's analogy table no longer writes "i = dq/dt"
  beside a text that defines i = −dq/dt.
- **Reason.** The exercise needs nothing beyond the CBSE resonance formula; the energy exchange, i_max = q₀ω₀ and the
  charge–current relation are not in the text.

## R2-04 Scope: no CBSE level or the checkpoint can reach an Entrance item

- **Point.** L04–L09, L11–L13 must never serve `sharpness` or `lc-oscillations`.
- **Decision.** Confirmed for today's sessions and for every pool. Board form (L09) named hand-written items only,
  so `levelTemplates` read it as every template, Entrance ones included; it is safe only while its 12 items cover
  its count of 6. It now also names `stages: ['board']` (all four board templates are CBSE), as XII-8's examiner did.
  L04–L08 and L13 list CBSE template ids; L11 and L12 filter by the practice and board stages.
- **Reason.** The probes check each non-Entrance level's whole template pool (not only when its hand-written list is
  short) and 40 planned sessions per level.

## R2-05 The lab near resonance

- **Point.** accircuit counts a series LCR circuit as resonant anywhere within 1 Hz of f₀ and then reports
  lagLead = 0. With a small R and a large L the reactances still differ by several times R there: 1000 mH, 10 µF and
  1 Ω at 50 Hz (f₀ ≈ 50.3 Hz) give φ ≈ −76°. The "at resonance" Explain card then said "Z = R … in step", the current
  label "keeps step with the voltage", and both renderer captions "In step: resonance, Z = R" / "at resonance".
- **Decision.** The model is left alone (its 1 Hz window is what makes resonance findable on a 1 Hz slider). The
  lab claims "in step" only when the power factor is at least 0.99 as well (|φ| under about 8°, Z within 1% of R):
  the at-resonance card needs it, otherwise the LCR card shows with the real numbers; the current label carries an
  `unavailable` rule ("lags/leads the voltage (within 1 Hz of f₀, but not yet in step)"); the renderer's two
  captions use the same test (a renderer test covers the case). The Watch step at 159 Hz (R = 10 Ω) has a power
  factor of 1.000, so its narration stands.
- **Reason.** Every Explain card and readout must be true wherever it can be reached. A probe sweeps R, L and C over
  their sliders at the integer frequencies around f₀.

## R2-06 Other lab checks (no change)

- **Point.** Watch, Predict, experiment, observe goals, challenges and stand-ins against accircuit.
- **Decision.** Every Watch number (311 V, 2.2 A, 31.4 Ω, 318 Ω, 97 Ω and 2.4 A leading, 23 A and V_L ≈ 2300 V at
  159 Hz, 7 A wattless, 4600 V with 2.2 A and under 0.1 % lost, T ≈ 6.3 ms), every Predict explanation, the
  experiment's peak at 159 Hz and the three challenges (1000 mH with 10 µF at 50 Hz; 50 turns for 12 V; about 105 Hz
  leading and 242 Hz lagging for cos φ = 0.5) are right and reachable on the slider steps. Every stand-in readout
  (V across an absent element; X_L, X_C, f₀, Q, bandwidth outside their circuits; the capped line loss) carries an
  `unavailable` rule. The LC equation's words now match its tokens (the period 2π√(LC)).
- **Reason.** Probes run each claim on the model.

## R2-07 Household mains: 230 V and the reprint's 240 V

- **Point.** The lab and lessons call Indian mains 230 V rms (peak 325 V). The reprint quotes 240 V (peak about
  340 V) for a household outlet and for the supply reaching homes; its worked examples use 220 V.
- **Decision.** Keep 230 V, the Indian standard, and add one sentence to the rms example noting the textbook's 240 V
  and that either value is rms. Generators keep printing the voltage they use. The charger challenge's 240 V stays.
- **Reason.** No question depends on which nominal value is "right"; the student must not think one of them wrong.

## R2-08 Wrong options that were not the result of their named mistake

- **Point.** Brief §1: a wrong option must be what its named mistake gives.
- **Decision.** Corrected:
  - lesson check 4: "Left C in microfarad" offered 10⁸ Ω; taking 100/π µF as 100/π F gives 10⁻⁴ Ω, now the option;
  - lesson check 1: option c combined two slips (ω as f, and peak as rms); it now carries only the named one;
  - assertion–reason items 1, 4, 10, 13 and 16: each named mistake denies the assertion, so its option is D (both
    false), not C (A true, R false); item 8's option C is now named for accepting A;
  - `tuning` (v2): "Left C in microfarad" named the ω-not-ω² misconception; it now names `tuning-microfarad`, added
    to the resonance concept.
  Every generator's other wrong options were checked by hand and by probe (rms against peak, V/R, X_L + X_C,
  R + |X|, I²Z, VI, V²/R, I cos φ).
- **Reason.** A named mistake that does not produce its option teaches nothing and misdiagnoses the learner.

## R2-09 CBSE numericals work out by hand

- **Point.** content-plan §4: no calculators, so every CBSE item's key must come out by hand.
- **Decision.** Confirmed. Reactances are k/π H or m/π µF at 50 Hz or round ω; impedances are Pythagorean triples;
  resonance pairs give round ω₀; √2, 1/√2, π and √3 are given as 1.414, 0.707, 3.14 and 1.732 where used, and each
  generator rejects a seed whose hand value rounds differently. Some answers need a short long division (230/29 to 3
  significant figures); that is board arithmetic. Only the three Entrance templates say a calculator may be used.
- **Reason.** The probes re-work every CBSE key with the stated constants for 200 seeds per template and check that
  each constant used is stated.

## R2-10 A whole number of turns

- **Point.** `transformer-voltage`'s turns branch said "a whole number of turns, to 3 significant figures" and showed
  50 turns as "50.0".
- **Decision.** v2: 2 significant figures below 100 turns, so the key is "50"; the convention states the figures used.
- **Reason.** A count shown with a decimal point contradicts its own convention.

## R2-11 The AC generator in this chapter

- **Point.** CBSE lists the AC generator under chapter 7; the reprint teaches it in §6.8.
- **Decision.** Confirmed as written: the angle θ = ωt is between the coil's normal (area vector) and B with θ = 0 at
  t = 0, ε = NBAω sin ωt, the peak where the plane lies along B, slip rings and brushes, and the three kinds of power
  station, all as the reprint has them. Depth `derivation-required` matches the board's 3-mark "principle, labelled
  diagram, expression" form (items 20 and 26, the storyboard).
- **Reason.** The `generator-instant` probes cover both the plane's angle and the normal's.

## R2-12 What the lesson says about the sample paper

- **Point.** The transformer exam note said "the 5-mark question asks for" a diagram, the principle, both ratios and
  two losses. research §7.1 confirms only that the 2026-27 sample paper's Q33A asks for a neat labelled diagram of a
  step-up transformer, and that its diagram mark is not shown.
- **Decision.** The note now says what is confirmed (the sample paper's 5-mark AC question asks for that diagram) and
  describes the rest as a full answer. Long answer 27 keeps 1 mark for the diagram as a working split.
- **Reason.** A mark claim a learner reads must be one the sources support.

## R2-13 Originality

- **Point.** Brief §5.
- **Decision.** `pnpm audit:originality` with the real denylist: 0 findings. A seven-word overlap check against the
  reprint's chapters 6 and 7 found four sentences that tracked the book's wording (the transformer's flux "linking the
  secondary" in the lesson and long answer 27, item 13's reason, items 28 and 29); all are reworded. What remains in
  common is stock phrasing ("the current lags the voltage by π/2"). No worked example, exercise or figure of the
  reprint is reused: its examples' values (200 Ω with 15 µF; 3 Ω, 25.48 mH, 796 µF; 283 V) appear nowhere.
- **Reason.** ADR 0005.
