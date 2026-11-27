# Centum design spec (Phase 0, for owner approval)

**Mockup:** open [mockup.html](mockup.html) in a browser. It shows four screens (home, chapter, lab, question
on a phone) in dark and light themes. It is a picture of the intended look, not app code.

## 1. Idea

**Centum = 100.** The signature element is the **ring**: a circle that fills towards 100. It appears as:

- the daily goal ring;
- mastery rings per concept;
- the chapter's Full-Marks ring;
- the readiness band.

Every ring means the same thing: how close you are to a full score.

**Tone:** a calm, premium laboratory. Dark first, with quiet surfaces, crisp type and generous space. Colour
is saved for meaning: subject identity, state and the one primary action on a screen.

## 2. Colour tokens

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#0b1020` | `#f6f7fb` | page |
| `--surface` | `#121a2e` | `#ffffff` | cards, panels |
| `--surface-2` | `#18223a` | `#eef1f8` | inset, hover |
| `--line` | `#26314d` | `#dfe4ef` | borders, grid |
| `--ink` | `#e8ecf6` | `#141a2b` | body text |
| `--ink-soft` | `#9aa6c2` | `#55607a` | secondary text (AA on surface) |
| `--primary` | `#7c86ff` | `#4f58e6` | the one main action, focus ring |
| `--good` | `#34d399` | `#0f9f6e` | correct, mastered (always with ✓) |
| `--bad` | `#fb7185` | `#d83a56` | wrong (always with ✕ and a reason) |
| `--warn` | `#fbbf24` | `#b77a00` | fading, time warnings |

**Subject hues, used only for subject identity** (tile edge, chapter header, ring track):

| Subject | Dark | Light |
|---|---|---|
| Physics | `#38bdf8` (sky) | `#0b84c6` |
| Chemistry | `#f472b6` (flame) | `#c42f86` |
| Maths | `#f5a524` (amber) | `#b26a00` |
| Biology | `#34d399` (leaf) | `#118a5c` |

Biology's green is also the "correct" green. Biology screens therefore show correctness with the ✓ glyph and
the word as well, never the colour alone.

**Lab semantic roles** (from Lumen; each always paired with a dash pattern or glyph):

| Role | Colour | Mark |
|---|---|---|
| x-component / cos | `#f472b6` | dashed |
| y-component / sin | `#38bdf8` | solid |
| velocity | `#a78bfa` | arrow |
| force | `#fb923c` | heavy arrow |
| field | `#34d399` | dotted |
| current | `#fbbf24` | moving dots |

A token test checks WCAG AA contrast for every text pair, in both themes and in high contrast.

## 3. Type

| Role | Typeface |
|---|---|
| Display (headings, big numbers) | **Outfit** 600/700 |
| Text | **Inter** 400/500/600 |
| Working and code | **JetBrains Mono** |
| Maths | KaTeX fonts |

- All fonts are self-hosted.
- Numerals are tabular.
- Scale: 12 / 14 / 16 / 18 / 22 / 28 / 36 / 48, on a 4 px grid.
- Reading line length is at most 72 characters.

## 4. Shape, depth, motion

- **Radii:** panels 16 px, cards 12 px, controls 10 px, chips are pills.
- **Glass:** the top bar and the lab control panels use `backdrop-filter: blur(14px)` over
  `--surface` at 72%, with an `@supports` fallback to solid.
- **Depth:** one soft shadow level for floating things (prediction card, palette), and none on cards.
- **Motion:**
  - durations of 150, 250 and 400 ms with `cubic-bezier(.2,.8,.2,1)`;
  - rings sweep, cards rise 8 px, a correct answer pops, a wrong answer shakes 4 px;
  - all of it turns into a fade or nothing under reduced motion.

## 5. Layout

- **Phone (from 320 px):**
  - bottom tab bar: Home · Learn · Practice · Exam · Me;
  - one column;
  - sticky primary button at the bottom of question screens.
- **Laptop (from 1024 px):**
  - a left sidebar with subject switcher and nav, and a top bar with search (Ctrl K), streak and profile;
  - content in a 12-column grid;
  - the lab uses a stage (8 columns) and a panel (4 columns).
- **Focus mode:** quizzes, mocks and the lab's full screen hide the navigation.

## 6. Key screens (see mockup)

1. **Home:**
   - "Continue" card that says why it was chosen;
   - daily goal ring;
   - today's mission;
   - readiness per exam (band plus "indicator, not a prediction");
   - exam countdown;
   - subject cards with Full-Marks rings.
2. **Chapter:**
   - header in the subject hue;
   - ladder of levels with stars and locks;
   - concept mastery rings;
   - exam chips;
   - Full-Marks checklist;
   - links to the lab, quick sheet and mind map.
3. **Lab:**
   - the stage (canvas), with sliders and a live formula with values substituted;
   - a live graph;
   - an activity dock (Observe · Predict · Experiment · Explain · Challenge);
   - an "In the exam" strip.
4. **Question (phone):**
   - exam chips and the marks;
   - prompt with KaTeX;
   - options;
   - after an answer, the named mistake and its "why", solution steps, and "Try a similar question".

## 7. Icons and illustration

- One custom SVG pictogram set: 2 px stroke, rounded joins. No emoji in the UI.
- The landing page uses a three.js "PCMB universe" (orbits, a molecule, a graph surface, a double helix). It
  is lazy-loaded, decorative only, and falls back to a static gradient.

## 8. Decisions for the owner

1. Approve the dark-first look and the four subject hues (or name colours you prefer).
2. Approve the "ring = progress towards 100" signature.
3. Approve the bottom-tab layout on phones (Home · Learn · Practice · Exam · Me).
