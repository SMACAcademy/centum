# Chapter map: Physics Class XI, chapter 12, Kinetic Theory (`phy11-12`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 12 and the research notes (cbse-physics §2.1 row 12, jee-physics, neet-physics):
- the CBSE 2026-27 lines are equation of state of a perfect gas; work done in compressing a gas; assumptions of kinetic
  theory, concept of pressure; kinetic interpretation of temperature; rms speed; degrees of freedom; law of equipartition
  of energy (statement only) and its application to the specific heat capacities of gases; mean free path; Avogadro's number.
  JEE Main and NEET name the same topics;
- the reprint's body has sections 12.2 to 12.7. Its worked examples and exercises are not used or twinned number for number;
- **JEE Advanced** names only the ideal gas laws and Cᵥ, Cₚ of monatomic and diatomic gases. So `gas-laws`,
  `ideal-gas-equation`, `partial-pressures` (which rest on the equation of state) and `gas-heat-capacities` carry `jee-adv`;
  the other seven concepts do not. Within those four, `avogadro-volume` (Avogadro's law) and `gamma-freedom` (molecules
  with many degrees of freedom) leave `jee-adv` out as well;
- **work done in compressing a gas** is taught and practised in XI-11. The lesson `ideal-gas-equation` recalls the two
  formulas in one sentence; there is no question on it here;
- **partial pressures** (12.3) are in the reprint and in no physics syllabus line. The items are numericals on the equation of
  state for a mixture, so they carry all four tags; the lesson and the syllabus table call the topic "Extra", as the lab does;
- **an active vibration** (12.5, 12.6) is named in no line. It is taught in words in three lessons and asked by one generator,
  `vibration-heat`, with `jee-main` and `neet`: it applies the law of equipartition, which both name. CBSE items never need it;
- **joined vessels at two temperatures** and **the heat capacity of a mixture** carry the three entrance tags without
  `cbse11`: the topics are named by all, but the form is an entrance form;
- **the average speed** is only told apart from the rms speed; the lesson calls it "Extra". The most probable speed is left
  to the lab;
- **the heat capacity of solids** (12.6) is in the reprint and in no line. It is a short paragraph in one lesson, without a
  question; the **molecular nature of matter** as a story is one short lesson, and its questions are on Avogadro's number.

Choices the chapter makes:
- **Eleven concepts**, with the ids that the labs use.
- **Letters.** μ is the number of moles, N the number of molecules, n the number of molecules in a cubic metre, l the mean
  free path, as in the reprint. Every lesson that uses n says what it is.
- **Constants.** Questions print R = 8.31 J/(mol K), N_A = 6.02 × 10²³ per mole and k_B = 1.38 × 10⁻²³ J/K, whichever they
  need. They are the constants of `@centum/facts`, rounded. The labs use 8.314 and 6.023 × 10²³ with
  k = R/N_A. The lesson `ideal-gas-equation` tells the learner about R and N_A, and an answer worked out with either
  set is marked right. The labs write k for k_B and λ for l; lessons and labs say so.
- **T in K = t in °C + 273** and "ideal gas" are printed in every item that needs them, molar masses always.
- **By hand (XI-3 Ruling 3).** Roots stand in the question (√31.1 = 5.58), √2 π = 4.44 too. "A calculator may be used"
  stands on the entrance items only.
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake on every branch; tables are filtered
  so that no named mistake lands within 1.5% of the answer.
- **Verification.** `verify` finds the answer another way than the closed formula where there is one: degrees of freedom
  from the moments of inertia of the atoms' positions, gas drawn off by bisection, joined vessels by letting gas pass in
  small portions, the pressure from six streams of molecules, free paths from the tube that holds one other molecule.
- **No given-away answers.** Scripts compared every distinct generator question with each lesson sum, check, card,
  quick-sheet line, hand-written question and line of the lab file. The standard values 3, 5, 6, (3/2)R, (5/2)R, 5/3 and 7/5
  stand in lessons, cards and labs, and are asked as such in `count-freedom` and hw 25; elsewhere they are a step on the way.
  `gamma-freedom` leaves out f = 8, which the lab shows for methane with a vibration.
