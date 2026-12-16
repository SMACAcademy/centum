# Round 2: chemistry professor

I accept the moderator's correction and withdraw my gap 12: naming NCERT is allowed.

## 1. Order of work: (c-lite) → (b) → (a) → (d) → (e)
1. **(c-lite), in days:**
   - "Practise now" on every chapter;
   - the lab optional;
   - lab progress saved after each activity;
   - the 0 ring and the 3437.7° angle fixed.
2. **(b) The exam room by 20 Jan:** chapter tests plus JEE Main and NEET Physics sectionals.
   - Those papers already use statement-count, List-I/II matching, integer and multiple-correct questions, so these four kinds belong with the mocks, not under "platform readiness".
   - Chemistry later reuses them unchanged.
3. **(a) Figures before 16 Feb:**
   - first the 42 marking points that award marks for a diagram;
   - then the derivation storyboards most often set in board papers.
   - Build the physics professor's layered scene (`show: string[]`) as a generic contract: stable ids, layers, a "new" highlight, reduced-motion stills.
   - A curly-arrow mechanism is that same contract with atoms in place of charges, so the work is done once.
4. **(d) From 17 Feb, Maths first.** The chemistry engine is built during the Maths build.
5. **(e) JEE Advanced tier in March.** The paper is in May.

The concept pages roll out alongside (a), chapter by chapter.

## 2. Lesson shape
**Merge into about 12 figure-led concept pages per chapter.**
- **Boards** lose nothing if the "In the exam" notes and derivations stay inline, with "Why it works" collapsed rather than cut.
- **JEE** students gain fast revision.
- **The average learner** gains sessions of 10 minutes.
- **What is lost** is one idea per phone screen. Keep that by capping a page at about 400 words, with a check halfway down.
- **For Chemistry this shape is essential:** p-block facts need grids a student can scan, not 60 Next taps.

## 3. Gating
- Remove the lock on practice.
- Add a test-out.
- Make the lab optional.
- Keep the order only as the recommended path on the Continue card.
- Gating by lab is absurd for inorganic chemistry: there is nothing to discover with sliders.

## 4. Labs
**Trim them and take them off the main path; don't delete them.** The models are the checked source of figures and generated questions.
- At most 4 controls per mode.
- Chips for categorical choices such as reagent and solvent.
- The drawing at least 60% wide.
- Mini-labs under 600 px in the lessons.

## 5. Rigour
**One examiner round per chapter, then fixes only for real errors.**
- **Machine-checked:**
  - keys and values;
  - units and significant figures;
  - distractor values;
  - figures drawn from the model;
  - earned tags.
- **Added for chemistry:** valence, atom and charge balance, and stereo descriptors.
- **Exception:** inorganic fact atoms cannot be computed, so each needs one careful human check, once.

## 6. What I would cut before the exams
- **My own:** the conversion map, the periodic grid and the 3D viewer move to the Chemistry phase.
- **Physics professor:** the 7 animations. Stills earn the marks.
- **Top student:** 25 Advanced items × 14 chapters.
- **Maths professor:** the full expression kind waits until after 16 Feb.
- **Average student:** the glossary covers the first 3 chapters only.
- **Coaching expert:** the parent report.

## Concessions and oppositions
**I concede:**
- **To the coaching expert:** Chemistry readiness waits; the mocks come first. I adopt his MCQ rendering of the numeric templates, which suits NEET physical chemistry too.
- **To the maths professor:** Maths comes before Chemistry, and his aligned `working` block also serves stoichiometry and ICE tables.
- **To the physics professor:** his layered scene is the right base for mechanisms.

**I still oppose:**
- **The top student's "cards formula-and-trap only".** In chemistry, spaced reaction and exception cards *are* the revision. Allow suspending a deck instead.
- **The maths professor's "draw or drop" for diagrams to draw.** Draw them: they carry marks.
- **Sliders for categorical choices, and curves shown before the learner predicts.**

## Revised top 5
1. **The exam room by 20 Jan,** with the statement-count, match-list, multiple-correct and integer kinds.
2. **No gates:** a question within 3 taps, the lab optional, a test-out, and both confirmed bugs fixed.
3. **A generic layered-scene engine,** used for the 42 diagram marking points and the storyboards for high-yield derivations, before 16 Feb.
4. **About 12 figure-led concept pages per chapter,** each ending in a check.
5. **Chemistry readiness after 16 Feb, alongside Maths:**
   - Lumen's molecule drawer, with valence checks;
   - curly-arrow scenes;
   - the `{{mol}}` token;
   - questions whose options are structures;
   - reaction cards with a Reverse mode;
   - the exceptions ledger.
