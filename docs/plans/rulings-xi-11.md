# Rulings: examiner, XI-11 Thermodynamics (`phy11-11`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md`, with the XI-2
to XI-10 rulings as precedent. Sources: the 2026-27 reprint (checked privately, never quoted), `docs/content-plan.md` §3.1
row 11, `docs/research/` (CBSE, JEE and NEET lines), `content/src/phy11-11/lab.ts`, the two models and the gas constants.

A throwaway script outside the repo worked out the answer and every named mistake of the 38 generators again from the
printed prompt, with formulas written separately, for every distinct question that seeds 1 to 6000 draw (5,404 before the
fixes, 5,392 after). It found no wrong answer and no wrong option. The code of every generator was read line by line, and
at least one question of each in full in the content report. Worked by hand: the 38 hand-written questions with the case
study, the 31 cards, the quick sheet, the lesson examples, the 12 checks and the three storyboards, and the predictions,
challenges, watch steps, insights and exam forms of the seven lab modes. Their numbers are right, and every
assertion–reason key matches its two statements.

A second script compared all these questions with every state that the labs' defaults, presets, predictions, challenges and
watch steps reach (1,265 states, worked out by the models) and with every text of the labs, lessons, checks, cards, quick
sheet and hand-written questions: forwards, backwards, and as the asked ratio. The author's claim that no answer is given
away did not hold (Fixed 2). The list was read by kind of match, with up to three examples of each. What is left shares a
product or a rounded answer with different printed numbers, or two small numbers that mean something else: chance.

## The author's nine points

1. **Ruling:** engines, refrigerators and Carnot keep `jee-adv` alone. — **Why:** a tag goes only where a syllabus names
   the topic (XI-6 ruling 1, XI-10 ruling 1); the "second law" of JEE Main and NEET names no engine. — **Cost if wrong:**
   two tags on seven generators, hw 33 and hw 34.
2. **Ruling:** Cₚ − Cᵥ = R keeps `cbse11`. — **Why:** CBSE names "Cp, Cv" one chapter earlier, and the proof needs the first
   law, which stands here. — **Cost if wrong:** one tag on one generator and hw 19.
3. **Ruling:** isobaric and isochoric numericals stay without `cbse11`, and hw 23 keeps it. — **Why:** the content plan calls
   the two processes entrance topics; hw 23 asks for no numerical, only why Cₚ is larger than Cᵥ. — **Cost if wrong:** one tag
   on two generators or one item.
4. **Ruling:** cycles keep all four tags. — **Why:** CBSE names cyclic processes; for the others a cycle is the first law with
   ΔU = 0, which they name. — **Cost if wrong:** three tags on three generators.
5. **Ruling:** `law-check` and hw 27 to 29 keep `cbse11`. — **Why:** the two statements of the law speak of such machines, and
   no efficiency is asked. The lesson says the same to the learner. — **Cost if wrong:** one tag on four items.
6. **Ruling:** cards 2, 8, 24, 25 and 26 stay. — **Why:** a question may ask for a law that a card teaches (XI-9, XI-10).
   — **Cost if wrong:** none for the marks.
7. **Ruling:** hw 5 keeps `cbse11` alone. — **Why:** intensive and extensive variables belong to the CBSE line "state
   variables"; the entrance lines do not name them. — **Cost if wrong:** three tags on one item.
8. **Ruling:** "about 1 °C for every 100 m" is right for dry air. The sentence after it claimed too much (Fixed 7).
   — **Why:** the dry adiabatic rate is 9.8 °C for each kilometre. — **Cost if wrong:** one line.
9. **Ruling:** `R_gas` = 8.314 stays in `@centum/facts`. — **Why:** it is the exact constant rounded to four figures.
   — **Cost if wrong:** one constant.

## The controller's points

- **The near miss (hw 36, 432 K):** it stays. — **Why:** the lab shows the inverse case, an expansion from 300 K to 208 K.
  It never shows 432 K, and 1.44 stands in the question itself. 208 K is only a named mistake there, so a learner who
  remembers it is led to a wrong option, not to the right one. — **Cost if wrong:** one starting temperature.
- **R = 8.31 and 8.314:** both are marked right. — **Why:** the app's own marker accepted 8.314 in all 658 questions that
  print R; the two answers differ by 0.05% at most, and the tolerance is 1%. The lesson `internal-energy` explained the two
  values, but the lab did not; now it does (Fixed 4). — **Cost if wrong:** one sentence.
- **Exam tags:** the tags agree, the words did not (Fixed 1). "Entrance" stays on the isobaric and isochoric numericals, which
  carry all three entrance tags. — **Cost if wrong:** a label.
