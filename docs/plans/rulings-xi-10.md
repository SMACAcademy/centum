# Rulings: examiner, XI-10 Thermal Properties of Matter (`phy11-10`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md`, with the XI-2
to XI-9 rulings as precedent. Sources: the 2026-27 reprint (checked privately, never quoted), `docs/content-plan.md` §3.1
row 10, `docs/research/` (CBSE, JEE and NEET lines), `content/src/phy11-10/lab.ts` and the heat constants.

A throwaway script outside the repo worked out the answer and every named mistake of the 38 generators again from the
printed prompt, with formulas written separately, for every distinct question that seeds 1 to 6000 draw. It found no wrong
answer and no wrong option. Two to four questions of each generator were also read in full, with hints, working and reasons.
Worked by hand: the 40 hand-written items with the case study, the 32 cards, the quick sheet, the lesson examples, the 12
checks and the four storyboards, and the predictions, challenges, watch steps, insights and exam forms of the ten lab modes.
Their numbers are right; one key was not (Fixed 1).

A second script compared the generated questions with the cases of the labs, lessons, checks, cards and hand-written items,
forwards, backwards and as the asked ratio. The author's claim that no answer is given away did not hold (Fixed 2). The
matches that are left share only a product or a rounded answer, with different printed numbers: chance.

## The author's nine points

1. **Ruling:** the numericals on Wien, Stefan, Kirchhoff and Newton's cooling keep `jee-adv` alone. — **Why:** a tag goes
   only where a syllabus names the topic (XI-6 ruling 1, XI-7 ruling 8); JEE Main and NEET say only "radiation".
   — **Cost if wrong:** two tags on four to six generators.
2. **Ruling:** scales and the gas law keep `cbse11`. — **Why:** both are sections of the reprint, under "heat, temperature"
   and "expansion of gases", and the kelvin is needed for the rest. — **Cost if wrong:** one tag on five generators.
3. **Ruling:** the two values of the latent heat of fusion stay. — **Why:** each question prints its own, and the lesson
   says that 3.36 × 10⁵ goes with 4200, since L/s is then 80 K. — **Cost if wrong:** one table.
4. **Ruling:** "an alloy" is right. — **Why:** a metal could be looked up, and 120 to 920 J/(kg K) would not fit it.
   — **Cost if wrong:** one word.
5. **Ruling:** 15 cases were too few; `stefan-ratio` now has 23. — **Why:** XI-7 ruling 6. Its 3 marks stay: it is the one
   single-answer choice among these items. — **Cost if wrong:** a table.
6. **Ruling:** cards 28 to 30 stay. — **Why:** questions may restate a law that a card teaches (XI-5 to XI-9).
   — **Cost if wrong:** one easier item.
7. **Ruling:** forty hand-written items are fine. — **Why:** hw39 covers a CBSE line, and hw40 the third key.
   — **Cost if wrong:** two items.
8. **Ruling:** the conventions of hw9 and hw10 are sufficient. — **Why:** both say what is ignored, and both
   need it: just above 4 °C ordinary glass expands more than water, so without the line hw10 would not hold. — **Cost if wrong:** one line.
9. **Ruling:** `sigma_SB` and `b_wien` are right. — **Why:** 5.67 × 10⁻⁸ W m⁻² K⁻⁴ and 2.9 × 10⁻³ m K agree with the reprint
   and with the labs. — **Cost if wrong:** one constant.

## The controller's points

1. **Ruling:** values that differ are explained, with three gaps now closed. — **Why:** every question prints its values.
   The lessons already explained 4186 and 4200, 2060 and 2100, and 3.33 to 3.36. Not explained were ordinary glass (0.8 to
   0.9) beside Pyrex (0.32), the 4200 of the questions in the lab, and 273 beside 273.15 in the lab's exam card (Fixed 4).
   — **Cost if wrong:** four sentences.
2. **Ruling:** the lab values from no named source are sound, and the note on lead is fair. — **Why:** they agree with what
   the examiner knows: steam near 2000, solid mercury 141, mercury vapour 5R/2M = 104, liquid lead near 140, sand 800, lead
   2.9 × 10⁻⁵ per K. Lead vapour, 115, is plausible but the least certain; it changes only the last slope of one curve. This
   is from memory, not from a handbook. The note states the slip and tells the learner to use the value that a question
   gives. — **Cost if wrong:** one constant.
3. **Ruling:** the tags are right, but lesson and lab did not say the same. — **Why:** the lesson gives the numbers to JEE
   Advanced and the cooling curve to the CBSE practicals. The lab said "Entrance extra" and "entrance papers", which claims
   more than the tag (XI-6 Fixed 4) and could make a CBSE learner skip the curve (Fixed 3). — **Cost if wrong:** six
   phrases.
4. **Ruling:** the heating-curve lab is clear about the power: the slider and the prediction `double-power` both say that it
   changes the time, not the heat. The changed axes were half said. — **Why:** the picture names the finer heat axis, but no
   words named the temperature axis, which changes too (Fixed 4). — **Cost if wrong:** three sentences.

## Other rulings

- **Ruling:** the four storyboards match hw5, hw7, hw12 and hw25 (2, 3, 3 and 3 marks). — **Why:** marks counted step by
  step. — **Cost if wrong:** one item.
- **Ruling:** the other assertion–reason keys (hw8, 10, 14, 24, 40) match both statements. — **Why:** each was judged
  against the key in the schema. — **Cost if wrong:** one key.
- **Ruling:** a lab case that two presets reach counts as given away; one that needs a slider does not. — **Why:** XI-9.
  — **Cost if wrong:** a few table rows.

## Fixed

- **Fixed 1:** hw31 had no right option. Its assertion was false and its reason true, and its key D says that both are
  false (as in XI-8 Fixed 1). The reason is now false: that a good reflector is also a good emitter. — `handwritten.ts`
- **Fixed 2:** Answers given away.
  - `wien-shift`: the peak at 1000 K (2.9 μm) and at 2000 K (1.45 μm), both printed in the lab.
  - `rod-expansion`: 10 m of steel and 20 K, the lab's own bar at its preset of −20 K.
  - `mix-metal`: aluminium at 100 °C in half its mass of water at 25 °C, which the lab's presets show.
  - `net-radiation`: 127 °C among walls at 27 °C, whose fourth powers the lesson works out.

  — `templates/`
- **Fixed 3:** The modes `radiation` and `cooling`, their exam cards and exam forms now name JEE Advanced, and `cooling`
  opens with the curve that the CBSE practicals plot. — `lab.ts`
- **Fixed 4:** Wrong or missing statements.
  - The lab said that any metal melts and boils with less heat than water. That is false for aluminium or iron; it now
    speaks of mercury and lead.
  - The lab says that both axes change with the substance, and where mercury melts and boils.
  - Ordinary glass stands beside Pyrex in the lesson and the lab; the lab names 4200, and 273 for numericals.
  - `mix-metal` put a block into less than a litre of water in "a large tank". It is now an insulated vessel.

  — `lab.ts`, `lessons.ts`, `templates/heat.ts`
- **Fixed:** five generators are v2 and re-pinned; the chapter map follows. — `content/content-hash.json`,
  `docs/chapters/physics-11-10.md`

## Checks

`pnpm content:hash` pinned 665 templates, and the content tests passed (55 files, 1415 tests) before the commit. Typecheck,
lint, `content:check`, the four test projects and the originality audit are run on the commit itself; their results are in
the examiner's report. The changed lessons and labs were not looked at in a browser, and the end-to-end tests were not run.

## Verdict

**READY:** move `phy11-10` to the registry, once the checks on the commit pass. Nothing is blocking.
