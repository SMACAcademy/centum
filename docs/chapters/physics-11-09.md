# Chapter map: Physics Class XI, chapter 9, Mechanical Properties of Fluids (`phy11-09`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 9 and the research notes (cbse-physics §2.1 row 9):
- the CBSE 2026-27 lines are pressure due to a fluid column; Pascal's law and its applications (hydraulic lift, hydraulic
  brakes); the effect of gravity on fluid pressure; viscosity; Stokes' law; terminal velocity; streamline and turbulent
  flow; critical velocity; Bernoulli's theorem and its simple applications (Torricelli's law, dynamic lift); surface energy
  and surface tension; angle of contact; excess pressure across a curved surface; drops, bubbles and capillary rise;
- the reprint's body has sections 9.2 (pressure), 9.3 (streamline flow), 9.4 (Bernoulli), 9.5 (viscosity) and 9.6 (surface
  tension). Its worked examples and exercises are not used or twinned number for number;
- **critical velocity has no section in the reprint.** `critical-velocity` is an original lesson with the Reynolds number
  (a name the reprint does not use). JEE Advanced does not name it, so its items carry `cbse11`, `jee-main` and `neet`;
- **buoyancy** is named by JEE Advanced alone. The concept, its two generators and hw 8 and 9 carry `jee-adv` only and sit
  in no level but the optional Entrance form. The upthrust that Stokes' law needs is taught again in `stokes-law`;
- **the Venturi tube** is not in the reprint and not in the CBSE line. With the range of a jet, a block on an oil film, a
  drop that divides, the ratio of two bubbles and unequal capillaries it is an entrance form without `cbse11`;
- Poiseuille's equation is left out (JEE Advanced excludes it, CBSE does not name it).

Choices the chapter makes:
- **Twelve concepts.** Bernoulli's principle and its uses are two concepts because their slips differ. The angle of contact
  goes with the capillary rise, and the excess pressure has a concept of its own.
- **Gauge or absolute** is said in every item. The pressure of the atmosphere is `fact('P_atm')` = 1.01 × 10⁵ Pa, new in
  `@centum/facts`, printed in every item that needs it; the labs use the same value.
- **Reynolds number**: Rₑ = ρvd/η with d the inner diameter. The lesson gives “below about 1000 streamline, above about 2000
  turbulent” and mentions the 2300 of engineers; every question prints the critical value it uses. The labs take 1000 for
  the critical velocity, and the lesson says so. No syllabus names the Reynolds number, so every item that uses it defines it.
- **Conventions in every item:** radius or diameter; one surface or two (asked, never given in the prompt); steady flow
  without viscosity; a small hole in a wide tank; laminar flow for Stokes' law. A ball's own Reynolds number stays below
  0.5 in every generated case.
- **Values are in the questions.** Water 1000 kg/m³ and 1.0 × 10⁻³ Pa s; steel 7800, glass 2500, aluminium 2700, brass 8400,
  mercury 13 600 kg/m³. The surface tension of water is printed as 0.072 N/m for drops, and as 0.0735 N/m for capillaries,
  where 2S/(ρg) is then 1.5 × 10⁻⁵ m². Both are within the range of room temperatures (25 °C and 15 °C); the labs have the
  reprint's 0.0727 at 20 °C, and the surface-tension lesson explains the three values.
- **By hand (XI-3 Ruling 3).** Tables keep values that work by hand with π = 3.14 and g = 9.8 m/s² printed; square roots
  come out whole or to one decimal. No item needs a calculator.
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake on every branch; tables are filtered
  so that no named mistake lands within 1.5% of the answer.
- **Verification.** `verify` finds the answer another way than the closed formula: columns added layer by layer, a pressure
  as the sum of small gains of speed, a jet or a falling ball followed in small steps, a bubble blown up shell by shell, a
  drop cut in two halves.
- **No given-away answers.** No number set, and no ratio, of a lesson example, a check or a card is a case that a generator
  can draw or that a hand-written question sets. The headers of the template files list what each table leaves out, the
  labs' defaults, presets, exam examples, predictions and challenges among them. No generator doubles or halves the radius of a ball, a
  bubble or a tube, since the labs' predictions do.
