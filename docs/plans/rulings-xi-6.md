# Rulings: examiner, XI-6 Systems of Particles and Rotational Motion (`phy11-06`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md` and the
2026-12-17 root-cause panel, with the XI-2 to XI-5 rulings as precedent. Sources: the 2026-27 reprint (checked
privately, never quoted), `docs/content-plan.md` §3.1 row 6, `docs/research/` (CBSE, JEE and NEET lines), and
`content/src/phy11-06/lab.ts`. No probe file was written.

All 31 generators were worked by hand from the printed question at seeds 1 to 3. Further seeds were read to reach the
branches those do not show:
- gyration: asking for I;
- rev-count: slowing down;
- arms-in: arms stretched out;
- l-spin: the solid cylinder;
- axis-parallel: the disc about its rim, and the disc and the ring about a tangent in the plane;
- roll-ke: the hollow cylinder; roll-speed: the ring and the solid sphere;
- beam-reaction: the trestle at A; rim-speed: the grinding wheel; cm-velocity: a negative answer.

Every answer and every named-mistake value agreed. One label did not name the slip that gives its value (Fixed 1).
Also worked by hand:
- the 36 hand-written items, including the case study;
- the 30 cards, the quick sheet and the glossary;
- the lesson examples, the tables, the four storyboards and the 12 checks;
- every prediction, challenge, watch step, insight and exam form, in every mode of the three labs.

To look for answers given away, the number set of every question that seeds 1 to 4000 draw was compared by script with
the lesson, card, lab and hand-written text of the same concept, and the matches were read against those texts. For
`omega-cross`, `torque-vector` and `l-particle` the vectors themselves were compared, and for `cm-velocity` the one
two-body example in the lesson: none is a drawn case. Two lab texts gave a drawable case away. Reading found three more places: a pulley example that depends only on a ratio, and two checks answered
elsewhere in the same lesson (Fixed 2).

## The author's six points and the units

1. **Ruling:** `rolling` stays tagged `jee-adv` alone. — **Why:** the content plan and the recorded official wording
   agree. Only JEE Advanced names rolling without slipping; JEE Main and NEET name the two axes theorems, not rolling.
   The lab said "Entrance papers" on its two rolling cards, which claimed more than the tag. Fixed 4 corrects it.
   — **Cost if wrong:** a JEE Main or NEET student sees rolling marked as outside the paper; one tag list to change.
2. **Ruling:** L = Iω stays after rotational dynamics, in `angular-momentum-conservation`. — **Why:** nothing earlier
   uses it. `l-particle`, hw11, hw12, hw13 and the angular-momentum check need only l = r × p and dL/dt = τ, and
   `l-spin` is filed under the later concept. It is also the reprint's order. — **Cost if wrong:** one text block moves.
3. **Ruling:** `roll-ke` and `roll-speed` name the body and do not print I. — **Why:** recalling the value is part of
   the JEE Advanced question. The lesson, its table and the formula for β teach the values, and the mistake "used the
   moment of inertia of another shape" needs the value to be recalled. — **Cost if wrong:** one convention line.
4. **Ruling:** `cm-hole` needs no calculator note. — **Why:** it ends in one division to 3 significant figures, which
   XI-5 point 7 counts as hand work. — **Cost if wrong:** one convention line.
5. **Ruling:** 1.5R may stand in both the lesson and the burst lab. — **Why:** `burst-range` draws only unequal pieces,
   so 1.5R is never its answer. There it is the named mistake "treated the pieces as equal". The lab's range, 69.3 m, is
   not a drawn value. — **Cost if wrong:** one example to change.
6. **Ruling:** `moment-of-inertia` keeps five teaching blocks. — **Why:** each serves a separate board need: the ½Iω²
   derivation, the table of values, the radius of gyration, the worked numbers and the flywheel. — **Cost if wrong:** a
   slightly long lesson.
7. **Ruling (units):** `kg m²/s` and `rev` are right as printed, and nothing in the chapter changes. — **Why:** the unit
   is printed beside the answer box, so only the number is needed. A learner who types the unit as well is read for
   `12 rev`, `12 revolutions`, `12 turns`, `12 rev/s`, `15 kg m2/s` and `15 kgm2s-1`. With a superscript or a ^
   (`15 kg m²/s`, `15 kg m^2/s`, `12 rad/s²`, `3 m/s^2`) the answer is not read, and the learner is asked again. It is
   not marked wrong. — **For the controller:** this is a platform point, not an XI-6 one. `EXPONENT_LEFTOVER` in
   `packages/units/src/parse.ts` matches a superscript or ^ anywhere in the unit text. It affects every chapter and was
   not changed here. — **Cost if wrong:** the learner types the number again.

## Other rulings

