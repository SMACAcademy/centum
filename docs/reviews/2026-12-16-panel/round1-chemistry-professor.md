# Round 1: chemistry professor

Extra evidence, captured from the live Lumen chemistry worlds into `scratchpad\chemprof\`: `lumen-chem-sn2-step1.png`, `lumen-chem-sn2-mid.png`, `lumen-chem-vsepr-step1.png`, `lumen-chem-titration-step1.png`, `lumen-chem-halo-lab.png`.

## 1. Verdict
Physics today is accurate and exam-honest, but it is told in words. The derivation storyboard (`centum-09g`) says "diagram" and then draws nothing.
For Chemistry that habit is fatal: a mechanism, an isomer or the structure of XeF₄ cannot be described in sentences and then marked.
What hurts most: **the platform cannot draw a structure.** `lab-render/src/shared` holds only `draw.ts` and `plane.ts`, and the schema allows 5 question kinds (`content-schema/src/schema.ts:152`).

## 2. What Centum does better, and must keep
- **KaTeX with mhchem is already loaded** (`apps/web/src/ui/rich/Math.tsx:2`). `\ce{}` equations, state symbols and conditions over arrows come free. The other two apps use only Unicode.
- **Feedback that names the misconception** (`centum-11b`). Chemistry is full of classic ones, such as "took the 3° halide as SN2" and "counted a lone pair as a bond pair".
- **Units and significant figures** (`centum-12b`), which physical chemistry needs (mol L⁻¹, kJ mol⁻¹).
- **Marks tags, and self-marking against marking points** (`centum-15b`).
- **Machine-checked numbers.** Extend this to structures: check valence and atom balance.
- **Card kinds `exception` and `mnemonic`** already exist (`schema.ts:191`).

## 3. Gaps, ranked by cost to the learner

**1. No structure or mechanism drawing (L).**
- *Evidence:* 52 storyboards with 240 steps and 0 drawings. The spec itself promises "electron-pushing arrows with stable atom ids".
- *Change:* port Lumen's `simulation-renderer/src/shared/molecule.ts` into `lab-render/shared`. It already draws skeletal and condensed structures, implicit H, wedge and dash, and curly arrows from a lone pair or bond.
- Each storyboard step then gets a drawn scene:
  - stable atom ids;
  - curly arrows;
  - dotted partial bonds with δ±;
  - square brackets and ‡ on transition states;
  - the bond made or broken highlighted in colour plus dash.
- Prove it on the 52 Physics storyboards first: draw the dipole, P and the field arrows on every step.

**2. The question kinds NEET and JEE chemistry use are missing (M–L).**
- *Evidence:* 5 kinds are built, out of 21 in the spec (§6.4). NEET chemistry leans on statement-count and List-I/List-II items, JEE Advanced on multiple-correct.
- *Change, in this order:*
  - statement-count;
  - match-list;
  - **structure options**: four drawn molecules;
  - **reaction-sequence blanks**: `\ce{A ->[KCN] B ->[H3O+] C}`, filled from chips;
  - **balancing**: steppers under each species, with a live atom tally;
  - multiple-correct, with JEE partial marking.

**3. Questions have no pictures (M).**
- *Evidence:* 1 of 426 hand-written questions has a figure. In organic chemistry, about half the stems need a structure.
- *Change:*
  - a `{{mol:…}}` rich-text token that renders an inline SVG, with the IUPAC name as its accessible name;
  - a content test that fails any organic item naming a compound without a structure.

**4. Cards are prose (M).**
- *Evidence:* `centum-10b`.
- *Change:* a **reaction card**:
  - front: the drawn reactant, the reagent over the arrow, and a boxed blank for the product;
  - back: the product, the conditions, the name of the reaction, and "Exception:".
- Card modes: QuantMaster's Recall, Recognise and Weak (`quantmaster-07b`), plus **Reverse**: given the product, name the reagent.

**5. No memory structure for named reactions and exceptions (M).**
- *Evidence:* the quick-sheet "Traps" section is 12 lines of text (`centum-07`).
- *Change:* two screens per wing.
  - A **conversion map**: functional groups as nodes and reagents as edges. Tapping an edge opens its card, and every edge enters spaced repetition.
  - An **exceptions ledger**: the IE of N > O, the Ga radius, Be and Mg giving no flame colour, and so on. Each has a one-line reason and a drill.

**6. Lessons are too long (M).**
- *Evidence:* 68 Next taps and about 4,900 words in chapter 1, at 131–139 characters per line.
- *Why it matters:* the p- and d-blocks taught as 60 linear screens become a text dump nobody revises.
- *Change:*
  - one scrolling page per concept, at most about 400 words;
  - lines of at most 70 characters;
  - a check on every page;
  - property data in grids, not prose.

**7. No periodic table (M).**
- *Change:* an SVG grid of all 118 elements with a trend overlay: radius, IE, EN or electron gain enthalpy.
  - Show each value as colour plus a bar height.
  - Flag the anomalies, each opening its reason.
  - Reuse it in lessons, cards and "arrange in order" questions, revealed after the learner answers.

**8. No 3D shapes (M).**
- *Evidence:* Lumen's VSEPR model spins on a plain canvas projection with no three.js, and shows its angle arcs (`lumen-chem-vsepr-step1`). It is light enough for low-end phones.
- *Change:* port it for VSEPR, chirality, cis/trans and fac/mer isomers, and unit cells.
  - Arrow keys rotate it.
  - With reduced motion: three still views plus a wedge-and-dash drawing.

**9. Graphs are rare and static (M).**
- *Evidence:* 5 curves in the whole subject (`centum-18`).
- *Change:* generated read-the-value and pick-the-sketch questions. Topics: titration curves with the indicator band, concentration against time, ln k against 1/T, Raoult plots, Ellingham lines.
  - Hide each curve until the learner has predicted it. Lumen shows the whole titration curve before the tap opens (`lumen-chem-titration-step1`).

**10. A diagram mark with no model diagram (S–M).**
- *Evidence:* `centum-15b`: "(b) Diagram… 1 mark", with nothing to compare against.
- *Change:* every diagram or structure marking point reveals the drawn model.

**11. Lab layout (M).**
- *Evidence:* 18 sliders on a page 4,404 px tall, with the drawing in a corner (`centum-08c`). Lumen turns categories into sliders: the halogen is a 0–3 slider (`lumen-chem-halo-lab`).
- *Change:*
  - one mode per screen;
  - at most 4 controls;
  - **chips for categorical choices** (substrate, reagent, solvent);
  - the drawing at least 60% of the width.

**12. A book is named in the app (S).**
- *Evidence:* "Quantisation (NCERT only)" on the quick sheet, in a concept title (`centum-06`) and in a lab readout (`centum-08c`). There are 114 "NCERT" strings in `content/src`, which breaks the fixed constraint.
- *Change:* a neutral "board textbook line" label. This matters more for NEET chemistry, which leans on textbook statements.

## 4. Where we are overdoing it
- **A 13-level ladder for every chapter.** For inorganic chemistry, Easy, Guided, Medium and Complex mean nothing. Use Recall → Apply → Exam form → Checkpoint.
- **Locking the lesson until the lab is passed** (5 observations, predictions and challenges first). Make the lab optional.
- **Derivation trainers.** Chemistry has few derivations. Spend that effort on mechanisms.
- **160 standalone "In the exam" screens.** Fold each into its step.
- **About 20 lab readouts.** Show 3.

## 5. Borrow, and do not borrow
**From Lumen.**
- Borrow:
  - `molecule.ts` with its curly arrows (5 renderers use it);
  - the VSEPR projection;
  - the titration model with its indicator band;
  - predict steps;
  - sort and match steps.
- Do not borrow:
  - its chemistry text, which names the book (`haloalkanes.ts`);
  - molecules about 120 px wide in a 700 px canvas, with 11–12 px labels (`lumen-chem-sn2-mid`);
  - transition states without brackets;
  - contrast as low as 1.66;
  - the deg/rad toggle on chemistry pages;
  - curves shown before the prediction.

**From QuantMaster.**
- Borrow:
  - the card back: WHERE, WHY IT WORKS, Common mistake;
  - the card modes;
  - ordering with ↑↓ for mechanism steps (`quantmaster-09`);
  - mocks;
  - "Needs attention".
- Do not borrow its plain serif formulas. Keep mhchem.

## 6. Non-negotiables
1. **No Chemistry chapter ships before the structure engine.** It needs:
   - skeletal drawing with wedge and dash;
   - curly-arrow mechanism scenes;
   - drawn structures in question stems, options, cards and model answers;
   - machine checks on valence, as numbers are checked today.
2. **The memorisation layer and the NEET and JEE question forms come first, not later.** That means:
   - reaction cards in spaced repetition;
   - the conversion map;
   - the exceptions ledger;
   - statement-count, match-list, structure-option and reaction-sequence questions.