- **Storyboard marks** equal the exam note's and the long answer's (or the steps in order): `sb-depth` 3 (hw 4),
  `sb-bernoulli` 5 (hw 12), `sb-efflux` 3 (hw 15), `sb-terminal` 3 (hw 22), `sb-excess` 3 (hw 29), `sb-capillary` 3 (hw 33).

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode |
|---|---|---|---|---|---|---|---|
| `fluid-pressure` | Pressure in a fluid at rest | `phy11-04:equilibrium`, `phy11-08:stress` | all | full | 9.2, 9.2.2, 9.2.3 | 1–3 | `phy11-09.lab.tank` mode `pressure` |
| `pascals-law` | Pascal's law and hydraulic machines | `fluid-pressure`, `phy11-05:work-constant` | all | full | 9.2.1, 9.2.4 | 1–3 | `phy11-09.lab.flow` mode `lift` |
| `buoyancy` | Buoyancy and floating | `fluid-pressure`, `phy11-04:pseudo-force` | jee-adv | full | none | — | `phy11-09.lab.tank` mode `floating` |
| `continuity` | Streamline flow and the equation of continuity | `phy11-02:instantaneous-velocity` | all | full | 9.3 | 1–2 | `phy11-09.lab.flow` mode `pipe` |
| `bernoulli` | Bernoulli's principle | `continuity`, `fluid-pressure`, `phy11-05:work-energy-theorem` | all | full | 9.4 | 2–5 | `phy11-09.lab.flow` mode `pipe` |
| `bernoulli-uses` | Efflux, the Venturi tube and dynamic lift | `bernoulli`, `continuity`, `phy11-03:projectile` | all (Venturi tube, range: entrance) | full | 9.4.1, 9.4.2 | 1–3 | `phy11-09.lab.flow` mode `efflux` |
| `viscosity` | Viscosity | `phy11-08:shear-modulus`, `phy11-04:friction` | all | full | 9.5 | 1–2 | `phy11-09.lab.flow` mode `shear` |
| `stokes-law` | Stokes' law and terminal velocity | `viscosity`, `fluid-pressure`, `phy11-04:second-law` | all | full | 9.5.1 | 2–3 | `phy11-09.lab.flow` mode `fall` |
| `critical-velocity` | Critical velocity and the Reynolds number | `viscosity`, `continuity` | cbse11, jee-main, neet | full | none | 1–3 | `phy11-09.lab.flow` mode `reynolds` |
| `surface-tension` | Surface energy and surface tension | `phy11-05:potential-energy`, `phy11-04:common-forces` | all | full | 9.6.1, 9.6.2 | 1–2 | `phy11-09.lab.surface` mode `drops` |
| `drops-bubbles` | Excess pressure in drops and bubbles | `surface-tension`, `fluid-pressure` | all | full | 9.6.4 | 1–3 | `phy11-09.lab.surface` mode `drops` |
| `capillary-rise` | Angle of contact and capillary rise | `drops-bubbles`, `fluid-pressure` | all | full | 9.6.3, 9.6.5 | 1–3 | `phy11-09.lab.surface` mode `capillary` |

## Misconceptions

Each concept lists its own in `concepts.ts`; every wrong option and numeric error points to one of them. The ones the
chapter works hardest on: a gauge pressure given as the absolute one; h measured from the bottom; the ratio of diameters
used for areas; a pressure shared out among the wheels of a car; one hole counted for many; a high pressure expected where
the flow is fast; v₂² − v₁² taken as (v₂ − v₁)²; the height of a hole above the base used in Torricelli's law; the diameter
used as the radius in Stokes' law; the radius used in the Reynolds number; one surface counted for a film or a soap bubble;
the larger bubble given the larger pressure; a higher rise expected in a wider tube.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $P = P_0 + \rho gh$ | Pa; h below the free surface | liquid at rest | balance of a column |
| $F_1/A_1 = F_2/A_2$, $A_1x_1 = A_2x_2$ | pistons at one level | enclosed liquid, no friction | Pascal's law; equal volumes |
| $F_B = \rho_l V_{under}\,g$ | JEE Advanced | body in a fluid | pressure larger below |
| $A_1v_1 = A_2v_2$ | m³/s | steady, no compression | conservation of mass |
| $P + \tfrac{1}{2}\rho v^2 + \rho gh$ constant | Pa | steady, no viscosity, no compression | conservation of energy |
| $v = \sqrt{2gh}$; $x = 2\sqrt{hy}$ (entrance) | h below the surface, y above the ground | small hole, wide open tank | Bernoulli; projectile |
| $F = \tfrac{1}{2}\rho(v_1^2 - v_2^2)A$ | N | changes of density ignored | pressures on two sides |
| $F = \eta Av/l$ | η in Pa s | laminar flow | definition of η |
| $F = 6\pi\eta rv$, $v_t = 2r^2(\rho - \sigma)g/(9\eta)$ | r the radius | small, slow ball | weight = upthrust + drag |
| $R_e = \rho vd/\eta$, $v_c = R_e\eta/(\rho d)$ | d the diameter; no unit | flow in a pipe | inertia against viscosity |
| $F = 2Sl$, $W = S\,\Delta A$ | S in N/m = J/m² | constant temperature | energy of new surface |
| $2S/r$ (drop, air bubble), $4S/r$ (soap bubble) | Pa | spherical surface | one surface or two |
| $h = 2S\cos\theta/(\rho ga)$ | a the radius of the tube | narrow tube, long enough | pressure below a hollow surface |

