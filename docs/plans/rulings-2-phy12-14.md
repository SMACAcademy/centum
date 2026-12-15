# Rulings 2: examiner, XII-14 Semiconductor Electronics (`phy12-14`)

Examined 2026-12-15 against the 2026-27 reprint of chapter 14 (checked privately, never quoted beyond a few words),
`docs/briefs/examiner-brief.md`, `docs/briefs/modern-authoring.md`, `docs/house-rules-physics.md` and the chapter note
`docs/chapters/physics-12-14.md`. The lab was run against `packages/physics-models/src/semiconductor.ts`, and the
generators against `@centum/modern-sim` and, separately, against `content/src/phy12-14/probes.test.ts`, which re-solves
every item from its printed numbers. Each ruling gives the point, the decision and the reason. R2-01 to R2-05 answer
the author's five questions.

## R2-01 DC diode circuits: one loop is CBSE; two conducting diodes in parallel branches is Entrance

- **Point.** The reprint works no DC diode circuit and sets none as an exercise. It gives forward and reverse bias,
  the cut-in voltages (about 0.2 V germanium, 0.7 V silicon), the I–V characteristic and the dynamic resistance
  (with a worked example). The chapter tags every DC circuit CBSE. Which are in scope?
- **Decision.** Item by item:
  - **CBSE, kept:** `series-ideal`, `series-knee`, `resistor-voltage`, `reverse-series`, `reverse-diode-voltage`,
    `limiting-resistor`, `forward-drop`, `dynamic-resistance`, `two-diodes-series`, `opposed-diodes`,
    `bias-from-potentials`, and hand-written items 17 and 32. Each is one loop: decide the bias from which side is at
    the higher potential, put in the stated forward voltage (or none, for an ideal diode), and apply Kirchhoff's loop
    rule from chapter 3. `opposed-diodes` and item 17 have a second diode, but it is reverse biased and drops out, so
    the loop is still one.
  - **Entrance, moved:** `parallel-branches` (v2) now has exams JEE Main, JEE Advanced and NEET, and learning stage
    `entrance`. In its both-conducting case the learner must solve a node at J with two diode branches fixing equal
    voltages on R₂ and R₃. That is a diode network, which JEE and NEET set and the board paper does not.
  - The ladder follows: `parallel-branches` leaves L08 and the L13 checkpoint, where `opposed-diodes` replaces it,
    and joins L10. L10 is retitled "Entrance form (JEE, NEET)", as in chapters 1 to 10, because NEET is now among its
    exams. The chapter note says which circuits are CBSE.
- **Reason.** The bias decision and the cut-in values are in the reprint, and a single loop with a constant drop
  applies them at the depth of the board's application questions. A network of conducting branches is a new skill,
  not an application.

## R2-02 The lab model: the depletion layer is fixed; the other departures stay, each named on the card

- **Point.** The lab's model departs from the reprint in four places. Its depletion layer was 0.43 µm (silicon,
  unbiased), against the reprint's "order of one-tenth of a micrometre". Its germanium barrier is 0.3 V, giving a
  cut-in of 0.24 V against the reprint's about 0.2 V. Its silicon reverse current is 0.01 µA, against the reprint's
  microamperes. Its rectifier runs on 50 Hz mains with a fixed 0.7 V drop.
