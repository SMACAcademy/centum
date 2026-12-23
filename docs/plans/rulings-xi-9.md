# Rulings: examiner, XI-9 Mechanical Properties of Fluids (`phy11-09`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md` and the
2026-12-17 root-cause panel, with the XI-2 to XI-8 rulings as precedent. Sources: the 2026-27 reprint (checked privately,
never quoted), `docs/content-plan.md` §3.1 row 9, `docs/research/` (CBSE, JEE and NEET lines),
`content/src/phy11-09/lab.ts` and the fluid constants. No probe file was written.

The report's seeds of the 34 generators were worked from the printed question. A throwaway script outside the repo then
worked out the answer and every named mistake again from the printed prompt, with formulas written separately, for every
distinct question that seeds 1 to 2500 draw (1 to 6000 after the corrections), so on every branch. It found one wrong
option (Fixed 2). Also worked by hand: the 38 hand-written items with the case study, the 30 cards, the quick sheet, the
lesson examples, the six storyboards and 12 checks, and the predictions, challenges, watch steps, insights and exam forms
of the ten lab modes. Their numbers are right.

A second script compared the generated questions with the labs' defaults and presets and with the lesson cases. The
author's claim that no answer is given away did not hold (Fixed 1).

The tables of viscosities and surface tensions, missing from the extracted text, were read from an image of their pages.

## The controller's seven points

1. **Ruling:** the tags are right. — **Why:** only JEE Advanced names buoyancy; critical velocity is named by CBSE, JEE
   Main and NEET; the Venturi tube, the range of a jet and the like are in no CBSE line. But no syllabus names the
   Reynolds number, and two generators and hw26 used it undefined. They define it now, and the lab's card names JEE Main
   too (Fixed 3). — **Cost if wrong:** one convention line.
2. **Ruling:** the numbers agree (streamline to about 1000, turbulent above about 2000), but the critical velocity did
   not: the lab takes 1000 and the lesson's example 2000, so one pipe has two answers. — **Why:** both are in use, and
   every question prints its value. The lesson and the lab now say which value they take. — **Cost if wrong:** two
   sentences.
3. **Ruling:** the three values for water stay, but nothing explained them. — **Why:** 0.0735, 0.0727 and 0.072 N/m are
   the values at 15, 20 and 25 °C. The lesson on surface tension says so now, and tells the learner to use the value that
   is given. — **Cost if wrong:** one sentence.
4. **Ruling:** both notes are correct and clear. — **Why:** the page images show 0.83 Pa s and 0.4355 N/m. Pure glycerine
   has 1.41 Pa s at 20 °C and falls to about 0.9 at 25 °C; measured tensions of mercury run from about 0.43 to 0.49.
   — **Cost if wrong:** two notes.
5. **Ruling:** the handbook values are right and stay. — **Why:** they agree with the values the examiner knows: castor
   oil 960 kg/m³ and 0.99 Pa s, mustard oil 910, glycerine 1260 and 1.41 Pa s, steel 7800, glass 2500; angles of 70°,
   107° and 140°. This is from memory, not from a handbook. — **Cost if wrong:** one constant.
6. **Ruling:** `surface-tension` opens on `drops`, and `pipe` serves both its lessons. — **Why:** `drops` shows the work
   needed to make a surface and the pull round a cut, for one surface and for two, which is this lesson. XI-8 let one mode
   serve three lessons, with pointers. Each of the three lessons now says what to watch. — **Cost if wrong:** one block.
7. **Ruling:** hydraulic brakes are taught fully; dynamic lift was a little thin. — **Why:** the brakes have a paragraph, a
   worked example, a generator and a trap. The lesson gave the lift of a wing without saying why the air above is faster,
   and left out the ball without spin, which a board answer starts from. Both are added. A lab mode is not needed.
   — **Cost if wrong:** two sentences.

## Other rulings

- **Ruling:** the six storyboards match their exam notes and hw4, hw12, hw15, hw22, hw29 and hw33 (3, 5, 3, 3, 3 and 3
  marks), and hw15 has one defensible order. — **Why:** marks counted step by step; its steps name what they build on.
  — **Cost if wrong:** one item.
- **Ruling:** the keys of the eight assertion–reason items match both statements. Option D stays as a named mistake where R
  is true, as in XI-8. — **Why:** the key has no "A false, R true". — **Cost if wrong:** labels.
- **Ruling:** questions may restate a principle that a lesson or a lab teaches (hw16, hw28, hw30). — **Why:** XI-5 to XI-8.
  — **Cost if wrong:** three easier items.
- **Ruling:** a lab case counts as given away if it is a default, a preset, or named in a text; a value that a learner
  could only find by moving a slider there does not. — **Why:** otherwise no table could overlap a slider's range.
  — **Cost if wrong:** a few table rows.

## Fixed

- **Fixed 1:** Answers given away.
  - `viscosity-from-fall`: the lesson's glass ball, turned round, with its viscosity 0.49 Pa s as the answer.
  - `capillary-rise`: water in a tube of radius 0.5 mm rises 3 cm in the lesson; 0.15 mm is the lab's challenge (10 cm)
    and 0.8 mm a preset.
  - hw38 printed 12.6 m/s, the answer of hw37 in the same case study. It now asks about a second tap, at 14 m/s.
  - `reynolds-number`: water at Rₑ = 1000 is what the lab shows for its pipes. `critical-speed`: the lab shows the speed
    for 2000 in water pipes of 1, 2, 2.5 and 4 cm.
  - `efflux-speed`: a tank 1 m deep is the lab's. `venturi`: 1 m/s with a half or a third of the area is a preset.
  - `hydraulic-lift`: the lab's car of 1000 kg with areas as 25 : 1. `piston-travel`: 20 cm with areas as 25 : 1.
  - `excess-pressure`: a water drop of radius 1 mm.

  — `templates/`, `handwritten.ts`
- **Fixed 2:** Wrong option. `capillary-ratio` printed 0.0187h and 0.0313h, where the named mistakes give 0.01875h and
  0.03125h. — `templates/surface.ts`
- **Fixed 3:** The Reynolds number is defined in `reynolds-number`, `critical-speed` and hw26. — `templates/viscous.ts`,
  `handwritten.ts`, `lab.ts`
- **Fixed 4:** Wrong or unrealistic statements.
  - `rising-pipe` said that most of the pressure is spent on lifting the water. It is most of the fall in pressure.
  - `wing-lift` had model wings of up to 25 m² in a wind tunnel. They now have 0.5 to 2.4 m².
  - The lab's card on critical velocity left out JEE Main. The card on efflux did not say that the range is an entrance
    form.

  — `templates/flow.ts`, `lab.ts`
- **Fixed 5:** Two misconceptions did not describe the mistakes filed under them: `critical-link` (hw25) and
  `surface-forgotten` (hw30). — `concepts.ts`
- **Fixed 6:** The additions of points 2, 3, 6 and 7. — `lessons.ts`, `lab.ts`
- **Fixed:** twelve generators are v2 and re-pinned; the chapter map follows. — `content/content-hash.json`,
  `docs/chapters/physics-11-09.md`

## Checks

`pnpm content:hash` (627 templates), `pnpm vitest run content` (50 files, 1403 tests), `pnpm content:check` (0 issues),
`pnpm audit:originality` (0 findings), `pnpm typecheck` and `pnpm lint`: all pass. The changed lessons and labs were not
looked at in a browser, and the end-to-end tests were not run.

## Verdict

**READY:** move `phy11-09` to the registry. Nothing is blocking.
