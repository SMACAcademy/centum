# Rulings: examiner, XI-12 Kinetic Theory (`phy11-12`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md`, with the XI-2
to XI-11 rulings as precedent. Sources: the 2026-27 reprint (checked privately, never quoted here), `docs/content-plan.md` §3.1
row 12, `docs/research/` (CBSE, JEE and NEET lines), `content/src/phy11-12/lab.ts`, the two models and the constants.

A throwaway script outside the repo worked out the answer and every named mistake of the 38 generators again from the
printed prompt, with formulas written separately, for every distinct question that seeds 1 to 6000 draw (7,063 before the
fixes, 7,047 after). It found no wrong answer, and one named mistake whose number was not that mistake (Fixed 1). The code
of every generator was read, and two questions of each with working. Worked by hand: the 36 hand-written questions with the
case study, the 30 cards, the quick sheet, the lesson sums, the 11 checks and the two storyboards, and the predictions,
challenges, watch steps, insights and exam forms of the six lab modes. Their numbers are right (one rounding: Fixed 8). The
six assertion–reason keys, hw 2 A, hw 7 D, hw 13 C, hw 20 A, hw 23 C and hw 30 B, match their two statements, and no item
has a false assertion with a true reason.

A second script compared all these questions with every state that the labs' defaults, presets, predictions, challenges and
watch steps reach (1,585 states, worked out by the models) and with 192 pieces of text from labs, lessons, checks, cards,
quick sheet and hand-written questions: forwards, backwards, and as the asked ratio. The author's claim that no answer is
given away did not hold (Fixed 2). The list was read by kind of match. What is left shares a round number that means something
else, or a ratio at other temperatures: chance. A third script compared the numbers of all questions with those of the
reprint: no question shares more than two uncommon numbers with one passage, and the pairs that do ask something else.

## The author's ten points

1. **Ruling:** partial pressures keep all four tags. — **Why:** every item is PV = μRT for a mixture, which all four syllabuses
   name; lesson, lab and syllabus table all call the topic "Extra". — **Cost if wrong:** tags on three generators and hw 9.
2. **Ruling:** `vibration-heat` and hw 33 keep `jee-main` and `neet`. — **Why:** the question says that the molecule vibrates
   and then needs only the law of equipartition, which both name. CBSE wants the law as a statement. — **Cost if wrong:** two
   items leave the entrance tests.
3. **Ruling:** Avogadro's number, Avogadro's law and γ of many-atom molecules stay without `jee-adv`. — **Why:** JEE Advanced
   names the ideal gas laws and Cᵥ, Cₚ of monatomic and diatomic gases only (XI-6 ruling 1). — **Cost if wrong:** one tag on
   four generators.
4. **Ruling:** joined vessels and the heat capacity of a mixture stay without `cbse11`; `tap-opened` and `mix-temperature` keep
   it. — **Why:** the last two are one law used twice, in steps that a board question asks. — **Cost if wrong:** one tag on four
   generators.
5. **Ruling:** solids in one paragraph are enough. — **Why:** no line names them, and the paragraph says so. — **Cost if
   wrong:** a paragraph.
6. **Ruling:** 5 marks for the pressure and 3 for the temperature stand. — **Why:** counted step by step; they equal hw 11 and
   hw 15. — **Cost if wrong:** two items.
7. **Ruling:** the condition line of hw 6 stays. — **Why:** without it "nearer to 1" is no safe rule. — **Cost if wrong:** none.
8. **Ruling:** "about 92%" is right: √(8/3π) = 0.921. The lab says "about 8% lower". — **Cost if wrong:** one line.
9. **Ruling:** check 4 and hw 9 both stay. — **Why:** one goes from pressures to numbers, the other from masses to pressures.
   — **Cost if wrong:** one item.
10. **Ruling:** `k_B` = 1.38 × 10⁻²³ J/K stays in `@centum/facts`. — **Why:** it is the exact constant to three figures, and
    8.314/(6.023 × 10²³) = 1.380 × 10⁻²³ agrees. — **Cost if wrong:** one constant.

## The controller's points

- **What each exam asks:** lessons, labs, cards, quick sheet, tags and syllabus table agree. No conflict was found. — **Cost if
  wrong:** a label.
- **Constants:** a learner who uses other values is marked right. — **Why:** the app's own marker accepted all 3,363 numerical
  answers that depend on a constant, worked out with each of four other sets (R = 8.314, 8.3 or 8.3145; N_A = 6.022, 6.023 or
  6.02214; k_B = 1.381, 1.380649 or R/N_A; the full √2 π). The largest difference is 0.12%, and the tolerance is 1%. 273.15 for
  273 is accepted as well. Only R was explained to the learner; now N_A and the lab's letters are too (Fixed 6). — **Cost if
  wrong:** one sentence.
- **General statements:** right as they stood: the average velocity is zero and the average speed is not; rms against average
  speed; same temperature but not same speed, and not same internal energy; the free path grows with T only at a fixed
  pressure; γ with vibrations; absolute zero as the point that the lines aim at, which no real gas reaches; a real gas close to
  ideal at low pressure and high temperature, and none ideal "by nature". **Not right:** the law of equipartition stood in the
  lesson without its limit (Fixed 4). — **Cost if wrong:** a sentence.
