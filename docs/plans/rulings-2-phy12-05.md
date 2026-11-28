# Rulings 2: examiner, XII-5 Magnetism and Matter (`phy12-05`)

Examined 2026-11-28 against the 2026-27 reprint (checked privately, never quoted), `docs/research/cbse-physics.md`
(§3.1 row 5 and §6.2 row 5), `docs/content-plan.md` §3.2 row 5 and §4, `docs/house-rules-physics.md` and
`docs/briefs/em-authoring.md`. Each ruling gives the point, the decision and the reason. Probes are in
`content/src/phy12-05/probes.test.ts`.

## R2-01 Exam tags and depth

- **Point.** Row 5 makes the bar-magnet lines (equivalent solenoid, dipole field, torque) qualitative for CBSE, puts
  Gauss's law for magnetism in scope through the sample paper, and leaves H and susceptibility NCERT only.
- **Decision.** Confirmed; no change.
- **Reason.** The three bar-magnet concepts carry `depth: 'qualitative'`. Their CBSE items are direction and orientation
  MCQs, and their numericals (axial, equatorial, compare, torque, work, solenoid torque) carry JEE Main and NEET only.
  `intensity-susceptibility` and every item on it (bhm, hw:24–26, the lesson check) carry no cbse12. Curie's law is an
  entrance item. Nothing carries JEE Advanced. A probe plans 40 sessions of every non-entrance level, the checkpoint
  included. None of them draws an entrance item, an NCERT-only item, or a numeric item on a qualitative line.

## R2-02 hw:23 (axis against equator) is tagged Entrance

