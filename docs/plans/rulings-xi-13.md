# Rulings: examiner, XI-13 Oscillations (`phy11-13`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md`, with the XI-2
to XI-12 rulings as precedent. Sources: `docs/content-plan.md` §3.1 row 13, `docs/research/` (CBSE, JEE and NEET lines),
`content/src/phy11-13/lab.ts` and the models `shm`, `spring` and `pendulum`. The text of the 2026-27 reprint was not read
through; a script compared numbers with it (below).

A throwaway script outside the repo worked out the answer and every named mistake of the 38 generators again from the
printed prompt, with formulas written separately, for every distinct question that it drew: 4,376 from seeds 1 to 5000 before
the fixes, 4,369 from seeds 1 to 6000 after them. It found no wrong answer, no named mistake within 1.5% of
the answer, and one named mistake whose number was not that mistake (Fixed 1). The code of every generator was read. Worked
by hand: the 36 hand-written questions with the case study, the 31 cards, the quick sheet, the lesson sums, the 12 checks and
the two storyboards, and the predictions, challenges, watch steps, insights and exam forms of the nine lab modes. The two
values of g in the watch steps of "Find g", 9.77 and 9.13 m/s², were worked out with the model. All these numbers are right. The
assertion–reason keys, hw 2 C, 7 B, 11 A, 13 D, 20 C and 27 A, match their two statements, and no item has a false assertion
with a true reason.

A second script compared all these questions with every state that the labs' defaults, presets, predictions, challenges and
watch steps reach (2,247 states, worked out by the models) and with 161 pieces of text from labs, lessons, checks, cards, quick
sheet and hand-written questions: the answer with nearly all the givens, in any order, by quantity and unit. The list was read
by kind of match, and for each kind by its different sets of numbers. It held one answer that is printed in the lab (Fixed 2).
The ratios that two lab states show were listed too and compared with the ratio questions by eye (Fixed 3). What is left
is a preset of the lab that has the same round numbers, without the question or its answer being named: chance.

A third script compared the prompts of the hand-written questions, the checks and the lesson examples with the reprint by
their uncommon numbers. Two of them share the pair 5 and 6 with one passage and nothing else.

## The author's eight points

The chapter map lists eight open points, not nine. `phase-from-start`, named in the author's report, is ruled on below.

1. **Ruling:** `shm-circle` keeps all four tags. — **Why:** JEE Main and NEET name phase, which is the angle on that circle, and
   linear SHM of JEE Advanced needs it to get a time. — **Cost if wrong:** one tag on the items of this concept.
2. **Ruling:** two springs on one block keep `cbse11`; series and a piece of a spring stay without it. — **Why:** the first is the
   loaded spring with Hooke's law used twice. The lab called both "Extra" and now says the same as the lesson (Fixed 6). —
   **Cost if wrong:** one tag on `springs-both`, hw 18 and check 8.
3. **Ruling:** π² = 10 stays out. — **Why:** it is 1.3% off, more than the 1% tolerance. — **Cost if wrong:** none.
4. **Ruling:** hw 25 stays without `cbse11`, `pendulum-lift` keeps it. — **Why:** a slanting effective g is an entrance form; a
   lift changes g along one line, as XI-4 teaches. — **Cost if wrong:** one tag each. The numbers did not fit a bus or a mine
   lift (Fixed 5).
5. **Ruling:** "a root changes by half as many per cent" stays in `clock-error`. — **Why:** the line says that the changes are
   small. With the new values the exact result differs by less than 0.05%. — **Cost if wrong:** one sentence.
6. **Ruling:** `driven-amplitude` keeps its printed formula. — **Why:** no syllabus asks to derive or remember it. — **Cost if
   wrong:** one line.
7. **Ruling:** hw 23, the clay that sticks, keeps its three entrance tags. — **Why:** momentum is XI-4, before this chapter. —
   **Cost if wrong:** one item.
8. **Ruling:** the energy derivation gets a hand-written long answer, hw 37. — **Why:** the concept is "derivation-required" and
   the exam note promises 3 marks, but the board level had nothing to practise it with. — **Cost if wrong:** one item.

## The controller's points

- **`phase-from-start`** may ask for 4 cm of 8 cm and 5 cm of 10 cm. — **Why:** the lab shows this place for φ = +π/3, moving to
  the left, and the generator never asks that case. It asks the mirror cases, −π/3 and ±2π/3, and there the lab's +π/3 is a
  named mistake. — **Cost if wrong:** a few rows of one table.
