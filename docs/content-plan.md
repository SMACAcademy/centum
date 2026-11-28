# Centum content plan: Physics (Phase 0)

The evidence behind this plan is in `docs/research/`. Every fact in those files names its official source,
URL and the date it was checked (2026-11-27):

- [cbse-physics.md](research/cbse-physics.md)
- [jee-physics.md](research/jee-physics.md)
- [neet-physics.md](research/neet-physics.md)
- [other-exams.md](research/other-exams.md)

Chapter titles are in [syllabus/physics-chapters.md](syllabus/physics-chapters.md). House rules are in
[house-rules-physics.md](house-rules-physics.md).

## 1. Status of the sources (re-check at the start of every phase)

| Exam | Documents used | 2027 status | Re-check |
|---|---|---|---|
| CBSE 2026-27 (042) | 2026-27 curriculum, 2026-27 sample paper and marking scheme, 2026 board marking scheme | current; the paper design is unchanged for 2026-27 (notice of 21 Sep 2026) | Class XII theory exam **16 Feb 2027** |
| JEE Main 2027 | 2027 information bulletin (24 Oct 2026) | current | sessions 20–28 Jan and 2–7 Apr 2027 |
| JEE Advanced | 2026 brochure and syllabus; 2027 date, organiser (IIT Delhi) and eligibility | **2027 brochure not out** | when jeeadv.ac.in publishes |
| NEET-UG | 2026 bulletin; NMC 2026 syllabus (same as 2025) | **2027 bulletin not out**; a switch to CBT is reported in the news, not official | when NTA publishes |
| Other exams | mostly 2026 brochures; MHT-CET and KCET 2027 | partial | each January |

**Rules for using these sources:**
- A fact marked *secondary, unverified* in the research is never used as an answer.
- Secondary facts may only steer priorities (for example, weightage).

## 2. Exam profiles Centum supports

Every mock pattern is described as data (a blueprint plus a marking rule). The **custom test** must support
everything below so that other exams can be configured without new code.

### 2.1 Dedicated mock patterns

| Profile | Physics share | Question types | Marking | Time |
|---|---|---|---|---|
| **CBSE XII theory** | 70 marks, 33 questions | A: 12 MCQ + 4 assertion–reason (1 mark each) · B: 5 × 2 · C: 7 × 3 · D: 2 case studies × 4 (4 one-mark parts) · E: 3 × 5 | internal choice in 2 of B, 1 of C, all of E; ½-mark steps; no calculator | 3 h |
| **CBSE XI theory** | same design as XII (set by the school) | as above | as above | 3 h |
| **JEE Main** | 25 questions: 20 MCQ + 5 numerical (all compulsory) | MCQ, integer numerical | +4 / −1 / 0 for both kinds | 3 h for the full PCM paper; Centum sectional: 60 min |
| **JEE Advanced** (2026 layout; check 2027) | 16 questions per paper, 2 papers | single correct (+3/−1), multiple correct with partial marks (+4; +3/+2/+1 for a correct subset; −1 for any wrong option), numerical to 2 decimals (+4/0), List-I/List-II matching (+4/−1), paragraph numerical (+2/0) | **the per-year marking table is data, never hard-coded** | 3 h per paper |
| **NEET-UG** | 45 questions | single-correct MCQ; styles include statement I/II, multi-statement, match-the-column, graph-based | +4 / −1 / 0 | 180 questions in 180 min overall; Centum sectional: 45 min |
| **CUET-UG Physics** | 50 questions, Class 12 only | MCQ | +5 / −1 | 60 min |
| **COMEDK UGET** | 60 Physics questions, about ⅓ Class 11 and ⅔ Class 12 | MCQ | +1, no negative marking | not stated in the official documents |
| **IAT (IISER)** | 15 Physics questions | MCQ | +4 / −1 | 180 min for PCMB |
| **NEST** | 20 Physics questions | MCQ | +3 / −1; best 3 of 4 sections count | 3 h total |
| **KCET** (optional) | 60 questions | MCQ | +1, no negative marking | 80 min per paper (OMR) |

### 2.2 Served by the custom test

BITSAT, MHT-CET, WBJEE, AP/TS EAPCET and KEAM. Reasons are in `research/other-exams.md`. To serve them, the
custom test needs:

- per-section timers that lock the section;
- fractional negative marks;
- 5-option MCQs;
- multiple-correct questions with partial credit;
- Class 11/12 weighting and chapter lists;
- "best N of M sections" scoring.

### 2.3 Tamil Nadu note

TNEA has **no entrance exam**. Its rank uses Class 12 board marks (Maths /100 + Physics /50 + Chemistry /50),
with CBSE marks normalised. For Tamil Nadu students, board-paper readiness is the priority, so the home screen
and readiness meter should say so for anyone whose target profile is "Board + TNEA".

## 3. Scope matrix: Physics chapters × exams

**Legend:**
- ● fully in scope
- ◐ partly in scope (see notes)
- ○ not in the syllabus
- **CBSE marks** are shared across the group of chapters shown in brackets.

### 3.1 Class 11

