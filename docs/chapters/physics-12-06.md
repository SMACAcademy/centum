# Chapter map: Physics Class XII, chapter 6, Electromagnetic Induction (`phy12-06`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 6 and the research doc's NCERT-vs-CBSE row for chapter 6:
- the CBSE 2026-27 lines are EMI, Faraday's laws, induced emf and current, Lenz's law, and self and mutual induction;
- motional emf (NCERT 6.6) is in the reprint but not named by CBSE, and is core for JEE and NEET: it is taught and
  tagged for those exams;
- eddy currents are not in the 2026-27 reprint: an Entrance extra for JEE Main and NEET;
- LR circuits are not in the reprint: a JEE Advanced extra;
- the AC generator is NCERT 6.8, but CBSE lists it under Ch 7. Here it is tagged for JEE and NEET only, so it is not
  counted twice; CBSE learners meet it in XII-7, and no CBSE level or checkpoint here draws it.

## Concepts

| id | Title | Builds on | Exams | Depth | Marks typically |
|---|---|---|---|---|---|
| `induction-experiments` | The experiments of Faraday and Henry (6.1, 6.2) | Ch 4, Ch 5 | cbse12, jee-main, jee-adv, neet | full | 1–2 |
| `magnetic-flux` | Magnetic flux and flux linkage (6.3) | Ch 4 | all | full | 1 |
| `faraday-law` | Faraday's law: induced emf and current (6.4) | `magnetic-flux`, `induction-experiments` | all | full | 1–3 |
| `lenz-law` | Lenz's law and conservation of energy (6.5) | `faraday-law` | all | full | 1–3 |
| `motional-emf` | Motional emf, force and power; rotating rod (6.6) | `faraday-law`, `lenz-law` | jee-main, jee-adv, neet | full | — |
| `eddy-currents` | Eddy currents (not in the reprint) | `lenz-law` | jee-main, neet | qualitative | — |
| `mutual-inductance` | Mutual inductance; coaxial solenoids; M₁₂ = M₂₁ (6.7.1) | `faraday-law` | all | derivation-required | 2–5 |
| `self-inductance` | Self-inductance, back emf, long solenoid (6.7.2) | `faraday-law`, `lenz-law` | all | derivation-required | 2–3 |
| `inductor-energy` | Energy stored in an inductor (6.7.2) | `self-inductance` | all | derivation-required | 2 |
| `lr-circuits` | Growth and decay in an LR circuit (not in the reprint) | `self-inductance` | jee-adv | full | — |
| `ac-generator` | The AC generator (6.8; CBSE in XII-7) | `faraday-law`, `magnetic-flux` | jee-main, jee-adv, neet | full | — |

**Misconceptions to target:**
- a strong magnet held still induces a current; the emf depends on the flux, not its rate of change;
- θ in BA cos θ measured from the plane; areas left in cm²; N left out;
- the change of flux in a half turn taken as BA, not 2BA;
- Lenz's law opposing the field instead of its change; the face rule or the grip rule reversed;
- the back emf always against the current (it acts along a falling current);
- L ∝ N instead of N²; the outer cross-section used for coaxial solenoids;
- U = LI² without the half; the energy as heat in the wire;
- (Entrance) the moving rod treated as a resistor; the retarding force as Blv/R; BωL² for a rotating rod; τ = R/L.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $\Phi_B = BA\cos\theta$ | Wb = T m², θ from the normal | uniform B, flat area | only the area facing the field counts |
| $\varepsilon = -N\dfrac{d\Phi}{dt}$, $I = \varepsilon/R$ | V, A | any change of B, A or θ | each turn adds the same emf |
| $q = N\Delta\Phi/R$ | C | closed circuit | ∫ε dt is the change of flux linkage |
| $\varepsilon = Blv$, $F = B^2l^2v/R$, $P = B^2l^2v^2/R$ (Entrance) | | l, v, B perpendicular | area grows by lv each second |
| $\varepsilon = \tfrac12B\omega L^2$ (Entrance) | ω in rad/s | rod about one end | average speed ωL/2 |
| $N_1\Phi_1 = MI_2$, $\varepsilon_1 = -M\,dI_2/dt$ | H | any pair of coils | flux linkage ∝ current |
| $M = \mu_0n_1n_2\pi r_1^2l$ | inner radius | long coaxial solenoids | shared flux confined to the inner one |
| $N\Phi = LI$, $\varepsilon = -L\,dI/dt$, $L = \mu_r\mu_0n^2Al$ | | long solenoid, ends neglected | B = μ₀nI through nl turns |
| $U = \tfrac12LI^2$, $u = B^2/2\mu_0$ | J | resistive losses ignored | work against the back emf |
| $i = \dfrac{E}{R}(1 - e^{-t/\tau})$, $\tau = L/R$ (JEE Adv) | | ideal battery | E − iR = L di/dt |
| $\varepsilon = NBA\omega\sin\omega t$ (JEE, NEET) | ω = 2πν | steady spin | Φ = NBA cos ωt |

