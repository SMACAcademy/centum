# Chapter map: Physics Class XI, chapter 10, Thermal Properties of Matter (`phy11-10`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 10 and the research notes (cbse-physics §2.1 row 10, jee-physics, neet-physics):
- the CBSE 2026-27 lines are heat and temperature; thermal expansion of solids, liquids and gases; anomalous expansion of
  water; specific heat capacity, Cₚ and Cᵥ; calorimetry; change of state and latent heat; conduction, convection and
  radiation; thermal conductivity; qualitative ideas of blackbody radiation, Wien's displacement law and Stefan's law;
- the reprint's body has sections 10.2 to 10.10. Its worked examples and exercises are not used or twinned number for number;
- **the ideal-gas equation and absolute temperature** (10.4) and **the thermometer scales** (10.3) are in the reprint but not
  named in the CBSE theory line. They carry `cbse11` under "heat, temperature" and "expansion of gases". JEE Advanced does
  not name temperature scales, so the items of `temperature` do not carry `jee-adv`;
- **blackbody, Wien and Stefan** are qualitative for CBSE. Their numericals, those on Kirchhoff's law and those on Newton's
  law of cooling carry `jee-adv` only, the one syllabus that names them; JEE Main and NEET say "radiation". The items in
  words carry `cbse11` and `jee-adv`;
- **Newton's law of cooling** (10.10) is in the reprint and, as the cooling curve, in the CBSE practicals;
- rods with a constant difference, pendulum clocks, a constant empty space above mercury, equivalent conductivity and the
  growth of ice on a lake are entrance forms without `cbse11`;
- the greenhouse effect, triple point and phase diagram are left to the reprint: no syllabus line asks for them.

Choices the chapter makes:
- **Twelve concepts.** Thermal stress has a concept of its own because its slips are those of Young's modulus. Gases stand
  before solids, since the kelvin is needed first.
- **T in K = t in °C + 273** is printed in every numerical that needs it; the lessons give 273.15.
- **Values are in the questions.** Coefficients in 10⁻⁵ per K: steel 1.2, copper 1.7, brass 1.8, aluminium 2.5, glass 0.9 (the
  figures of the labs, too, except glass: they show Pyrex, 0.32, and name ordinary glass beside it). Specific heats: water 4200 (the lessons and labs also show 4186), iron 450, aluminium 900, glass
  840. Conductivities: copper 385, aluminium 205, brass 109, glass and concrete 0.8, foam 0.02 to 0.04. The lessons say why
  printed tables differ.
- **Latent heat of fusion** is printed as 3.33 × 10⁵ J/kg, and as 3.36 × 10⁵ J/kg where L/s = 80 K makes the work by hand short.
- **Lead is avoided.** The reprint's table has 0.29 × 10⁻⁵ per K for it, ten times too small.
- **Conventions in every item:** free ends or rigid walls; no heat lost to the surroundings; the calorimeter counted or left
  out; steady state and lagged rods; surfaces, not room temperatures, for a wall; the temperature of the surroundings;
  the average-temperature form or the exponential form of the law of cooling.
- **By hand (XI-3 Ruling 3).** The tables keep values that work by hand. No CBSE item needs a calculator; `net-radiation`
  (jee-adv) says that one may be used.
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake on every branch; tables are filtered
  so that no named mistake lands within 1.5% of the answer.
- **Verification.** `verify` finds the answer another way than the closed formula: expansion degree by degree, a balance of
  energy found by bisection, heat counted from 0 °C, ice melted kelvin by kelvin, thermal resistances that share the drop.
- **No given-away answers.** No number set, and no asked ratio, of a lesson example, a check, a card or a hand-written
  question is a case that a generator can draw, in reverse either; nor is a default, preset, prediction, challenge or exam
  example of the labs. The headers of the template files list what each table leaves out.
- **Storyboard marks** equal the long answer's (or the steps in order): `sb-gas` 2 (hw 5), `sb-gamma` 3 (hw 7), `sb-stress` 3
  (hw 12), `sb-junction` 3 (hw 25).
