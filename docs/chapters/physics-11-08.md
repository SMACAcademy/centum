# Chapter map: Physics Class XI, chapter 8, Mechanical Properties of Solids (`phy11-08`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 8 and the research notes (cbse-physics §2.1 row 8):
- the CBSE 2026-27 lines are elasticity; the stress–strain relationship; Hooke's law; Young's modulus; bulk modulus; the
  shear modulus of rigidity (qualitative idea only); Poisson's ratio; elastic energy; applications of elastic behaviour
  (qualitative idea only);
- the reprint's body has sections 8.1 to 8.6 (stress and strain, Hooke's law, the stress–strain curve, the elastic moduli
  with Poisson's ratio and the energy of a wire, applications). Its worked examples and exercises are not used or twinned
  number for number;
- **the shear modulus is qualitative for CBSE.** The numerical `shear-shift` and hw 35 carry the three entrance tags and no
  cbse11; the lesson's worked example is headed as an entrance form;
- **Poisson's ratio, the elastic energy of a wire and the applications** are named by CBSE and by no entrance syllabus in
  the research notes. These three concepts and all their items carry `cbse11` alone, so they have no assertion–reason or
  Phase B items;
- three more forms are set only by the entrance papers: the length of a cord without a load (`natural-length`), a wire
  stretched by its own weight (`own-weight`) and a wire in an accelerating lift (`lift-wire`). With `shear-shift`, hw 34
  (a wire that sags) and hw 35 they sit only in the optional Entrance form level.

Choices the chapter makes:
- **Eleven concepts.** Stress and strain are two concepts because their slips differ (areas and tensions; units and the
  factor 3). Compressibility stays with the bulk modulus.
- **Moduli are in the questions.** Every item prints the modulus, density or ratio it needs; nothing is added to
  `@centum/facts` except the use of `fact('g')`. Named materials agree with the labs' table: steel Y = 200 GPa, B = 160 GPa,
  σ = 0.29; copper 110, 140, 0.34; aluminium Y = 70 GPa, B = 72 GPa; water B = 2.2 GPa. Brass (Y = 90 GPa, σ = 0.35),
  glycerine and oil are not in the labs.
- **Conventions in every item:** diameter or area is given, never “thickness” alone; “Ignore the weight of the wire
  itself.” where it matters; “The stress stays within the proportional limit.”; a change of volume is asked as a
  decrease, and a bulk modulus as a positive number.
- **By hand (XI-3 Ruling 3).** Tables keep values that work by hand with π = 3.14 and g = 9.8 m/s² printed. Only
  `own-weight` says “A calculator may be used.”
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake on every branch; value tables are
  filtered so that no named mistake lands within 1.5% of the answer.
- **Realistic values.** Stresses stay below the yield strength of the named metal and strains below 1.25 × 10⁻³ (rubber
  pads: below 0.08).
- **Verification.** `verify` finds the answer another way than the closed formula: a section cut in thin fibres or rings, a
  hanging wire cut in 1000 pieces, a load shared by halving the interval, energy as the sum of small steps of work.
- **No given-away answers.** No number set, and no ratio, of a lesson example, a check or a card is a case that a generator
  can draw or that a hand-written question sets. Nor is any generator case one of the labs' opening cases: a steel wire
  of 1 mm (80 N and 110 N in the labs); an aluminium wire of 1 mm at 35 MPa; a 10 cm cube of water at 33 MPa or of copper sheared with
  42 kN; copper and steel compared at the same load (20 : 11).
- **Storyboard marks** equal the exam note's and the long answer's (or the steps in order), 3 each: `sb-curve` (hw 11),
  `sb-energy` (hw 10), `sb-beam` (hw 26).

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode |
|---|---|---|---|---|---|---|---|
| `elasticity` | Elastic behaviour | `phy11-04:equilibrium`, `phy11-05:spring` | all | full | 8.1 | 1 | — |
| `stress` | Stress and its kinds | `elasticity`, `phy11-04:equilibrium` | all | full | 8.2 | 1–2 | — |
| `strain` | Strain and its kinds | `stress` | all | full | 8.2 | 1–3 | — |
| `hookes-law` | Hooke's law and the modulus of elasticity | `strain`, `phy11-05:spring` | all | full | 8.3 | 1–2 | `phy11-08.lab.wire` mode `stretch` |
| `stress-strain-curve` | The stress–strain curve | `hookes-law` | all | full | 8.4 | 2–3 | `phy11-08.lab.wire` mode `curves` |
| `youngs-modulus` | Young's modulus | `stress-strain-curve`, `phy11-04:second-law` | all | full | 8.5.1 | 2–3 | `phy11-08.lab.wire` mode `stretch` (mode `compare` of `phy11-08.lab.moduli` sets the materials side by side) |
| `shear-modulus` | Shear modulus (modulus of rigidity) | `strain`, `youngs-modulus` | all (numericals: entrance only) | qualitative | 8.5.2 | 1–2 | `phy11-08.lab.moduli` mode `shear` |
| `bulk-modulus` | Bulk modulus and compressibility | `strain`, `hookes-law` | all | full | 8.5.3 | 2–3 | `phy11-08.lab.moduli` mode `squeeze` |
| `poissons-ratio` | Poisson's ratio | `youngs-modulus` | cbse11 | full | 8.5.4 | 1–2 | `phy11-08.lab.moduli` mode `thinning` |
| `elastic-energy` | Elastic potential energy of a stretched wire | `youngs-modulus`, `phy11-05:spring` | cbse11 | full | 8.5.5 | 2–3 | `phy11-08.lab.wire` mode `stretch` |
| `applications` | Applications of elastic behaviour | `stress-strain-curve`, `youngs-modulus`, `shear-modulus` | cbse11 | qualitative | 8.6 | 2–3 | — |

