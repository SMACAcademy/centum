# Chapter map: Physics Class XI, chapter 5, Work, Energy and Power (`phy11-05`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 5 and the research notes (cbse-physics §2.1 row 5):
- the CBSE 2026-27 lines are work done by a constant force and by a variable force; kinetic energy; the work–energy
  theorem; power; the notion of potential energy; the potential energy of a spring; conservative and non-conservative
  forces; motion in a vertical circle; elastic and inelastic collisions in one and two dimensions;
- the reprint's body has sections 5.1 to 5.11 (the scalar product with the notions of work and kinetic energy, work,
  kinetic energy, work by a variable force, the work–energy theorem for a variable force, potential energy, the
  conservation of mechanical energy, the potential energy of a spring, power, and collisions in one and two
  dimensions). Its worked examples and exercises are not used or twinned number for number;
- **motion in a vertical circle** is a CBSE line but appears in the reprint only as one worked example inside 5.8. It is
  written here as a full concept (`vertical-circle`, all four syllabuses), with its own lesson, storyboard, long answer
  and generators;
- the scalar product is a CBSE line of Chapter 3 (taught in XI-3 as `phy11-03:scalar-product`); here it is used for
  work and listed as a note on the first syllabus line;
- the conservation of mechanical energy (reprint 5.8) is not a separate CBSE line; it is filed under the potential
  energy lines and has its own concept, `energy-conservation`;
- every board item carries `cbse11` (Class XI). The three entrance-form generators (`chain-pull`, `spring-friction`,
  `string-slack`) and hw 36 carry no cbse11 and sit only in the optional Entrance form level.

Choices the chapter makes:
- **Zero of potential energy.** Every question that needs one names it in a convention (“Take the floor as the zero of
  gravitational potential energy.”) or in its prompt (long answers 20 and 28, the case study).
- **Sign convention.** Signed answers name their positive direction (“Take the first glider’s direction of motion as
  positive, and give the velocity with its sign.”).
- **g.** Every item uses g = 9.8 m/s² (`fact('g')`) and says so.
- **By hand (XI-3 Ruling 3).** CBSE generators print every sine and cosine they need (3 decimals) and choose values so
  that roots are whole or tidy: slide heights h = n²/10 and loop radii r = n²/20 (so √(2gh) and √(gr) are multiples
  of 0.7 and 1.4), perfect-square radii for √(5gr) = 7√r, Pythagorean momenta in two dimensions, and box pulls built
  backwards from a whole final speed. Entrance generators: `spring-friction` needs a quadratic and says “A calculator
  may be used.”; `chain-pull` and `string-slack` do not.
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake on every branch; value tables are
  filtered so no named mistake lands within 1.5% of the answer, and the kit's `numeric` also rejects such a seed.
- **Verification.** Where it can, `verify` finds the answer another way than the closed formula: graph work by summing
  the area under the graph, spring, slide and friction problems by stepping the motion (RK4), and the vertical circle
  by carrying the bob round step by step.
- **Lab defaults kept out.** No question uses the energy lab's defaults (2 kg, a 20° slope, 6 m/s, no friction) or the
  collision lab's (2 kg on 1 kg at rest, 3 m/s, e = 1), and no lesson check reuses the numbers of the block above it.
  The scenes lab was added after the questions: its own numbers (40 N/m, 0.3 m, 2.5 kg; a 1.4 m string at 8.8 m/s with
  0.7 kg; 0.5 kg pucks at 2.5 m/s) were chosen to be in no question, card or template table.
- **Storyboard marks** equal the exam note's and the long answer's: `sb-we-theorem` 3 (hw 8), `sb-spring` 2 (hw 17),
  `sb-elastic` 5 (hw 23), `sb-vertical-circle` 5 (hw 28).
