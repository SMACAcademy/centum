# Rulings: examiner, XI-4 Laws of Motion (`phy11-04`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md` and the
2026-12-17 root-cause panel, with XI-3's and XI-2's rulings as precedent. Sources: the 2026-27 reprint (checked
privately, never quoted), `docs/content-plan.md` §3.1 row 4, `docs/research/` (CBSE, JEE, NEET lines), and
`content/src/phy11-04/lab.ts`. No probe file was written.

All 23 generators were worked by hand from the printed question at seeds 1 to 3 of `pnpm content:report phy11-04`.
Further seeds were drawn to reach the branches the report does not show:
- friction-force with the crate held;
- recoil on ice;
- incline-normal at 45°;
- all four accelerating cases of lift-reading.

Every answer agreed. Every named-mistake value agreed except the lift-reading label in Fixed 1. Also worked by hand:
- the 36 hand-written items;
- the 26 cards, the quick sheet and the glossary;
- the lesson examples, tables, storyboards and 12 checks;
- every prediction, challenge, watch step and exam form in both labs.

## The author's seven questions

1. **Ruling:** Pseudo forces carry `['jee-adv']` only, and that is the right scope. — **Why:** content plan §3.1 row 4
   calls them a JEE Advanced extra. The JEE Advanced 2026 list names inertial and accelerated frames, and the JEE Main
   and NEET Laws of Motion lines do not (`docs/research/jee-physics.md` §3.4, `neet-physics.md`). The reprint has no
   pseudo force. The two generators, hw35, hw36 and check 12 carry no cbse11, and L10 alone draws them.
   — **Cost if wrong:** a CBSE or NEET learner would practise a frame method their paper never sets.
2. **Ruling:** The lab defaults gave nothing away to a lesson check, but three of the lab's own exam forms matched
   questions, and they are fixed. — **Why:**
   - The forces lab opens on 2 kg with μs 0.4 and no push. No check or generator uses that block.
   - The strings lab opens on, and its exam form works, the 3 kg and 2 kg Atwood machine (1.96 m/s², 23.52 N). The
     atwood generator could draw that pair, and hw32 was the same machine (23.52 N rounds to its keyed 24).
   - The lift exam form, watch and predictions work 50 kg and 60 kg at ±2 m/s². Check 11 was the watch's exact
     case (50 kg, down, speeding up at 2 m/s², 390 N), and lift-reading could draw any of them.
   - The car exam form gives 5.12 N for the lab's 0.5 kg bob at 3 m/s², and pendulum-car could draw 0.5 kg at
     3 m/s².

   The banked-curve, conical and slope exam forms use values no question uses (Fixed 2 to 5).
   — **Cost if wrong:** a learner would read the answer off the lab instead of working it.
3. **Ruling:** hw32 may use g = 10 m/s². — **Why:** house rules §2 allow it when the item says so, and it does, in its
   conventions. It is a JEE Main integer item, where g = 10 is the usual convention. After Fixed 4 the answer is 16 N
   with either g, so a learner who uses 9.8 is not marked wrong. — **Cost if wrong:** none for the learner.
4. **Ruling:** The connected-bodies line may stay in the syllabus, but not as if it were a CBSE line. — **Why:** the
   CBSE 2026-27 Laws of Motion lines end at the banked road (`docs/research/cbse-physics.md` row 4). Free-body
   diagrams, connected bodies and the lift are the reprint's supporting section 4.11 and its lift example, and the
   board sets them as uses of the second law, so the cbse11 tag is honest. The line now says it is reprint 4.11 and
   not a separate CBSE line (Fixed 8). — **Cost if wrong:** the syllabus page would claim a CBSE line that does not
   exist.
5. **Ruling:** Leaving out the sin–cos swap at 45° in `two-strings` and `incline-normal` is right. — **Why:** at 45°
   the swap gives the right answer, so as a wrong option it would be marked correct. The seed keeps its other two or
   three named mistakes, with the key among them. — **Cost if wrong:** a correct option would be shown as a mistake.
6. **Ruling:** The kit's article helper `art` is correct, and capping the `friction-force` push at twice the limiting
   friction is accepted. — **Why:** `art` gives "an" for 8, 11, 18, 80, 800, 8000, 11 000 and 18 000, and "a" for 1800,
   110 and decimals below 1. Every prompt drawn reads correctly. The cap keeps pushes believable, and it still
   leaves both branches (held, sliding) with a clear 10% margin from the limit. — **Cost if wrong:** none found.
