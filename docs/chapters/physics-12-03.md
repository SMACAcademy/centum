# Chapter map: Physics Class XII, chapter 3, Current Electricity (`phy12-03`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2: the metre bridge and series/parallel resistors are entrance extras, and RC circuits wait for a later phase.

## Concepts

| id | Title | Builds on | Exams | Depth | Marks typically |
|---|---|---|---|---|---|
| `current` | Electric current and charge flow in conductors | Class 10 electricity | cbse12, jee-main, jee-adv, neet | full | 1 |
| `ohm-resistivity` | Ohm's law, resistance, resistivity and conductivity | `current` | all | full | 1–2 |
| `drift` | Drift velocity, relaxation time, mobility; I = neAv_d | `current`, `ohm-resistivity` | all | derivation-required | 2–3 |
| `ohm-limits` | Limits of Ohm's law; non-linear V–I | `ohm-resistivity` | all | qualitative | 1 |
| `temperature` | Temperature dependence of resistivity | `drift` | all | full | 1–2 |
| `power` | Electrical energy and power; transmission losses | `ohm-resistivity` | all | full | 1–3 |
| `cell` | Emf, internal resistance, terminal voltage | `ohm-resistivity` | all | full | 1–3 |
| `cell-combination` | Cells in series and in parallel | `cell` | all | derivation-required | 3 |
| `kirchhoff` | Junction and loop rules | `cell` | all | full | 2–5 |
| `wheatstone` | Wheatstone bridge and its balance | `kirchhoff` | all | derivation-required | 2–3 |
| `resistor-combination` | Series and parallel resistors (Entrance; Class 10 recap) | `ohm-resistivity` | jee-main, jee-adv, neet | full | — |
| `metre-bridge` | Metre bridge (Entrance; practical) | `wheatstone` | jee-main, neet | full | — |

**Misconceptions to target:**
- current is used up in a resistor;
- electrons move at signal speed;
- a cell gives constant current;
- a cell's terminal voltage always equals its emf;
- ρ depends on the wire's size;
- resistance falls with temperature for every material;
- parallel cells add their emfs;
- the bridge balance depends on the cell;
- loop signs: rising through a cell from − to +, and falling across a resistor along the current.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $I = \dfrac{q}{t}$ | A = C s⁻¹ | steady current | charge per unit time across a section |
| $V = IR$ | V, A, Ω | ohmic conductor at fixed temperature | current proportional to the driving field |
| $R = \dfrac{\rho l}{A}$, $\sigma = \dfrac{1}{\rho}$ | ρ in Ω m, σ in S m⁻¹ | uniform wire | longer means more collisions, wider means more lanes |
| $j = \dfrac{I}{A}$, $E = \rho j$ | A m⁻² | uniform current | local form of Ohm's law |
| $v_d = \dfrac{eE\tau}{m}$, $I = neAv_d$ | m s⁻¹ | steady drift | gain eEτ/m between collisions |
| $\rho = \dfrac{m}{ne^2\tau}$ | | metals | from the two lines above |
| $\mu = \dfrac{v_d}{E} = \dfrac{e\tau}{m}$ | m² V⁻¹ s⁻¹ | | drift per unit field |
| $\rho_T = \rho_0[1 + \alpha(T - T_0)]$ | α in °C⁻¹ (or K⁻¹) | metals, modest range | τ falls as the ions vibrate more |
| $P = VI = I^2R = \dfrac{V^2}{R}$ | W | | energy per unit time |
| $P_c = \dfrac{P^2R_c}{V^2}$ | | transmission line | high V gives low I, so low I²R |
| $V = \varepsilon - Ir$, $I = \dfrac{\varepsilon}{R + r}$ | | discharging | a drop of Ir inside the cell |
| $V = \varepsilon + Ir$ | | charging | the current is forced in against the emf |
| Series: $\varepsilon_{eq} = \varepsilon_1 + \varepsilon_2$, $r_{eq} = r_1 + r_2$ | | aiding | potentials add along the chain |
| Parallel: $\varepsilon_{eq} = \dfrac{\varepsilon_1 r_2 + \varepsilon_2 r_1}{r_1 + r_2}$, $r_{eq} = \dfrac{r_1 r_2}{r_1 + r_2}$ | | | junction rule at the common terminals |
| $\sum I = 0$ at a junction, $\sum \Delta V = 0$ round a loop | | | conservation of charge and of energy |
| $\dfrac{R_2}{R_1} = \dfrac{R_4}{R_3}$ | | balanced bridge | B and D at the same potential |

