# Chapter map: Physics Class XI, chapter 4, Laws of Motion (`phy11-04`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 4 and the research notes (cbse-physics §2.1 row 4):
- the CBSE 2026-27 lines are the intuitive concept of force; inertia; Newton's first law; momentum and the second law;
  impulse; the third law; conservation of linear momentum and its applications; equilibrium of concurrent forces;
  static and kinetic friction; the laws of friction; rolling friction; lubrication; dynamics of uniform circular
  motion: centripetal force, a vehicle on a level circular road and on a banked road;
- the reprint's body has sections 4.1 to 4.11 (Aristotle's fallacy, the law of inertia, the three laws with impulse,
  conservation of momentum, equilibrium of a particle, common forces with friction, circular motion, solving problems
  in mechanics). Its worked examples and exercises are not used or twinned number for number;
- pseudo forces are in neither the CBSE lines nor the reprint. They are an **Entrance extra** (concept `pseudo-force`,
  tagged `jee-adv` only, no cbse11, Entrance form only), as in the JEE Advanced syllabus's treatment of non-inertial
  frames;
- every board item carries `cbse11` (Class XI).

Choices the chapter makes:
- **Sign convention.** Every signed answer names its positive direction (“away from the wall as positive”, “the first
  trolley's direction of motion as positive”, “up positive” in lifts) and says “with its sign” where the sign is asked.
- **g.** Generators use g = 9.8 m/s² (`fact('g')`) and say so in a convention. One entrance item (hw 32, integer) uses
  g = 10 m/s² and says so.
- **By hand (XI-3 Ruling 3).** CBSE generators print every sine, cosine or tangent they need (3 decimals), choose
  μ r g and R g tan θ as perfect squares (g = 49/5) so roots are whole, pick Pythagorean planks for the angle of
  repose, and keep answers to at most two decimals. Entrance generators that need a calculator (`pendulum-car`,
  `wedge-hold`) say “A calculator may be used.”
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake; value tables are filtered so no
  named mistake lands within 1.5% of the answer, and the kit's `numeric` also rejects such a seed. The sine–cosine swap
  is not offered at 45°, where it is no different answer.
- **Checks.** No lesson check reuses the numbers of the example just above it.
- **Storyboard marks** equal the exam note's and the long answer's: `sb-momentum` 3 (hw 13), `sb-level-road` 2 (hw 25),
  `sb-banked` 5 (hw 26).

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode (to add at merge) |
|---|---|---|---|---|---|---|---|
| `force-inertia` | Force, inertia and the first law | — | all | full | 4.1–4.4 | 1–2 | `phy11-04.lab.forces` mode `bare` |
| `second-law` | Momentum and the second law | `force-inertia` | all | full | 4.5 | 1–3 | `phy11-04.lab.forces` mode `push` |
| `impulse` | Impulse and the F–t graph | `second-law` | all | full | 4.5 | 1–3 | — |
| `third-law` | The third law: action–reaction pairs | `second-law` | all | full | 4.6 | 1–2 | `phy11-04.lab.forces` mode `push` |
| `momentum-conservation` | Conservation of momentum: recoil, coupling | `second-law`, `third-law` | all | full | 4.7 | 1–3 | — |
| `equilibrium` | Equilibrium of concurrent forces | `second-law`, `phy11-03:analytical-addition` | all | full | 4.8 | 1–3 | `phy11-04.lab.strings` mode `strings` |
| `common-forces` | Weight, normal force, tension, springs; ramps | `second-law` | all | full | 4.9 | 1–2 | `phy11-04.lab.forces` mode `slope` |
| `friction` | Static, kinetic and rolling friction; lubrication; angle of repose | `common-forces` | all | full | 4.9.1 | 1–3 | `phy11-04.lab.forces` mode `push` (mode `slope` for the angle of repose) |
| `circular-dynamics` | Centripetal force; the level curve | `second-law`, `friction`, `phy11-03:circular-motion` | all | full | 4.10 | 1–3 | `phy11-04.lab.strings` mode `conical` |
| `banked-road` | The banked curve | `circular-dynamics` | all | full | 4.10 | 2–5 | `phy11-04.lab.strings` mode `banking` |
| `connected-bodies` | Free-body diagrams, connected bodies, lifts | `second-law`, `common-forces` | all | full | 4.11 | 1–3 | `phy11-04.lab.strings` mode `strings` (mode `lift` for lifts) |
| `pseudo-force` | Pseudo forces in accelerating frames (Entrance) | `second-law`, `connected-bodies` | jee-adv | full | none | — | `phy11-04.lab.strings` mode `car` |

“all” is cbse11, jee-main, jee-adv, neet. The Discover level (L01) points at `phy11-04.lab.forces` (mode `push` fits
it best).

**Misconceptions to target:**
- a force needed to keep a body moving; a force carried along with the velocity; inertia taken as a force, linked to
  speed, or kept for moving bodies only;
- one force (the tension, the weight) taken as the net force; the starting velocity dropped; Δp given as the force;
  multiplying by the time; the acceleration given as the force;
- a bounce taken as m(v − u); only the incoming momentum; ms left as ms; the peak force times the whole time; only the
  flat part of an F–t graph; a force given as an impulse; cushioning thought to reduce the impulse;
- an action–reaction pair on one body or of different kinds; pairs cancelling; the heavier body pushing harder; the
  reaction coming later or needing motion;
- the recoil ratio inverted; equal speeds instead of equal momenta; no recoil; signs ignored; velocities averaged; one
  mass instead of the total; a derivation's steps out of order;
- sizes added or subtracted for perpendicular forces; balancing one force instead of the resultant; the angle ignored;
  sine and cosine swapped; one string carrying the whole load; equilibrium taken to mean rest;
- the normal force taken as the weight; a downward push subtracted; mass used for weight; tension varying along a
  light string;
- static friction always at its limit; kinetic for static and the reverse; friction greater than the push; no friction
  at rest; friction depending on the area; μk thought larger; rolling friction thought equal to sliding, or zero;
  sin θ or cos θ for tan θ in the angle of repose;
- the square dropped from v²; r multiplied; a centrifugal force drawn in the ground's frame; kinetic friction on a
  turn; the normal force turning a car on a level road; banking thought necessary; the mass thought to matter on a
  level curve; a fly-off taken as radial;
- the root forgotten; tan θ dropped or inverted; the denominator 1 − μs tan θ dropped; friction always down the bank;
  banking thought to remove friction at every speed;
- the whole push given as the contact force; the lift's direction of motion used instead of its acceleration; the
  tension taken as a weight; the factor 2 in 2m₁m₂g/(m₁ + m₂) lost; a steady speed thought to need extra force; a
  freely falling scale thought to read the weight;
- (Entrance) the pseudo force left out, pointed along the frame's acceleration, used in the ground's frame, or taken as
  real; a bob tilted forwards.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $\vec{F} = d\vec{p}/dt = m\vec{a}$, $\vec{p} = m\vec{v}$ | N = kg m s⁻² | inertial frame; fixed mass for F = ma | the second law |
| $J = F\Delta t = \Delta p$ = area under F–t | N s | average F for a varying force | integrate the second law |
| $m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2$; recoil $V = mv/M$ | signed velocities | no net external force | second and third laws |
| $\sum F_x = 0$, $\sum F_y = 0$ | | at rest or constant velocity | zero net force |
| $mg\sin\theta$ along, $N = mg\cos\theta$ across a ramp | | nothing else across the ramp | resolve the weight |
| $f_s \le \mu_s N$, $f_k = \mu_k N$, $\tan\theta_r = \mu_s$ | | dry surfaces | static friction matches the push |
| $F = mv^2/r = m\omega^2 r$ | towards the centre | uniform circular motion | a = v²/r |
| $v_{\max} = \sqrt{\mu_s r g}$ | | level curve | friction supplies mv²/r |
| $v_0 = \sqrt{Rg\tan\theta}$, $v_{\max} = \sqrt{Rg(\mu_s + \tan\theta)/(1 - \mu_s\tan\theta)}$ | | banked curve | N sin θ and friction supply mv²/R |
| $a = (m_1 - m_2)g/(m_1 + m_2)$, $T = 2m_1m_2g/(m_1 + m_2)$, $N = m(g + a)$ in a lift | up positive | light strings, smooth pulleys | F = ma per body |
| (Entrance) $\vec{F}_{\text{pseudo}} = -m\vec{a}_0$ | | accelerating frame | keeps the laws usable there |

## Derivations the board expects

1. **The second law in terms of momentum, F = ma and the newton** (3 marks; hw 5).
2. **Conservation of momentum from the second and third laws** (3 marks; storyboard `sb-momentum`, hw 13, order hw 14).
3. **The condition for equilibrium of a particle** (2 marks; hw 17).
4. **The laws of limiting friction, μs and μk** (3 marks; hw 22).
5. **The greatest speed on a level curve** (2 marks; `sb-level-road`, hw 25).
6. **The greatest speed on a banked curve, and the optimum speed** (5 marks; `sb-banked`, hw 26).

## Diagrams to draw and label

- A block on a ramp: mg, N, friction, and mg sin θ and mg cos θ.
- A car on a level curve and on a banked curve: mg, N, friction (down the slope at the greatest speed), the centre.
- An Atwood machine and a table-and-pulley system: a free-body diagram for each block.
- A person on a scale in a lift: N up, mg down, the acceleration.
- An F–t graph with its area shaded as the impulse.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Inertia in everyday events; the first law; Galileo's ramps | mcq / ar | foundation / board |
| F = ma and F = Δp/Δt; zero net force at constant velocity | numeric / mcq / long | foundation to board |
| Impulse of a bounce; average force of a bat; area under F–t; cushioning | numeric / mcq / ar | foundation to board |
| Naming action–reaction pairs; equal forces in collisions | mcq / ar | foundation / practice |
| Recoil; coupling trolleys; the conservation derivation | numeric / mcq / ar / long / order | foundation to board |
| Three forces in equilibrium; a load on two strings | numeric / mcq / ar / long | foundation to board |
| Normal force on a ramp or under a push | numeric / mcq | foundation |
| Static or kinetic friction; slide distance; angle of repose; sliding down a rough ramp; laws of friction | numeric / mcq / ar / long / statements | foundation to entrance |
| Centripetal force and its source; force ratios; level-curve speed | numeric / mcq / ar / long / match | foundation to entrance |
| Optimum banking speed and angle; the greatest banked speed; friction's direction on a bank | numeric / mcq / long | practice / board |
| Lift readings; contact force; Atwood machine; table and pulley | numeric / mcq / integer | foundation to entrance |
| Case study: a hospital lift (three stages of the ride) | mcq (case) | board |
| Entrance: a bob in an accelerating car; a block held on a wedge; a ball in a braking bus | numeric / mcq / multi | entrance |

## Labs

Labs are written separately (`content/src/phy11-04/lab.ts` is a placeholder until then): `phy11-04.lab.forces`
(modes `push`, `slope`, `bare`) and `phy11-04.lab.strings` (modes `strings`, `lift`, `banking`, `conical`, `car`; `car`
shows the pseudo force). The lab mode for each concept's lesson is in the concept table above; no lesson has a lab
block yet, and each lesson has room for one (4 teaching blocks now, 6 at most). The Discover level opens
`phy11-04.lab.forces`; until the labs merge, content:check reports “unknown lab phy11-04.lab.forces” for L01, and the
content test “phy11-04 validates with the full pack rules” fails on the same line.