- **Decision.**
  - **Depletion layer: fixed, test-first.** Each side of the junction is now doped to 2 × 10²³ m⁻³ (it was 10²²), and
    the zener's doping is raised by the same factor, so it stays ten times thinner. The unbiased layer is 0.095 µm in
    silicon and 0.073 µm in germanium, and −5 V widens silicon's to 0.27 µm. The model, renderer and lab tests were
    changed first:
    - the renderer draws the layer to a 0.5 µm scale (it was 2 µm), so the ions still show at 0.07 µm;
    - the caption reads to 0.001 µm;
    - the depletion readout shows 2 figures;
    - the reverse-bias prediction says "about 0.095 µm to about 0.27 µm".
  - **Germanium barrier 0.3 V, cut-in 0.24 V: acceptable.** The reprint gives no barrier values, only cut-in voltages
    "about" 0.2 V and 0.7 V, and 0.24 V is about 0.2 V. Every question states 0.2 V for germanium. The card now says
    the lab's cut-in is about 0.71 V for silicon and 0.24 V for germanium, and that exam answers use the reprint's
    values.
  - **Silicon reverse current 0.01 µA: acceptable.** A real silicon diode's reverse current is nanoamperes, and the
    reprint's microamperes is its order for a typical diode. The card now gives the lab's values: about 0.01 µA for
    silicon and 1 µA for germanium.
  - **50 Hz and a fixed 0.7 V drop: acceptable.** The card now says the drop is 0.7 V whichever diode is chosen, the
    load is 1 kΩ, and the input is the 50 Hz mains. No generated item is fed at 50 Hz (a probe checks this).
  - **The smooth-supply challenge's success line was wrong.** It said 400 µF meets the goal, but 400 µF leaves a
    0.214 V ripple against the goal's 0.2 V. It now says "about 440 µF or more", and a probe checks that 440 µF meets
    the goal and 400 µF does not.
- **Reason.** A layer four times too thick contradicts a number the reprint states and a learner may be asked. The
  other departures are within the reprint's "about", or below its precision, and the card names each of them.

## R2-03 Originality: the silicon constants are standard data, but the exam form was a twin and moved to germanium

- **Point.** The lab's silicon constants (5 × 10²⁸ atoms m⁻³, nᵢ = 1.5 × 10¹⁶ m⁻³) reproduce the reprint's worked
  example on arsenic-doped silicon (1 ppm gives nₕ = 4.5 × 10⁹ m⁻³). The brief asks whether that is an originality
  concern. It also says no learner-facing text quotes the constants; that premise is wrong.
- **Decision.**
  - **The constants: no concern.** They are the standard values for silicon, found in every data table. With them,
    1 ppm must give the reprint's numbers, because that follows from the physics.
  - **The exam form: changed.** The lab's exam form did quote the constants: it worked 1 ppm of a pentavalent dopant
    in silicon, step for step the reprint's example. It now works germanium, which is not the reprint's example:
    - 4.4 × 10²⁸ atoms m⁻³ and nᵢ = 2.4 × 10¹⁹ m⁻³;
    - 2 ppm of a pentavalent dopant gives N_D = 8.8 × 10²² m⁻³;
    - so nₕ ≈ 6.5 × 10¹⁵ m⁻³.
    A probe checks the form against the model.
  - **The p-type challenge's hint** quotes silicon's atom density as the lab's setting. It asks for acceptors at
    2 ppm and the hole density, not the reprint's donors at 1 ppm and the minority carriers, and is left as written.
- **Reason.** Shared data is not shared expression, but a worked example that matches the reprint's step for step is
  a twin.

## R2-04 The case study (hand-written item 22) stands as a `long` item, 4 × 1 mark

- **Point.** The item is the board's case-study form: a passage, then four parts printed in the prompt (three MCQs
  with their options, and a short answer), marked as one long item with four 1-mark points.
- **Decision.** Acceptable as written. This follows the precedent of XII-11's R2-12. Its four answers were
  re-worked and are correct:
  - A positive means D₁ conducts;
  - a 100 Hz input gives a 200 Hz output;
  - each diode works from half the secondary;
  - the filter capacitor goes across the load, and a larger one gives a smaller ripple.
- **Reason.** No question kind marks a group of MCQs on one passage, so a long item marked point by point is the
  nearest faithful form. A case-study kind is a platform item (see below).

## R2-05 The centre-tap order item (hand-written 19) stands; its feedback is corrected

- **Point.** The item expects half-cycle 1 (A positive, D₁) before half-cycle 2 (B positive, D₂). Its feedback for
  the swapped order said either order is accepted if the diodes match, but the app marks only the keyed order.
- **Decision.** The item stands: its cards are numbered "Half-cycle 1" and "Half-cycle 2", so the order is given,
  not guessed. The feedback now says the half-cycles are numbered and half-cycle 1 comes first. It adds that in a
  written answer either half may come first, provided each names the diode that conducts in it. A probe pins this.
