# Rulings: examiner, XI-7 Gravitation (`phy11-07`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md` and the
2026-12-17 root-cause panel, with the XI-2 to XI-6 rulings as precedent. Sources: the 2026-27 reprint (checked
privately, never quoted), `docs/content-plan.md` §3.1 row 7, `docs/research/` (CBSE, JEE and NEET lines), and
`content/src/phy11-07/lab.ts`. No probe file was written.

At least two seeds of each of the 31 generators were worked by hand from the printed question, and further seeds were read to reach
branches those do not show: the percentage form of `small-height`, the triangle of `pe-system`, one mass unchanged in
`force-change`, a depth beyond 0.45R in `g-depth`, the inside case of `shell-core` nearer the shell, planets round a
star in `kepler-period`, and the values added to the tables below. A throwaway script outside the repo then worked out
the answer and every named mistake again from the printed prompt, with formulas written separately, for every distinct
question that seeds 1 to 6000 draw: no difference (only "left out 4π²" and "4π for 4π²", which share one misconception
id, were checked by hand instead). Also worked by hand: the 36 hand-written items with the case study, the 31 cards, the
quick sheet and glossary, the lesson examples, the five storyboards and 12 checks, and every prediction, challenge,
watch step, insight and exam form of the seven lab modes.

To look for answers given away, a second script compared the numbers of every question that seeds 1 to 4000 draw with the
lesson, card and hand-written text of its concept, the quick sheet and the labs' activities, watch steps and exam forms.
Every match with an answer in it was a coincidence of small numbers. Cases that share only a ratio, and lab readouts,
were compared by reading: that is where the cases in Fixed 1 were found.

## The author's eight points

1. **Ruling:** no answer depends on 9.8 or 9.77. — **Why:** an Earth question prints g and R, so 9.8 is the given value.
   A learner who uses G and 6.0 × 10²⁴ kg instead is 0.30% low in g, energy and potential and 0.15% out in speed and
   period, inside the 1% tolerance. Questions on heights and depths as lengths do not use g at all. — **Cost if wrong:** a
   learner who ignores the printed g could be marked wrong at the edge of a rounding.
2. **Ruling:** the lesson keeps 500 kg with gR², the lab 400 kg with GM. — **Why:** the masses differ, so the energies are
   not seen as two values of one thing, and each says what it starts from. One sentence in the lesson now says that the
   lab's energies are about 0.3% smaller. — **Cost if wrong:** one sentence.
3. **Ruling:** h = 3200 km stays in `pe-raise`, `potential-height` and `satellite-energy`. — **Why:** the distance lab
   gives g there, 4/9 of the surface value. The questions need 1/3 or 2/3 of mgR, which no lab text states. The case that
   did matter was 19 200 km, the lab's second orbit at 4R (Fixed 1). — **Cost if wrong:** one value in three tables.
4. **Ruling:** the latitude mode stays, as an extra that no syllabus names; no question is added. — **Why:** the CBSE,
   JEE Main and NEET lines name altitude and depth only; the JEE Advanced line names g without this change. "Entrance
   extra" and "Entrance papers" claimed more than the notes support (Fixed 4). — **Cost if wrong:** one label.
5. **Ruling:** the shared modes serve both lessons, two of them with a pointer. — **Why:**
   - `launch` serves `escape-speed` and `satellites` well: it shows both speeds, the paths and the period.
   - `field` serves `universal-law` (the force between the two bodies) and the field half of `potential-field`. It does
     not show the potential; the lesson now says that it shows the field.
   - `energy` fits `satellite-energy`. For `gravitational-pe` it is only a fair fit: U is there, but K and E come four
     lessons later. The lesson now says to watch U and leave the other two for later.
   — **Cost if wrong:** a view of U alone would be a new lab mode.
6. **Ruling:** all eight small tables are widened, and `orbit-speed` with `orbit-period`, whose orbits it shares. — **Why:**
   each needed only more values of the same kind, and the tables' own filters test them. Distinct questions now:
   `small-height` 22 (14), `height-for-g` 18 (11), `depth-height` 15 (10), `potential-height` 18 (13), `escape-planet` 22
   (16), `escape-ratio` 23 (15), `leftover-speed` 20 (14), `orbit-period` 21 (15), `orbit-speed` 27 (20). — **Cost if
   wrong:** one table entry.
7. **Ruling:** `G`, `M_earth` and `R_earth` are right as entered. — **Why:** 6.67 × 10⁻¹¹ N m² kg⁻², 6.0 × 10²⁴ kg and
   6.4 × 10⁶ m are the values the reprint's exercises give, with the same units. Its text also works out 5.97 × 10²⁴ kg,
   which no question here needs. — **Cost if wrong:** one fact.
