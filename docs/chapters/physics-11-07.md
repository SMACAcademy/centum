# Chapter map: Physics Class XI, chapter 7, Gravitation (`phy11-07`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 7 and the research notes (cbse-physics §2.1 row 7):
- the CBSE 2026-27 lines are Kepler's laws of planetary motion; the universal law of gravitation; the acceleration due to
  gravity and its variation with altitude and depth; gravitational potential energy and gravitational potential; escape
  speed; the orbital velocity of a satellite; the energy of an orbiting satellite;
- the reprint's body has sections 7.1 to 7.10 (Kepler's laws, the universal law, the gravitational constant, g at, below
  and above the surface, potential energy, escape speed, satellites, the energy of a satellite). Its worked examples and
  exercises are not used or twinned number for number;
- **the measurement of G** (7.4) is not a CBSE line. It is low priority: one short paragraph, joined to weighing the
  Earth in `gravitational-constant`, which the board does ask;
- **geostationary satellites** are in neither the CBSE lines nor the reprint. Only JEE Advanced names them, so the
  `synchronous` generator and hw 35 are tagged `jee-adv` alone. They are taught in one paragraph of `satellites`, marked
  as JEE Advanced;
- **the change of g with latitude** is named by no exam. It gets two sentences in `g-surface` and no question; the
  lab mode `latitude` says that it is an extra in no syllabus; every question on g says that the rotation of the Earth is
  ignored;
- every board item carries `cbse11` (Class XI). The four entrance-form generators (`density-g`, `depth-height`,
  `rise-height`, `synchronous`) and hw 35 and 36 carry no cbse11 and sit only in the optional Entrance form level.

Choices the chapter makes:
- **Twelve concepts.** The pack rules allow at most 12. The shell results have their own concept because g at a depth and
  “distance from the centre” rest on them; field and potential share `potential-field`; weightlessness and the
  geostationary orbit join `satellites`.
- **From the centre or from the surface.** Every item says which. Heights h and depths d are from the surface, r is from
  the centre.
- **Zero of energy.** Every item with a potential energy or a potential prints “Take the potential energy as zero at
  infinity.” (or the same for the potential), and signed answers say “Give the answer with its sign.”
- **g or GM.** With G, M and R of `@centum/facts`, GM/R² is 9.77 m/s², not 9.8. An item about the Earth prints g and R
  only (so GM = gR²); an item about other bodies prints G and its own data. No item prints both, so an answer never
  depends on the choice. The Earth's mass is used only as the result of a lesson example.
- **Constants.** `@centum/facts` gains `G`, `M_earth` and `R_earth`; g stays `fact('g')`.
- **By hand (XI-3 Ruling 3).** Heights give a tidy (R + h)/R; ratios of orbits are perfect squares; 2gR and gR²/r are
  perfect squares, so roots are whole. Only `synchronous` needs a cube root; it says “A calculator may be used.”
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake on every branch; value tables are
  filtered so that no named mistake lands within 1.5% of the answer.
- **Verification.** `verify` finds the answer another way than the closed formula: a shell's pull by adding rings, g
  inside the Earth by adding shells, work and potential by adding small steps against the pull, orbits by stepping them
  through time.
- **No given-away answers.** No number set of a lesson example, a check or a card is a case that a generator can draw or
  that a hand-written question sets. Nor is any generator case one of the labs' opening cases: a height of 1600 km with
  8.5 km/s; an orbit with a = 25 600 km and e = 0.6 (distance ratio 4); a height and a depth of 3200 km; latitude 30°;
  the Earth and the Moon at 384 000 km; 60 kg in a lift at 2 m/s² and in a station at 400 km; 400 kg at a height R,
  moved to 4R; g at 1, 2, 3 and 4 radii from the centre (the lab's experiment). (A height of 3200 km
  stays in the tables of energy and potential, which the distance mode does not show.)
- **Storyboard marks** equal the exam note's and the long answer's (or the steps in order), 3 each: `sb-areas` (hw 3),
  `sb-g-depth` (hw 16), `sb-pe` (hw 18), `sb-escape` (hw 23), `sb-orbit` (hw 26).

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode |
|---|---|---|---|---|---|---|---|
| `kepler` | Kepler’s laws | `phy11-06:angular-momentum`, `phy11-03:circular-motion` | all | full | 7.2 | 1–3 | `phy11-07.lab.orbits` mode `kepler` |
| `universal-law` | The universal law of gravitation; superposition | `phy11-04:third-law`, `phy11-03:analytical-addition` | all | full | 7.3 | 1–3 | `phy11-07.lab.gravity` mode `field` |
| `shell-results` | Shells and spheres | `universal-law` | all | formula-only | 7.3 | 1–2 | — |
| `gravitational-constant` | G, and weighing the Earth | `universal-law`, `shell-results` | all | full | 7.4, 7.5 | 2–3 | — |
| `g-surface` | Acceleration due to gravity at the surface | `gravitational-constant`, `phy11-02:free-fall` | all | full | 7.5 | 1–2 | — (mode `latitude` is reached from the lab: no syllabus names it) |
| `g-height` | g above the surface | `g-surface` | all | full | 7.6 | 2–3 | `phy11-07.lab.gravity` mode `distance` |
| `g-depth` | g below the surface | `g-height`, `shell-results` | all | full | 7.6 | 1–3 | `phy11-07.lab.gravity` mode `distance` |
| `gravitational-pe` | Gravitational potential energy | `universal-law`, `g-surface`, `phy11-05:potential-energy`, `phy11-05:variable-force` | all | full | 7.7 | 2–3 | `phy11-07.lab.gravity` mode `energy` |
| `potential-field` | Gravitational potential and field | `gravitational-pe` | all | full | 7.7 | 1–3 | `phy11-07.lab.gravity` mode `field` |
| `escape-speed` | Escape speed | `gravitational-pe`, `phy11-05:energy-conservation` | all | full | 7.8 | 2–3 | `phy11-07.lab.orbits` mode `launch` |
| `satellites` | Satellites: orbital speed and period | `kepler`, `g-height`, `phy11-04:circular-dynamics` | all (geostationary: jee-adv) | full | 7.9 (geostationary: not in the reprint) | 1–3 | `phy11-07.lab.orbits` mode `launch` (mode `weightless` of `phy11-07.lab.gravity` for the floating crew) |
| `satellite-energy` | Energy of an orbiting satellite | `satellites`, `gravitational-pe`, `phy11-05:kinetic-energy` | all | full | 7.10 | 2–3 | `phy11-07.lab.gravity` mode `energy` |