## Misconceptions

Each concept lists its own in `concepts.ts`; every wrong option and numeric error points to one of them. The ones the
chapter works hardest on: “stretches more” taken as “more elastic”; the diameter used as the radius; the tension of a wire
pulled at both ends taken as 2F; mass used for weight; strain with mixed units; the volume strain taken as the strain of an
edge; a modulus that changes with the load or the size; elastic taken as proportional; the load shared between wires joined
end to end; the end face used for a shearing stress; the minus sign of the bulk modulus read as a negative modulus; the ½
left out of the stored energy.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| stress $= F/A$ | N/m² or Pa | body at rest | restoring force = applied force |
| $\Delta L/L$, $x/L \approx \theta$, $\Delta V/V = 3\,\Delta L/L$ | no unit | small changes; the 3 for equal strains in all directions | change over original size |
| stress = k × strain | k in Pa | up to the proportional limit | experiment |
| $Y = FL/(A\,\Delta L)$ | Pa | solids, proportional limit | stress over strain |
| $T_1/T_2 = Y_1A_1/(Y_2A_2)$ | wires side by side | equal lengths, level bar | equal strains |
| $\Delta L = \rho gL^2/(2Y)$ | entrance | wire that hangs by itself | average stress ½ρgL |
| $G = (F/A)/\theta$ | Pa | solids | resistance to a change of shape |
| $B = -p/(\Delta V/V)$, $k = 1/B$ | Pa, Pa⁻¹ | solids, liquids, gases | ΔV negative for an increase in p |
| $\sigma = (\Delta d/d)/(\Delta L/L)$ | no unit | elastic limit | the two strains are proportional |
| $U = \tfrac{1}{2}F\,\Delta L$, $u = \tfrac{1}{2}$ stress × strain | J, J/m³ | proportional limit | the pull grows from zero |
| $\delta = Wl^3/(4bd^3Y)$ | m | supported at the ends, load at the middle | quoted, not derived |

## Derivations the board expects

1. **The volume strain of a cube from the strain of its edges** (3 marks; hw 7).
2. **The stress–strain curve and its parts** (3 marks; `sb-curve`, hw 11).
3. **The extension of a wire from Young's modulus; why steel is preferred** (3 marks; hw 15).
4. **The bulk modulus, its sign, and compressibility** (3 marks; hw 22).
5. **The energy of a stretched wire** in order (3 marks; `sb-energy`, hw 10).
6. **Why a girder has an I-section** (3 marks; `sb-beam`, hw 26).

## Diagrams to draw and label

- The stress–strain curve of a ductile metal with O, A, B, C, D, E and the permanent set.
- A block under a shearing force: fixed face, shift x, height L, angle θ.
- A ball in a fluid with equal pressure from all sides.
- The section of a girder.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Bent a little and bent sharply; rubber or steel | mcq / ar | foundation / board |
| Stress from a mass and an area, from a pull and a diameter, by ratio; tug-of-war; kinds of stress | numeric / mcq / ar / match | foundation to entrance |
| Strain from two lengths and back; edges and volume; a wire that sags | numeric / mcq / long | foundation to entrance |
| Extension under another load; a cord under two loads; what stays constant | numeric / mcq / ar | foundation to entrance |
| Two lines or two curves in a graph; loaded past the yield point; a safe load | mcq / numeric / ar / long | foundation to board |
| Y from a graph and from a load; extension; ratio of two wires; wires end to end and side by side; own weight; a lift; equal volumes | numeric / mcq / ar / long / integer / multi | foundation to entrance |
| Coil spring; water has no shear modulus; a sheared pad; two cubes | mcq / ar / numeric | foundation to entrance |
| Decrease in volume; B from a percentage; depth for a given compression; compressibility; the minus sign | numeric / mcq / ar / long / statements | foundation to entrance |
| Decrease in diameter; the ratio from measurements; the same for all sizes | numeric / mcq | foundation / practice |
| Energy from pull and extension; per cubic metre; further stretching; steel or copper | numeric / mcq / order | foundation to complex |
| I-section; sag of a beam; mountains | mcq / long | practice / board |
| Case study: a goods hoist (stress, extension, energy) | mcq (case) | board |

## Labs

The labs are in `content/src/phy11-08/lab.ts`: `phy11-08.lab.wire` (modes `stretch`, `curves`) and
`phy11-08.lab.moduli` (modes `squeeze`, `shear`, `thinning`, `compare`). The concept table above names the mode for each
lesson. The Discover level opens `phy11-08.lab.wire`.