- **General statements** were read one by one and are right: not every periodic motion is SHM; the acceleration is greatest where
  the speed is zero; the energies have twice the frequency; the hanging spring only moves the middle; the pendulum in a lift, a
  car, in free fall and on the Moon; the length up to the centre of the bob; e^(−bt/2m) for the amplitude and e^(−bt/m) for the
  energy; the largest driven amplitude a little below the natural frequency; F₀/(bω₀) at that frequency. **Not right:** one
  card (Fixed 7).
- **Tags and wording:** damped, driven and angular oscillations carry `jee-adv` only and say "JEE Advanced". No conflict was
  found but the two springs (Fixed 6).
- **Labs and lessons:** both use x = A cos(ωt + φ), the same signs, and say so where a sine is meant. Each lesson opens the
  mode that shows what it teaches. Names and letters that differed: Fixed 6 and 8.

## Other rulings

- **Ruling:** hw 17 (2 : 1) and hw 18 (1.41) stay, though the presets of the lab allow two equal springs. — **Why:** the lab gives
  periods, not the ratio; the learner has to set up the question and divide. — **Cost if wrong:** two items.
- **Ruling:** matches of `greatest-speed`, `maxima`, `acceleration-at` and `acceleration-graph` with lab presets stay. — **Why:**
  the lab gives these values only to a learner who first finds which k and m belong to the question. — **Cost if wrong:** some
  rows of four tables.

## Fixed

- **Fixed 1:** `gravity-graph`: "Squared only the π of 2π" had the value π²/slope. Who does that gets 2π²/slope. A learner with
  this mistake was not told so. — `templates/swing.ts`
- **Fixed 2:** `acceleration-at` could ask for 15 rad/s and 4 cm, and the exam form of the spring lab prints 15² × 0.040 = 9.0
  m/s². This pair is out. — `templates/motion.ts`
- **Fixed 3:** A challenge of the lab started with two springs of 60 N/m, and so showed the periods of hw 17 and hw 18 at
  once. It now starts with 60 and 20 N/m. — `lab.ts`
- **Fixed 4:** "Set the calculator to RAD" stood in a lesson, in the lab and in `place-at-time`. No scientific calculator is
  allowed in any of the four exams. They now say that π means 180°. — `lessons.ts`, `lab.ts`, `templates/motion.ts`
- **Fixed 5:** Values that do not occur. `clock-error` let a pendulum rod change by up to 0.15% in a season; now at most 0.06%.
  hw 25 had a bus with 7.5 m/s²; now a racing car. `pendulum-lift` had a mine lift with up to 4.4 m/s²; now a fast test lift. —
  `templates/swing.ts`, `handwritten.ts`
- **Fixed 6:** The lab called two springs on one block "Extra", while the lesson says that every exam can ask them. Now only
  springs in series are "Extra". — `lab.ts`
- **Fixed 7:** Card 6 said that the displacement after a whole period is zero. In this chapter the displacement is counted from the
  middle, so it is what it was at the start. — `cards.ts`
- **Fixed 8:** Words and letters. The lab said "against the clock" for anticlockwise. It used x₀ for the stretch of a hanging
  spring, which in the lesson on phase is the place at t = 0; it is now s, as in the lessons. The lessons say that K and U are
  the KE and PE of the lab, and that its spring constant is the force constant. — `lab.ts`, `lessons.ts`
- **Fixed 9:** `sum-amplitude` said that just past the peak of the larger part the other one still adds to it. This is untrue when
  the larger part is the sine. — `templates/motion.ts`
- **Fixed 10:** The lesson on energy did not say what holds for a hanging spring. It now does: with x from the rest position the
  same formulas hold, for spring and gravity together. — `lessons.ts`
- **Added:** hw 37, the energy in SHM as a 3-mark long answer, in the board level. — `handwritten.ts`, `index.ts`
- Six generators are v2 and re-pinned: `place-at-time`, `sum-amplitude`, `acceleration-at`, `pendulum-lift`, `gravity-graph`,
  `clock-error`. The chapter map follows. — `content/content-hash.json`, `docs/chapters/physics-11-13.md`

## Checks

Both scripts were run again after the fixes. Typecheck, lint, `content:check`, the four test projects and the originality audit
are run on the commit itself; their results are in the examiner's report. The drawings were checked only by reading the code of
the renderers, the spring one only in its text lines. No lesson or lab was looked at in a browser, and the end-to-end tests
were not run.

## Verdict

**READY:** move `phy11-13` to the registry, once the checks on the commit pass. Nothing is blocking.
