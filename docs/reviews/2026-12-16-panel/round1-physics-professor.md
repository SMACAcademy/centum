# Round 1: physics professor

## 1. Verdict
- The physics is correct, examiner-grade and honest about marks.
- But a pictorial subject is taught almost without pictures. 8 of 14 chapters (2, 3, 4, 5, 6, 8, 9, 10) have **no lesson figure**: ray optics has no ray diagram, and current electricity has no circuit.
- What hurts most: **derivations come without the diagram they are derived from.** `centum-09g` says "Draw −q at A and +q at B…" beside a "diagram" chip, and nothing is drawn, though the board gives ½ mark for that diagram.

## 2. Keep
- **Derivations split into steps with marks** (52 storyboards, 240 steps). This is the exact form of a CBSE long answer; neither sibling has it.
- **Feedback that names the misconception** (`centum-11b`), and **self-marking against marking points** (`centum-15b`).
- **A tested figure engine** (`packages/lab-render`, `content-schema/src/scenes.ts`): 47 scenes, drawn from the same data that checks the answer, with a guard against figures that give the answer away. Build on it.
- KaTeX worked examples (`centum-09e`).

## 3. Gaps, ranked by cost to the learner

**1. Derivations and board diagrams are never drawn (L, in stages).**
- **Evidence:**
  - 52 storyboards, 0 drawings (`StepPlayer.tsx` renders text and chips only).
  - 42 marking points in `phy12-*/handwritten.ts` award marks for a "Labelled diagram", a "Graph" or a "sketch". The model answer never shows the figure.
  - So the student ticks "Diagram ✓" without ever seeing the correct one.
- **Change:**
  - Give each storyboard one base figure with named layers. Add `show: string[]` to `StoryStep`; the existing `changed` chips ("the two fields", "components", "Gaussian surface") already name the layers.
  - Each step reveals its layer, marked by colour **and** a dash or label. Put the drawing above the text on phone and beside it on laptop.
  - The final frame is the board figure. Reuse it in the matching model answer, the quick sheet and the card.
  - About 35 base figures cover about 45 of the 52 storyboards.
  - Give the algebraic ones a graph: U = Q²/2C as the area under V–Q, rms as sin² with its mean line, fission as arrows on the binding curve.

**2. Lessons don't use scenes that already exist (S), and some families are missing (M).**
- **Evidence:**
  - ch9 has 0 lesson figures, yet the lens, mirror, prism and tir scenes exist.
  - ch3 has 0, yet `wheatstone`, `metre-bridge` and `two-loop` exist.
  - ch10 has 0, yet `ydse` and `single-slit` exist.
  - ch2 has 0, yet the capacitor network scenes exist.
- **Change:** S: place the existing scenes in the lessons now. M: build the new families named in the table below.

**3. The labs overwhelm, and one shows a wrong angle (M).**
- **Evidence:**
  - `centum-08c`: 18 controls for all 7 modes at once, and about 20 derived values. The page is 4,404 px tall on laptop and 6,820 px on phone.
  - `centum-08f` (phone): Predict sits thousands of pixels below the drawing, so **the learner never sees the experiment they predicted.**
  - **Bug:** "θ … 3437.7°", with chips 1718.9° and 5156.6°. The values are already in degrees (presets 0°, 30°, 90°, 180°) and are converted again as if they were radians. `centum-17b` shows the same on the prism angle.
- **Change:**
  - Fix the angle display first.
  - Show only the current mode's 2–4 controls and at most 4 readouts, with the rest behind "All values".
  - On phone, pin the drawing to the top 45% of the screen.
  - Replace the 72 whole-lab embeds in lessons with a **mini-lab**: the drawing, 1–2 sliders and one predict or target task, under 600 px.

**4. Questions that need a picture have none (M).**
- **Evidence:**
  - 1 of 426 hand-written questions has a figure.
  - ch4: "A diagram shows a small ⊙…" names a diagram that does not exist.
  - ch6: "flux rises steadily for 4 s, stays constant for 2 s…" is a Φ–t graph in the exam, and reading that graph is the skill.
- **Change:** figures for spatial set-ups: wires with ⊙ and ⊗, loops, rails, circuits, lens set-ups, and graphs to read. My estimate is about 160 questions, mostly in ch4–ch10.

**5. No "which graph?" questions (M).**
- **Change:** MCQs whose four options are small `curve` scenes with different parameters. Examples:
  - E–r for a shell;
  - B–r inside and outside a wire;
  - ρ–T;
  - diode I–V;
  - K_max–ν;
  - N–t;
  - double slit against single slit.

  This item type is a staple of JEE, NEET and CBSE alike, and the options are machine-checkable.

**6. Feedback never draws the working (M).**
- **Change:** an optional `solutionFigure` in the feedback box.
  - `centum-14`: draw the four E vectors at P and their resultant.
  - `centum-11b`: draw E pointing right and F on the electron pointing left.
- Start with the 63 templates that already draw a figure.

