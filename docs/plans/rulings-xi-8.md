# Rulings: examiner, XI-8 Mechanical Properties of Solids (`phy11-08`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md` and the
2026-12-17 root-cause panel, with the XI-2 to XI-7 rulings as precedent. Sources: the 2026-27 reprint (checked
privately, never quoted), `docs/content-plan.md` §3.1 row 8, `docs/research/` (CBSE, JEE and NEET lines),
`content/src/phy11-08/lab.ts` and the two lab models. No probe file was written.

The three seeds of each of the 26 generators in the report were worked from the printed question. A throwaway script
outside the repo then worked out the answer and every named mistake again from the printed prompt, with formulas written
separately, for every distinct question that seeds 1 to 6000 draw, so on every branch: no difference, before and after the
corrections. Also worked by hand: the 35 hand-written items with the case study, the 29 cards, the quick sheet and
glossary, the lesson examples, the three storyboards and 11 checks, and the predictions, challenges, watch steps,
insights and exam forms of the six lab modes. The numbers in the wire lab's text were compared with the output of its model.

To look for answers given away, a second script compared the numbers of all those questions with every lesson, card,
hand-written item, quick-sheet and lab text. Its matches were coincidences of small numbers. The cases in Fixed 2 share a
ratio or a lab default, and were found by reading.

**Not checked against the source:** the book's table of Young's moduli and strengths is missing from the extracted text.
The lab's values for steel, copper, aluminium and glass agree with the table as the examiner knows it, and are realistic.
The shear moduli of aluminium, copper and glass, and the bulk moduli, were compared with the extracted text and agree.

## The author's nine points

1. **Ruling:** elastic energy, applications and Poisson's ratio stay tagged `cbse11` alone. — **Why:** the research notes
   list all three as not named by JEE Main, JEE Advanced or NEET. Entrance papers may still set the energy of a wire from
   ½FΔL, so the lessons say only that the syllabuses do not list it. — **Cost if wrong:** three tag lists.
2. **Ruling:** the shear modulus is right as split. — **Why:** hw18, hw19 and the check are qualitative and carry the CBSE
   tag. `shear-shift` and hw35 carry the entrance tags only, the lesson's example is headed "Entrance form", and the lab
   mode says the same in its description, exam card and exam form. — **Cost if wrong:** one heading.
3. **Ruling:** `breaking-load` stays under the stress–strain curve with all four tags. — **Why:** it needs only the
   breaking stress, which that lesson teaches with the safety factor, and stress = F/A. Under applications it would be a
   numerical in a topic that CBSE keeps qualitative. JEE Advanced does not name the curve, but its line on Young's modulus
   needs stress. — **Cost if wrong:** one tag.
4. **Ruling:** the paragraph on the sag is enough for hw34. — **Why:** it derives x²/(2a²), works one case, and warns that
   the strain is far less than x/a. The question has another ratio (0.02, not 0.04). hw35 needs only x = Fh/(AG), which
   the lesson gives. — **Cost if wrong:** one more worked example.
5. **Ruling:** the ratio 20 : 11 may stand in the lesson and as "1.8 times" in the lab. — **Why:** it is the ratio of two
   material values, used once for tensions and once for extensions. No question asks for it, and `shared-load` leaves it
   out. — **Cost if wrong:** one example.
6. **Ruling:** only `own-weight` needs the calculator note. — **Why:** every other numerical ends in one short division
   with tidy values. Squares such as 44²/220 in `energy-density` are hand work too. — **Cost if wrong:** one convention line.
7. **Ruling:** the values for nylon, the fracture strains and Poisson's ratios are realistic and stay. — **Why:** they lie
   inside the usual handbook ranges. But the labs showed them as if they were exact, so three texts now call them typical
   (Fixed 4). — **Cost if wrong:** one number in `elastic-constants.ts`.
8. **Ruling:** the 80% share may stay; the learner was not told clearly enough. — **Why:** it stood only in the notes of
   two readouts, and the wider bend only in the `curves` mode. Both cards that describe the bend now say so (Fixed 4).
   — **Cost if wrong:** one sentence.
