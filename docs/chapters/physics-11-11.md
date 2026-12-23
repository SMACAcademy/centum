# Chapter map: Physics Class XI, chapter 11, Thermodynamics (`phy11-11`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 11 and the research notes (cbse-physics §2.1 row 11, jee-physics, neet-physics):
- the CBSE 2026-27 lines are thermal equilibrium and the definition of temperature; zeroth law; heat, work and internal
  energy; first law; second law; thermodynamic state variables and equation of state; isothermal, adiabatic, reversible,
  irreversible and cyclic processes;
- the reprint's body has sections 11.2 to 11.11. Its worked examples and exercises are not used or twinned number for number;
- **thermal equilibrium and the zeroth law** are not named by JEE Advanced, so the items of `thermal-equilibrium` do not carry
  `jee-adv`. The item on intensive and extensive variables carries `cbse11` alone, whose line "state variables" asks for it;
- **Cₚ − Cᵥ = R** (11.6) is in no CBSE line of this chapter, but CBSE names "Cp, Cv" one chapter earlier. XI-10 states that
  the two differ by the work and gives values; the proof needs the first law, so it stands here, with `cbse11`;
- **isochoric and isobaric processes** (11.8.4, 11.8.5) are in the reprint and in no CBSE theory line. Their two numericals
  carry the three entrance tags without `cbse11`: they join the first law and the heat capacities of gases, which JEE Main,
  JEE Advanced and NEET name. The lessons need both words for the first law and for Cₚ − Cᵥ = R;
- **work at a constant pressure** as an area under the P–V curve carries `cbse11`: it belongs to "work";
- **cycles** carry all four tags. CBSE names cyclic processes; for the entrance syllabuses a cycle is the first law with ΔU = 0;
- **heat engines, refrigerators and the Carnot engine** (11.9, 11.11) are in the reprint and in no CBSE theory line. JEE Advanced
  alone names the Carnot engine and its efficiency; JEE Main and NEET do not. So these items carry `jee-adv` only (the strict
  reading, as for Wien and Stefan in XI-10). Lessons, cards and labs call them "entrance extra";
- **the isothermal and adiabatic bulk modulus of a gas** is named by JEE Advanced alone: `jee-adv`;
- entropy and thermodynamic potentials are left out: no syllabus line asks for them.

Choices the chapter makes:
- **Twelve concepts**, with the ids that the labs use. The P–V diagram has a concept of its own, before the processes.
- **Signs.** ΔQ = ΔU + ΔW with ΔW the work done by the gas, printed in every item that needs it. The chemistry form
  ΔU = q + w is explained once (lesson `first-law`, hw 8).
- **μ is the number of moles**, as in the reprint and in XI-10. The labs' sliders name it in words.
- **R = 8.31 J/(mol K)** is printed in the questions, as in XI-10. It is `R_gas` (8.314) of `@centum/facts`, rounded; the
  labs show 8.314, and the lesson `internal-energy` says so.
- **T in K = t in °C + 273** is printed in every numerical that needs it. 1 kPa × 1 litre = 1 J is printed where it is used.
- **PV^γ = constant is quoted, not proved**, as in the reprint.
- **By hand (XI-3 Ruling 3).** Logarithms and powers stand in the question: ln 2 = 0.693, 2^0.4 = 1.32, 2^(2/3) = 1.59 and so on.
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake on every branch; tables are filtered
  so that no named mistake lands within 1.5% of the answer.
- **Verification.** `verify` finds the answer another way than the closed formula: isothermal work as a sum of strips under
  the curve; adiabatic changes followed in small steps with the first law and the gas law alone; areas from the corners of the
  figure; bisection for temperatures; energy counted joule by joule, gram by gram or second by second.
- **No given-away answers.** A script compared every distinct generator question with each lesson example, check, card,
  quick-sheet line, hand-written question and line of the lab file. No question starts from 10 litres or takes one mole;
  the cases of the labs' presets and exam examples are left out of the tables (`TAKEN` in `cycles.ts` for efficiencies).
- **Storyboard marks** equal the long answer's (or the steps in order): `sb-isothermal` 3 (hw 13), `sb-adiabatic` 3 (hw 16),
  `sb-cp-cv` 3 (hw 19). The efficiency of the Carnot engine is a `steps` block without marks.