- **Convection has no generator.** It has no numericals; hw 27 to 29 and the lesson check carry it.

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode |
|---|---|---|---|---|---|---|---|
| `temperature` | Heat, temperature and thermometers | `phy11-05:potential-energy` | cbse11, jee-main, neet | full | 10.2, 10.3 | 1 | `phy11-10.lab.expansion` mode `scales` |
| `gas-temperature` | Gases and the absolute temperature | `temperature`, `phy11-09:fluid-pressure` | all | full | 10.4, 10.5 | 1–2 | `phy11-10.lab.expansion` mode `scales` |
| `solid-expansion` | Thermal expansion of solids | `temperature` | all (constant difference, clocks: entrance) | full | 10.5 | 1–3 | `phy11-10.lab.expansion` mode `bar` |
| `liquid-expansion` | Expansion of liquids and the behaviour of water | `solid-expansion`, `phy11-09:buoyancy` | all (constant space: entrance) | full | 10.5 | 1–2 | `phy11-10.lab.expansion` mode `water` |
| `thermal-stress` | Thermal stress | `solid-expansion`, `phy11-08:youngs-modulus`, `phy11-08:strain` | all | full | 10.5 | 1–3 | `phy11-10.lab.expansion` mode `bar` |
| `specific-heat` | Specific heat capacity | `temperature`, `phy11-05:work-energy-theorem` | all | full | 10.6 | 1–2 | `phy11-10.lab.heating` mode `curve` |
| `calorimetry` | Calorimetry: the method of mixtures | `specific-heat` | all | full | 10.7 | 2–3 | `phy11-10.lab.heating` mode `mix` |
| `latent-heat` | Change of state and latent heat | `calorimetry` | all | full | 10.8, 10.8.1 | 1–3 | `phy11-10.lab.heating` mode `curve` |
| `conduction` | Conduction and thermal conductivity | `specific-heat`, `latent-heat` | all (one metal in place of two: entrance) | full | 10.9, 10.9.1 | 1–3 | `phy11-10.lab.transfer` mode `rod` (then `slabs`) |
| `convection` | Convection | `liquid-expansion`, `phy11-09:buoyancy` | all | full | 10.9.2 | 1–2 | `phy11-10.lab.transfer` mode `breeze` |
| `radiation` | Radiation and blackbodies | `temperature` | all (numericals: jee-adv) | full | 10.9.3, 10.9.4 | 1–3 | `phy11-10.lab.transfer` mode `radiation` |
| `newton-cooling` | Newton's law of cooling | `specific-heat`, `radiation` | cbse11, jee-adv | full | 10.10 | 1–2 | `phy11-10.lab.transfer` mode `cooling` |

## Misconceptions

Each concept lists its own in `concepts.ts`; every wrong option and numeric error points to one of them, and each is used at
least once. The ones the chapter works hardest on: 32 or 273 added to a difference; °C in a gas law or in a law of radiation;
the final temperature used for the change; α, 2α and 3α mixed up; a hole that shrinks; the vessel that does not expand; water
treated like any other liquid near 4 °C; a thermal stress that grows with the length; the gap forgotten; the plain average
as the final temperature; the calorimeter left out; the latent heat, or the warming of the melted ice, left out; a
temperature that must rise whenever heat goes in; centimetres left in H = KAΔT/L; cold as something that flows; a good
reflector taken for a good emitter; (T − Tₛ)⁴ for T⁴ − Tₛ⁴; cooling by equal steps in equal times.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $t_F = \tfrac{9}{5}t_C + 32$, $T = t_C + 273.15$ | °F, °C, K | temperatures, not differences | equal fractions of the way |
| $PV = \mu RT$, $P_1V_1/T_1 = P_2V_2/T_2$ | T in K, P absolute | thin gas; fixed amount | one absolute zero for all gases |
| $\gamma = 1/T$ | per K | ideal gas, constant pressure | V ∝ T |
| $\Delta L = \alpha L\,\Delta T$, $\Delta A = 2\alpha A\,\Delta T$, $\Delta V = 3\alpha V\,\Delta T$ | α per K | free body, small change | every length grows by one fraction |
| $V(\gamma_l - 3\alpha_v)\,\Delta T$ | liquid that runs over | vessel full at the start | the vessel grows too |
| $\alpha_1L_1 = \alpha_2L_2$ (entrance) | lengths | constant difference | equal growth |
| $\tfrac{1}{2}\alpha\,\Delta T\times86400$ s (entrance) | loss in a day | pendulum clock | period ∝ √l |
| $Y\alpha\,\Delta T$, with a gap $Y(\alpha\,\Delta T - g/L)$ | N/m² | rigid walls | the prevented growth is the strain |
| $Q = ms\,\Delta T$, $Q = \mu C\,\Delta T$ | J | no change of state | definitions |
| $m_1s_1(T_1 - T) = m_2s_2(T - T_2)$ | T final | no loss, no change of state | conservation of energy |
| $Q = mL$ | J/kg | at the melting or boiling point | heat separates the molecules |
| $H = KA(T_1 - T_2)/L$, $R = L/(KA)$ | W, W/(m K) | steady state, no loss at the sides | H ∝ temperature gradient |
| $2K_1K_2/(K_1 + K_2)$, $(K_1 + K_2)/2$ (entrance) | equal plates | in series, side by side | resistances add; heat currents add |
| $\lambda_mT = 2.9\times10^{-3}$ m K | JEE Advanced in numbers | blackbody | Wien |
| $P = e\sigma A(T^4 - T_s^4)$ | JEE Advanced in numbers | T in K | Stefan; emission and absorption |
| $(T_1 - T_2)/t = k\,(T_{av} - T_0)$, $T - T_0 = (T_1 - T_0)e^{-kt}$ | JEE Advanced | small excess | the rate goes with the excess |