- **Reason.** Feedback must not promise a credit the marking does not give.

## R2-06 Facts and figures checked against the reprint

- **Point.** Do the chapter's facts, figures and polarities agree with the reprint?
- **Decision.** Yes, with one fix: the rectifier file's header cited reprint section 14.8; rectifiers are in 14.7.
  The following agree with the reprint:
  - resistivities for metals, semiconductors and insulators;
  - band gaps (carbon 5.4, silicon 1.1, germanium 0.7 eV; tin 0);
  - donor ionisation energies;
  - nₑnₕ = nᵢ²;
  - the depletion layer (now);
  - cut-in voltages and microampere reverse currents;
  - the dynamic resistance worked through ΔV/ΔI;
  - a rectifier diode's breakdown voltage must exceed the secondary's peak;
  - the centre-tap circuit's connections (p sides to the ends), which diode conducts in which half-cycle, and that
    each diode works from half the secondary;
  - the capacitor filter across the load, with a larger C smoothing better.
  The four-diode bridge, which the reprint only mentions, is not asked.

  The four figure scenes draw each diode with the bias and output polarity the prompts state. The probes check that
  every bias item uses the matching forward or reverse scene, and that every rectifier item's `reversed` flag matches
  its wording.
- **Reason.** Checked line by line.

## R2-07 Every wrong option is the result of its named mistake

- **Point.** The probes re-derive each distractor from its stated mistake. Four did not match.
- **Decision.** Each template below is now v2.
  - **`opposed-diodes`.** "Let both diodes carry the same current", at 2(E − 0.7)/R, is dropped: no slip gives that
    value. The option (E − 1.4)/R is now "Subtracted two forward voltages, as if the diodes were in series", with the
    series misconception.
  - **`bias-from-potentials`, reverse case.** The "forward biased but not conducting" option was labelled "Read the
    bias the wrong way round". That label duplicated the key mistake's, whose option is "forward biased, and it
    conducts". The option is now "Called it forward biased, then thought it too weakly biased to conduct".
  - **`output-polarity`.** The "neither terminal" option said "turned-round diodes block everything" even when the
    diodes are not turned round. For unreversed diodes it now reads "Thought the two diodes, joined n side to n side,
    block each other". The misconception `output-alternates` is reworded to match.
  - **`average-output`, half-wave branch.** "Used an rms value" offered V_m/(2√2), which is no one's rms. It now
    offers V_m/√2, labelled "Gave the rms value of the input", as the full-wave branch does.
- **Reason.** A distractor that no reasoning produces teaches nothing and can be eliminated without knowing the
  physics.

## R2-08 No wrong value of the wrong sign; the kit's repeat check is relative

- **Point.** In `forward-drop`, the option "Left the current in milliamperes" computed E − I·R with I in milliamperes.
  That gives a forward voltage of minus hundreds of volts, which no one would offer. Separately, the kit's repeat
  check had an absolute floor, as XII-11's did (its R2-06), so values below about 10⁻⁹ all counted as one value.
- **Decision.**
  - **`forward-drop`.** The option is dropped (v2).
  - **The kit.** The repeat check is now relative only, with unit tests on tiny values. The regenerated report is
    byte-identical, so no template's output changed and none needs a version bump for this.
  - **A probe checks every generated numeric item:**
    - every non-zero wrong value has the answer's sign;
    - no two wrong values are within one part in 10⁶;
    - no mistake is named twice in one item;
    - no two MCQ options share a text.
- **Reason.** A negative voltage is eliminated on sight. The relative check is correct at any scale.

## R2-09 Whole-number answers are shown as whole numbers

- **Point.** `half-wave-frequency` showed "60.0 Hz (3 s.f.)" and `full-wave-frequency` "120.0 Hz (4 s.f.)", although
  each convention says to give a whole number.
- **Decision.** Both are now v2. Each shows its answer to as many figures as the whole number has: 60 Hz, 120 Hz,
  400 Hz. A trailing zero with no decimal point does not count as significant, so the marking is unchanged. A probe
  checks that every item whose convention asks for a whole number displays one.
- **Reason.** The display must agree with the convention printed beside it.