- **`second-law` and `reversible` have one generator each.** They are taught in words; hw 27 to 32 and 35 carry them.

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode |
|---|---|---|---|---|---|---|---|
| `thermal-equilibrium` | Thermal equilibrium and temperature | `phy11-10:temperature`, `phy11-10:calorimetry` | cbse11, jee-main, neet | full | 11.2, 11.3 | 1–2 | `phy11-11.lab.gas` mode `contact` |
| `internal-energy` | Internal energy and state variables | `thermal-equilibrium`, `phy11-10:gas-temperature`, `phy11-10:specific-heat` | all (intensive and extensive: cbse11) | full | 11.4, 11.7 | 1–3 | `phy11-11.lab.gas` mode `process` |
| `first-law` | The first law of thermodynamics | `internal-energy`, `phy11-05:energy-conservation` | all | full | 11.4, 11.5 | 1–3 | `phy11-11.lab.gas` mode `process` |
| `work-pv` | Work done by a gas: the P–V diagram | `first-law`, `phy11-05:variable-force`, `phy11-09:fluid-pressure` | all | full | 11.5, 11.8.1 | 1–3 | `phy11-11.lab.gas` mode `process` |
| `isothermal` | Isothermal processes | `work-pv`, `phy11-10:gas-temperature` | all | derivation-required | 11.8.2 | 1–3 | `phy11-11.lab.gas` mode `process` |
| `adiabatic` | Adiabatic processes | `isothermal`, `first-law` | all (bulk modulus: jee-adv) | derivation-required | 11.8.3 | 1–3 | `phy11-11.lab.gas` mode `compare` |
| `isobaric-isochoric` | Constant volume, constant pressure and Cₚ − Cᵥ = R | `first-law`, `work-pv`, `phy11-10:specific-heat` | all (numericals on the two processes: entrance) | derivation-required | 11.6, 11.8.4, 11.8.5 | 1–3 | `phy11-11.lab.gas` mode `process` |
| `cyclic` | Cyclic processes | `first-law`, `work-pv` | all | full | 11.8.6 | 2–3 | `phy11-11.lab.engine` mode `cycle` |
| `second-law` | The second law of thermodynamics | `cyclic`, `thermal-equilibrium` | all | full | 11.9 | 1–3 | `phy11-11.lab.engine` mode `fridge` |
| `reversible` | Reversible and irreversible processes | `second-law`, `isothermal`, `adiabatic` | all | full | 11.7, 11.8.1, 11.10 | 1–3 | `phy11-11.lab.gas` mode `free` |
| `heat-engine` | Heat engines and refrigerators | `cyclic`, `second-law` | jee-adv | full | 11.9 | 3–4 | `phy11-11.lab.engine` mode `cycle` |
| `carnot` | The Carnot engine | `heat-engine`, `isothermal`, `adiabatic`, `reversible` | jee-adv | full | 11.11 | 3–4 | `phy11-11.lab.engine` mode `carnot` |

## Misconceptions

Each concept lists its own in `concepts.ts`; every wrong option and numeric error points to one of them, and each is used at
least once. The ones the chapter works hardest on: the size or the material that decides which way heat passes; heat as
something stored in a gas; the work of the gas added instead of subtracted; the chemistry sign in a physics answer; only heat
that can warm a body; V₂ for V₂ − V₁; work at a constant volume; the same work on every path; "isothermal" read as "without
heat" and "adiabatic" as "at a constant temperature"; °C in μRT, in TV^(γ − 1) and in 1 − T₂/T₁; γ and γ − 1 mixed up; PV^γ
used for a free expansion; no net work in a cycle; the area under one side for the area inside; every process that keeps the
energy taken as possible; a refrigerator that cools the kitchen; slow taken for reversible; the surroundings forgotten; the
work divided by the heat given out.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $PV = \mu RT$ | T in K, V in m³ | ideal gas in equilibrium | equation of state |
| $\Delta Q = \Delta U + \Delta W$ | ΔW by the gas | every process | conservation of energy |
| $\Delta U = \mu C_v\,\Delta T$ | J | ideal gas, every path | U depends on T only |
| $W = \int P\,dV$ | area under the curve | equilibrium on the way | force times distance |
| $W = P\,\Delta V = \mu R\,\Delta T$, $\Delta Q = \mu C_p\,\Delta T$ | J | constant pressure | rectangle |
| $W = 0$, $\Delta Q = V\,\Delta P/(\gamma - 1)$ | J | constant volume, ideal gas | no change of volume |
| $W = \mu RT\ln(V_2/V_1)$ | natural logarithm | constant temperature, ideal gas | P = μRT/V |
| $PV^\gamma$, $TV^{\gamma - 1}$ constant | γ = Cₚ/Cᵥ | no heat, slow, ideal gas | first law with ΔQ = 0 |
| $W = \mu R(T_1 - T_2)/(\gamma - 1)$ | J | no heat, ideal gas | W = −ΔU |
| $C_p - C_v = R$ | J/(mol K) | ideal gas | PΔV = RΔT for one mole |
| $\Delta U = 0$, $W_{net} = Q_{net}$ | area inside the curve | a full cycle | U is a state variable |
| $P_1V_1 = P_2V_2$, W = Q = 0 | end states only | free expansion, insulated, ideal gas | nothing is pushed away |
| $B = P$, $B = \gamma P$ (JEE Advanced) | Pa | isothermal, adiabatic; small change | slopes of the curves |
| $\eta = W/Q_1 = 1 - Q_2/Q_1$, $\alpha = Q_2/W$ (JEE Advanced) | Q₁ hot side, Q₂ cold side | one cycle | what we get by what we pay for |
| $\eta = 1 - T_2/T_1$, $\alpha = T_2/(T_1 - T_2)$ (JEE Advanced) | kelvin | reversible; limit for all others | Q₂/Q₁ = T₂/T₁ |