## Derivations the board expects

1. **Mutual inductance of two long coaxial solenoids** (3 marks): figure; B₂ = μ₀n₂I₂; N₁Φ₁ = (n₁l)(πr₁²)(μ₀n₂I₂);
   M₁₂ = μ₀n₁n₂πr₁²l; the reverse case gives M₂₁ = M₁₂.
2. **Self-inductance of a long solenoid** (2 marks): B = μ₀nI; NΦ = (nl)(μ₀nI)A; L = μ₀n²Al; μᵣ with a core.
3. **Energy stored in an inductor** (2 marks): back emf L di/dt; dW = Li di; W = ∫Li di = ½LI².
4. **Lenz's law from energy conservation** (2–3 marks): the runaway argument; work done appears as heat.
5. **Motional emf** (Entrance, from 6.6): Φ = Blx, ε = −Bl dx/dt = Blv; the Lorentz-force route.

## Diagrams to draw and label

- Magnet and coil with a galvanometer: pole, motion, induced current as seen from the magnet, near-face pole.
- Two coils with a battery and tapping key; iron rod along the axis.
- Two long coaxial solenoids with r₁, n₁, n₂ and l.
- (Entrance) Rod on rails with the field ⊗ or ⊙, v, the induced current and the force against v.

## Graphs to sketch or read

- Flux against time: the emf is −N times the slope; flat parts give no emf.
- (Entrance) i against t for growth and decay in an LR circuit; (JEE, NEET) ε against t for a generator.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Flux at an angle (normal or plane); flux linkage of a coil | numeric | foundation |
| Emf from a steady change of field; induced current; average emf of a quarter or half turn | numeric | foundation / practice |
| Emf from a flux–time graph | numeric | practice |
| Emf in a small coil inside a long solenoid | numeric | board |
| Direction of the induced current: magnet and coil, loop in a changing field or crossing a field edge | mcq | foundation / practice |
| Emf in a coil from M and dI/dt; change of flux linkage; M from flux and current; coaxial coils; coaxial solenoids | numeric | foundation / practice / board |
| Back emf from L and dI/dt; L from emf; L of a solenoid; how L scales; sense of the back emf | numeric / mcq | foundation / practice |
| Energy ½LI²; current or L from the energy; energy of a solenoid | numeric | foundation / practice / board |
| Assertion–reason on steady flux, half turns, Lenz and energy, M₁₂ = M₂₁, sparks at switches | ar | board |
| Derivations in order (mutual inductance, self-inductance, energy) | order | board |
| 2-, 3- and 5-mark long answers with marks per point | long | board |
| Entrance: motional emf, rod force and power, rod polarity, rotating rod, loop leaving a field, charge flow, LR growth and time constant, generator peak and instantaneous emf, eddy currents | numeric / mcq / ar | entrance |

## Labs

- **Discover (`phy12-06.lab.induction`, induction model):** a coil turned in a field, a magnet and a coil (Faraday and
  Lenz), a solenoid with its back emf and stored energy, and a second coil round it (mutual inductance). The rod on
  rails (Entrance, NCERT 6.6), the eddy-current pendulum (Entrance, not in the reprint) and the generator (JEE, NEET;
  CBSE in XII-7) are labelled as such. The learner predicts how a faster magnet raises the emf, how tilting a coil
  lowers the flux and how doubling the turns quadruples L, then finds emf ∝ speed from a table. Every stand-in
  readout (a still magnet, a resting rod, a steady current) is named instead of shown as 0.