| Ch | Chapter | CBSE XI (marks group) | JEE Main | JEE Adv | NEET | Depth limits and notes |
|---|---|---|---|---|---|---|
| 1 | Units and Measurement | ● (Ch 1–4: 23) | ● +errors, least count | ● | ● | Errors and least count only partly in NCERT: add an **Entrance extra** concept on errors and instruments |
| 2 | Motion in a Straight Line | ● | ● | ● | ● | CBSE "frame of reference" and "calculus for motion" have no NCERT section: write original lessons. Relative velocity is in neither CBSE nor NCERT; it is an **Entrance extra** (JEE) |
| 3 | Motion in a Plane | ● | ● | ● | ● | CBSE places the scalar and vector products here (NCERT has them in Ch 5 and 6). 2D relative velocity is an **Entrance extra** |
| 4 | Laws of Motion | ● | ● | ● +pseudo forces | ● | Pseudo forces are a **JEE Adv extra** |
| 5 | Work, Energy and Power | ● (Ch 5–7: 17) | ● | ● | ● | "Motion in a vertical circle" is in CBSE, JEE and NEET but only in one NCERT example: write a full original concept |
| 6 | Systems of Particles and Rotational Motion | ● | ● | ● +rolling | ● | CBSE: moment-of-inertia values **without derivation**. Parallel and perpendicular axes theorems (JEE, NEET) and rolling (JEE Adv) are **Entrance extras** |
| 7 | Gravitation | ● | ● | ● +geostationary | ● | Cavendish (7.4) is NCERT only, low priority |
| 8 | Mechanical Properties of Solids | ● (Ch 8–12: 20) | ● | ● | ● | Shear modulus and applications are **qualitative only** (CBSE) |
| 9 | Mechanical Properties of Fluids | ● | ● | ● | ● | "Critical velocity" (CBSE) has no NCERT section: write an original concept |
| 10 | Thermal Properties of Matter | ● | ● | ● +Kirchhoff radiation | ● | Blackbody, Wien and Stefan are **qualitative** (CBSE). Newton's law of cooling (10.10) is NCERT only for theory, but CBSE practicals use cooling curves |
| 11 | Thermodynamics | ● | ● | ● | ● | Carnot engine, isochoric/isobaric processes and heat engines are NCERT only (not CBSE theory) but appear in JEE: tag **Entrance** |
| 12 | Kinetic Theory | ● | ● | ◐ (Cv, Cp, ideal gas) | ● | Equipartition is **statement only** (CBSE). Specific heat of solids is NCERT only |
| 13 | Oscillations | ● (Ch 13–14: 10) | ● | ● +angular, damped, forced | ● | Simple-pendulum **derivation required** (CBSE). Damped and forced oscillations are a **JEE Adv extra** |
| 14 | Waves | ● | ● | ● +Doppler | ● | The Doppler effect is not in NCERT; it is a **JEE Adv extra** (also BITSAT and WBJEE) |

### 3.2 Class 12

| Ch | Chapter | CBSE XII (marks group) | JEE Main | JEE Adv | NEET | Depth limits and notes |
|---|---|---|---|---|---|---|
| 1 | Electric Charges and Fields | ● (Ch 1–3: 16) | ● | ● | ● | Gauss's theorem is **statement plus the three applications** (CBSE) |
| 2 | Electrostatic Potential and Capacitance | ● | ● | ● | ● | Energy stored in a capacitor is **formula only, no derivation** (CBSE) |
| 3 | Current Electricity | ● | ● +metre bridge | ● +RC | ● +metre bridge | The metre bridge is a practical, not an NCERT section; RC circuits are a **JEE Adv extra** |
| 4 | Moving Charges and Magnetism | ● (Ch 4–7: 17) | ● | ● | ● | The straight solenoid is **qualitative** (CBSE). Charge motion in B (4.3) is NCERT only for CBSE but core for JEE and NEET: tag **Entrance** |
| 5 | Magnetism and Matter | ● | ● | ○ (mostly) | ● | The bar-magnet items are **qualitative** (CBSE). Gauss's law for magnetism (5.3) is not named but **the sample paper asks it**, so it is in scope. H and susceptibility (5.4) are NCERT only |
| 6 | Electromagnetic Induction | ● | ● +eddy currents | ● +LR | ● +eddy currents | Motional emf (6.6) is not named by CBSE but sits in the reprint under "induced emf"; **taught as CBSE** (examiner ruling, docs/plans/rulings-2-phy12-06.md R2-01). Eddy currents are an **Entrance extra**. CBSE places the AC generator in Ch 7 |
| 7 | Alternating Current | ● | ● | ● +LC | ● | LCR is **phasors only** (CBSE). LC oscillations are a **JEE Adv extra** |
| 8 | Electromagnetic Waves | ● (Ch 8–10: 18) | ● | ● | ● | Displacement current: **basic idea**. Transverse nature: **qualitative** |
| 9 | Ray Optics and Optical Instruments | ● | ● | ● (instruments not listed) | ● | Cartesian sign convention, always stated |
| 10 | Wave Optics | ● | ● +Brewster | ● | ● +Brewster | **Polarisation (10.7) is not in CBSE** but is in JEE and NEET: tag **Entrance**. YDSE: **final expression only** (CBSE). Central maximum: **qualitative** |
| 11 | Dual Nature of Radiation and Matter | ● (Ch 11–13: 12) | ● | ● | ● | Davisson–Germer appears in neither CBSE nor NCERT |
| 12 | Atoms | ● | ● | ● +X-rays, Moseley | ● | Line spectra are **qualitative** (CBSE). De Broglie's explanation (12.6) is **in scope** (the sample paper asks it) |
| 13 | Nuclei | ● | ● | ● +decay law | ● | Radioactivity (13.6) is NCERT only for CBSE. Quantitative decay is a **JEE Adv extra** |
| 14 | Semiconductor Electronics | ● (7) | ● +Zener, LED, photodiode, solar cell, logic gates | ○ | ● +same as JEE Main | Energy bands are **qualitative** (CBSE). The device topics are **Entrance extras**: not in NCERT but in JEE Main, NEET, BITSAT and WBJEE |