## Derivations the board expects

1. **Work in an isothermal expansion** (3 marks; `sb-isothermal`, hw 13).
2. **Work in an adiabatic expansion** (3 marks; `sb-adiabatic`, hw 16).
3. **Cₚ − Cᵥ = R** in order (3 marks; `sb-cp-cv`, hw 19).

Long answers without a long derivation: the first law with signs and two special cases (3 marks; hw 7), net heat and net work
of a cycle (2; hw 26), the two statements of the second law (3; hw 28), reversible processes (3; hw 31).

## Diagrams to draw and label

- Work as the area under a P–V curve.
- Isotherm and adiabat from one point.
- A cycle as a closed curve with its direction.
- Engine and refrigerator with source, sink, Q₁, Q₂ and W.
- The four steps of the Carnot cycle.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Which way heat passes (°C against K); two tanks through a metal wall; two chairs overnight; why a thermometer must wait | mcq / numeric / ar | foundation to board |
| P or μ of a gas; ΔU on any path; two ways between two states; what is path-independent; a box divided; a bottle in a lift | numeric / mcq | foundation to practice |
| Signs in one step; a missing term; stirring with a leak; vapour; physics and chemistry; colder in spite of heat | mcq / numeric / long / ar / integer | foundation to entrance |
| Work at constant pressure; a piston; a straight line; two paths; three paths in a graph; out and partly back | numeric / mcq | foundation to complex |
| New pressure; work; heat to the bath; equal ratios, equal work; where the heat goes | numeric / mcq / long / ar | foundation to board |
| Cooling by work; work from temperatures; new pressure; new temperature; work from P and V; rising air; steeper curve | numeric / mcq / long / ar / statements / integer / multi | foundation to entrance |
| Cₚ, Cᵥ and γ; same heat in a bottle and under a piston; processes and where the heat goes | numeric / mcq / order / match | foundation to entrance |
| Shares of the heat at constant pressure; heat for a rigid tank; bulk modulus | numeric | entrance |
| Net work from the heats; area of a cycle; the way back; an anticlockwise cycle | numeric / mcq / long | foundation to complex |
| Judge a machine by two laws; an open refrigerator; the heat for the kitchen; the two statements | mcq / long / ar | practice to board |
| Two flasks; nearer to reversible; ice melted and frozen again; free expansion and the way back | numeric / mcq / long / ar | foundation to board |
| Efficiency; waste heat; refrigerator; an engine run backwards; Carnot efficiency, source, heats, cold store; two engines in series | numeric / mcq | entrance |
| Case study: a closed bicycle pump (temperature and pressure after a quick push, heat while it cools) | mcq (case) | board |

## Labs

Two labs, written apart from the text on branch `xi11-lab`: `phy11-11.lab.gas` (modes `process`, `compare`, `contact`, `free`) and
`phy11-11.lab.engine` (modes `cycle`, `carnot`, `fridge`). Until they are joined, `content/src/phy11-11/lab.ts` is a placeholder.
Every lesson opens on the lab mode the concept table names: `process` serves five lessons and `cycle` two, and the other
five modes one lesson each. The Discover level opens `phy11-11.lab.gas`.

## Open points for the examiner

1. **Tags of engines and Carnot.** `jee-adv` only. If the "second law" of the JEE Main and NEET lines is read to include
   engines, seven generators and hw 33 and 34 would gain two tags.
2. **Cₚ − Cᵥ = R as `cbse11`**, although CBSE names "Cp, Cv" in chapter 10 and not here.
3. **Isobaric and isochoric numericals without `cbse11`**, while hw 23 (same heat in a bottle and under a piston), which is
   Cₚ against Cᵥ in words, carries it.
4. **Cycles with all four tags.** The entrance syllabuses do not use the word "cyclic".
5. **`law-check` and hw 27 to 29 speak of engines and refrigerators** as examples of the second law, with `cbse11`; they
   ask for no efficiency. Both statements of the law need these machines.
6. **Cards and long answers.** Cards 2, 8, 24, 25 and 26 state the laws and definitions that hw 7, 28 and 31 ask for, as in
   earlier chapters.
7. **One item (hw 5) carries `cbse11` alone** among the MCQs outside the case study.
8. **Air rising** (hw 17) says that dry air cools by about 1 °C for each 100 m, the usual figure for a dry adiabatic rise.
9. **New constant** `R_gas` in `@centum/facts`, added with the same text on `xi11-lab`.