- **Point.** “Twice as strong on the axis, opposite in direction” is qualitative, so CBSE could ask it.
- **Decision.** Keep it as Entrance.
- **Reason.** The tag errs on the safe side and breaks no scope rule. The CBSE levels already cover the directions
  (`dipole-direction`, the lesson check, the dipole lesson's exam note).

## R2-03 Gauss's-law numericals in CBSE levels

- **Point.** `gauss-surface` (practice) and `gauss-tilted` (board) are CBSE numericals, but the sample paper only asks
  for the statement of the law.
- **Decision.** Keep them.
- **Reason.** Section 5.3 is examinable (R2-01), its depth is full rather than qualitative, and the section defines
  the flux B·ΔS itself. The answers are Bπr² (cos θ) and work out by hand: taking π = 3.14 or 22/7 stays inside the
  1% tolerance. `gauss-tilted` states its sign convention (outward positive), and a probe checks it.

## R2-04 The energy −m·B in CBSE items

- **Point.** `torque-orientation` and hw:21 ask where the energy is least and greatest. CBSE names only the torque.
- **Decision.** Keep them.
- **Reason.** Section 5.2.3 of the reprint derives U = −m·B and names the stable and unstable positions. The items ask
  only about orientation, never for a number.

## R2-05 Curie's law and the term “Curie temperature”

- **Point.** The reprint describes the effect of temperature, but it gives no Curie's law and never uses the term.
- **Decision.** Keep `curie-law`, card 27 and the quick-sheet line as Entrance.
- **Reason.** JEE Main and NEET ask Curie's law. The CBSE `temperature-effect` ferro scenario and hw:06 define the
  temperature in words (“the temperature at which its domains break up”), so a CBSE student needs no new term.

## R2-06 A rod of water, a rod of copper chloride

- **Point.** `material-behaviour` and `materials-identify` printed “a small rod of water” and “three rods” made of water,
  sodium chloride or copper chloride. Seeds 2 and 3 of the report show both.
- **Decision.** Corrected: they now say “small sample” (versions 2). A probe forbids “rod” in either template.
- **Reason.** House rule 16 asks for believable set-ups.

## R2-07 A paramagnetic gas cooled to 77 K

- **Point.** `temperature-effect` could cool “a jar of a paramagnetic gas” to 77 K. Oxygen, the reprint's paramagnetic
  gas, boils at 90 K.
- **Decision.** Corrected: a cooled gas now stops at 200 K or 150 K; a salt or a metal may still go to 77 K
  (version 2). A probe checks it.
- **Reason.** House rule 16.

## R2-08 Prompts that opened with the reprint's exercise wording

- **Point.** `axial-field` and `equatorial-field` began with the exercises' eight-word stem for a short bar magnet and
  its moment. `solenoid-torque` repeated the exercises' phrases for a hung solenoid in a horizontal field.
- **Decision.** Corrected: all three are reworded, with the same data printed in the same order (versions 2).
- **Reason.** ADR 0005. The audit passed them, but an n-gram comparison with the reprint flagged them. The data were
  already apart from the book's, and a probe now keeps them so on every seed:
  - no moment of 0.48 A m²;
  - no 0.25 T at 30°, and no 0.32 A m² in 0.15 T;
  - no 1.5 A m² in 0.22 T;
  - no 800 or 2000 turns;
  - not the reprint's cored-solenoid example: 1000 turns per metre with 2 A, or μᵣ = 400.

## R2-09 Other phrases shared with the reprint

- **Point.** Card 2 and hw:02 repeated one of the reprint's sentences about the no-monopole point (eight words).
  Other overlaps of six words or more are short statements of laws and definitions, for example:
  - “the net magnetic flux through any closed surface is zero”;
  - “net magnetic moment per unit volume”.
- **Decision.** Card 2 and hw:02 are reworded. The statements of laws and definitions stay.
- **Reason.** The marking scheme rewards the standard statement of Gauss's law and of magnetisation, and no other
  wording would be safer for a student to learn.

## R2-10 Classic demonstrations that the reprint also uses

- **Point.** Some content uses the same ideas as Example 5.1, in its own wording:
  - the `bar-magnet` “two identical bars” test and the lesson's “which bar is the magnet” steps;
  - cutting a magnet across or along its length;
  - the iron nail near a bar magnet.
- **Decision.** Keep them.
- **Reason.** These are standard facts that every textbook teaches, and CBSE asks them, so a student must know them.
  The wording, the options and the order are original, and no sentence of the example is reproduced.

## R2-11 magnet-work: the “sines” option

- **Point.** The option mB(sin θ₂ − sin θ₁) was labelled “Used sines instead of cosines”. A student who puts sines
  into W = mB(cos θ₁ − cos θ₂) gets the opposite sign.
- **Decision.** Corrected: the option now names its route, “Took the energy as mB sin θ, so W = mB(sin θ₂ − sin θ₁)”
  (version 2).
- **Reason.** Brief §1: every wrong option must be the result of its named mistake. A probe checks every numeric
  template's options against their mistakes.

## R2-12 Domain size and atom count

- **Point.** The ferromagnetism lesson said a domain is about 1 mm across and holds about 10¹¹ atoms. Both figures are
  the reprint's, but they cannot both hold: a 1 mm cube of iron holds about 10²⁰ atoms, and 10¹¹ atoms fill a cube of
  about 1 µm.
- **Decision.** Corrected: the lesson keeps the reprint's typical size (“about a millimetre across or smaller”) and
  drops the atom count. Card 24 keeps “about 1 mm”.
- **Reason.** A lesson may not teach two facts that contradict each other. The size is the figure a board answer might
  quote.

## R2-13 Lab Explain cards and readings on the magmatter model

- **Point.** Run in my head and then by probe, four lab texts said more than the model shows:
  - The “weak” card said that M is tiny beside H for every material that is not a ferromagnet. The model's iron just
    above its Curie temperature has χ = 2.3/(T − T_c), which is 0.33 at 1050 K.
  - The “No torque” card switched on the model's 2° equilibrium flag, so at θ = 1° it said that no torque acts while
    the readout showed mB sin 1°. The equilibrium labels said “stable equilibrium” at 1°.
  - The “Turning” card said that turning the magnet from θ = 0 “took” the work. The magnet may have swung to that angle
    on Play.
  - The permeability reading said “in the thousands” for a ferromagnet. The model's nickel is in the hundreds, and iron
    falls below 1000 as it saturates.
- **Decision.** Corrected:
  - “weak” now covers only dia- and paramagnets (`hasCurie` = 0), and a new “hot-ferro” card covers a ferromagnet above
    its Curie temperature;
  - the two torque cards now switch on sin θ itself, and the equilibrium labels say “at or within 2° of”;
  - “takes” replaces “took”;
  - the reading says “hundreds to thousands here, less as it saturates”.
- **Reason.** Every Explain card must be true wherever it shows. A probe covers every dial angle and every material,
  temperature (100–1500 K) and current (0–2 A): exactly one card shows, and each states only what the model gives.
  Run against the staged lab.ts, the probe fails at 1° and on iron at 1050 K. Watch, Predict, Challenge and Observe
  were already right, and a probe now checks each of them.

## R2-14 Readouts of the model's illustrative data

- **Point.** Some live values come from the model's illustrative data:
  - the “weak” and “hot-ferro” cards interpolate {{chi}} and {{curie}};
  - the renderer's caption prints χ;
  - at I = 0 a ferromagnet's χ is the model's initial value.
- **Decision.** No change.
- **Reason.** These are live readouts of the model, shown as readouts. No fixed lab string and no question quotes a χ,
  a Curie temperature, the needle's inertia or any Earth or hysteresis data, and a probe checks every lab string and
  every question. The χ and μᵣ readouts carry the `unavailable` rule for a ferromagnet with no current, and the Curie
  readout carries it for a material with none. A probe checks that each rule fires exactly there: χ above T_c is a
  real value and stays shown. The caption at I = 0 is the renderer's (outside this pack), and it shows the limit of
  M/H as H → 0, which is a meaningful quantity.

## R2-15 Silver in the lab's sample list

- **Point.** The reprint's list of diamagnets does not include silver.
- **Decision.** Keep it.
- **Reason.** Silver is genuinely diamagnetic, it appears only as a lab choice, and no question uses it. Every question
  names only the reprint's substances, and a probe checks this against the reprint's lists.

## R2-16 Constants and printed values

- **Point.** The constants and values that the items print.
- **Decision.** Confirmed; no change.
- **Reason.** All match the book or are stated in the prompt:
  - the dipole numericals print μ₀/4π = 10⁻⁷ T m A⁻¹;
  - bhm prints μ₀ = 4π × 10⁻⁷ T m A⁻¹;
  - the torque items print their sines and cosines (sin 37° = 0.6 and so on);
  - Curie's law in °C converts with T = t + 273, and 273.15 would give the same 2-figure answers.

## R2-17 Seeds re-worked and branches

- **Point.** Brief §1 asks for at least two seeds of every generator re-worked by hand.
- **Decision.** Done for seeds 1–3 of all 22 generators in the report; no other answer, option or convention was
  wrong. The probes then recompute seeds 4–203 and force every branch:
  - the cut and test scenarios;
  - all four solenoid end and sense cases;
  - axis-N, axis-S and equator;
  - the three angles and two energy questions;
  - every turn pair;
  - H, B and M;
  - all ten material-behaviour cases;
  - kelvin and °C.
- **Reason.** The brief.