9. **Ruling:** `stretch` serves all three lessons. — **Why:** it shows the straight graph of load against extension
   (Hooke's law), a Y that does not change with the size (Young's modulus), and the shaded area with the energy stored
   (elastic energy). Each lesson now has a short pointer to what to watch. — **Cost if wrong:** three sentences.

## Other rulings

- **Ruling:** the option D of hw4, hw14 and hw17 stays, although R is true there. — **Why:** each named mistake denies the
  assertion, and the key has no "A false, R true" (precedent: `rulings-2-phy12-07.md`). — **Cost if wrong:** three labels.
- **Ruling:** the three storyboards match their exam notes and hw10, hw11 and hw26, 3 marks each, and hw10 has one
  defensible order. — **Why:** marks counted step by step; each step of hw10 uses the one before it. — **Cost if wrong:**
  one item.
- **Ruling:** hw1, hw2, hw6, hw9, hw13, hw17, hw18, hw19, hw20, hw23, hw25 and hw26 may restate principles that a lesson,
  a card or a lab teaches. — **Why:** XI-5 to XI-7 accepted a principle recognised again; only a repeated case with its
  answer is given away. — **Cost if wrong:** twelve easier items.

## Fixed

- **Fixed 1:** hw2 (assertion–reason) had no correct option. A was false and R was true, but the key was D, which means
  both false. R is now a false statement, so D is right, and the wrong options name what leads to A and to C.
  — `handwritten.ts`
- **Fixed 2:** Answers given away.
  - Energy check: a doubled load, 4U, is a prediction of the lab that opens the lesson. Now 5 times the load, 25U.
  - hw35: cubes of edges a and 2a are the prediction "bigger-block" of the shear lab. Now a and 3a, one third.
  - hw8: a doubled load is a prediction of the wire lab and a sentence of the lesson. Now one third of the load stays.
  - hw16: the lab compares wires of 1 m and 2 m. The wire is now cut into three pieces, not two.
  - Young's modulus check: "3 times as long and as thick, one third" stood in its own lesson, and the lab gave both
    factors of the check. The lesson now has 10 and 5 times, and the check 3 and 3.
  - `extension`: a steel wire of 2 m and 1 mm with 78.5 N or 109.9 N is the opening case of the labs (80 N and 110 N).
    Steel wires of 1 mm are no longer drawn; 215 distinct questions stay.
  - `own-weight`: steel at 600 m is 10 times the 60 m of the lesson, and a card says that this gives 100 times the
    extension. Removed.
  - Card 16 gave two options of hw33, card 29 the answer of hw27, and one line of the energy lesson that of hw24. All
    three have other examples now.

  — `lessons.ts`, `cards.ts`, `handwritten.ts`, `templates/young.ts`
- **Fixed 3:** Wrong or misleading statements.
  - `extension` said that every stress is "far below" breaking, also for aluminium at 70 MPa, which breaks at 110 MPa.
    It now says that the stress is below the one at which the metal yields.
  - `energy-density`: in ten questions the printed working did not give the printed answer, because the strain was
    rounded first (½ × 1.00 × 10⁸ × 1.11 × 10⁻³ is not 5.56 × 10⁴). The stress form now uses (stress)²/(2Y).
  - hw19, option B: a learner who accepts A was told of the misconception that liquids resist a change of shape. It has
    its own now, `shear-not-linked`.

  — `templates/young.ts`, `templates/bulk.ts`, `handwritten.ts`, `concepts.ts`
- **Fixed 4:** The lab texts of points 7 and 8, and the exam card of `stretch`, which now says that only the CBSE syllabus
  names the energy. The pointers of point 9. — `lab.ts`, `lessons.ts`
- **Fixed:** `extension`, `own-weight` and `energy-density` are v2 and re-pinned. The chapter map's line on the labs'
  opening cases is corrected. — `content/content-hash.json`, `docs/chapters/physics-11-08.md`

## Checks

`pnpm content:hash` (593 templates), `pnpm vitest run content` (50 files, 1390 tests), `pnpm content:check` (0 issues),
`pnpm audit:originality` (0 findings), `pnpm typecheck` and `pnpm lint`: all pass. The changed lab and lesson text was
not looked at in a browser.

## Verdict

**READY:** move `phy11-08` to the registry. Nothing is blocking.