## Derivations the board expects

1. **Expansion of a gas, γ = 1/T** (2 marks; `sb-gas`, hw 5).
2. **γ = 3α** (3 marks; `sb-gamma`, hw 7).
3. **Thermal stress in a clamped rod** (3 marks; `sb-stress`, hw 12).
4. **Junction of two rods** in order (3 marks; `sb-junction`, hw 25).

Long answers without a derivation: Cₚ and Cᵥ (2 marks; hw 39), the method of mixtures (3; hw 17), latent heat (3; hw 21),
blackbody, Wien and Stefan in words (3; hw 33).

## Diagrams to draw and label

- P–t lines of three gases that meet at −273 °C.
- The volume of water between 0 °C and 10 °C.
- A calorimeter with stirrer, thermometer and jacket.
- The heating curve of ice, water and steam.
- A cooling curve.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| °C and °F; a difference in °F or K; a thermometer with wrong marks; the word "heat"; two numbers that differ by 100 | numeric / mcq / integer | foundation to entrance |
| Two states of a gas; heating at constant pressure or volume; the P–t line with half the gas; γ = 1/T | numeric / mcq / long | foundation to board |
| Growth of a rod, a sheet, a hole; a ring to be fitted; ratio of growths; a cut ring; wires sealed into glass; γ = 3α | numeric / mcq / ar / long | foundation to complex |
| Rods with a constant difference; a pendulum clock | numeric | entrance |
| Overflow; thread of a thermometer; a floating bulb near 4 °C; a full flask at 4 °C; a constant empty space | numeric / mcq / ar | practice to entrance |
| Force of a clamped rod; a rod with a gap; a wire in a cold night | numeric / mcq / long | foundation to complex |
| Heat to warm a body; kettle with losses; heat for a gas; shares of heat; slopes of a graph; an empty pan; units | numeric / mcq / ar / long / match | foundation to board |
| Mixing water; a hot block in water; s of an alloy; effect of a loss; three liquids | numeric / mcq / long / integer | foundation to entrance |
| Melt and warm; a block on ice; ice in water; steam into water; a turned-up flame; L from a graph; a pressure cooker; ice left over | numeric / mcq / ar / long / multi | foundation to entrance |
| Heat through a wall or a rod; ratio of two rods; a junction; an icebox; paper round a rod; blankets; ice on a lake; one metal in place of two | numeric / mcq / ar / order | foundation to entrance |
| Openings in a hall; which one convects; an air conditioner and a spacecraft | mcq / statements | foundation to entrance |
| A thermos; a panel of a satellite; holes in hot boxes; Wien, Stefan, net loss, Kirchhoff | mcq / ar / long / numeric | foundation to entrance |
| Two cups; times and temperatures while cooling; ln(T − T₀) against t | mcq / numeric | practice to entrance |
| Case study: a solar water heater (heat for the water, growth of a pipe, loss through the foam) | mcq (case) | board |

## Labs

Three labs, in `content/src/phy11-10/lab.ts`: `phy11-10.lab.heating` (modes `curve`, `mix`), `phy11-10.lab.expansion` (modes
`scales`, `bar`, `water`) and `phy11-10.lab.transfer` (modes `rod`, `slabs`, `breeze`, `radiation`, `cooling`). Every lesson opens on
the lab mode the concept table names. `scales`, `bar` and `curve` serve two lessons each, and `slabs` goes with the second half of
`conduction`. The Discover level opens `phy11-10.lab.heating`.

## Open points for the examiner

Ruled on in `docs/plans/rulings-xi-10.md`.

1. **Tags of radiation and cooling.** The numericals on Wien, Stefan, Kirchhoff and Newton's law of cooling carry `jee-adv`
   only. If "radiation" in the JEE Main and NEET lines is read more widely, four or six generators would gain two tags.
2. **Scales and gas law as `cbse11`.** Sections 10.3 and 10.4 are not named in the CBSE theory line, but their items join the
   cbse11 levels.
3. **Two values of the latent heat of fusion**, 3.33 and 3.36 × 10⁵ J/kg, each printed in its question.
4. **Unknown alloy.** `find-capacity` draws values from 120 to 920 J/(kg K), so it says "an alloy" and not "a metal".
5. **Stefan's ratio** had 15 distinct cases, the smallest number allowed; the examiner widened its table to 23.
6. **Cards and long answers.** Cards 28 to 30 state the definition and the two laws that hw 33 asks for, as the cards of
   earlier chapters do with laws.
7. **Forty hand-written questions**, a little above the usual 32 to 38; hw 39 and 40 were added for the Cₚ, Cᵥ line and for
   the third assertion–reason key.
8. **hw 9** takes the bulb as rigid; hw 10 ignores the expansion of the glass. Both say so.
9. **New constants** in `@centum/facts`: `sigma_SB` and `b_wien`, with the values of the reprint; `b_wien` is not used by code yet.
