# Rulings 2: examiner, XII-10 Wave Optics (`phy12-10`)

Examined 2026-11-28 against the 2026-27 reprint (checked privately, never quoted), `docs/research/cbse-physics.md`,
`docs/content-plan.md` §3.2 row 10 and §4, `docs/briefs/optics-authoring.md` and `docs/house-rules-physics.md`. Each
ruling gives the point, the decision and the reason. Rulings that become general are copied into the house rules.

## R2-01 Scope: polarisation and Brewster's law

- **Point.** Polarisation (reprint 10.7) is not in the CBSE 2026-27 theory syllabus; Brewster's law is in neither the
  syllabus nor the reprint. Neither may reach a level that draws CBSE items, or the checkpoint.
- **Decision.** Confirmed. No change to the tagging.
- **Reason.** `polarisation` carries JEE Main, JEE Advanced and NEET, and `brewster` JEE Main and NEET. Their four
  generators and hand-written items 28–31 (with 27 and 32, the other entrance items) are entrance stage and appear
  only in the optional Entrance level. The new probes check that no CBSE-tagged generated or hand-written item
  mentions polarisation, a polaroid, Malus, Brewster, the central-width number 2λD/a, the sheet shift or Imax/Imin,
  and that no level other than Entrance names an entrance item or draws the entrance stage; `chapter.test.ts` already
  samples every CBSE level and the checkpoint. The lessons and cards for the two concepts stay, labelled "Entrance",
  as XII-3's entrance cards do (R1-03) and as content-plan §3.3 asks for NCERT-only sections. The Discover lab uses
  none of the model's polaroid, Brewster, resolving-power or thin-film outputs.

## R2-02 Depth: YDSE final expression only, central maximum qualitative

- **Point.** CBSE asks for the YDSE fringe width as a final expression only and treats the width of the central
  maximum qualitatively. Several CBSE items use numbers close to these limits.
- **Decision.** Confirmed as written:
  - the YDSE derivation appears only as the labelled storyboard ("for understanding and entrance") and as entrance
    item 27; no CBSE item asks for it;
  - `intensity-at-height` may use Δ = yd/D, since φ = 2πy/β follows from the final expression itself;
  - the minima of a single slit, as angles (`slit-minimum-angle`) and on a screen (`minimum-on-screen`), are CBSE:
    "diffraction at a single slit" is a full line, and the board asks for the angular position of a minimum;
  - the number 2λD/a is asked only by `central-width` (entrance); CBSE items ask only how the central maximum changes;
  - the lab shows the central width as a measurement, and its prediction is qualitative (wider or narrower).
- **Reason.** content-plan §3.2 row 10 and research §2.1 and §6.2. The `minimum-on-screen` "doubled" explanation no
  longer quotes 2λD/a (R2-05).

## R2-03 Dark fringes in the reprint's form, and the reprint's x

- **Point.** Cards, lessons and the quick sheet wrote the dark fringes as (n + ½)λD/d with n = 0 for the first, as the
  reprint does. `nth-dark`, `fringe-separation` and `nth-bright` taught (n − ½)λD/d with n = 1. The reprint also calls
  the distance on the screen x, where Centum writes y.
- **Decision.** The generators now use the reprint's (n + ½), n = 0 form everywhere, and the off-by-one mistake is
  "used (n + ½) with the first dark fringe as n = 1". y stays (the lab, the figure keys and every item use it), and the
  YDSE lesson says once that NCERT writes this distance as x.
- **Reason.** One chapter must not teach two counting rules for the same fringe; the reprint's is the one a student
  meets. y against x is a letter, not a different convention, and the marking schemes accept either; renaming it
  across the lab and the scene keys would change nothing a student is marked on.

## R2-04 Believable media

- **Point.** House rule 16. Generators printed "a glass block of refractive index 1.2", "a transparent plastic sheet
  of refractive index 2" and "a clear liquid of refractive index 1.2"; `brewster-speed` had glass at 1.2 and 1.25 and
  called 1.33 glass.
- **Decision.** The medium now follows the index: water at 1.33, a clear liquid near 1.25, glass, plastic or a liquid
  at 1.5–1.6, a crystal at 2. `speed-in-medium`, `wavelength-in-medium`, `frequency-in-medium`,
  `huygens-construction`, `fringe-in-medium` and `brewster-speed` drop 1.2 (and glass at 1.25); `brewster-speed` calls
  1.33 water. The lab's frequency prediction uses water and glass. A probe checks every medium against its index.
- **Reason.** No glass or plastic has n below about 1.45, no common liquid is near 2, and no transparent solid or
  liquid is at 1.2.

## R2-05 Wrong options and their named mistakes