## Derivations the board expects

1. **Pressure at a depth** (3 marks; `sb-depth`, hw 4).
2. **Pascal's law and the hydraulic lift** (3 marks; hw 7).
3. **Bernoulli's equation** (5 marks; `sb-bernoulli`, hw 12).
4. **Torricelli's law** in order (3 marks; `sb-efflux`, hw 15).
5. **Terminal velocity** (3 marks; `sb-terminal`, hw 22).
6. **Critical velocity and the Reynolds number** (3 marks; hw 26).
7. **Excess pressure in a drop and in a soap bubble** (3 marks; `sb-excess`, hw 29).
8. **Capillary rise** (3 marks; `sb-capillary`, hw 33).

## Diagrams to draw and label

- A hydraulic lift with A₁, F₁, A₂ and F₂.
- A pipe that rises and changes its width, with P, v and h at both ends.
- A ball at its terminal velocity with its three forces.
- The liquid in a capillary tube with θ, a and h.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Four feet; a camera above a lake bed; depth from a gauge or an absolute pressure; oil in a U-tube; a manometer; the weather and the two pressures; a tyre; a dam | numeric / mcq / ar / long | foundation to complex |
| Lift from diameters; travel of pistons; brakes on four wheels; a stopper in a full bottle; work | numeric / mcq / ar / long | foundation to board |
| A block between two liquids; weighing in a liquid; stones from a boat; a bucket in a lift | numeric / mcq / multi | entrance (JEE Advanced) |
| A pipe that changes its width; a shower; a falling stream; streamlines | numeric / mcq / ar | foundation to board |
| A level pipe; a pipe that rises and narrows; air between two balls; the derivation | numeric / mcq / ar / long | practice to complex |
| Efflux; range of a jet; Venturi tube; a wing; a spinning ball; density in Torricelli's law | numeric / mcq / ar / order / statements | practice to entrance |
| A plate on oil; a block on a slope; effect of heating; units | numeric / mcq / match | foundation to entrance |
| Terminal velocity; by ratio; viscosity from a fall; raindrops that join | numeric / mcq / long | foundation to entrance |
| Reynolds number; critical speed; what favours turbulence | numeric / mcq / ar / long | foundation to board |
| Pull of a film; work for a bubble; a drop that divides; round drops | numeric / mcq / ar | foundation to entrance |
| Drop or soap bubble; a bubble at a depth; ratio of two bubbles; bubbles that join in a vacuum; the film between two bubbles | numeric / mcq / ar / long / integer | foundation to entrance |
| Rise in a tube; by ratio; unequal arms; a tilted tube; waterproofing | numeric / mcq / long | practice to entrance |
| Case study: the water tank on the roof (pressure, efflux, rate of flow) | mcq (case) | board |

## Labs

Three labs, in `content/src/phy11-09/lab.ts`:
`phy11-09.lab.tank` (modes `pressure`, `floating`), `phy11-09.lab.flow` (modes `lift`, `pipe`, `efflux`, `shear`, `fall`,
`reynolds`) and `phy11-09.lab.surface` (modes `drops`, `capillary`). The concept table above names the mode for each lesson;
all twelve lessons open on it (`pipe` and `drops` serve two lessons each). The Discover level opens `phy11-09.lab.tank`.