## R2-10 The probes

- **Point.** The brief asks for forced sign and polarity probes on every rectifier and diode generator.
- **Decision.** `content/src/phy12-14/probes.test.ts` has 40 tests over seeds 4–203.
  - **Generators.** Each one is re-solved from the numbers in its printed prompt, by Kirchhoff's rules, by node
    analysis at J for the parallel branches, by the turns ratio, and by √2 between rms and peak. None of it uses the
    template's code.
  - **Branches.** Every branch is forced to appear: both materials, mixed and alike pairs, ideal and silicon, both and
    one conducting branch, forward and reverse, half- and full-wave, both diode orientations, and A or B positive.
  - **Polarity.**
    - Each bias prompt is checked against its figure scene.
    - Each rectifier prompt is checked against the figure's `reversed` flag.
    - The conducting diode and the load-current direction are derived from which diode has its p side higher: with
      the diodes pointing away from the secondary, A positive gives D₁ and current from X to Y; turned round, it gives
      D₂ and Y to X.
    - The output's sign is checked in both orientations.
  - **Hand-written items.** 9, 17, 19, 22, 27 and 28.
  - **The lab.**
    - Every Watch step is run through the model, with each key routed to a param or the state as the lab binds it.
    - Every prediction's explanation and every challenge's success line are checked against the model.
    - The experiment's constant nₑnₕ, the exam form and the "What this lab simplifies" card are checked too.
  - **Result.** The probes failed on the defects in R2-01, R2-05, R2-07, R2-08 and R2-09, and pass after the fixes.
- **Reason.** The brief.

## Checked and left as written

- Every template was re-worked by hand at report seeds 1 and 2, with these sample answers:
  - 2 V through 150 Ω gives 13.3 mA;
  - (9 − 0.2)/100 gives 88.0 mA;
  - (12 − 0.7)/0.020 gives 565 Ω;
  - 4 − 0.0075 × 500 gives 0.25 V;
  - 0.020 V/0.005 A gives 4.0 Ω;
  - (3 − 0.9)/750 gives 2.80 mA;
  - (12 − 0.7)/780 gives 14.5 mA, with D₂ blocking;
  - (240/5)√2 gives 67.9 V;
  - (12√2 − 0.7)/100 gives 163 mA;
  - (6√2 − 0.7)/200 gives 38.9 mA;
  - 1/(2 × 200 Hz) gives 2.50 ms;
  - 2 × 60 × 0.1 gives 12 pulses;
  - 15/π gives 4.77 V;
  - the centre-tap PIV equals the whole secondary.
  The probes repeat all of these at 200 further seeds.
- Hand-written items:
  - item 9: indium makes germanium p-type, and nₑ = (2.4 × 10¹⁹)²/(6.0 × 10²²) = 9.6 × 10¹⁵ m⁻³;
  - item 17: D₂ is reverse biased with J at 8 V, so 12 V/300 Ω gives 40 mA;
  - items 27 and 28 are Entrance (JEE only);
  - the cards', lessons' and quick sheet's worked numbers are correct.
- The lab is otherwise correct:
  - nₕ falls to a quarter from 1 to 4 ppm;
  - silicon carries 1.1 mA at 0.6 V and 7.5 mA at 0.7 V;
  - 0.72 V and 0.75 V meet the 10–20 mA challenge, and 0.70 V and 0.76 V do not;
  - the full-wave ripple is 9.3 V unfiltered, 0.77 V at 100 µF and 0.088 V at 1000 µF;
  - the ripple frequency is 50 Hz half-wave and 100 Hz full-wave.
- The ladder: L10 is Entrance and optional, and every other level draws only `cbse12` templates and items.
- Scope: no diode current equation, no depletion-width formula and no bridge rectifier is asked, and the chapter test
  already keeps out Zener diodes, LEDs, photodiodes, solar cells, transistors and logic gates, which the reprint no
  longer has.
- Final checks on this branch: lint, typecheck, content:check (0 issues), the full test suite (3165 tests), the build
  (semiconductor lab 32,049 bytes, budget 60,000) and the originality audit (801 files, 0 findings) all pass.