- **Point.** Re-working seeds by hand found options that do not follow from their named mistakes.
- **Decision.**
  - `intensity-cases` (v2): with two lamps, the I₀ option was "about I₀ from the open slit" under "took same colour to
    mean coherent"; it is now "an even intensity of about I₀" under "averaged the two lamps' intensities", a new
    `coherence` misconception `incoherent-average`. With one slit covered, "4I₀ at bright, I₀ at dark" ("fainter
    fringes") is replaced by "2I₀ at bright, zero at dark", the half-bright fringes that mistake does produce.
  - `bright-or-dark` (v2): the between-fringe explanations quoted φ = π/2 for every odd quarter wave; they now hold for
    3/4, 5/4 and 7/4 wavelengths.
  - `slit-minimum-angle` and `minimum-on-screen` (v2): "doubled" is explained as 2nλ/a (2nλD/a) for every n, not as the
    central maximum.
  - `fringe-width` (v2): the 2λD/d mistake no longer writes the single slit's width as d.
- **Reason.** Examiner brief §1: a wrong option that is not the result of its named mistake is a defect.

## R2-06 Changes that cancel in `fringe-change`

- **Point.** Seeds such as "the slit separation is doubled and the screen is moved to twice its distance" gave the
  given width back, so a learner who ignored every change scored.
- **Decision.** Such seeds are rejected (v2), and three changes are listed "A, B and C".
- **Reason.** The item tests that the changes multiply; an answer equal to the data tests nothing.

## R2-07 Originality

- **Point.** A word-sequence comparison with the reprint flagged phrasing close to its exercises and text.
- **Decision.** Reworded: `coinciding-fringes` (v2), hand-written 1 and 23(c), item 21(b)(ii), the convex-lens card
  and the wavefront check. The central-maximum example, a two-blade activity close to the reprint's, is now an
  original demonstration with a laser pointer and a vernier calliper. The remaining shared phrases are generic physics
  ("the laws of reflection and refraction", "Young's double-slit experiment") or the CBSE syllabus lines themselves.
  `pnpm audit:originality` with the real denylist: 0 findings. The script reads denylist terms, not a path, from
  ORIGINALITY_DENYLIST, so the file's lines were passed in that variable; its contents were never printed.
- **Reason.** ADR 0005 and examiner brief §5.

## R2-08 White light

- **Point.** Card 18 said the coloured fringes have "blue edge nearer the centre".
- **Decision.** It now says that next to the white centre blue is the first colour to cancel, so the fringe beside
  the centre looks reddish, then a few coloured fringes wash out into white.
- **Reason.** Dark for a colour needs Δ = λ/2, reached first by the shortest wavelength; "the fringe next to the white
  centre is red" is the answer boards expect, and the old wording would lead a student to the opposite.

## R2-09 Exam form of the long answers

- **Point.** Marks per point and splits against the CBSE pattern (research §5.3 and §7.1; R1-04).
- **Decision.** Items 19, 20 and 22–26 and the three storyboards match. Item 21 (5 marks) was split 1 + 3 + 1; it is
  now 3 + 2: (a) the Huygens proof of reflection with its labelled diagram, (b)(i) wavefront shapes and (ii) the lens.
- **Reason.** Section E questions are split 3 + 2 or 2 + 2 + 1.

## R2-10 The Discover lab against the `waveoptics` model

- **Point.** Every Watch step, Predict outcome and Explain card must be true for the model.
- **Decision.** The nine Watch steps, the five predictions and the three challenges are true and reachable (a probe
  runs the Watch steps through the model). Two Explain cards were not always true: "the bright fringes are β apart"
  showed with separate lamps, one slit or white light, where the model has no fringes or no single width, and the
  wavelets card said the wave slows and turns at n = 1. They now need steady one-colour fringes (fringe ≤ 2) and
  n > 1.
- **Reason.** The model gives fringe = 3 for lamps or one slit and 4 for white light, and at n = 1 speedIn = c and
  r = i.

## R2-11 Figures of the data against the figures asked

- **Point.** Many YDSE items give D as "1.5 m" (2 figures) and ask for 3 significant figures.
- **Decision.** No change.
- **Reason.** The requested figures set the marking tolerance (house rule 5), as in XII-3; every value is
  exact as printed, so no answer depends on the data's rounding.

## R2-12 Facts, constants and notation checked

- **Point.** Numbers and statements a learner sees, against the reprint.
- **Decision.** Correct as written, no change:
  - c = 3 × 10⁸ m s⁻¹ from `@centum/facts`;
  - phase jumps of an ordinary source about every 10⁻¹⁰ s;
  - I = 4I₀cos²(φ/2), and 2I₀ for incoherent sources;
  - single-slit minima at nλ/a and secondary maxima near (n + ½)λ/a;
  - the congruent triangles EAC and BAC;
  - Malus's law, and half of unpolarised light through one polaroid;
  - every worked example and card value (re-computed).
  The reprint does not name β, but CBSE's line "YDSE and fringe width" does, so β = λD/d stays. `\prime` for β′ is
  kept, as in XII-3.
- **Reason.** Examiner brief §3.

## R2-13 Misconception tags on a few hand-written options

- **Point.** Some hand-written and lesson-check options carry the nearest misconception of their own concept rather
  than an exact one (hand-written 13(c) "halving λ" tagged `fringe-d-D-swapped`; check 2(d) tagged
  `corpuscular-faster`).
- **Decision.** No change.
- **Reason.** The option text and its named mistake, which the learner sees, are right. The tags only group review
  items, must name a misconception of the question's own concept (content tests), and adding a near-duplicate
  misconception per option would not change what the learner reads.