7. **Ruling:** The flower vase on a table is a sound third-law example. — **Why:** it is the standard
   weight-versus-normal trap in original wording. The audit is clean, and neither the vase nor the banned phrase
   reproduces anything. — **Cost if wrong:** an originality finding; there is none.

## Other rulings

- **Ruling:** The exam tags are honest. — **Why:**
  - CBSE generators carry cbse11 + jee-main + jee-adv + neet. Every line of this chapter is in all four syllabuses.
  - Long and order items are cbse11 only, and AR items cbse11 + neet (XI-3 Ruling 1).
  - The Phase B kinds are tagged as their forms are set, and they sit in no level.
  - No entrance item reaches a CBSE level. L12 filters by stage, which excludes the entrance stage.

  — **Cost if wrong:** none found.
- **Ruling:** Every CBSE numerical works by hand, and the two entrance generators carry the calculator note.
  — **Why:**
  - Trig values are printed.
  - Roots are perfect squares (μs r g, R g tan θ and the banked v² are all squares).
  - Sliding speeds are multiples of 0.7 m/s, so d = k²/(40μ).
  - Plank bases are whole Pythagorean values.

  — **Cost if wrong:** none found.
- **Ruling:** The storyboards match their exam notes and long answers. — **Why:** momentum is 3 marks (the storyboard,
  hw13 and the note), the level road 2 (hw25), and the banked road 5 (hw26). The second law is 3 (hw5), friction 3
  (hw22), and equilibrium 2 (hw17). — **Cost if wrong:** none found.
- **Ruling:** The AR and Statement I/II keys are correct, and hw14 has one defensible order. — **Why:** each key was
  checked against `AR_OPTIONS` and `STATEMENT_OPTIONS`. In hw14 the third-law step needs the second-law expressions,
  the cancelling of Δt needs the third law, and the sum needs both. — **Cost if wrong:** none found.

## Fixed

- **Fixed 1:** In `lift-reading`, the key mistake "Took the sign of a from the direction of motion" gave the right
  answer whenever the lift was speeding up (seeds 1, 8 to 12), because motion and acceleration then agree.
  - Slowing down keeps that label, with a reason that names the case.
  - Speeding up is now "Gave the acceleration the wrong sign", under a new misconception, `lift-sign`.
  - Check 11 and hw29 (speeding-up cases) are refiled under `lift-sign` too.

  Moved to v2. — `templates/systems.ts`, `concepts.ts`, `lessons.ts`, `handwritten.ts`
- **Fixed 2:** `lift-reading` no longer draws 2 m/s² while accelerating, so it never repeats the lift lab's exam form,
  watch or predictions (Ruling 2). — `templates/systems.ts`
- **Fixed 3:** `atwood` no longer draws 3 kg and 2 kg, the strings lab's default and exam form (Ruling 2). v2.
  `pendulum-car` no longer draws a 0.5 kg bob, the car lab's bob and exam form (Ruling 2). v2. — `templates/systems.ts`
- **Fixed 4:** hw32 is now 4 kg and 1 kg, with g = 10: a = 6 m/s² and T = 16 N. Its four wrong options (40, 10, 8 and
  25 N) are re-derived from their named mistakes. The old 3 kg and 2 kg was the strings lab's default machine.
  — `handwritten.ts`
- **Fixed 5:** Check 11 is now 60 kg, moving down and speeding up at 1.5 m/s²: 498 N. The wrong options are 678 N
  (the wrong sign), 588 N (the weight) and 90 N (ma alone). It was the lift lab's 50 kg, 2 m/s² case, worked to 390 N
  in the watch and a prediction. — `lessons.ts`
- **Fixed 6:** In `incline-normal` (down-slope part), "Gave the whole weight" was filed under `normal-is-weight`, which
  is about the normal force. It now has its own misconception, `whole-weight-along`. v2. — `templates/forces.ts`,
  `concepts.ts`
- **Fixed 7:** Card 14 said N = mg cos θ "on a smooth ramp", which suggests that the normal force depends on
  smoothness. It now says that the relation holds, rough or smooth, when nothing else presses across the ramp.
  — `cards.ts`
- **Fixed 8:** The syllabus line on solving problems now says it is reprint 4.11, not a separate CBSE line
  (Ruling 4). — `syllabus.ts`
- **Fixed:** The four templates are re-pinned at v2: atwood, incline-normal, lift-reading and pendulum-car.
  — `content/content-hash.json`

## Verdict

**READY:** move `phy11-04` to the registry. Nothing is blocking.