**7. Motion where motion is the physics (M–L).**
- **Animate:**
  - rotating phasors with v(t) and i(t) traced beside them (ch7);
  - the LC energy exchange (ch7);
  - an EM wave with E ⊥ B ⊥ c (ch8, which has **no lab and no figure**);
  - electron drift (ch3);
  - the Lenz magnet and coil (ch6);
  - Huygens wavelets (ch10);
  - alpha paths by impact parameter (ch12).
- With reduced motion on, show 3–4 stills.

**8. Diagram-labelling questions (M).**
- The specification (`master-prompt.md`) asks for "tap the parts of an SVG diagram", but `QuestionKind` lacks it.
- **Change:** build it on the quick sheet's 68 "diagrams to draw", whose labels are authored but whose drawings are not.

**9. A figure is split from its example (S).**
- `centum-09d` shows the triangle of charges with no force arrows. The example that refers to "the figure" is one tap later (`centum-09e`).
- **Change:** put the figure inside the example block and add the F₁₂, F₁₃ and F_net arrows.

**10. The quick sheet lists diagrams as text (S, once the figures exist).**
- `centum-07` names each diagram but draws none.
- **Change:** show each as a thumbnail, printable on A4.

### Ideas that badly need a drawing, by chapter (none drawn today)
| Ch | Most needed |
|---|---|
| 1 | Field lines with arrowheads; force vectors on the triangle; dipole axial and equatorial geometry; couple on a dipole; the 3 Gaussian surfaces; flux through a tilted surface; E–r for a shell |
| 2 | Equipotentials ⊥ field lines (point charge, uniform field, dipole); V–r and E–r for a shell; plates with fringing; polarised slab; series and parallel capacitors |
| 3 | I = neAv_d cylinder; drift; ρ–T; non-ohmic V–I; V–I of a cell; Kirchhoff loops; bridge and metre bridge |
| 4 | Grip rule with ⊙/⊗; the v, B, F triad; circle and helix paths; Biot–Savart geometry; dB cone on the loop axis; Ampère loop; solenoid; parallel wires; loop torque; galvanometer |
| 5 | Bar magnet beside a solenoid; dia-, para- and ferromagnets; domains; **hysteresis loop** |
| 6 | Lenz magnet and coil; **Φ–t above ε–t**; rod on rails; LR growth and decay; generator Φ and ε against t |
| 7 | Peak and rms; phasors for R, L, C; LCR phasor diagram and impedance triangle; resonance curves for two values of R; transformer |
| 8 | Capacitor with two surfaces; EM wave in 3D; spectrum strip |
| 9 | Sign-convention diagram; the six mirror and lens cases; refraction at a spherical surface; fibre; **δ–i with D_m**; microscope; telescope |
| 10 | Huygens refraction and reflection; YDSE geometry; I–y for both patterns; half-slit pairing; Brewster angle |
| 11 | Photocell; V₀–ν (the scene exists, but no lesson uses it) |
| 12 | Geiger–Marsden apparatus; trajectories by impact parameter; standing wave on an orbit; series arrows on the level diagram |
| 13 | N–t with half-lives; fission and fusion arrows on the binding curve |
| 14 | Bands; donor and acceptor lattices; **depletion layer with V(x)**; bias diagrams; rectifier waveforms |

## 4. Where we are overdoing it
- **68 screens a lesson.** Each of the 160 "In the exam" notes and each figure gets its own screen. Merge to **one scrolling card per concept**: chapter 1 goes from 68 screens to 12, with the checks kept as gates inside the cards.
- **72 full-lab embeds.** Replace them with mini-labs.
- **The lab gate.** The lab (Discover) must be passed before the lesson opens. Make it recommended, not required.
- **Autoplay and a speed control on a text-only storyboard.** Drop them until there is a drawing to animate.
- **Entrance-only lab modes** ("Plates (Entrance)") shown to CBSE-only learners. Hide them unless the learner's target includes JEE or NEET.

## 5. Borrow
- **From Lumen, borrow:**
  - the drawing beside one short step (`lumen-08b`: one slider, target m = −1);
  - predict, then watch the drawing change (`lumen-06i`).
- **From Lumen, don't borrow:** slider-as-answer for numerics (it loses units and significant figures), and the shared 3437.7° bug.
- **From QuantMaster, borrow:**
  - the small embedded simulation with "Try this (0 of 3)" and "Show me" (`quantmaster-05e`, `-11d`);
  - figures in about 17% of questions.
- **From QuantMaster, don't borrow:** plain-text formulas, 150+ character lines, and emoji achievements.

## 6. Two non-negotiables
1. **No derivation, model answer or "diagram" chip without the diagram.** All 52 storyboards and all 42 diagram-marked marking points get a labelled figure drawn by code, from one source reused across the storyboard, the model answer and the quick sheet.
2. **Pictures as correct as the numbers.**
   - Fix the angle bug first.
   - Every figure and animation comes from the checked physics model and passes the examiner and harness checks: arrowheads on field lines, field lines ⊥ equipotentials, ray sign conventions, and no figure that reveals the answer.
