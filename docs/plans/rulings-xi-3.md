# Rulings: examiner, XI-3 Motion in a Plane (`phy11-03`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md` and the
2026-12-17 root-cause panel. Sources: the 2026-27 reprint (checked privately, never quoted), `docs/content-plan.md`
§3.1 row 3 and §4, and `content/src/phy11-03/lab.ts`. No probe file was written. Every generator was worked by hand
from the printed question at seeds 1 to 3 of `pnpm content:report phy11-03`, before the fixes and again after them.
The 36 handwritten items, the cards, the quick sheet, the lesson examples and checks, and the lab's predictions and
watch steps were checked by hand.

## The author's six questions

1. **Ruling:** Board items carry `cbse11`; long and order items carry `['cbse11']`; AR items carry `['cbse11','neet']`.
   The tagging is confirmed. — **Why:** Class XI is examined only in school, so `cbse11` is the board tag. Long-answer
   and ordering formats never appear in an entrance paper. NEET still sets assertion–reason items, which follows the
   Phase A ruling on AR tags. — **Cost if wrong:** a JEE mock could draw a 5-mark derivation, or NEET practice would
   lose its AR items.
2. **Ruling:** The NEET tag stays on `relative-velocity`, together with jee-main and jee-adv. — **Why:** the NMC NEET UG
   syllabus lists relative velocity under kinematics. The reprint has no section on it, but its vector-addition
   examples cover the boat and the rain. The concept is therefore marked as an entrance extra and kept out of CBSE.
   — **Cost if wrong:** NEET students would miss a topic that is tested every year.
3. **Ruling:** Several CBSE generators could not be worked by hand, and that is not acceptable. A CBSE item must not
   need trig tables for non-standard angles, square roots of arbitrary numbers, or an inverse trig function.
   — **Why:** content plan §4 and author-brief rule 5 (calculators are not allowed in the CBSE exam), with R2-07 and
   R2-09 as precedent. The fixes are:
   - trig values are printed, and a seed is rejected if the value worked from the printed figures rounds differently;
   - values are chosen so that roots come out whole (Pythagorean triples, whole-number 60°/120° resultants, whole
     3D magnitudes, g R and 2gh as perfect squares, h = ½gt² for a whole number of seconds);
   - `resultant-direction` asks for tan α instead of α;
   - `speed-at-time` gives the launch by its components;
   - `angle-between` uses only the standard cosines.

   π is still not printed: by R2-05, both 3.14 and 22/7 stay inside the tolerance. The entrance angle items get
   "A calculator may be used." — **Cost if wrong:** CBSE practice would train a calculator habit the exam forbids,
   and a student who works correctly by hand would sometimes be marked wrong.
4. **Ruling:** `angle-between` should not use arbitrary 3D integer vectors. It now uses integer vectors whose cos θ is
   ±½, ±1/√2 or ±√3/2, so the angle is 30°, 45°, 60°, 90°, 120°, 135° or 150°. — **Why:** the old seeds needed
   cos⁻¹ of values such as 0.37, which cannot be done by hand. — **Cost if wrong:** the same as Ruling 3.
5. **Ruling:** The approximate wrong options in hw13 and hw31 read naturally and are kept. hw22 and hw36 needed fixing.
   — **Why:** in hw22, both order errors were filed under physics misconceptions (trajectory-cos and gravity-ignored)
   that have nothing to do with the order of steps. In hw36, option d (75°) is not what "a steeper jet lands farther"
   would give. — **Cost if wrong:** the misconception report would send the student to revise the wrong idea.
6. **Ruling:** A named mistake that comes within 1.5% of the answer must reject the seed. The kit's earlier 2% rule
   dropped the mistake instead, and that silently lost the key option. — **Why:** with a 1% marking tolerance, a
   wrong method that lands within 1.5% would be marked right, and dropping it quietly takes away the trap the
   template exists to set. Value tables are now filtered up front, so the reject rate stays under the harness limit.
   — **Cost if wrong:** a wrong method would be marked right, and the key misconception would go missing on some
   seeds.

## Other rulings

- **Ruling:** The lab is correct and gives nothing away. — **Why:** every lesson opens a lab mode at its default
  (vectors 4/3 m, projectile 14 m/s at 45°, and so on), and none of those defaults is the answer to a check question.
  The explanations agree with the physics. — **Cost if wrong:** a check would be answered by reading the lab.
- **Ruling:** The cards, the quick sheet, the lesson examples, the checks and the exam forms need no change. — **Why:**
  every number in them was worked by hand and is correct. — **Cost if wrong:** none was found.

## Fixed

- **Fixed:** hw26 (AR) had no correct option. A was false and R was true, but the key was D, which means both are false.
  The pair is now rewritten: A is true (the size of the acceleration does not change), R is false (the acceleration is
  a constant vector), and the key is C. The A, B and D errors are rewritten to match. — `content/src/phy11-03/handwritten.ts`
- **Fixed:** In hw5, the D error ("believed the resultant is always larger") contradicted what D means (both false).
  It now reads "Thought a 1 N resultant is impossible". — `handwritten.ts`
- **Fixed:** In hw36, option d now names the mistake that produces 75° (moving further from 45° on the same side),
  filed under `mirror-slip`. — `handwritten.ts`
- **Fixed:** In hw22, both order errors are now filed under a new misconception, `derivation-order`, in the
  projectile concept. — `handwritten.ts`, `concepts.ts`
- **Fixed:** In `velocity-from-position`, the distance-from-origin error is now filed under a new misconception,
  `position-for-velocity`, in plane-kinematics. — `templates/motion.ts`, `concepts.ts`
- **Fixed (Ruling 3, 20 CBSE templates, each moved to v2):**
  - `templates/vectors.ts`: perpendicular-resultant, resultant-angle, resultant-direction, component,
    magnitude-components, sum-difference, dot-angle, angle-between, cross-magnitude;
  - `templates/motion.ts`: velocity-from-position, accel-velocity, accel-displacement;
  - `templates/projectile.ts`: time-of-flight, max-height, range, max-range, horizontal-distance, impact-speed,
    speed-at-time, height-at-distance.

  The kit gained `printed`, `trigNote`, a `hand` check in `numeric`, `farFrom` and `CALCULATOR_NOTE`.
  — `templates/kit.ts`
- **Fixed (Ruling 4):** angle-between now draws from the standard-angle pairs. Its dot-sign-slip option is now exactly
  the result of dropping the first negative sign, and its inverse-sine option keeps the sign. — `templates/vectors.ts`
- **Fixed (Ruling 6):** `numeric` now rejects any seed with a named mistake within 1.5% of the answer.
  `impact-speed` uses new (h, u) pairs. angular-speed and river-drift go to v2 because their seeds changed.
  speed-at-time also drops seeds where u − gt would give a negative "speed" option. — `templates/kit.ts`,
  `templates/projectile.ts`, `templates/circular.ts`
- **Fixed:** The entrance items river-straight and rain-tilt (v2) now say "A calculator may be used."
  — `templates/circular.ts`
- **Fixed:** All of the above are re-pinned. — `content/content-hash.json`

## Verdict

**READY:** move `phy11-03` to the registry. Nothing is blocking.