- **Restitution.** The coefficient of restitution is not in the CBSE lines or the reprint and is not taught; collisions
  are elastic, perfectly inelastic, or described in words.

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode (to add at merge) |
|---|---|---|---|---|---|---|---|
| `work-constant` | Work by a constant force; the scalar product | `phy11-03:scalar-product` | all | full | 5.2, 5.3 | 1–3 | `phy11-05.lab.energy` mode `work` |
| `variable-force` | Work by a variable force | `work-constant` | all | full | 5.5 | 1–2 | `phy11-05.lab.energy` mode `work` |
| `kinetic-energy` | Kinetic energy | `work-constant`, `phy11-04:second-law` | all | full | 5.4 | 1–2 | `phy11-05.lab.energy` mode `energy` |
| `work-energy-theorem` | The work–energy theorem | `kinetic-energy`, `variable-force`, `phy11-02:kinematic-equations` | all | full | 5.2, 5.6 | 1–3 | `phy11-05.lab.energy` mode `work` |
| `potential-energy` | Potential energy; conservative and non-conservative forces | `work-energy-theorem` | all | full | 5.7 | 1–3 | `phy11-05.lab.energy` mode `friction` |
| `spring` | Potential energy of a spring | `potential-energy`, `variable-force`, `phy11-04:common-forces` | all | full | 5.9 | 1–2 | `phy11-05.lab.scenes` mode `spring` |
| `energy-conservation` | Conservation of mechanical energy | `potential-energy`, `work-energy-theorem` | all | full | 5.8 | 1–3 | `phy11-05.lab.energy` mode `energy` (mode `friction` for losses) |
| `power` | Power | `work-constant` | all | full | 5.10 | 1–3 | `phy11-05.lab.energy` mode `work` |
| `collisions-elastic` | Elastic collisions in one dimension | `kinetic-energy`, `phy11-04:momentum-conservation` | all | full | 5.11.1, 5.11.2 | 1–5 | `phy11-05.lab.collisions` mode `elastic` |
| `collisions-inelastic` | Inelastic collisions | `collisions-elastic` | all | full | 5.11.1, 5.11.2 | 1–3 | `phy11-05.lab.collisions` mode `inelastic` (mode `bare` to explore) |
| `collisions-2d` | Collisions in two dimensions | `collisions-inelastic`, `phy11-03:resolution` | all | full | 5.11.3 | 2–3 | `phy11-05.lab.scenes` mode `glance` |
| `vertical-circle` | Motion in a vertical circle | `energy-conservation`, `phy11-04:circular-dynamics` | all | full | none (one worked example in 5.8) | 1–5 | `phy11-05.lab.scenes` mode `loop` |

“all” is cbse11, jee-main, jee-adv, neet. The Discover level (L01) points at `phy11-05.lab.energy` (mode `energy` fits
it best).

**Misconceptions to target:**
- the angle left out, sine for cosine, dividing by cos θ; component signs dropped, one component only, sums multiplied;
  effort taken as work; work done by a force at right angles to the motion; the sign of a work taken from another
  force;
- the peak force times the whole distance; only the flat part of an F–t graph; a trapezium taken as a triangle; area
  below the axis added or left out; an extended body raised by its length instead of its centre's rise; the whole mass
  raised;
- the ½ or the square dropped; km/h not converted; the root forgotten; ratios inverted; equal kinetic energies taken as
  equal momenta; kinetic energy thought linear in v or p; the increase in speed squared; the mass thought needed for a
  ratio; the heavier body thought always to have more energy;
- the kinetic energy given as a force; friction left out of the net work or μm used for μmg; the starting kinetic
  energy dropped; speeds added; one force's work (the applied force, or gravity) taken as the net work; works added
  without signs; no force thought to work on a body at steady speed; derivation steps out of order;
- the final height used for a rise; g dropped; heights added; the minus in F = −dU/dx dropped; U given as F; a power not
  brought down; gravity's work thought path-dependent; friction thought conservative or its work to cancel on a round
  trip; energy thought destroyed by friction; the force read from the value of U, or thought greatest at its minimum;
- ½k(x₂ − x₁)² for ½k(x₂² − x₁²); the starting stretch forgotten; cm not converted; friction left out of, or added to,
  a spring problem; the stiffer spring thought always to store more;
- the length of a slope used for its height; the final kinetic energy, the starting potential energy, or their sum
  given as a loss; the landing speed thought to depend on the direction of a throw; kinetic energy thought kept in
  every bounce; a loop's top taken one radius up; the least speed given for the actual speed;
- the work given as the power; the time multiplied; the slope or the resistance left out; the whole weight for
  mg sin θ; the kWh taken as power; the kilo or the hour forgotten;
- velocities always swapped; an elastic collision treated as sticking; v₁ and v₂ swapped; the sign of a rebound
  dropped; a free body treated as a wall; the kinetic energy shared equally; the at-rest results used for a moving
  target;
- the kinetic energy after taken as the loss; all the kinetic energy lost; velocities averaged; one mass for the total;
  kinetic energy conserved in an inelastic collision or an explosion; momentum thought lost with kinetic energy;
- perpendicular momenta added or subtracted; velocities added without masses; the wrong mass; the velocity ratio for
  tan α, or the ratio inverted; equal angles, both on one side, or no deflection in a glancing collision;
- zero speed allowed at the top; top and bottom values swapped; the speed thought unchanged round the circle; the weight
  pointed outwards at the top, left out, or taken as the tension; a centrifugal force balancing the weight; the string
  thought to slacken only at the top, or v² = gr used at every height; the tension thought to do work; a rod treated as
  a string; a rise of r for 2r.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $W = \vec{F}\cdot\vec{d} = Fd\cos\theta$ | J = N m | constant force | only F cos θ acts along the motion |