## Misconceptions

Each concept lists its own in `concepts.ts`; every wrong option and numeric error points to one of them. The ones the
chapter works hardest on: the height used as the distance from the centre; the inverse square forgotten; the heavier body
pulling harder; the short rule 1 − 2h/R used far up or for a depth; the pull of a shell on what is inside it; mgh at every
height; the minus sign of U and V dropped or misread; zero field taken as zero potential; the orbital speed used as the
escape speed; a higher satellite taken as faster; no gravity in orbit.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $T^2 \propto a^3$, $\Delta A/\Delta t = L/2m$ | a semi-major axis | same centre | the pull has no torque |
| $F = Gm_1m_2/r^2$ | N | particles, uniform spheres | inverse square |
| $M = gR^2/G$ | kg | rotation ignored | weight = pull |
| $g = GM/R^2 = \tfrac{4}{3}\pi G\rho R$ | m/s² | uniform sphere | m cancels |
| $g(h) = g/(1 + h/R)^2 \approx g(1 - 2h/R)$ | h from the surface | second form: h much smaller than R | distance R + h |
| $g(d) = g(1 - d/R)$ | d from the surface | uniform Earth | only the inner sphere pulls |
| $U = -GMm/r$, $\Delta U = mgh/(1 + h/R)$ | J | zero at infinity, r ≥ R | work against 1/r² |
| $V = -GM/r$, $W = m(V_2 - V_1)$ | J/kg | zero at infinity | energy of a unit mass |
| $v_e = \sqrt{2GM/R} = \sqrt{2gR}$ | m/s | no air | total energy zero |
| $v = \sqrt{GM/r}$, $T^2 = 4\pi^2r^3/GM$ | r = R + h | circular orbit | pull = centripetal force |
| $E = -GMm/2r = -K = U/2$ | J | circular orbit | mv² = GMm/r |

## Derivations the board expects

1. **The law of areas from the conservation of angular momentum** (3 marks; storyboard `sb-areas`, hw 3).
2. **The mass and mean density of a planet from g and R** (3 marks; hw 10).
3. **g at a height, and its form for small heights** (3 marks; hw 15).
4. **g at a depth** in order (3 marks; `sb-g-depth`, hw 16).
5. **U = −GMm/r** (3 marks; `sb-pe`, hw 18).
6. **The escape speed** (3 marks; `sb-escape`, hw 23).
7. **The speed and the period of a satellite** (3 marks; `sb-orbit`, hw 26).

## Diagrams to draw and label

- An elliptical orbit with the Sun at a focus and two equal areas.
- The Earth with the inner sphere of radius R − d and the outer shell.
- g against r: a straight line up to r = R, then 1/r².
- K, U and E of a satellite against r.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Period from the size of an orbit; speeds at the two ends of an ellipse; what stays constant | numeric / mcq / ar / long / integer / multi | foundation to entrance |
| Two lead spheres; masses and distance changed; two pulls at right angles; one sphere missing from a square | numeric / mcq / ar | foundation / practice |
| A sphere inside a shell; the force from the centre outwards; no shield | numeric / mcq / ar | practice / board |
| The mass of a planet from g and R; what G depends on | numeric / mcq / long | foundation to board |
| g on another planet from mass or density; a small change of radius | numeric / mcq / ar | foundation to entrance |
| g or weight at a height or depth; percentage loss; height for a given g; same g above and below | numeric / mcq / ar / long / order | foundation to entrance |
| Work to raise a body; energy of three spheres; the minus sign | numeric / mcq / ar / long | foundation to complex |
| Potential at a height and between two spheres; point of zero field; work from the potential | numeric / mcq / ar | foundation to complex |
| Escape speed from g and R or by ratio; speed left over; greatest height; a fall from far away | numeric / mcq / ar / long | foundation to entrance |
| Orbital speed and period; two satellites; a planet weighed by its moon; synchronous and geostationary orbits; a loose bolt; floating crews | numeric / mcq / ar / long / match | foundation to entrance |
| K, U and E of a satellite; energy to change orbit | numeric / mcq / statements | foundation to complex |
| Case study: a survey satellite (speed, g, total energy) | mcq (case) | board |

## Labs

The labs are in `content/src/phy11-07/lab.ts`: `phy11-07.lab.orbits` (modes `launch`, `kepler`) and
`phy11-07.lab.gravity` (modes `distance`, `latitude`, `field`, `weightless`, `energy`). The concept table above names the
mode for each lesson. The Discover level opens `phy11-07.lab.orbits`.
