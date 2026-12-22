# Rulings: examiner, XI-5 Work, Energy and Power (`phy11-05`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md` and the
2026-12-17 root-cause panel, with the XI-2, XI-3 and XI-4 rulings as precedent. Sources: the 2026-27 reprint (checked
privately, never quoted), `docs/content-plan.md` §3.1 row 5, `docs/research/` (CBSE, JEE and NEET lines), and
`content/src/phy11-05/lab.ts`. No probe file was written.

All 26 generators were worked by hand from the printed question at seeds 1 to 3 of `pnpm content:report phy11-05`.
Further seeds were drawn to reach the branches the report does not show:
- stop-force: the cricket catch and the hammer and nail;
- elastic-1d: the struck glider, and a heavier striker that carries on;
- dot-work: a positive work;
- force-from-pe: a force along −x;
- power-lift: the stairs;
- ke-basic: the cricket ball, the sprinter and the car;
- chain-pull: a half and a quarter hanging;
- vc-least-speed: the stone, the bucket and the toy car at the top;
- collision-2d: a further speed and direction seed.

Every answer and every named-mistake value agreed. Also worked by hand:
- the 36 hand-written items, including the case study;
- the 28 cards, the quick sheet and the glossary;
- the lesson examples, the table, the four storyboards and the 12 checks;
- every prediction, challenge, watch step and exam form in both labs.

The main finding is the XI-4 one in a new place. No lab default or lab exam form gives an answer away. But four lesson
examples or checks and two cards stated the exact answer of a seed a generator can draw. Each was confirmed by drawing
seeds (Fixed 1).

## The author's ten points

1. **Ruling:** `vertical-circle` is rightly a full concept. It has no reprint section and one worked example. Its
   lesson needed two more lines, now added. — **Why:**
   - The content plan asks for a full original concept, and CBSE, JEE and NEET all name the line.
   - The reprint has the idea only in one worked example.
   - The lesson has a text block, a 5-mark storyboard, one worked example, a check and an exam note.
   - But its text taught only the string. The generators also set the inside of a loop of track (`vc-least-speed`),
     hw36 sets a rod, and `string-slack` sets the slack string. Fixed 2 adds these lines. One worked example is
     enough.

   — **Cost if wrong:** a learner would meet a track or a rod question that the lesson never mentioned.
2. **Ruling:** The coefficient of restitution may stay in the lab, but the lab's exam copy should not present it as a
   board method. — **Why:**
   - The reprint never uses e (checked privately). The lessons teach elastic and perfectly inelastic collisions, and
     a general inelastic one only in words.
   - The lab's inelastic mode needs e as a slider, and its meaning text defines it. That is acceptable, since a
     slider from 0 to 1 is the natural way to explore.
   - But the restitution reading called v₂′ − v₁′ = e(u₁ − u₂) "the second equation every collision question needs".
     Both In-the-exam cards (inelastic and bare) told the learner to use it.
   - A board student would think a method the board never sets was required, and might use it with no e given.
   - Now the copy says the board sets only e = 1 and e = 0, and that values in between are an entrance tool. The bare
     card gives the elastic and stuck equations instead. The e = 0.5 exam form is marked as entrance (Fixed 6).

   — **Cost if wrong:** a CBSE learner would be steered to a method outside the syllabus.
3. **Ruling:** Filing the conservation of mechanical energy with the potential-energy lines, and noting the scalar
   product on the first line, are both right. The wording of the conservation line is tightened. — **Why:**
   - The CBSE 2026-27 list for this unit does not name the conservation of mechanical energy. JEE Main and NEET do,
     and the board sets it through the free-fall derivation (hw20).
   - Following XI-4 Ruling 4, the line now says plainly that it is not a separate CBSE line (Fixed 6).
   - The scalar product is a Chapter 3 line (XI-3 teaches it). Noting it on the work line is honest.

   — **Cost if wrong:** the syllabus page would claim a CBSE line that does not exist.
4. **Ruling:** hw14 is keyed B and hw27 D, and both are confirmed. — **Why:**
   - hw14: A is true, since gravity's work is mgh whatever the friction. R is true but is about friction's work, so it
     does not explain A.
   - hw27: A is false, since gravity changes the speed. R is false, since the tension is at right angles to the motion.
     Against `AR_OPTIONS`, D means both false.
   - But hw27's option A was labelled with only one of the two slips it needs, and hw2's option C with a slip that
     leads to a different option. Both are fixed (Fixed 3).

   — **Cost if wrong:** one AR mark either way.