- **One vibration in the lab.** The lab adds only the slowest one and says so; methane has nine.
- **Storyboard marks** equal the hand-written item's: `sb-gas-pressure` 5 (hw 11), `sb-temperature` 3 (hw 15). The formula
  of the mean free path is a `steps` block without marks.

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode |
|---|---|---|---|---|---|---|---|
| `molecular-nature` | Molecules and Avogadro's number | `phy11-10:temperature` | cbse11, jee-main, neet | full | 12.2 | 1–2 | `phy11-12.lab.box` mode `box` |
| `gas-laws` | The gas laws | `molecular-nature`, `phy11-10:gas-temperature` | all (Avogadro's law: not jee-adv) | full | 12.3 | 1–2 | `phy11-12.lab.box` mode `laws` |
| `ideal-gas-equation` | The equation of state of an ideal gas | `gas-laws`, `phy11-11:internal-energy` | all (joined vessels: entrance) | full | 12.3 | 1–3 | `phy11-12.lab.box` mode `box` |
| `partial-pressures` | Mixtures and partial pressures | `ideal-gas-equation` | all | full | 12.3 | 1–3 | `phy11-12.lab.box` mode `mix` |
| `kinetic-pressure` | Pressure from the hits of the molecules | `ideal-gas-equation`, `phy11-04:momentum-conservation`, `phy11-05:collisions-elastic` | cbse11, jee-main, neet | derivation-required | 12.4, 12.4.1 | 1–5 | `phy11-12.lab.box` mode `box` |
| `kinetic-temperature` | What temperature means | `kinetic-pressure`, `ideal-gas-equation` | cbse11, jee-main, neet | derivation-required | 12.4.2 | 1–3 | `phy11-12.lab.box` mode `box` |
| `rms-speed` | The rms speed | `kinetic-temperature` | cbse11, jee-main, neet | full | 12.4.2 | 1–3 | `phy11-12.lab.molecules` mode `speeds` |
| `degrees-of-freedom` | Degrees of freedom | `kinetic-temperature`, `phy11-06:moment-of-inertia` | cbse11, jee-main, neet | full | 12.5 | 1–2 | `phy11-12.lab.molecules` mode `freedom` |
| `equipartition` | The law of equipartition of energy | `degrees-of-freedom`, `phy11-11:internal-energy` | cbse11, jee-main, neet | statement-only | 12.5 | 1–2 | `phy11-12.lab.molecules` mode `freedom` |
| `gas-heat-capacities` | Heat capacities of gases from the degrees of freedom | `equipartition`, `phy11-11:isobaric-isochoric`, `phy11-10:specific-heat` | all (mixture: entrance; vibration: jee-main, neet) | full | 12.6 | 1–3 | `phy11-12.lab.molecules` mode `freedom` |
| `mean-free-path` | The mean free path | `rms-speed`, `ideal-gas-equation` | cbse11, jee-main, neet | full | 12.7 | 1–3 | `phy11-12.lab.molecules` mode `path` |

## Misconceptions

Each concept lists its own in `concepts.ts`; every wrong option and numeric error points to one of them. The ones the
chapter works hardest on: molecules that swell when a substance boils; grams taken for moles; the higher line in a V–T graph
taken for the higher pressure; absolute zero as a state that a gas reaches with no volume; °C in a gas law, an energy or a
speed; R used for single molecules; every real gas taken for ideal; pressure shared by the masses; mv for 2mv; molecules
that get faster in less room at a constant temperature; the mass, the pressure or the volume deciding on the average energy;
equal speeds at equal temperatures; the average velocity for the average speed; M left in grams; the turn about the line of
the atoms counted; k_BT for each rotation; the average taken for the energy of every molecule; γ averaged over a mixture;
the free path growing with T in a sealed vessel.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $\mu = m/M$, $N = \mu N_A$ | N_A = 6.02 × 10²³ per mole | every substance | a mole is a fixed number |
| $P_1V_1/T_1 = P_2V_2/T_2$ | T in K | fixed amount, ideal gas | PV/T = μR |
| $PV = \mu RT = Nk_BT$, $P = nk_BT$ | k_B = R/N_A, n = N/V | ideal gas; real gas at low P, high T | only the number counts |
| $\rho = PM/(RT)$ | M in kg/mol | ideal gas | μ = m/M |
| $P = P_1 + P_2$, $P_1 = \mu_1RT/V$ | μ₁ moles of the first gas | ideal gases that do not react | each has the whole vessel |
| $P = \tfrac{1}{3}nm\overline{v^2} = \tfrac{1}{3}\rho v_{rms}^2$ | m mass of a molecule | ideal gas in equilibrium | hits of 2mv_x, three equal directions |
| $\tfrac{1}{2}m\overline{v^2} = \tfrac{3}{2}k_BT$, $E = \tfrac{3}{2}PV$ | translational energy | every ideal gas | two formulas for PV |
| $v_{rms} = \sqrt{3RT/M} = \sqrt{3k_BT/m}$ | M in kg/mol | ideal gas | root of the mean square |
| ½k_BT for each degree of freedom, $U = \tfrac{f}{2}\mu RT$ | f = 3, 5, 6 | equilibrium, rigid molecules | collisions share the energy |
| $C_V = \tfrac{f}{2}R$, $C_P = C_V + R$, $\gamma = 1 + 2/f$ | J/(mol K) | ideal gas, active translations and rotations | C_V = U/T for a mole |
| $C_V = (\mu_1C_{V1} + \mu_2C_{V2})/(\mu_1 + \mu_2)$ (entrance) | average over the moles | ideal gases that do not react | the heats add up |
| $l = 1/(\sqrt{2}\,\pi nd^2)$ | d diameter, √2 π = 4.44 | thin gas, molecules as balls | one molecule in the tube swept |

## Derivations the board expects

1. **Pressure of an ideal gas** (5 marks with the assumptions; `sb-gas-pressure`, hw 11).
2. **Kinetic interpretation of temperature** in order (3 marks; `sb-temperature`, hw 15).

Long answers without a long derivation: the two forms of the equation of state and the conditions for a real gas (3 marks;
hw 8), equipartition with Cᵥ, Cₚ and γ of two kinds of gas (3; hw 25), the mean free path and two ways of heating (3; hw 31).

## Diagrams to draw and label

- P–V curves of a gas at two temperatures.
- V–T lines of a gas at two pressures, drawn on to 0 K.
- A molecule that hits a wall, with v_x before and −v_x after.
- The zigzag path of a molecule.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Molecules in a mass; room of one molecule; equal masses of two gases; why a gas can be pressed together | numeric / mcq / ar | foundation to board |
| Two lines in a graph; equal volumes; a balloon that rises; PV against P; where the lines meet; PT constant | mcq / numeric | foundation to entrance |
| Molecules in a vacuum tube; mass of a gas; an unknown gas; gas drawn from a cylinder; a real gas in a graph | numeric / mcq / ar / long | foundation to complex |
| Two vessels joined, one heated | numeric | entrance |
| Shares of the pressure; pressure of a mixture; a tap opened; equal masses | numeric / mcq / integer | foundation to complex |
| One hit; pressure and density; a beam on a plate; three times the speed | numeric / mcq / ar / long | foundation to board |
| Energy of a molecule; two gases compared; energy of a whole gas; what depends on what | numeric / mcq / order / statements / match | foundation to entrance |
| rms of four speeds; a heavier gas; value; change of T; equal speeds in two gases; escape of hydrogen | numeric / mcq / ar | foundation to complex |
| Counting f; f of a whole gas; energy of a molecule; internal energy; what the average means | mcq / numeric / ar | foundation to board |
| Heat from f; γ from f; molar mass from a heat; two gases mixed | numeric / long / multi / integer | practice to entrance |
| Heat capacity of a mixture; a vibrating molecule; hydrogen from cold to hot | numeric / mcq | entrance |
| Free path from n and from P; what changes it; collisions in a second; a smell in a room | numeric / mcq / ar / long | foundation to board |
| Case study: a stall with helium balloons (number of balloons, energies, speeds) | mcq (case) | board |

## Labs

Two labs, in `content/src/phy11-12/lab.ts`:
`phy11-12.lab.box` (modes `box`, `laws`, `mix`) and `phy11-12.lab.molecules` (modes `speeds`, `freedom`, `path`).
Every lesson opens on the lab mode the concept table names: `box` serves four lessons and `freedom` three, the other four modes
one each. The Discover level opens `phy11-12.lab.box`.

## Open points for the examiner

All ten are answered in `docs/plans/rulings-xi-12.md`.

1. **Partial pressures with all four tags** (3 generators, hw 9), although no physics line names them. The items are the
   equation of state for a mixture.
2. **`vibration-heat` and hw 33 with `jee-main` and `neet`**, although vibration is named in no line.
3. **Avogadro's law, Avogadro's number and γ of many-atom molecules without `jee-adv`.**
4. **Joined vessels and mixtures without `cbse11`.** `tap-opened` and `mix-temperature`, at a complex level, carry it.
5. **Solids** (C near 3R) in one lesson paragraph only.
6. **The derivation of the pressure has 5 marks** with the assumptions as the first; the meaning of temperature 3.
7. **hw 6 shows PV/(μRT) of a real gas.** Its condition line limits it to temperatures at which attraction wins, because at
   very high temperatures the curve lies above 1 and "nearer to 1" would not be a safe rule.
8. **The average speed is "about 92%" of the rms speed** (lesson `rms-speed`): √(8/3π) = 0.921, for the usual spread.
9. **Check 4 and hw 9 both end in 2 : 1**, once from pressures to numbers, once from masses to pressures.
10. **New constant** `k_B` = 1.38 × 10⁻²³ J/K in `@centum/facts`.
