# Round 1: maths professor (`maths-professor`)

## 1. Verdict in three lines
- For the maths inside Class 12 Physics, Centum is sound. The KaTeX is clean, every number is checked, and the titled working ("Ratio / Substitute / Answer", `centum-12b-numeric-wrong-feedback`) is close to how an examiner gives step marks.
- As a platform for teaching **Maths**, it is not ready. It has 5 question kinds (`packages/content-schema/src/schema.ts`: mcq, ar, numeric, order, long). `parseNumber` (`packages/units/src/parse.ts`) cannot read `3/4`, `√3/2` or `π/6`, let alone `2x cos x²`. Graphs are drawn only from point lists, and there is no geometry figure.
- What hurts most: in maths the student has to *write the maths and see the graph*. Today Centum can do neither.

## 2. What Centum already does better, and must keep
- **KaTeX everywhere**. Lumen (Unicode) and QuantMaster (serif text, `quantmaster-05-lesson-top`) cannot set an integral or a determinant properly.
- **Named misconceptions per wrong option and per wrong value** (`markNumeric`). Maths slips are predictable: the sign in integration by parts, a lost chain-rule factor, a missing +C. This engine is made for that.
- **Self-marking against step marks** (`centum-15b-board-model-answer`): CBSE maths is step-marked, so this carries over unchanged.
- **Machine-checked numbers**, exam tags with marks, and the Mistakes notebook.

## 3. Gaps, ranked by cost to the learner

**1. No way to type a maths answer (L).** The `numeric` kind takes a decimal plus a unit only. Maths answers are exact: `√3/2`, `(−∞, 2]`, `(3, −1)`, `y = 2x + 1`, a matrix. **Build** the `expression` kind the spec already lists (master-prompt §6.4), with these answer forms:
- *exact value*, evaluated;
- *expression in x*, marked by numeric sampling at 8–12 points (no symbolic algebra system);
- *equation*, equal up to a non-zero multiple;
- *interval*, *point*, *root set*;
- *matrix*, as a grid of cells.

On screen: one text box with a **live KaTeX preview** ("You typed: …"), and a one-row phone keypad (√ π ^ / sin cos ln x θ). An answer that matches a listed wrong expression gets the named misconception. No heavy WYSIWYG editor: phones are low-end.

**2. No function plotter figure (M).** The `graph` figure takes fixed `points` only, and none of the 13 figures is a maths plot. **Add a `plot` figure kind**:
- expressions with domains; dashed asymptotes;
- open and closed endpoints; labelled points;
- tangent and secant lines;
- shaded regions (area between curves, inequalities, LPP feasible region).

It is drawn as SVG from the generator's verified data, with an `ariaSummary`. Class 11 Physics needs it first (x–t and v–t graphs), so build it then.

**3. No geometry or coordinate construction figure (M).** The 13 lesson figures are circuits, curves, energy levels and one charge triangle. **Add a `geometry` figure kind**, a scene of:
- points, segments, rays, circles, arcs, angle arcs with values;
- right-angle marks and equal-length ticks; dashed construction lines;
- conics drawn from focus and directrix;
- a light oblique 3D frame for Class 12 lines and planes. No three.js.

It is computed from coordinates so it is always to scale and checkable.

**4. Worked algebra is written as prose, not as aligned steps (M).** `centum-09e-lesson-step19-worked-example` is one paragraph with the computation inline, and the 72 `example` blocks are single `md` strings. **Add a `working` lesson block**:
- an aligned `=` chain, one line per step, with a right-hand justification column ("chain rule", "R₂ → R₂ − 3R₁", "put x = sin θ");
- "Reveal next line" mode, which turns the 52-storyboard machinery into something useful in maths;
- the changed term highlighted with colour **and** underline.

The same block renders question `working`.

**5. A figure is split from the text that uses it (S).** Step 18 is the triangle figure; step 19 says "the charges in the figure" on another screen (`centum-09d`, `centum-09e`). **Pin the block's figure** beside the text on laptop (Lumen's two-column layout, `lumen-09e-maths-level-step2-wrong`) and above it on phone. Give the lesson block an optional `figure` field.

