# A factual tour of three live learning apps: Centum, Lumen and QuantMaster

Captured on 16 Dec 2026 from the live sites, in headless Chromium (Playwright 1.64, from `E:\Learn3AI\Claude\PCMB\centum-pcmb\node_modules`). No repository was changed.

- **Centum:** https://smacacademy.github.io/centum/ (source `E:\Learn3AI\Claude\PCMB\centum-pcmb`, HEAD `f70cbfb`)
- **Lumen:** https://smacacademy.github.io/lumen/ (source `E:\Learn2\workspace2\ai_gitarea\lumen`, HEAD `83050d8`)
- **QuantMaster:** https://smacacademy.github.io/quantmaster/ (source `E:\Learn2\workspace2\ai_gitarea\quantmaster`, HEAD `c5f7328`; this is the repo behind the `/quantmaster/` URL. `cl_quantmaster` is a separate repo, `SMACAcademy/cl_quantmaster`.)

## How to read this

**Screenshots.** All files are in
`C:\Users\Muthu\AppData\Local\Temp\claude\s\218760871595\scratchpad\tour\shots\`.
Each step below gives a stem such as `centum-09d-lesson-step18-figure`. Every stem has two files: `<stem>-phone.png` (390×844 at deviceScaleFactor 2, a mobile touch context) and `<stem>-laptop.png` (1366×768). The one exception is `centum-15b-board-model-answer`, which is laptop only. That gives **251 PNGs**: Centum 89, Lumen 76, QuantMaster 86. Pages that scroll were captured full-page, except where a stem says "first-screen" or the description says "viewport".

**Capture artefacts.** These come from taking a full-page screenshot of a page with a fixed or sticky header, sidebar or action bar; they are not app behaviour:
- Centum's fixed sidebar and header can appear part-way down the image. In `centum-11g` the header covers the top of the figure.
- QuantMaster's sticky "Submit answer" or "Next question" bar is drawn over the middle of tall question pages (`quantmaster-08b…`, `quantmaster-12…`).

**Measurements.** Each screenshot also has machine measurements, saved in `metrics-<app>-<phone|laptop>.json` beside this file:
- the computed font of the longest paragraph, and its characters per line (measured from the paragraph's width and the font's average character width);
- the smallest visible font, and the share of visible text under 14 px;
- interactive elements under 24 px and under 44 px on their short side (range sliders excluded);
- a reading-order check: elements in DOM order that sit more than 10 px above the previous element in the same column;
- axe-core 4.x results for `color-contrast`, `target-size`, `heading-order`, `region`, `label`, `button-name` and `image-alt`.

**Scripts.** All in `...\scratchpad\tour\`:
- the tours: `centum.js`, `lumen.js`, `qm.js`, with shared code in `lib.js`;
- the content counts: `count-centum.mts`, `count-lumen.mts`, `count-qm.mjs`, `count-qmsim.mjs`;
- the metrics digest: `summarize.js`.

**Learner profiles.** Each run used a fresh browser context:
- **Centum:** profile "Tara", Class 12, CBSE board exam, 50 XP a day. To reach every ladder level, the tour then switched on Me → "Unlock all levels on this device". That is a learner-facing setting, described as "for revision or teachers". Without it, each level unlocks only when the one before is passed.
- **Lumen:** class 12, and the name "Tara" typed in Profile → Your name.
- **QuantMaster:** has no profile or nickname field; the app says "No account needed". Levels were unlocked by playing them in order.

---

## 1. Centum (Class 12 Physics, chapter 1 "Electric Charges and Fields", plus chapters 9 and 11)

**Type and maths**
- Body text is Inter. Headings are Outfit. Light theme (Me lets the learner choose Device, Dark, Light or High contrast).
- Maths is typeset with **KaTeX**: 15 KaTeX expressions on the chapter 1 quick sheet, 1 to 7 in feedback panels and labs. Some short symbols are plain Unicode (Φ = q/ε₀).

**Layout**
- Laptop: a left sidebar (Home, Learn, Practice, Exam, Me, then the subjects) and a top bar with streak, XP and avatar.
- Phone: a bottom tab bar with the same five items.

### 1.1 First screen, profile, home
**`centum-01-landing-first-screen` (viewport), `centum-01b-landing-scrolled` (viewport), `centum-01c-landing-full`**
- A marketing page over a WebGL 3D scene (1 canvas) of floating objects: field lines, a circuit, a lens, an atom, a nucleus, a p-n junction.
- H1 is Outfit 56 px on laptop and 34 px on phone. Body is Inter 17 px.
- It states 14 chapters, 160 concepts and 15 labs. Maths, Chemistry and Biology are "coming". It also states 401 question templates and 426 hand-written questions.
- Page height: 6,943 px on laptop, 8,964 px on phone.

**`centum-02-profile-form`**
- One form: Nickname, Class (12 or 11), Subject note, Aiming for (4 options), Daily goal (20 to 200 XP).
- Text is Inter 13 px. 5 of 11 targets are under 24 px.

**`centum-03-home`**
- "Hello, Tara", with exam chips (Board, JEE Main, JEE Adv).
- A "Continue" card names the next level, "Discover: forces, fields, the dipole and Gauss's theorem", with the reason "It is the next level you have not passed…" and a Go button.
- Also shown: a "0 of 100" readiness ring, the daily goal 0/50, and subject cards.

**`centum-04-me-settings`**
- Profile, Appearance (theme and motion), Learning (sound, celebrations, challenge timer, unlock all levels), Offline ("Physics: 14 chapters, about 2.6 MB"), Back up, Restore, Delete profile.
- 15 of 33 targets are under 24 px (radio segments and checkboxes).

### 1.2 Chapter overview
**`centum-05-learn-chapters`**
- A list of the 14 Class 12 chapters. Each row has a title and a one-paragraph summary.
- 89% of the text on this page is under 14 px.

**`centum-06-chapter-overview`**
- Header "PHYSICS · CLASS 12 · CHAPTER 1", with exam chips (Board, JEE Main, JEE Adv, NEET) and a "Quick sheet and Full-Marks checklist" button.
- A **ladder of 13 levels**:
  1. Discover (lab)
  2. Lesson
  3. Cards
  4. Recognise the idea
  5. Easy practice
  6. Guided practice
  7. Medium practice
  8. Complex problems
  9. Board form: derivations and long answers
  10. Entrance form (JEE, NEET), optional
  11. Mixed practice
  12. Challenge (45 s a question)
  13. Mastery checkpoint
- Locked levels read "Locked: pass '…' first".
- Below the ladder is a list of 12 concepts, each with "Not started".
- No images.

**`centum-17-ch9-overview`:** the same layout for Ray Optics.

**`centum-07-quick-sheet`**
- 15 formula cards in a 2-column grid. Each card has a title, a KaTeX formula, the symbols, "Valid:" and "Why:".
- Then text lists:
  - Derivations: 6 titles;
  - "Diagrams to draw": 5 groups of labels, as text only, with no drawings;
  - Traps: 12 lines.
- Then a "Full-Marks checklist" of 6 items with ticks and crosses.
- No figures. Laptop page height is 3,435 px.

### 1.3 Lab (level 1, "Discover")
**`centum-08-lab-watch`, `centum-08b-lab-watch-step3` (viewport)**
- Three tabs: **Watch**, **Play** and **Activities**.
- Mode buttons: Forces, Field, Dipole, Flux, Gauss, "Line, sheet, shell", "Plates (Entrance)".
- A canvas drawing, "Coulomb forces": charges as small outlined circles with labelled arrows. It occupies a small area at the centre of a large white canvas region.
- Under it are 8 readout tiles in monospace (F 5.40 N, F₃ 2.81 N, …).
- On the right, an "In the exam" panel with a worked example in KaTeX.
- Under the drawing, "STEP 1 OF 10" narrates with a KaTeX formula, with Back and Next buttons.
- A "To pass this level" box: Observe 0 of 5, Predict 0 of 4, Challenge 0 of 3, and a disabled "Finish lab" button.
- axe: 12 contrast failures. The tile labels are #99a0af on #f5f7fb, ratio 2.44, at 13 px.

**`centum-08c-lab-play-controls`, `centum-08d-lab-play-field-view` (viewport)**
- Play adds "Fire the charge", step back and forward, Reset, and a speed select.
- It also adds a **Variables** column with 18 controls, each a slider plus a number box and a one-line description. The controls for all seven modes show at once.
- A "Live formula" panel holds a locked card, "A hidden relationship: Coulomb's law. Discover it yourself in the Experiment activity", plus formula cards.
- A grid of about 20 derived values in monospace.
- The page is 4,404 px tall on laptop and 6,820 px on phone. 18 of 86 targets are under 24 px.
- One slider reads **"θ Angle of the dipole to the field 3437.7°"**, with preset chips "1718.9°, 5156.6°, 10313.2°". The surface-angle chips read "3437.7°, 5156.6°". The Lumen lab shows the same values (see 2.4).

**`centum-08e-lab-activities`, `centum-08f-lab-activities-predict` (viewport)**
- Sub-tabs: Observe 0/5, Predict 0/4, Experiment, Explain, Challenge 0/3, plus "Need a hint?".

**`centum-17b-ch9-lab-lenses`:** the Ray Optics lab in Play, Lenses mode. It has the same structure: a canvas ray diagram, readouts and a variables column, 3,628 px tall.

### 1.4 Lesson (level 2), top, middle and bottom
The lesson is **one block per screen**, with a progress bar "n / 68", a concept label in small caps, and Back and Next buttons. Chapter 1 has **68 steps and about 4,900 words**; the average over the 14 chapters is about 3,400 words and 60 steps. Block types across the 14 chapters: text 159, "Why it works" 123, "In the exam" 160, worked example 72, embedded lab 72, table 52, derivation storyboard 52, steps 33, in-lesson check question 103, figure 13.

| Stem | What the learner sees |
|---|---|
| **`centum-09-lesson-step01-top`** | Step 1/68, "ELECTRIC CHARGE AND ITS CONSERVATION", two paragraphs with bold key terms and a hyphen list. On phone the text is 17 px Inter with about 38 characters per line. No figure. |
| `centum-09b-lesson-step04-check`, `centum-09c-lesson-step04-check-wrong` | An in-lesson MCQ with 4 lettered options and a Check button. After a wrong pick, a feedback box: mistake name, why, answer and working. |
| `centum-09d-lesson-step18-figure` | A **static SVG figure**: an equilateral triangle of three ⊕ charges, "3 µC" each, a "30 cm" dimension arrow, black on white. Nothing else is on the screen. |
| `centum-09e-lesson-step19-worked-example` | A worked example: text with KaTeX (2 expressions). |
| **`centum-09f-lesson-step20-embedded-lab-middle`** | The **whole lab embedded** in the lesson step: Watch, Play and Activities, all 18 sliders and readouts. 4,151 px tall on laptop, 6,578 px on phone. |
| `centum-09g-lesson-step36-derivation-storyboard` | A **derivation storyboard**, "Field on the axis of a dipole, Step 1 of 5": one sentence, chips "diagram" and "½ mark", and Back / Play / Next with a speed select (autoplay). It is text only: the "diagram" chip names what changes, and no diagram is drawn. |
| **`centum-09h-lesson-step68-last-bottom`** | The last step, an "In the exam" note, then Finish. |
| `centum-18-ch11-lesson-step13-curve-figure` | Chapter 11, step 13: a **static SVG graph** (photocurrent curve) with labelled axes. |

### 1.5 Cards (level 3)
**`centum-10-cards-front`, `centum-10b-cards-back`**
- One card with a counter ("10 to go"). The front shows a title only, e.g. "How a body gets charged by rubbing", and "Show answer".
- The back is 18 px text, with buttons **Again / Hard / Good / Easy** (spaced repetition).
- No images.

### 1.6 Practice questions
**How a question is shown** (`centum-11-…`, `centum-12-…`):
- the level title, a progress bar "1 / 6", and chips (Board, JEE Main, JEE Adv, NEET, "1 mark", "Easy");
- the prompt in 17 px Inter;
- a conventions line in 13 px grey: "The page is the x–y plane…", "Give the answer to 3 significant figures";
- for MCQs, 4 full-width lettered option buttons;
- for numerics, a text box "Your answer" plus a **unit select**;
- "Show a hint (-2 XP)" and "Check answer".

**Feedback:**
- **`centum-11b-mcq-wrong-feedback`:** a red-bordered box, "✕ Not quite". It contains the named misconception in bold ("Made the flux grow with the radius"), a one-line why ("Φ = q/ε₀, whatever the size"), "ANSWER (D) It stays the same", a titled working step with KaTeX ("Flux: The field falls to a quarter…"), and a closing explanation in grey. Then "Next question".
- **`centum-11c-mcq-right-feedback`:** a green box, "✓ Correct", with the working and explanation.

**Figures in questions:**
- **`centum-11f-mcq-with-figure-before-check`, `centum-11g-mcq-with-figure-after-check`:** a generated MCQ with an **SVG figure** of a triangle of charges (⊖ at bottom left, ⊕ at bottom right, a "20 cm" dimension). The labels show the magnitude "2 µC" beside each charge, and the sign is in the circle symbol.
- After Check: "Correct" with two titled working lines, then "Try a similar question" and "See result".

**Numeric questions:**
- **`centum-12-numeric-before`:** a generated numeric question, e.g. "A uniform electric field … What is the size of the electric force…", with the answer box and a unit dropdown.
- **`centum-12b-numeric-wrong-feedback`:** "Not quite", "ANSWER 1300 N", then the working as "Ratio:", "Substitute:" and "Answer:" lines in KaTeX, and a closing sentence.
- **`centum-12c-numeric-right-entered`, `centum-12d-numeric-right-feedback`:** the right value with its unit, then "Correct" and the same working.

**Other question forms:**
- **`centum-13-guided-hints-open`:** Guided practice, with the hint already open.
- **`centum-14-complex-numeric-with-figure`:** a complex numeric question with an SVG figure (charges at the corners of a square).
- **`centum-15-board-long-answer`, `centum-15b-board-model-answer` (laptop):** a 5-mark long answer, "(a) Define electric dipole moment… (b) Derive… (c)…". The model answer is a list of **7 tick boxes**, one per marking point with its marks ("0.5 marks", "1 mark"), under "Tick each point your answer made". This is self-marking. On phone, the first board question drawn was an assertion–reason MCQ (A/B/C/D are the four fixed CBSE assertion–reason statements).

### 1.7 Revision, mistakes, progress, mock exam
- **`centum-16-practice`:** a "Mistakes" card ("Open Mistakes") and a "Card review" card. A "COMING SOON" note: "Smart practice, the endless Marathon, and the daily mission and challenge arrive with more chapters."
- **`centum-16b-mistakes`:** "2 to clear · 0 cleared so far. A mistake clears when you get a similar question right in a later session." Each mistake card repeats:
  - the question, with "YOUR ANSWER";
  - the full feedback box;
  - a "WHAT WENT WRONG?" chip row: Did not get the idea, Forgot the formula, Used the wrong formula, Sign or convention, Calculation slip, Units, Misread the question, Careless, Ran out of time.

  Above the cards is a "Review these mistakes" button.
- **`centum-16c-exam`:** "Exam room. COMING SOON. Mock papers built from the real CBSE, JEE and NEET patterns, with timing analysis and a readiness meter." **No mock exam is live.**
- **`centum-16d-home-after-practice`:** the home screen after the session. There is no separate progress page; progress is the home readiness ring, the streak and XP in the top bar, the chapter ladder ticks and the quick sheet's Full-Marks checklist.

### 1.8 Taps to reach a question
Counted from the landing page for a new learner, without "Unlock all levels":
- Start learning (1), type the nickname, Start learning (2), Learn (3), the chapter (4), Lesson (5), Next ×3 (8): **8 taps to the first in-lesson check question**.
- Home → Go (3) opens the lab, whose Predict activity holds questions: about 5 taps.
- The first **ladder practice question** (level 4) opens only after passing level 1 (5 observations, at least 1 prediction, at least 1 challenge, Finish lab), level 2 (67 Next taps and Finish) and level 3 (cards). That is **over 80 taps**.

### 1.9 Accessibility measurements (Centum)
- **Text size on phone:**
  - Lesson and card text is 17–18 px.
  - Question prompts are about 17 px. Convention lines, labels and lab text are 13 px.
  - The smallest text is 10–12 px.
  - The share of text under 14 px is 10–16% on lesson steps, 21–44% on question pages and about 60% on lab pages.
- **Line length on laptop:**
  - Lesson step text spans the full content width, measured at 131–139 characters per line (17 px over about 1,000 px).
  - Question pages are capped at about 720 px wide: 94–117 characters per line.
  - The lesson on phone is 38–41 characters per line.
- **Contrast** (axe): the only failures are in the labs, 8–15 nodes per lab page, all lab tile labels at #99a0af on #f5f7fb, ratio 2.44, 13 px. None on lesson, question, mistakes, quick-sheet or settings pages.
- **Tap targets:**
  - Lab pages: 12–18 targets under 24 px and 23–37 under 44 px (chips, number boxes).
  - Settings: 15 under 24 px.
  - Chapter overview: 11–13 under 24 px (ladder rows' small links).
  - Question pages: 1 under 24 px (the back link).
  - axe `target-size` reported no violations.
- **Reading order:** 0 DOM-versus-visual inversions on every Centum page.
- **Structure:** there is a "Skip to content" link. axe `heading-order` flags 1 issue on feedback panels (h3 after h1).

---

## 2. Lumen (Class 6–12 maths, physics, chemistry; "predict, experiment, discover")

**Type and maths**
- Body text is the system UI font (`ui-sans-serif, system-ui, Segoe UI…`). Headings, buttons and labels are Outfit.
- Formulas are set as HTML spans in the system maths font ("Cambria Math", "STIX Two Math"); **no KaTeX**.
- Superscripts and subscripts are Unicode (10⁻¹⁹, q₁).

**Layout**
- Dark theme by default; Profile offers Dark, Light and Auto, plus High contrast and Less motion.
- Laptop: a left sidebar (Home, Learn, Practice, Revise; Maths, Physics, Chemistry; Syllabus, Journal).
- Phone: a bottom tab bar (Home, Learn, Practice, Revise, You).
- Level screens are full-screen, with an ✕ (quit), a progress bar and the level title.

### 2.1 First screen, profile, home
- **`lumen-01-landing-first-screen` (viewport), `lumen-01b-landing-full`:** a marketing page over a WebGL canvas, with "Start exploring" and "Fly through it". H1 is Outfit 60 px on laptop and 36 px on phone.
- **`lumen-02-home-first-visit-class-chooser`:** "Which class are you in?" with 7 class buttons (6–7–8 Foundation, 9–10 Bridge, 11–12 Advanced) and "Just exploring".
  - Under it, subject cards: Maths 223 playable / 40 labs; Physics 333 / 52 labs; Chemistry 160 / 45 labs.
  - Also "Keep it" (Practice, Revise) and "Explore" (Learning map, Syllabus, Journal).
- **`lumen-03-profile`:** Your name ("Tara"), Your class, Daily goal, Angles (degrees or radians), Theme, High contrast, Less motion, Sound, Vibration, Save or Load a copy, Delete everything, a Privacy note and a content disclaimer.
- **`lumen-04-home`:** "Good morning, Tara", Day streak 1, Total XP 0, and Today's goal 0/40 XP.
  - A "START HERE · CLASS 11 · CIRCLES & WAVES" card for "The shadow of a dot", 7 steps, 20 XP, with a PLAY button. The class chosen was 12.

### 2.2 Topic overview
- **`lumen-05-physics-subject-overview`** (12,909 px on laptop, 27,616 px on phone):
  - Header counts: 333 concepts, 333 playable, 52 open labs, 51 chapters, and a "How much of the syllabus is built" bar.
  - "Play": world cards, each with a one-line description, a star count (0/6 ★) and its level names as chips. The first is "New" and the rest are locked.
  - "Open labs": cards for every physics lab.
  - The syllabus listed by chapter.
  - Reading-order check: 11 inversions on laptop and 42 on phone, from the two-column card grid.
- **`lumen-05b-learning-map`:** every world and level in order, with 139 small SVG icons. 42,475 px tall.
- **`lumen-09-maths-subject-overview`:** the same layout for maths.

### 2.3 A level played end to end ("Electric Fields" world, level 1 "Charges and forces", 7 steps)
**How a step is shown**
- Laptop: two columns. On the left, a live **simulation drawing** (canvas, about 700×450 px) titled "Coulomb forces": coloured charges, force arrows and a status line ("q₁ and q₂: 2.70 N, attract"). On the right, a card with a coloured step kind (ESTIMATE, CATCH, CHALLENGE, PREDICT, DISCOVERY), the prompt in 18 px with bold key values, the control, and a large pill button.
- Phone: the drawing is stacked above the card.

**Lesson length:** there is no reading lesson. Each level is 3–8 short steps: 2,579 steps over 388 levels, 6.6 on average. Each step has a 1–3 sentence prompt, and the feedback text averages about 770 characters per level.

| Stem | What the learner sees |
|---|---|
| `lumen-06-level-step1-estimate-before` | ESTIMATE: "A body carries +1 µC… How many electrons has it lost, in units of 10¹²?" A slider from 0 to 20, with the value shown large (10.0), plus Hint and CHECK. |
| **`lumen-06b-level-step1-wrong-feedback`** | A yellow-bordered box, "Not quite": "You said 10.0; it is 6.250. n = q/e = 10⁻⁶ ÷ 1.6 × 10⁻¹⁹ = 6.25 × 10¹². Positive means electrons were taken away…". Then CONTINUE. There is no retry on estimate steps. |
| `lumen-06c-level-step2-tap-before` (viewport) | CATCH: "Catch every charge that a body could really carry." Charge cards **scroll across the screen as a moving strip**; the learner taps the cards to catch them. |
| **`lumen-06d-level-step2-right-feedback`** | "Caught them all!" plus a one-sentence explanation. |
| `lumen-06e-…-target-before`, **`lumen-06f-…-target-wrong`**, `lumen-06g-…-target-right` | CHALLENGE: "Move them until the force between them is 5.4 N", with a slider r (30.0 cm) and a live "F = 0.600". A wrong Check gives "Not quite. Not 5.4 N yet. Closer makes the force bigger." and the learner stays on the step. At r = 10 cm: "Perfect!" with the worked line "F = 9 × 10⁹ × 2 × 10⁻⁶ × 3 × 10⁻⁶ ÷ 0.1² = 5.4 N". |
| `lumen-06h-…-predict-before`, **`lumen-06i-…-predict-after`** | PREDICT: three buttons, "Increases ↑", "Decreases ↓" and "Stays the same =". After the pick, the **simulation animates r from 10 to 20 cm**, then shows "You predicted it! F decreased: 5.400 → 1.350…". |
| `lumen-06j-…-numeric-estimate-entered`, `lumen-06k-…-numeric-right` | The numeric answer is a slider (0–1.5, step 0.01). Correct at 0.64. |
| **`lumen-06l-level-step7-discover-law`** | DISCOVERY: a "LAW CARD · COULOMB'S LAW" with the formula in large italic maths type, "F = k\|q₁q₂\| / r²", one paragraph, and "COLLECT & FINISH". |
| `lumen-06m-level-complete` | A level-complete screen with XP and animated stars (6 running animations), and "PLAY AGAIN". |

**Optics and maths**
- **`lumen-08b-mirrors-level-step1`:** the optics level "Concave and convex mirrors", step 1, with a ray-diagram canvas.
- **Maths, "The shadow of a dot":**
  - **`lumen-09b-maths-level-step1-explore`:** EXPLORE. A unit-circle canvas (axes, tick marks, θ = 30°, a draggable orange dot, a blue "sin θ = 0.500" bar) and a sin θ graph from 0° to 360°. The button reads "KEEP GOING…" until the dot has been dragged all the way round.
  - **`lumen-09c-…-after-drag`:** the full sine curve has been traced, and the button becomes CONTINUE.
  - **`lumen-09d-…-target`, `lumen-09e-…-wrong`:** "Make sin θ as big as it can be". An angle slider, with the text "You can also drag the point on the circle, or scrub along a graph". Wrong: "Not quite. Not the biggest yet. Where is the dot highest?"
  - **`lumen-09f-…-predict-wrong`:** the prediction step after a wrong choice.

### 2.4 Labs
- **`lumen-07-lab-first-screen` (viewport), `lumen-07b-lab-full`:** "Electric Charges and Fields" (3,813 px on laptop, 5,378 px on phone).
  - A one-paragraph summary, then 7 mode tabs (Forces, Field, Dipole, Flux, Gauss, Line/sheet/shell, Plates).
  - The canvas with Fire, step back and forward, Reset, and 5 speed buttons.
  - Readouts, and about 20 derived values with descriptions.
  - A "Variables" column of sliders, each with a number box and a description.
  - "Live formula" cards with "Hover a symbol to see it in the drawing".
  - "Lab activities: See → predict → experiment → discover → explain", with tabs Observe 1/3, Predict, Experiment, Explain and Challenge 0/2.
  - The same dipole-angle readout as Centum appears: "θ Angle of the dipole to the field 3437.7°", with chips 1718.9°, 5156.6° and 10313.2°.
- **`lumen-07c-lab-activities-predict`, `lumen-07d-lab-activities-explain` (viewport):** the activity tabs.
- **`lumen-08-ray-optics-lab` (viewport):** the Ray Optics lab.
- **`lumen-09g-maths-lab` (viewport):** the Unit Circle → Sine & Cosine lab.

### 2.5 Practice, revision, journal, progress, mocks
- **`lumen-10-practice`:** Quick challenge ("SURPRISE ME", a random level from the 139 open), and an Arcade with 60 seconds and 3 lives: **Sort Sprint** and **Formula Rush**. Also "Free play": a list of every lab.
- **`lumen-10b-revise`:** tabs for Formulas, Laws you discovered, and Worth another go, filtered by subject, class (6–12) and chapter. Every formula from class 6 to 12 is listed on one page: 63,291 px tall on laptop and 122,078 px on phone, with 375 small accent buttons failing contrast (see 2.7).
- **`lumen-10c-journal`:** "The laws you worked out, in the order you found them". After one finished level it still showed "Nothing yet" (captured in a fresh context). It lists "COMING TO THE JOURNAL: Achievements, Records, Formula sheet".
- **`lumen-10d-syllabus` (viewport):** Class 6 to 12 by subject.
- **`lumen-10e-home-after-level`:** the home screen after the level.
- **Not present:** a mistakes notebook, a mock exam, and a progress or analytics page. Progress shows as the home streak, XP and goal ring, the stars per world, and "n of N levels done" per subject.

### 2.6 Taps to reach a question
- Landing → Start exploring (1) → a class button (2) → Physics (3) → "Charges and forces" (4): **4 taps** to the first question (an estimate).
- Via the home "Start here" card, PLAY is tap 3, but its step 1 is a drag task; the first answerable question is step 2.

### 2.7 Accessibility measurements (Lumen)
- **Text size on phone:** step prompts are 18 px and feedback is 14 px. The smallest text is 10–12 px (step-kind labels, units). Under 14 px: 2–6% on level steps, but 57–68% on lab pages.
- **Line length on laptop:**
  - Level cards are about 45 characters per line (a 358 px card).
  - The home and subject pages are 44–63.
  - Lab text is 94–125 characters per line at 12 px.
  - The syllabus is about 120.
- **Contrast** (axe), on every level step and most other pages:
  - White text on the coloured pill buttons and step labels: on #34d399 green (CONTINUE, COLLECT) ratio **1.92**; on #fb923c orange ratio 2.26; on #fbbf24 amber ratio 1.66; on #a78bfa violet 2.72; on #818cf8 indigo 2.98 (lab and landing buttons).
  - The Revise page has 377 failing nodes, mostly #818cf8 chips.
- **Tap targets:**
  - Level steps: 0–1 under 24 px.
  - Lab pages: 15–16 under 24 px and 66–89 under 44 px.
  - The Revise page: 375 under 24 px.
  - Profile: 5 under 24 px.
  - axe `target-size`: no violations.
- **Reading order:** 0 inversions on levels and labs; 10–42 on the subject overview pages (the card grid).
- **Structure:** axe `region` flags content outside landmarks on lab pages.

---

## 3. QuantMaster (aptitude and reasoning; topic "Percentages" end to end)

**Type and maths**
- Body text is Inter 15 px, and headings are Inter. Light theme by default (System, Light, Dark).
- Formulas are plain text in a serif stack ("Iowan Old Style", "Palatino Linotype", Georgia), 28 px in lesson formula boxes, on a tinted panel; **no KaTeX**. Fractions are written inline ("(Part ÷ Whole) × 100").

**Layout**
- Laptop: a left sidebar (Dashboard, Topics, Revise, Explore, Practice, Mistakes with a count badge, Progress, Settings, About), a rank card ("Beginner, 250 XP to Number Explorer") and a top bar with XP, streak and streak freezes.
- Phone: a bottom tab bar (Dashboard, Topics, Practice, Revise, Progress).

### 3.1 First screen and dashboard
- **`quantmaster-01-landing-first-screen` (viewport), `quantmaster-01b-landing-full`:** "See the maths move", a 3D WebGL fly-through (1 canvas; 10 running animations in the first screen).
  - Stated counts: 95 topics, 95 moving simulations, 1,661 written questions, 7 exam-pattern mocks.
  - Each section has a "QUICK ONE" question with "Think, then tap to reveal", topic links and "Play with the simulation". 11,443 px tall.
- **`quantmaster-02-dashboard-first-visit`:**
  - "Welcome to QuantMaster… concept first, then formula recall, then method, then practice", with "Start with Percentages" and "Browse all topics".
  - "Today's session: 15-minute daily mission" (Learn 3 new formulas; 12 challenge questions; Start session).
  - "Continue learning", "Today's Challenge", and a "Puzzle of the week" with an answer box, Check and Hint.
  - Quick actions: Revise formulas (802 cards), Review mistakes, Explore, Mock tests, Speed drills, Quick sheets, Smart practice, Today's challenge.
  - "Start a topic" cards and a weekly activity strip.
- No profile step: progress "saves on this device".

### 3.2 Topic overview
- **`quantmaster-03-topics`:** all 95 topics as cards (89% of text under 14 px).
- **`quantmaster-04-topic-overview-percentages`:**
  - Mastery 0%, "0/15 concepts touched", "Why this topic matters", and stats (0/14 levels, "60 + ∞ questions (13 generators)", 22 formula cards).
  - Buttons: Revise formulas, Smart practice, Fresh questions, Print.
  - "Level progression": 14 levels, each with a type badge (Concept, Formula Revision, Formula Recognition, Method Recognition, Easy / Guided / Medium / Complex / Mixed Practice, Challenge), a count and a time ("~6 min").
  - A mastery map of 15 concept nodes, a simulation card "Two percentage changes in a row", and formula, shortcut and trap sections.

### 3.3 Lesson (level 0, "What Does Percentage Mean?"), top, middle and bottom
The lesson is **one scrolling page** of stacked white cards: 3,762 px on laptop before answering, 4,591 px on phone. Its header shows "Concept · ~6 min". Across 125 concept lessons the blocks are: check 255, text 227, formula 139, callout 118, embedded simulation 104, worked example 47 (line-by-line), figure 15. The average lesson is about 180 words; this one is about 245 words plus 2 checks.

| Stem | What the learner sees |
|---|---|
| **`quantmaster-05-lesson-top`** (viewport), `quantmaster-05b-lesson-full` | A breadcrumb, then cards: "Per cent means 'per hundred'" (two paragraphs); "The one relationship", with the formula in a 28 px serif box; "Reading it in both directions", a line-by-line worked example. |
| `quantmaster-05c-lesson-quick-check-wrong` (viewport) | "Quick check": an MCQ with 4 lettered options and Check. Wrong: the red option is marked ✕ and the correct one ✓, with a feedback panel (answer, step-by-step, formula used). |
| **`quantmaster-05d-lesson-quick-check-right-middle`** (viewport) | The second quick check answered correctly: green panel and steps. |
| `quantmaster-05e-lesson-embedded-simulation` (viewport) | "Try it yourself: Two percentage changes in a row". Two sliders (First change 25%, Second change 10%) beside an **SVG bar chart that redraws** (100 → 125 → 137.5), with readouts (net change, value after both, change needed to get back), the line "Net change = a + b + ab/100…", and "Try this (0 of 3 done)" tasks, each with "Show me". |
| **`quantmaster-05f-lesson-bottom`** (viewport) | "Ready to use it?" with "Mark as understood" and "Back to topic". |

- **`quantmaster-06-level-complete-modal`:** a "Level complete" toast and an "Achievement unlocked: Concept First" modal with "Nice".

### 3.4 Formula cards (level 1)
- **`quantmaster-07-formula-card-front`, `quantmaster-07b-formula-card-back`:**
  - Tabs: Recall, Recognise, Apply, Browse, Weak. "1 of 6 · 0 known · 0 to practise".
  - The card front is a question ("How do you express a part as a percentage of a whole?").
  - The back has a formula name, the formula, WHERE (symbol meanings), WHY IT WORKS, an example and "Common mistake".
  - Buttons: Need practice / Reveal / I know this, with keyboard hints (Space to flip, ← and →) and "or swipe the card".
- **`quantmaster-07c-after-cards`:** "Next: Formula Recognition".

### 3.5 Practice questions
**How a question is shown** (`quantmaster-08b-…-q1-before`, `quantmaster-10b-…-before`):
- the level name in the top bar, with chips (Easy, recognition or independent);
- the question in 18 px semibold Inter;
- full-width lettered options;
- a "Need a nudge?" panel (Point me in the right direction; Show full solution);
- a sticky "Submit answer" bar with Skip and a flag.

Forms met in the Percentages levels: formula recognition, match-the-following, method recognition, assertion–reason, true/false statement, ordering (steps with ↑↓ buttons; `quantmaster-09-method-recognition-q5-ordering-question` and `-feedback`), single choice, numeric input, and multiple choice.

**Feedback:**
- **`quantmaster-08b-formula-recognition-q1-wrong-feedback`:** the picked option turns red with ✕ and the right one green with ✓. A panel "Let's understand this. Read the working below — the method matters more than the answer." with "+1 XP" and "Answered in 2 s · target 35 s". It continues:
  - ANSWER;
  - WHY;
  - STEP BY STEP (numbered);
  - FORMULA USED (a serif chip);
  - METHOD;
  - "Common mistakes on this question" (collapsible), with concept and tag chips;
  - "Ask or share a quicker way" and "Report a problem";
  - **"WHAT WENT WRONG? (OPTIONAL)"** chips (I misunderstood the concept, I forgot the formula, I picked the wrong formula, Calculation slip, Unit conversion error, I misread the question, Careless mistake, Rushed for time);
  - "Try it again" and "Try a similar question".
- **`quantmaster-08b-formula-recognition-q2-right-feedback`:** green, with the same structure.
- **`quantmaster-10b-easy-practice-q1-*`, `-q2-*`:** single-choice questions, wrong then right.

**Numeric question:**
- **`quantmaster-10b-easy-practice-q5-numeric-before` and `-wrong-feedback`:** "What is 35% of 640?" with one input box and no unit.
- Wrong: "Correct answer: 224" under the box, then ANSWER 224, WHY ("Split it if that is easier: 10% is 64…"), a 4-line STEP BY STEP and FORMULA USED.

**Results:** `quantmaster-08c-formula-recognition-result` and `quantmaster-10c-easy-practice-result` show the result screens, with "Show working" per question and share buttons.

**Questions with figures:**
- **`quantmaster-12-question-with-bar-chart`:** from Bar Graphs → Fresh questions, "Study the bar chart of monthly sales for three stores…". An **SVG grouped bar chart** (5 months × 3 stores, value labels, legend) above 4 options. Chip "Fresh numbers" (generated).
- **`quantmaster-12b-question-clocks`:** a Clocks question from Fresh questions.

### 3.6 Simulation ("moving simulation")
- **`quantmaster-11-simulation-successive-change`:** the Percentages simulation page: sliders, an SVG bar chart, readouts and 3 "Try this" tasks.
- **`quantmaster-11b-simulation-show-me` (viewport):** after "Show me", the sliders are set by the app and the bars move.
- **`quantmaster-11c-explore-gallery` (viewport):** a gallery of the 95 simulations.
- **`quantmaster-11d-simulation-trains-moving` (viewport):** "When do two travellers meet?":
  - controls: Moving (Towards each other or Same way), and sliders for distance (120 km), speed of A (40 km/h) and speed of B (20 km/h);
  - an **SVG distance–time graph** with two lines and a green "Meet" point;
  - readouts: closing speed 60 km/h, meet after 2 h, meeting point 80 km.
- The simulations are SVG charts and diagrams redrawn from sliders. The 3D animated scenes are on the landing page only.

### 3.7 Revision, mistakes, progress, mocks
- **`quantmaster-13-revise`:** formula cards with Recall, Recognise, Apply, Browse and Weak modes.
- **`quantmaster-13b-mistakes`:** the mistakes list (the sidebar badge showed 7 after the session).
- **`quantmaster-13c-progress`:** an analytics page:
  - tiles: 20 questions answered, 65% overall accuracy, 30% average mastery, streaks, topics started or mastered, time practising;
  - a "Weekly practice" bar chart of questions per day;
  - topic mastery bars (Percentages 14%);
  - "Accuracy by difficulty" bars;
  - formula retention (0 of 802 cards retained);
  - learning habits (hints used, average time, mistakes corrected, sessions);
  - "Needs attention": the 5 weakest concepts;
  - achievements, 2 of 21 unlocked, shown as emoji tiles.
- **`quantmaster-13d-quick-sheet` (viewport):** the Percentages quick sheet.
- **`quantmaster-14-mock-tests`:** 7 mock papers (IBPS/SBI Prelims, SSC CGL Tier 1, CAT Quantitative Ability, Campus placement, and 3 reasoning papers), each with a Start button. Mock papers were not started.
- **`quantmaster-15-dashboard-after`:** the dashboard after the session.

### 3.8 Taps to reach a question
- Landing → Start practising (1) → the dashboard, where the Puzzle of the week answer box is already visible: **1 tap**.
- "Start with Percentages" (2) → the lesson. Its first Quick check is one scroll down, at 0 further taps.
- Topics (2) → a topic (3) → Fresh questions (4) gives a practice question.
- Levels unlock in order. Easy practice (level 4) needs level 0 (Mark as understood), level 1 (at least 4 cards known), and levels 2 and 3 answered: about 50 taps.

### 3.9 Accessibility measurements (QuantMaster)
- **Text size on phone:** lesson and feedback body text is 15 px Inter, and question text is 18 px. Labels, chips and meta text are 12–13 px; the smallest is 10–10.5 px. Under 14 px: 26% on the lesson, 54–71% on question pages, and 83–89% on topic, card and mock pages.
- **Line length on laptop:**
  - The lesson column is about 678 px: 102 characters per line.
  - Feedback panels are 111.
  - The topic overview and simulation pages are 154–159.
  - The quick sheet is 187.
- **Contrast** (axe):
  - #737f9c on #eceef6 (segmented controls, simulation readout labels), ratio 3.45 at 12–13 px: 2–7 nodes per page.
  - #737f9c on white, ratio 4.0 at 12 px.
  - None on question pages.
- **Tap targets:**
  - 7–9 under 24 px on most pages (breadcrumbs, the theme toggle, small links).
  - 14 on mistakes and 15 on results.
  - axe `target-size` reports 3 violations on several phone pages.
- **Reading order:** 0 inversions on lesson pages; 1 on question pages after feedback is shown.
- **Structure:** there is a "Skip to main content" link. axe `region` flags 1–3 nodes outside landmarks (toasts and modals), and `heading-order` flags 1 on lessons.

---

## 4. Inventory of visual elements (counted from each repo's content, not only the screens visited)

**How these were counted**
- **Centum:** a `tsx` script loading the 14 chapter packs from `content/src/registry.ts`. Generated templates were built with seeds 1–3 to see whether they draw a figure.
- **Lumen:** `content/index.ts` (concepts, levels, worlds).
- **QuantMaster:**
  - `src/data/*/*.json` (authored questions and lessons);
  - `src/generators` (845 templates, built with seeds 11, 22 and 33);
  - `src/simulations/index.js`.

| | **Centum** (Class 12 Physics, 14 chapters, 160 concepts) | **Lumen** (Class 6–12 maths, physics, chemistry; 139 worlds, 388 levels, 137 labs) | **QuantMaster** (95 aptitude and reasoning topics) |
|---|---|---|---|
| **Static figures** | 13 figure blocks in lessons (5 circuits, 5 curves or graphs, 2 energy-level diagrams, 1 charge arrangement), in 6 of 14 chapters (1, 7, 11, 12, 13, 14). The quick sheets list 68 "diagrams to draw" as text labels only, not drawn. | No static figures as such: every level step sits beside a live simulation drawing. The world and level icons are 139 SVG pictograms. | 15 figure blocks in lessons. |
| **Interactive figures** | 72 lesson steps embed a full lab. | 2,579 level steps run on a live canvas simulation; 926 of them leave the canvas interactive, and 1,653 are marked `canvas: false`. On step 1 of "Charges and forces", a `canvas: false` step, the drawing was still shown. | 104 lesson blocks embed a simulation (sliders, a redrawn SVG chart). |
| **Animations** | Lab "Watch" walkthroughs: 126 narrated steps across the 15 labs. Lab run animations ("Fire the charge"). 52 derivation storyboards (240 steps) with autoplay; these are text with "what changed" chips, no drawing. WebGL 3D scene on the landing page. | Every predict step animates the variable change (392 predict steps). Moving card strips on tap and sort steps. Level-complete animation. WebGL landing page. | WebGL 3D fly-through on the landing page (7 scenes). Simulations animate on "Show me". Achievement modals. |
| **Simulations or labs** | **15 labs** in 13 of 14 chapters (chapter 8 has none). 60 modes, 82 graphs, Watch / Play / Activities (Observe, Predict, Experiment, Explain, Challenge). | **137 labs**: 634 modes, 1,054 equations; 403 observe, 309 predict and 252 challenge activities; 685 explain sections. | **95 simulations**, one per topic, with sliders and SVG output. |
| **Worked examples with steps** | 72 "example" blocks. 33 "steps" blocks (125 steps). 52 derivation storyboards (240 steps, each with its marks). Every question carries titled working: all 426 hand-written questions and all 401 templates. 160 "In the exam" notes. | No worked-example block. Each step's feedback gives a one-line calculation (for example "n = q/e = …"). There are 685 lab "Explain" sections and 373 law cards ("discover" steps). | 47 line-by-line worked examples in lessons. "Step by step" solutions on all 1,661 authored questions and all 845 generator templates. |
| **Per-question illustrations** | Generated: 63 of 401 templates draw an SVG figure (charges, circuits, ray diagrams, diode curves). Hand-written: 1 of 426 has a figure, and 2 long answers show a figure inside the model answer. Lesson checks: 1 of 103. In total about 16% of templates and under 1% of hand-written questions. | Every step is shown with the simulation drawing (no separate per-question picture). | Authored: 282 of 1,661 (17%) carry a visual: 103 diagrams, 59 tables, 51 charts (bar 14, line 15, pie 14, radar 4, combo 4), 34 solids, 9 clocks, 8 coordinate planes, 7 dice, 7 paper-folding, 4 Venn. Generated: 160 of 845 templates (19%): 57 diagrams, 39 tables, 29 charts, 20 solids, and others. |
| **Question bank** | 426 hand-written (159 MCQ, 121 assertion–reason, 108 long answer, 38 ordering) and 401 templates (335 numeric, 66 MCQ). 366 cards. 177 quick-sheet formulas. | 2,579 level steps: estimate 534, predict 392, discover 373, target 364, explore 260, sort 227, match 159, tap 149, order 111, build 8, intro 2. | 1,661 authored (763 single choice, 724 numeric, 64 formula recognition, 37 multiple choice, 31 statement, 13 method, 12 match, 8 ordering and others) and 845 generators. 802 formula cards. 7 mocks. |
| **Maths typesetting** | KaTeX: about 1,820 inline or display `$…$` expressions in lesson text alone. | Unicode plus a system maths font; no KaTeX. | Unicode plain text in a serif stack; no KaTeX. |

---

## 5. Observations shared by more than one app (facts, for the panel to weigh)
- Centum and Lumen share the electrostatics lab design: the same seven modes, the same variable descriptions and the same "θ … 3437.7°" readout on load.
- All three store progress only in the browser, with export or backup.
- Only QuantMaster has live mock exams. Centum's exam room is "coming soon", and Lumen has none.
- Centum and QuantMaster both name the learner's mistake type with a "What went wrong?" chip row. Centum also states the specific misconception for MCQ distractors ("Made the flux grow with the radius").