5. **Ruling:** The case study is filed correctly, Q1 and Q2 under energy-conservation and Q3 under vertical-circle.
   Q3's wrong option 1.03 × 10⁴ N is right as printed. — **Why:**
   - Q1 and Q2 are energy between two heights: 21 m/s and 14 m/s.
   - Q3 is the force at the top of the loop: N = 250(31.36 − 9.8) = 5390 N.
   - The weight-direction slip gives 250(31.36 + 9.8) = 10 290 N. House style writes 10⁴ and above as a power of ten,
     as `numberText` does.
   - Every wrong option was re-derived from its named mistake, including 14.8, 17.8 and 7.83 m/s. The items carry
     cbse11 only and join no level (XI-2 Ruling 5).

   — **Cost if wrong:** none found.
6. **Ruling:** hw36 (rod against string) is rightly tagged jee-main, jee-adv and neet, with no cbse11. — **Why:**
   - The reprint and the CBSE line treat only the string. The rod case is a standard entrance variant.
   - It sits only in the optional L10, which is the entrance level.
   - The lesson now mentions the rod (Fixed 2), so the item is not taught from nowhere.

   — **Cost if wrong:** a CBSE learner would practise a variant the board does not set.
7. **Ruling:** Only `spring-friction` needs the calculator note, and it alone carries it. Every other generator works
   by hand. — **Why:**
   - spring-friction needs the square root of an untidy number, such as √18769.4.
   - chain-pull is MgL/(2n²), one multiplication and one division.
   - string-slack is (u² + gr)/(3g), one division, such as 64.68/29.4 = 2.2.
   - In the CBSE items the roots are perfect squares (2gh, u² + 2gh, gr, 5gr, Pythagorean momenta). The trig values
     are printed, and the km/h speeds are multiples of 18.

   — **Cost if wrong:** none found.
8. **Ruling:** hw18 may file its three wrong options under one misconception, `direction-matters`. — **Why:**
   - Each named mistake is a different face of the one belief, that the landing speed depends on the direction of
     the throw: down adds speed, up falls farther, sideways keeps extra.
   - Each option is exactly what its own reason predicts.
   - One misconception sends the learner to the one idea to revise.

   — **Cost if wrong:** none for the learner.
9. **Ruling:** The `friction-speed` pulls, such as 81.6 N, are acceptable for CBSE by hand. — **Why:**
   - The table is built backwards from a whole-number final speed. μmg comes out to at most two decimals (44.1 N),
     F − μmg is a tidy number (37.5 N), and v² is a perfect square (25).
   - The odd-looking pull is the price of a clean answer. Each step is a one-line subtraction or division.
   - The XI-3 Ruling 3 standard is met.

   — **Cost if wrong:** none found.
10. **Ruling:** The ASCII hyphen in `-0.900` is a platform point, not a chapter defect. Nothing is changed in
    `packages/`. — **Why:**
    - What the learner sees is `q.display`, in the Feedback answer line and in the exam engine's MCQ options
      (`numericAsMcq`).
    - Both come from the shared `numberText` (`packages/play/src/numberText.ts`), which uses `toFixed`, and from the
      kit's `show`, which a content test pins to it.
    - So every chapter shows a negative answer with a hyphen-minus, where the prompts use U+2212 (−).
    - Marking reads either sign, so no answer is marked wrong.
    - **Platform point:** `numberText` and `show` should write U+2212 in `display` (the TeX string can keep the ASCII
      minus). This is one shared change and a content-test update, for the controller.

    — **Cost if wrong:** a typographic mismatch only.

## Other rulings

- **Ruling:** No lab default or lab exam form gives away a check, a ladder question or a hand-written answer.
  — **Why:**
  - The energy lab: 2 kg, 20°, 6 m/s, μk 0. Its exam forms give the rise up a smooth ramp (1.84 m, 5.37 m along it),
    the push case (6.53 m/s, 65.3 W) and the rough-ramp stop (3.18 m, 14.7 J). No generator, check or item asks any
    of these.
  - The collisions lab: 2 kg on 1 kg at 3 m/s. No elastic-1d glider weighs more than 0.8 kg, and none starts at
    3 m/s. stick-ke-loss never draws a 2 kg striker, and hw32 is 3 kg at 8 m/s.
  - Check 9 (equal masses swap) restates a principle that the lab and the storyboard both teach. It does not repeat
    their numbers.

  — **Cost if wrong:** none found.
- **Ruling:** The exam tags are honest. — **Why:**
  - Every line is in all four syllabuses, so the board generators carry cbse11 + jee-main + jee-adv + neet.
  - The three entrance generators and hw36 carry no cbse11.
  - The long and order items carry cbse11, and the AR items cbse11 + neet (XI-3 Ruling 1).
  - The Phase B kinds are tagged as their forms are set, and they join no level.

  — **Cost if wrong:** none found.
- **Ruling:** The storyboards match their exam notes and long answers. — **Why:** the work–energy theorem is 3 marks
  (hw8), the spring 2 (hw17), the elastic collision 5 (hw23) and the vertical circle 5 (hw28). — **Cost if wrong:**
  none found.