### 3.3 How the matrix becomes data

- Each concept carries an `exams` list and a `depth` tag. Depth tags:
  - `full`
  - `qualitative`
  - `statement-only`
  - `formula-only`
  - `derivation-required`
  - `phasors-only`
- Each concept also carries `ncertSection` (or `none`).
- **Entrance extras** are original concepts with no NCERT section. They are tagged
  `exams: ['jee-main', …]` and shown with an **Entrance** chip. They never appear in CBSE levels or CBSE mocks.
- **NCERT-only** sections (Carnot engine, Polarisation, Radioactivity and so on) are still taught, because
  students meet them in the book. They carry the exams that test them and a "not in the CBSE 2026-27 theory
  syllabus" note.
- A coverage test fails if any CBSE content line in `research/cbse-physics.md` §2.1 and §3.1 lacks a concept.

## 4. Exam form and marking (from the CBSE marking schemes)

- Numericals earn ½-mark steps: **formula ½, substitution ½, result with unit ½–1**.
- Explain-type answers earn marks per point. "Write two …" means exactly two points.
- Derivations earn ½–1 per logical step, with a labelled figure.
- Graphs and ray diagrams carry explicit marks, for example 1–1½ for a ray diagram.
- Alternative correct methods are accepted. An error is penalised only once.
- No calculators are allowed, so CBSE-tagged generators choose numbers that work out by hand. Entrance-tagged
  generators may need a calculator (JEE Advanced has an on-screen basic calculator) and say so.
- These rules drive the written-answer trainer, the derivation trainer and the self-marking schemes.

## 5. Weightage (priority only; secondary data)

There is no official chapter weightage for JEE or NEET.

**CBSE** (official, by unit group):
- XI: Mechanics I (Ch 1–4) 23 > Bulk matter and thermal (Ch 8–12) 20 > Mechanics II (Ch 5–7) 17 >
  Oscillations and waves 10.
- XII: Optics with EM waves 18 > Magnetism, EMI and AC 17 > Electrostatics and current 16 > Modern physics
  12 > Semiconductors 7.

**JEE Main 2026 tallies** (secondary): Thermal, Optics, Modern Physics, Current Electricity, Rotation and
Electrostatics are heavy. Semiconductors come up about once per shift.

**NEET** (secondary): about 22–23 questions each from Class 11 and Class 12, with 1–4 per chapter.

## 6. Order of work

- **Phase 1 model chapter:** one chapter built end to end, chosen by the owner's class priority (open
  decision 1). A lab model for it already exists in the Lumen build:
  - Class 11 first: **XI-3 Motion in a Plane**. Vectors, projectiles and circular motion; the Lumen
    projectile lab exists.
  - Class 12 first: **XII-3 Current Electricity**. Numerical-heavy and high-weight in every exam; it pairs
    with the circuit lab work.
- **Phase 2:** batches of 3 chapters, in book order within each unit group (later chapters build on earlier
  ones), highest unit-group weight first within the chosen class, then the other class.
- **Entrance extras** for a chapter are written in the same batch as the chapter.

## 7. Open items to re-verify

1. JEE Advanced 2027 brochure: question types, partial marking, syllabus, the 75% rule.
2. NEET-UG 2027 bulletin: mode (pen and paper or computer-based), question count, syllabus.
3. TS EAPCET: the official site was blocked by the local antivirus as "phishing", so all its data is
   secondary. Re-check from another network or ask the owner.
4. The CBSE rule on deducting marks for a missing unit: not found. Until then, the app always requires units.
5. The NCERT lab manuals for the practical list (A1–B8): not yet read.

## 8. Decisions for the owner

1. **Which class first:** Class 11 or Class 12. The Class XII Physics board exam is on 16 Feb 2027, 81 days
   away.
2. **Which entrance profiles** to show at launch. Proposed: JEE Main, JEE Advanced and NEET now; CUET, COMEDK,
   IAT and NEST in Phase 3.
3. **Licence** (ADR 0005).
4. **Design approval** (design/design-spec.md §8).