- **Ruling:** `cm-hole` keeps its entrance tags, although the reprint has an exercise on a piece cut out of a disc.
  — **Why:** the CBSE lines name a two-particle system, a rigid body and a uniform rod, not a part removed. The research
  notes do not mention it, so this rests on the CBSE lines alone. The exam note, which said
  that only the entrance papers set it, was false and is corrected (Fixed 5). — **Cost if wrong:** one tag list.
- **Ruling:** the exam tags are honest: entrance-form generators and hw35 and hw36 carry no `cbse11` and sit only in the
  Entrance form level. — **Why:** the axes theorems and rolling are in neither the CBSE lines nor the reprint's
  mechanics. — **Cost if wrong:** tags only.
- **Ruling:** the four storyboards match the exam notes and the long answers, 3 marks each (hw7, hw11, hw19, hw24), and
  hw22 has one defensible order. — **Why:** marks counted step by step; each step of hw22 needs the one before it.
  — **Cost if wrong:** one storyboard or one item.
- **Ruling:** the lab challenge "quarter way" (3 kg and 1 kg on a 1 m rod, 0.25 m) and the first check (3 kg and 1 kg,
  2 m apart, 0.5 m) may share their masses. — **Why:** the length and the answer differ, and neither is a drawn case.
  — **Cost if wrong:** one number in the challenge.
- **Ruling:** hw4, hw17, hw25, hw26 and hw34 may restate principles that a lesson or a lab teaches. — **Why:** XI-5
  accepted a principle recognised again; only a repeated case with its answer is given away. — **Cost if wrong:** five
  easy items.

## Fixed

- **Fixed 1:** Wrong-option labels and reasons that did not match their values.
  - `ladder`: Mgh/(2b) was labelled "swapped the two arms". Swapping the arms h and b/2 gives 2Mgh/b. The value comes
    from swapping the height and the distance of the foot, and the label and reason now say so. Moved to v2.
  - `roll-ke` and `roll-speed`: the wrong-shape reason gave I "about the axis it rolls on", which reads as the line of
    contact, where I is larger. It now says the axis through the centre. Both moved to v2.
  - hw15, option A (both true) named one slip but needs two. It now names both: zero net force taken as enough, and the
    torques of a couple thought to cancel.

  — `templates/rigid.ts`, `templates/entrance.ts`, `handwritten.ts`
- **Fixed 2:** Five answers given away.
  - Balance lab, insight: 30 kg at 1.2 m against 24 kg at 1.5 m is a `see-saw` case. Now 60 kg at 0.6 m.
  - Race lab, prediction "higher start": a disc from 0.6 m reaching 2.8 m/s is a `roll-speed` case. Now from 0.7 m and
    2.8 m, 3.02 m/s and 6.05 m/s.
  - Rotational-dynamics lesson, block on a cord: the answer depends only on the ratio of the masses, and `block-pulley`
    draws the ratio 2, 4.9 m/s². Now a 10 kg block and a 36 kg pulley, 3.5 m/s² and 63 N.
  - Axes check: a ring about a diameter is worked out in the same lesson. Now a rod about a parallel axis L/6 from its
    middle, ML²/9. Three misconceptions that only the old check used are removed.
  - Rolling check: the solid sphere's 2/7 is stated by the lab that opens the lesson. Now a bicycle wheel with
    I = ¾mR², 3/7.

  — `lab.ts`, `lessons.ts`, `concepts.ts`
- **Fixed 3:** In the rolling check, giving the forward share of the energy was filed under `translation-ignored`. It is
  now under `rotation-ignored`, the misconception that keeps only ½mv². — `lessons.ts`
- **Fixed 4:** The race and wheel cards and mode descriptions now say JEE Advanced, not all the entrance papers.
  — `lab.ts`
- **Fixed 5:** The centre-of-mass exam note said that a part removed is set only in the entrance papers. It now says
  that the textbook has one too and that a board student should know the method. The lesson heading and card 3 say
  "mostly Entrance". — `lessons.ts`, `cards.ts`, `docs/chapters/physics-11-06.md`
- **Fixed 6:** Notes that said the labs were still to be merged are brought up to date. — `lessons.ts` and `syllabus.ts`
  (comments), `docs/chapters/physics-11-06.md`
- **Fixed:** ladder, roll-ke and roll-speed are re-pinned at v2. — `content/content-hash.json`

## Checks

`pnpm content:hash` (536 templates), `pnpm vitest run content` (50 files, 1364 tests), `pnpm content:check` (0 issues),
`pnpm audit:originality` (0 findings), `pnpm typecheck` and `pnpm lint`: all pass. The changed lab and lesson text was
not looked at in a browser.

## Verdict

**READY:** move `phy11-06` to the registry. Nothing is blocking. The one open item is the platform point on typed units
with a superscript or ^ (point 7), which belongs to the controller and does not block the chapter.