- **The derivation of the pressure** stands. — **Why:** the assumptions come first; the factor ½ (only half of the molecules
  fly towards the wall) and the factor ⅓ (no direction is preferred, so the mean of v² is three times the mean of vₓ²) are
  given with reasons, and it says that the mean is over all molecules. — **Cost if wrong:** one storyboard.
- **Measured data:** 12.5, 20.8 and 27.4 J/(mol K) are labelled as measured at 300 K. **The text did not say clearly enough**
  that methane has nine vibrations and the lab counts one (Fixed 5). The missing part was checked: at 300 K the slowest one adds
  7.5% of R and all nine together 29% of R, 2.4 J/(mol K), and 24.9 + 2.4 = 27.4 is the measured value. — **Cost if wrong:** a
  few lines of the lab. The other tabulated numbers, 0.37 nm for nitrogen and nitrogen's rise of 5% at 600 K, are right.

## Other rulings

- **Ruling:** `law-graph` keeps its pairs of volumes in the ratio 1 : 4, though two presets of the lab (10 and 40 litres) show
  a quarter of the pressure. — **Why:** the question asks for the volumes, which the learner sets in the lab, and tests how to read
  two lines in a graph. — **Cost if wrong:** two rows of one table, for one of four kinds of graph.
- **Ruling:** `partial-share` may use a ratio of moles that a preset has. — **Why:** it asks for kPa, with other gases and
  another total (like `carnot-heat` in XI-11). — **Cost if wrong:** a few rows.
- **Ruling:** "Counted the path twice" in `collision-rate` stays under `diameter-misused`. — **Why:** no nearer entry exists.
  — **Cost if wrong:** one entry in the learner's mistakes.
- **Ruling:** `rms-of-few` prints a mean of 23.25 and then √23.2. — **Why:** the root in the question is given for 3 figures,
  and both ways lead to the same answer. — **Cost if wrong:** one display.

## Fixed

- **Fixed 1:** `free-path-change`, a sealed vessel that is heated: the option "Let the speed of the molecules decide" was 1/√k,
  but who thinks so ("faster molecules get farther") gets √k. — `templates/energy.ts`
- **Fixed 2:** Answers that could be read off.
  - `gamma-freedom` asked for γ at f = 8, which the lab shows for methane with a vibration. f is now 9 to 14.
  - hw 28 asked for twice the diameter, which two presets of the lab show. It is now three times.
  - hw 5 used 250 K and 500 K at one pressure, two presets of the lab. It is now 200 K and 600 K.
  - Check 8 asked for f of carbon dioxide, which the lab names as a straight molecule. It is now acetylene.

  — `templates/energy.ts`, `handwritten.ts`, `lessons.ts`
- **Fixed 3:** `molar-from-heat` drew values that belong to no gas, for example a monatomic gas of 24 g/mol. It now has 15 cases,
  each close to a real gas. — `templates/energy.ts`
- **Fixed 4:** The lesson `equipartition` gave the law without a limit. It now says that the law is classical, and that a
  vibration has its full share only in a hot gas. `gas-heat-capacities` said that each vibration adds R; now each one that is
  fully active does. It also says how the lab counts a vibration in f. — `lessons.ts`
- **Fixed 5:** The lab now says that it adds one vibration, the slowest, and that methane has nine, which together add more. The
  note under the picture of methane speaks of "the slowest of 9 vibrations". — `lab.ts`,
  `packages/lab-render/src/molecules/renderer.ts` and its test
- **Fixed 6:** N_A as 6.02 or 6.022 × 10²³ is explained next to R. The labs write k and λ where the lessons write k_B and l; both
  sides now say so. — `lessons.ts`, `lab.ts`
- **Fixed 7:** The lesson `ideal-gas-equation` gave μRT ln(V₂/V₁) as the work done in compressing a gas. That is the work done by
  the gas, which is negative in a compression. — `lessons.ts`
- **Fixed 8:** Smaller points. `rms-temperature` ended its working at 1207 °C while the answer is 1210; the last line now shows
  the rounding. 0.25 × 6.02 is written as 1.505, not 1.51. A smell was said to need minutes to cross a room with *still* air; in
  quite still air it takes far longer (hw 30 and the lesson `mean-free-path`). — `templates/kinetic.ts`, `lessons.ts`,
  `handwritten.ts`
- **Fixed:** four generators are v2 and re-pinned; the chapter map follows. — `content/content-hash.json`,
  `docs/chapters/physics-11-12.md`

## Checks

`pnpm content:hash` pinned 741 templates, and the scripts for answers, constants and given-away answers were run again after
the fixes. Typecheck, lint, `content:check`, the four test projects and the originality audit are run on the commit itself; their
results are in the examiner's report. The changed lessons and labs were not looked at in a browser, among them the new note
under the picture of methane, and the end-to-end tests were not run.

## Verdict

**READY:** move `phy11-12` to the registry, once the checks on the commit pass. Nothing is blocking.