Arm naming as in the book: R₂ = AB, R₄ = BC, R₁ = AD, R₃ = DC, galvanometer from B to D, cell from A to C.

## Derivations the board expects

1. **I = neAv_d and ρ = m/(ne²τ)** (3 marks). The steps:
   1. the force on a free electron, eE;
   2. its acceleration, eE/m;
   3. the average drift velocity, eEτ/m;
   4. the charge crossing area A in time Δt, neAv_dΔt;
   5. I = neAv_d;
   6. j = (ne²τ/m)E;
   7. compare with j = E/ρ.
2. **Equivalent emf and internal resistance of two cells in parallel** (3 marks). The steps:
   1. write each cell's current from V = ε − Ir;
   2. apply the junction rule, I = I₁ + I₂;
   3. rearrange into V = ε_eq − I r_eq.
3. **Wheatstone balance condition** (3 marks). The steps:
   1. with I_g = 0, the junction rule gives I₁ = I₃ and I₂ = I₄;
   2. apply the loop rule round ADBA and CBDC;
   3. divide the two equations.

## Diagrams to draw and label

- The Wheatstone bridge, with arms, galvanometer, cell and A–D labelled.
- A cell with its internal resistance driving a load.
- Two cells in series and in parallel.
- A two-loop circuit with assumed current directions.

## Graphs to sketch or read

- V–I for an ohmic conductor (a straight line through the origin).
- Non-linear V–I, such as a diode in forward and reverse bias, and a material with a non-unique V for a given I.
- ρ against T: copper roughly linear, a semiconductor falling, nichrome nearly flat.
- Terminal voltage against current for a real cell: a straight line, intercept ε, slope −r.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Charge, current and number of electrons from given time and current | numeric | foundation |
| Resistance of a wire from ρ, l and A; stretching a wire | numeric / mcq | practice / entrance |
| Drift speed from I, n and A; mobility; relaxation time | numeric | practice / board |
| Effect of changing V, l or A on the drift speed | mcq | practice |
| Temperature coefficient from two readings; temperature for a given R | numeric | board |
| Heating power at a changed voltage; energy cost; transmission loss | numeric | practice / board |
| Terminal voltage, internal resistance from two readings, charging | numeric | foundation / board |
| Cells in series, opposed and in parallel | numeric / mcq | practice / board |
| Junction currents; single loop with opposing cells; two-loop network; potential difference along a branch | numeric | foundation to board |
| Bridge balance, unknown arm, direction of galvanometer deflection | numeric / mcq | foundation / practice |
| Assertion–reason on Ohm's limits, alloys, semiconductors, Kirchhoff's basis | ar | board |
| Derivations (drift, parallel cells, bridge) | order / long | board |
| Entrance extras: series and parallel networks, metre bridge, maximum power, mixed grouping, unbalanced bridge | numeric / mcq | entrance |

## Labs

- **Discover:** a real cell driving a load. The learner predicts what happens to the terminal voltage when the load
  falls, then finds V = ε − Ir from a V–I table.
- **Kirchhoff explorer:** a two-loop circuit with live junction and loop sums. Includes making one cell idle.
- **Bridge:** balance by moving one arm, and see why the cell's emf does not matter.
- **Drift and wire:** the crawl of electrons; ρ against temperature for metals and alloys.