| $W = \int F\,dx$ = area under F–x | area below the axis negative | any force along x | sum F Δx over small steps |
| $K = \tfrac{1}{2}mv^2 = p^2/2m$ | J | — | work to bring m from rest to v |
| $W_{\text{net}} = K_f - K_i$ | all forces, with signs | always | the second law over a displacement |
| $\Delta U = -W$, $F = -dU/dx$, $U = mgh$ | h from a stated zero | conservative forces | path-independent work can be stored |
| $F = -kx$, $U = \tfrac{1}{2}kx^2$ | k in N/m, x in m | elastic limit | the triangle under F = kx |
| $K + U$ constant; $W_{\text{friction}} = \Delta(K + U)$ | | first form: only conservative forces work | ΔK = W, ΔU = −W |
| $P = W/t = \vec{F}\cdot\vec{v}$; 1 kWh = 3.6 × 10⁶ J | W = J/s | — | rate of doing work |
| $v_1 = (m_1 - m_2)u_1/(m_1 + m_2)$, $v_2 = 2m_1u_1/(m_1 + m_2)$ | signed velocities | elastic, head-on, m₂ at rest | momentum and kinetic energy |
| $m_1u_1 + m_2u_2 = (m_1 + m_2)v$ | | bodies stick | momentum only |
| $\sum p_x$, $\sum p_y$ conserved; $\tan\alpha = p_y/p_x$ | | no external force in the plane | momentum is a vector |
| $v_{\text{top}} \ge \sqrt{gr}$, $v_{\text{bottom}} \ge \sqrt{5gr}$, $T_b - T_t = 6mg$ | | string; rod needs √(4gr) | T ≥ 0 at the top, energy over 2r |

## Derivations the board expects

1. **Work as a scalar product, with signs** (3 marks; hw 3).
2. **Work by a variable force as the area under F–x** (2 marks; hw 5).
3. **The work–energy theorem for a constant force** (3 marks; storyboard `sb-we-theorem`, hw 8); for a variable force
   in order (3 marks; hw 9).
4. **Conservative forces and gravity's path-independent work** (3 marks; hw 13).
5. **The potential energy of a spring, ½kx²** (2 marks; `sb-spring`, hw 17).
6. **Mechanical energy of a freely falling body** (3 marks; hw 20).
7. **An elastic collision in one dimension, with the special cases** (5 marks; `sb-elastic`, hw 23).
8. **The least speeds and the tensions in a vertical circle** (5 marks; `sb-vertical-circle`, hw 28).

## Diagrams to draw and label

- A force at an angle θ to the displacement, with F cos θ along the motion.
- An F–x graph with positive and negative areas shaded; the triangle under F = kx.
- A U–x graph with the force pointing downhill and zero where the graph is flat.
- A bob in a vertical circle: T and mg at the top and at the bottom; the zero of potential energy at the lowest point.
- Two bodies meeting at right angles, with p₁, p₂ and the resultant at α.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Work at an angle; work from vectors; zero and negative work | numeric / mcq / ar / long | foundation to board |
| Work from an F–x graph; the area derivation; a hanging chain | numeric / mcq / long | practice to entrance |
| Kinetic energy; ratios with equal p or equal K | numeric / mcq / ar | foundation / practice |
| Stopping forces; speed after a rough pull; speed from an F–x graph; the theorem and its derivation | numeric / mcq / ar / long / order | foundation to board |
| Potential-energy change; force from U(x) or a U–x graph; conservative forces | numeric / mcq / ar / long / statements | foundation to entrance |
| Spring energy, extra stretch, greatest compression, with friction | numeric / mcq / long | foundation to entrance |
| Smooth slides; landing speed of a throw; energy lost on a slide; free-fall energy | numeric / mcq / ar / long | foundation to board |
| Power of a lift or a climber; a car up a slope; the kWh | numeric / mcq | foundation to complex |
| Elastic head-on collisions; the derivation; equal masses | numeric / mcq / long / integer | foundation to entrance |
| Coupling and kinetic-energy loss; what is conserved in which collision | numeric / mcq / ar / match | foundation to entrance |
| Two lumps meeting at right angles; an exploding shell; a glancing elastic collision | numeric / mcq | practice / complex |
| Least speeds; tension at the top; where the string goes slack; rod or string | numeric / mcq / ar / long / multi | foundation to entrance |
| Case study: a loop-the-loop ride (speeds at the bottom and the top, the track's push at the top) | mcq (case) | board |

## Labs

Three labs (`content/src/phy11-05/lab.ts`): `phy11-05.lab.energy` (modes `energy`, `work`, `friction`),
`phy11-05.lab.collisions` (modes `elastic`, `inelastic`, `bare`) and `phy11-05.lab.scenes` (modes `spring`, `loop`,
`glance`: the spring, the vertical circle and two-dimensional collisions, added with the XI-6 labs, whose model it
shares). Every lesson opens with its lab mode, as in the concept table above. The Discover level opens
`phy11-05.lab.energy`.
