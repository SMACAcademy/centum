# Rulings: examiner, XI-2 Motion in a Straight Line (`phy11-02`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md` and the
2026-12-17 root-cause panel, with XI-3's rulings (`docs/plans/rulings-xi-3.md`) as precedent. Sources: the 2026-27
reprint (checked privately, never quoted), `docs/content-plan.md` §3.1 row 2, and `content/src/phy11-02/lab.ts`.
No probe file was written. All 21 generators were worked by hand from the printed question at seeds 1 to 3 of
`pnpm content:report phy11-02` (every branch the report shows: braking and speeding up, find-v and find-x, time and
speed, height and flight time, distance and time). Every answer and every named-mistake value agreed. The 35
hand-written items, 23 cards, quick sheet, glossary, lesson examples, tables and 11 checks, and the labs' predictions,
challenges, watch steps and exam forms were also worked by hand.

## The author's seven questions

1. **Ruling:** The NEET tag stays on `relative-velocity-1d`, with jee-main and jee-adv, and no cbse11. — **Why:** XI-3
   Ruling 2: the NMC NEET UG syllabus names relative velocity under kinematics. The content plan makes it an Entrance
   extra, and it sits only in the optional L10 and in the Phase B items. — **Cost if wrong:** NEET students would miss
   a yearly topic.
2. **Ruling:** "Distance in the nth second" (card 16, quick sheet, `nth-second`, hw27) is taught as CBSE. — **Why:** it
   is x(n) − x(n − 1), a direct use of x = ut + ½at², which is a named CBSE line. It is a standard CBSE XI numerical.
   The reprint's odd-number example is the same idea from rest. — **Cost if wrong:** a little extra practice on an
   in-scope equation; nothing a board student would lose.
3. **Ruling:** hw11 and hw13 are keyed B, and that is confirmed. — **Why:** in hw11 R defines velocity from a graph and
   says nothing about how a speedometer reads. In hw13, v = 0 at the top is what "highest point" means; a constant
   acceleration does not explain it. This is the usual board key for that pair. — **Cost if wrong:** one AR mark
   either way, on an item the board sets often.
4. **Ruling:** hw19 had no single defensible order, so it is rewritten. — **Why:** the old "slope" step (v − u = at) was
   needed only by the last step, so it could sit anywhere after the graph. Three orders were correct, and only one was
   keyed. Now each step uses the one before it: graph, area, split it into rectangle and triangle, sum, then the slope
   to replace v − u. — **Cost if wrong:** a correct student would be marked wrong.
5. **Ruling:** the case study (hw28–30) and the Phase B entrance kinds (hw23, 27, 33, 34) stay out of every ladder
   level. — **Why:** this is the XI-3 arrangement. Chapter tests and sectionals draw them. The ladder's template-stage
   filter does not pick hand-written items, so they cannot leak into L12. — **Cost if wrong:** they are seen only in
   tests, which is their purpose.
6. **Ruling:** the up-to-13.5% seed rejection on `nth-second` is accepted. — **Why:** a rejected seed is redrawn and
   never shown. The rejects are exact answers on a 3 s.f. rounding boundary (such as 10.75), and the harness limit is
   25%. — **Cost if wrong:** none for the learner; a slightly smaller pool.
7. **Ruling:** the four pattern twins are twins, not copies. — **Why:** the rooftop throw uses 4.9–19.6 m/s from
   14.7–98 m with g = 9.8, against the reprint's single 20 m/s, 25 m, g = 10 case, and asks only the landing time. The
   odd-number item asks for one second's distance, where the reprint proves the ratio. Stopping distance is numeric
   in km/h, where the reprint derives the formula. The ruler catch is at 19.6 cm, not the reprint's value. All
   wording is new, and none reuses an exercise's numbers (126 km/h, 29.4 m/s, the 2.5 km walk, the bullet are
   absent). — **Cost if wrong:** an originality finding; the audit is clean.

## Other rulings

- **Ruling:** the exam tags are honest. — **Why:** board-generated items carry cbse11 + jee-main + jee-adv + neet
  (kinematics is in all four syllabuses), entrance generators carry no cbse11, long and order items are cbse11 only,
  AR items cbse11 + neet, and the Phase B kinds are tagged as their forms are set (XI-3 Ruling 1). No entrance item
  sits in a CBSE level. — **Cost if wrong:** none found.
- **Ruling:** every CBSE numerical works by hand. — **Why:** roots are perfect squares (h = 4.9t² for whole t,
  v² = 729 and the like), speeds are multiples of 18 km/h or 4.9 m/s, and polynomials have whole coefficients. The
  entrance items need no calculator either, so none carries the calculator note. — **Cost if wrong:** none found.
- **Ruling:** apart from the fixes below, the labs are correct and give nothing away. — **Why:** the motion lab
  opens at u = 4 m/s, a = −1 m/s², and no lesson check uses that motion. The free-fall scene opens on a 20 m/s throw;
  check 9 is a 19.6 m drop. Only the two-car scene matched a check (see the fixes). — **Cost if wrong:** a check
  answered by reading the lab.

## Fixed

- **Fixed:** The motion lab's mean-of-ends equation said (u + v)/2 holds only until the body turns round. At constant
  acceleration it is the average velocity either way; the lab's own t = 6 s watch step shows it (1 m/s). It is the
  average speed that differs, and the reading now says so. The wrong assumption is removed.
  — `content/src/phy11-02/lab.ts`
- **Fixed:** The free-fall watch used she and her for Kavya (house rules §15). — `lab.ts`
- **Fixed:** Lesson check 11 (A relative to B) used 72 and 54 km/h. That is the same pair as the table just above it,
  which states the answer, and as the two-car lab's default (20 and 15 m/s). It now uses 108 and 72 km/h (+36 km/h).
  — `content/src/phy11-02/lessons.ts`
- **Fixed:** The graphical storyboard and hw17 labelled the figure differently from the reprint (C and D swapped).
  They now use the reprint's lettering: rectangle OACD, triangle ABC, slope BC/AC. — `lessons.ts`, `handwritten.ts`
- **Fixed:** The calculus storyboard totalled 4 marks, but its exam note and hw18 say 3. The unmarked start and the
  three integrations now earn 1 each. — `lessons.ts`
- **Fixed:** In hw14, option c (x = 5 m; a = −4 m/s²) was not what its named slip gives. Not bringing the power down
  gives a = −2 m/s². The option and its reason now match. — `handwritten.ts`
- **Fixed:** In hw23, the one-derivative slip was keyed to D (I false, II true), which needs a second, unrelated slip.
  It now points to B, which is what that slip alone gives. — `handwritten.ts`
- **Fixed:** hw19 is rewritten as a single chain (Ruling 4). — `handwritten.ts`
- **Fixed:** hw15 now states "Upwards is positive" for its signed answer. — `handwritten.ts`
- **Fixed:** In hw8, the missed-link error was filed under `graph-is-path`; it is now filed under
  `vertical-line-possible`. — `handwritten.ts`
- **Fixed:** `stopping-ratio` v2. On a slower second speed, the "same distance" error explained that a faster car
  needs more distance. It now names the case it is in. — `templates/uniform.ts`, re-pinned in
  `content/content-hash.json`

## Verdict

**READY:** move `phy11-02` to the registry. Nothing is blocking.