- **Ruling:** hw9 has one defensible order. — **Why:** each step uses the one before it. dK/dt needs K, the second law
  needs m dv/dt, the change of variable needs Fv, and the integral needs F dx. — **Cost if wrong:** none found.
- **Ruling:** Every answer that uses potential energy states its zero, every signed answer states its positive
  direction, and every prompt with a weight states g = 9.8 m/s². — **Why:** this was checked in every generator and
  every item. power-slope and the top-of-loop items use forces only, so they need no zero. — **Cost if wrong:** none
  found.

## Fixed

- **Fixed 1:** Four lesson blocks and two cards stated the exact answer of a seed that a generator can draw. Each
  overlap was confirmed by a seed search. Each now uses values that no table holds.
  - Work example: 50 N at 60° over 10 m, 250 J, was work-angle seed 495. Now 30 N, 150 J.
  - Kinetic-energy example: a 0.16 kg ball at 25 m/s, 50 J, was ke-basic seed 7 (90 km/h). Now a 0.4 kg football at
    15 m/s, 45 J.
  - Check 7: a 0.9 m drop, 4.2 m/s, was slide-speed seed 3. Now a 0.4 m drop on a 1.2 m slide, 2.8 m/s. The options
    (1.98, 7.84 and 4.85 m/s) were re-derived from their mistakes.
  - Check 8: 50 kg raised 6 m in 10 s, 294 W, was power-lift seed 32 (stairs). Now 60 kg, 5 m and 12 s, 245 W, with
    the wrong options 2940 W, 25 W and 35280 W.
  - Check 10: 4 kg at 5 m/s on 1 kg, whose explanation gave the 10 J loss of stick-ke-loss seed 18. Now 3 kg at
    6 m/s, 4.5 m/s, with the wrong options 3, 6 and 5.2 m/s.
  - Vertical-circle example: r = 0.8 m, 2.8 m/s at the top, was vc-least-speed seed 8. Now r = 0.5 m: 2.21 and
    4.95 m/s.
  - Card 1: 40 N at 60° over 5 m, 100 J, was work-angle seed 77. Now 30 N over 4 m, 60 J.
  - Card 17: 392, 160 and 232 J was friction-loss seed 1. Now 294, 120 and 174 J.

  — `content/src/phy11-05/lessons.ts`, `cards.ts`
- **Fixed 2:** The vertical-circle lesson and concept now teach three more things.
  - The track: the normal force takes the place of the tension, with the same least speeds.
  - The rod: √(4gr) at the bottom is enough.
  - The slack string: between √(2gr) and √(5gr) at the bottom the string goes slack above the centre; at √(2gr) or
    less the body only swings.

  The concept had said that any lower speed makes the string go slack, which is false below √(2gr).
  — `lessons.ts`, `concepts.ts`
- **Fixed 3:** Two AR wrong-option labels are fixed in `handwritten.ts`.
  - hw2, option C (A true, R false): it was "thought the string pulls along the motion", which would make A false as
    well. It now names the slip that gives C, doubting that the pull stays at right angles at every instant.
  - hw27, option A (both true): it named only the tension slip. It now names both slips, which option A needs.
- **Fixed 4:** In `spring-friction`, "slides at v m/s along a rough floor and meets a spring" left it unclear where the
  speed is measured, because the block slows on a rough floor. The prompt now gives the speed at the moment the block
  meets the spring. Moved to v2. — `templates/energy.ts`
- **Fixed 5:** In `vc-least-speed`, the top-speed-zero reason said "a string goes slack" on the toy-car loop, and the
  hints spoke only of the pull of a string. Both now name the push of the track as well. Moved to v2.
  — `templates/circle.ts`
- **Fixed 6:** Changes to the lab copy and the syllabus.
  - The restitution reading and the inelastic and bare In-the-exam cards are rewritten, and the e = 0.5 exam form is
    marked as entrance (point 2).
  - The challenge "Five joules a metre" asked for 4.9 J. It is now titled "4.9 joules a metre".
  - The conservation line in the syllabus now says that it is not a separate CBSE line (point 3).

  — `lab.ts`, `syllabus.ts`
- **Fixed:** spring-friction and vc-least-speed are re-pinned at v2. — `content/content-hash.json`

## Checks

`pnpm vitest run content` (50 files, 1351 tests), `pnpm content:check` (0 issues), `pnpm content:hash` (505
templates), `pnpm audit:originality` (0 findings), `pnpm typecheck` and `pnpm lint`: all pass.

## Verdict

**READY:** move `phy11-05` to the registry. Nothing is blocking. The one open item is the platform point on the
display minus sign (point 10), which belongs to the controller and does not block the chapter.