- **General statements:** signs, heat and work as things a body contains, "adiabatic" against "constant temperature",
  efficiency in kelvin, and the "only result" of the second law are right in lessons, cards, labs and reasons. The lesson says
  that a cycle, not a single isothermal expansion, is forbidden to turn all heat into work. Two places were not right: the
  lab on "sudden" and the lesson on why free expansion is irreversible (Fixed 5). — **Cost if wrong:** a sentence.
- **Lab values:** 184 K is the lowest air temperature measured at the ground (−89.2 °C); steel begins to glow in the dark near
  800 K; 90 W is ordinary for a kitchen refrigerator, and the lab says that it is not measured; 10 W/K is called made-up.
  Only the limit of 600 K read like a fact about heaters (Fixed 4). — **Cost if wrong:** one line each.

## Other rulings

- **Ruling:** a lab case that two presets reach counts as given away; one that needs a slider, or only one end of the
  asked change, does not. — **Why:** XI-9, XI-10. Six `carnot-source` rows share one end with the presets, for example
  375 K to 400 K, and stay. — **Cost if wrong:** a few table rows.
- **Ruling:** the bulk-modulus and heat-direction matches are chance. — **Why:** every bulk-modulus match is a round pressure
  that stands somewhere as another quantity, and no lab, card or lesson works out a ΔP; the three heat-direction matches are
  numbers in the Carnot lesson. — **Cost if wrong:** a few rows.
- **Ruling:** `carnot-heat` may use a ratio of temperatures that a preset has. — **Why:** it asks for joules, with other
  temperatures and another heat. — **Cost if wrong:** a few rows.
- **Ruling:** the marks of the three storyboards match hw 13, hw 16 and hw 19 (3 each). — **Why:** counted step by step.
  — **Cost if wrong:** one item.
- **Ruling:** the wrong option c of hw 24 stays under `boyle-used`. — **Why:** who lets heat into an adiabatic expansion
  treats it as an isotherm; no nearer entry exists. — **Cost if wrong:** one entry in the learner's mistakes.

## Fixed

- **Fixed 1:** The labs, cards, quick sheet and lessons called engines, refrigerators and Carnot an "entrance extra", though
  JEE Advanced alone names them. They now say "JEE Advanced", as in XI-10; so does the caption under the cycle.
  — `lab.ts`, `cards.ts`, `quick-sheet.ts`, `lessons.ts`, `packages/lab-render/src/heatengine/renderer.ts` and its test
- **Fixed 2:** Answers given away in `carnot-source`: from 25% to 40% at 27 °C, and from 20% to 36% at 47 °C. In both the lab's
  presets of 400 K and 500 K show the two efficiencies, so the answer (100 K) could be read off. 38 cases are left.
  — `templates/cycles.ts`
- **Fixed 3:** Three generators.
  - `cycle-return`: in 10 of 46 cases more heat went out than in, so the way from A to B had to run below the adiabat, a path
    that no lesson shows. Only cycles that take in net heat are left (36 cases).
  - `capacity-difference`: a reason said that R is a third of the given value or more, which is false for the larger ones.
  - `isothermal-steps`: on the second way a mistake called "the ratio of the volumes" was the ratio to the very first volume.

  — `templates/cycles.ts`, `templates/processes.ts`
- **Fixed 4:** The lab now says that it takes R = 8.314 while questions often print 8.31, and that 600 K is the limit of its own
  heater. — `lab.ts`
- **Fixed 5:** The lab used PV^γ for a "sudden" change and refused it for free expansion "because the process is not slow".
  It now says "a sudden push on a piston", with no time for heat to pass, and that in a free expansion the gas pushes no piston
  and is not in equilibrium. The lesson no longer gives "no work done" as a reason why free expansion is irreversible.
  — `lab.ts`, `lessons.ts`
- **Fixed 6:** A watch step said that both bodies are at 320 K after 3 minutes, while the screen shows 320.2 K and 319.9 K. It is
  now 5 minutes. — `lab.ts`
- **Fixed 7:** Statements that were too wide: card 13 (heat and work differ between two paths "in general"; the upper path takes
  in more heat in an expansion), and hw 17 (dry air cooling is "one reason why" mountains are cold).
  — `cards.ts`, `handwritten.ts`
- **Fixed 8:** The opening of the lesson `second-law` was close in idea to the reprint's own example; it is now a pendulum at
  rest. — `lessons.ts`
- **Fixed:** four generators are v2 and re-pinned; the chapter map follows. — `content/content-hash.json`,
  `docs/chapters/physics-11-11.md`

## Checks

`pnpm content:hash` pinned 703 templates, and both scripts were run again after the fixes. Typecheck, lint, `content:check`,
the four test projects and the originality audit are run on the commit itself; their results are in the examiner's report.
The changed lessons and labs were not looked at in a browser, and the end-to-end tests were not run.

## Verdict

**READY:** move `phy11-11` to the registry, once the checks on the commit pass. Nothing is blocking.