**6. Too little practice volume for fluency (M).** Easy practice is 6 questions (`centum-12b`); differentiation or integration needs 20–40 quick items per skill.
- Every maths skill gets a **generator** and a **drill mode**: 10 items, no hints, a timer that does not penalise.
- Add a **"Which method?"** level (QuantMaster's Method Recognition, `quantmaster-09-…-ordering-feedback`).

**7. Missing exam question kinds (M).** The schema has no multiple-correct, match-list, integer or numerical-value kind, and no CBSE case-study kind (one stem with 4 linked parts). All are in `docs/content-plan.md` §2.1. **Add them**, plus MCQ options that carry a figure ("pick the right sketch") and "next step / spot the wrong line", built on gap 4's block.

**8. No faded worked examples (S).** After a worked example the lesson goes straight to more reading. **After each example, show the same problem type half-worked** (the student fills the last 1–2 lines as `expression` answers), then one to do alone. This is the single most effective fluency device I know.

**9. Long expressions are cut off with no cue (S).** On the quick sheet, superposition shows "F = √(F₁² + F₂² + 2" and stops (`centum-07-quick-sheet-laptop`/`-phone`). The `.math-display` scrolls sideways, but nothing shows that it does. Maths will have far longer lines. **Use multi-line `aligned` layouts for long displays**, add a fade edge with a "scroll →" cue, and in print let the display wrap.

**10. Angle units are not policed (S).** The dipole slider reads "3437.7°", which is 60 rad shown as degrees (`centum-08c-lab-play-controls`, TOUR §1.3). In maths, degrees versus radians is itself the syllabus. **Make angle a typed unit in `packages/units`** with explicit conversion, and add a deg/rad toggle in labs (as Lumen's maths lab has, `lumen-09g-maths-lab`).

**11. Lesson prose runs 131–139 characters per line on laptop (S).** Inline maths at that measure is hard to follow. **Cap lesson width at about 720 px**, as question pages already are.

**12. No maths labs yet (M per lab).** Lumen's `packages/mathematics-engine` already has tested models for most of Class 11: unit-circle, setsfn, complex, counting, series, line, conic, limit, stats, probability. **Port them as single-mode mini-figures in lessons**, not as 4,000+ px lab pages.

## 4. Where we are overdoing it
- **The 68-step lesson** (about 4,900 words, `centum-09h`). A maths concept should be: one idea screen with a plot, one aligned worked example, one faded example, one to do alone. That is about 5 screens and 400–600 words.
- **Separate "Why it works" (123) and "In the exam" (160) blocks for every concept.** Merge them into one exam note per concept.
- **Embedding the whole lab in a lesson step** (72 times; 4,151 px, `centum-09f`). Use one mode and one variable instead.
- **Autoplay with a speed select on text-only storyboards** (`centum-09g`). There is nothing to animate. Use "Reveal next line" instead.
- **"Diagrams to draw" as text lists** (68 on the quick sheets). Draw them with the new figure kinds, or drop them.
- **Cards before any practice.** For maths, standard results such as the integral table work better as a timed recall drill than as flip cards.

## 5. What to borrow
- **From Lumen:**
  - the two-column step with a live figure beside a short prompt;
  - predict-then-animate ("θ: 30° → 60°, what happens to sin θ?", `lumen-09f`);
  - drag-the-point exploration (`lumen-09c`);
  - the deg/rad toggle;
  - `graph-engine` and the mathematics engine and renderers, as code to port.
- **From QuantMaster:**
  - numbered STEP BY STEP with a FORMULA USED chip (`quantmaster-10b-…-wrong-feedback`);
  - Method Recognition levels;
  - generated questions with figures (`quantmaster-12`);
  - short scrolling lessons.
- **Do not borrow:**
  - Lumen's Unicode maths and slider-only answers (estimating 4 ± 0.15 is not answering "4");
  - its white-on-pastel pills (contrast 1.66–2.26);
  - QuantMaster's plain-text formulas;
  - 100,000 px pages.

## 6. Two non-negotiables
1. **No maths chapter ships until the student can type a maths answer:** exact values, expressions in x, equations, intervals, points and matrices. Each is marked by equivalence, with a live KaTeX preview and named misconceptions.
2. **Every maths worked solution is an aligned, line-by-line chain with justifications, beside a code-drawn plot or geometry figure that stays on screen, and is followed by a faded example the student completes.** The figure, the numbers and the answer all come from the same verified generator data.