8. **Ruling:** `synchronous` stays tagged `jee-adv` alone. — **Why:** the research notes find geostationary orbits only in
   the JEE Advanced syllabus, and the reprint has no text on them. — **Cost if wrong:** one tag list.

## Other rulings

- **Ruling:** `density-g`, `depth-height`, `rise-height` and hw36 keep the entrance tags. — **Why:** they are entrance
  forms of lines that all four syllabuses name, and they sit only in the Entrance form level. — **Cost if wrong:** tags only.
- **Ruling:** the five storyboards match their exam notes and long answers or ordering item, 3 marks each, and hw16 has one
  defensible order. — **Why:** marks counted step by step; each step of hw16 uses the one before it. — **Cost if wrong:** one
  item.
- **Ruling:** hw4, hw6, hw12, hw17, hw21, hw32 and hw35 may restate principles that a lesson or a lab teaches. — **Why:**
  XI-5 and XI-6 accepted a principle recognised again; only a repeated case with its answer is given away. — **Cost if
  wrong:** seven easier items.
- **Ruling:** the kepler example (4 times the orbit, 8 years) and the satellites check (4R, 8P) may share a ratio.
  — **Why:** they are in different lessons, and recognising Kepler's third law is the point of the check. — **Cost if
  wrong:** one number.

## Fixed

- **Fixed 1:** Four answers given away, and one case too close to a lab.
  - g-height check: W/9 at a height 2R is in the table of the lab that opens the lesson (1, 1/4, 1/9, 1/16). Now 4R, W/25.
  - `g-height`: 19 200 km is the 1/16 of the same table. Replaced by 11 200 km.
  - hw13: the height where g is half is the answer of the lab challenge "The same g, above and below". Now one fifth,
    1.24R.
  - Escape-speed check: at a height R the lab that opens the lesson shows the escape speed in its challenge at 6400 km.
    Now 8R, 3.73 km/s, higher than the lab's slider goes.
  - `satellite-energy`: 19 200 km is the lab's second orbit, whose energy its exam form works out. Replaced by 8000 km
    and 22 400 km.

  — `lessons.ts`, `handwritten.ts`, `templates/force.ts`, `templates/energy.ts`
- **Fixed 2:** Named mistakes and misconceptions.
  - `orbit-period`: 2πR/v always equals 2π√(r/g) with the surface g, so the second mistake was never shown, and a learner
    who made it was told of the other. One entry now names both, under one misconception, `orbit-from-surface`.
  - hw32: "a higher satellite moves faster" was filed under "the same speed in every orbit". It has its own misconception now.
  - Satellite-energy check: "kept the mechanical energy constant" was filed under a text that said "has gained total
    energy". The text of `drag-no-loss` now matches.

  — `templates/orbit.ts`, `concepts.ts`, `handwritten.ts`
- **Fixed 3:** Wrong or misleading statements.
  - Potential lesson: the work for 10 kg was 3.13 × 10⁸ J, from values rounded too early. It is 3.14 × 10⁸ J.
  - `orbit-speed` and `satellite-energy` said that the orbit is "much larger" than R, also for r = 1.25R and 1.2R.
  - `small-height` sent a balloon to 96 km. It is a rocket now.

  — `lessons.ts`, `templates/orbit.ts`, `templates/energy.ts`, `templates/force.ts`
- **Fixed 4:** The latitude mode's description, task, prediction, challenge, watch step, equation title and exam items say
  that it is an extra in no syllabus. The lab challenge "Once a day" says that only JEE Advanced names the geostationary
  orbit. — `lab.ts`, `docs/chapters/physics-11-07.md`
- **Fixed 5:** The pointers of points 2 and 5; the gravity lab lists `gravitational-pe` among its concepts; a comment that
  said the labs were still to be added. — `lessons.ts`, `lab.ts`
- **Fixed:** the 11 changed templates are v2 and re-pinned: g-height, small-height, height-for-g, depth-height,
  potential-height, escape-planet, escape-ratio, leftover-speed, orbit-speed, orbit-period and satellite-energy.
  — `content/content-hash.json`

## Checks

`pnpm content:hash` (567 templates), `pnpm vitest run content` (50 files, 1377 tests), `pnpm content:check` (0 issues),
`pnpm audit:originality` (0 findings), `pnpm typecheck` and `pnpm lint`: all pass. The changed lab and lesson text was
not looked at in a browser.

## Verdict

**READY:** move `phy11-07` to the registry. Nothing is blocking.
