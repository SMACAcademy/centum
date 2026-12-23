# Chapter map: Physics Class XI, chapter 6, Systems of Particles and Rotational Motion (`phy11-06`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 6 and the research notes (cbse-physics §2.1 row 6):
- the CBSE 2026-27 lines are the centre of mass of a two-particle system, of a rigid body and of a uniform rod;
  momentum conservation and centre of mass motion; moment of a force, torque; angular momentum, its conservation and
  applications; equilibrium of rigid bodies; rigid body rotation and the equations of rotational motion; the comparison
  of linear and rotational motions; moment of inertia; radius of gyration; values of moments of inertia for simple
  geometrical objects (no derivation);
- the reprint's body has sections 6.1 to 6.12 (centre of mass, its motion, momentum of a system, the vector product,
  angular velocity, torque and angular momentum, equilibrium, moment of inertia, kinematics and dynamics of rotation
  about a fixed axis, angular momentum about a fixed axis). Its worked examples and exercises are not used or twinned
  number for number;
- **the parallel and perpendicular axes theorems** are in neither the CBSE lines nor the reprint. JEE Main, JEE Advanced
  and NEET name them, so `axes-theorems` is an Entrance extra tagged for those three;
- **rolling** is only described in the reprint's 6.1, without its mechanics. Of the four syllabuses only JEE Advanced
  names it, so `rolling` is tagged `jee-adv` alone (as XI-4 did with `pseudo-force`);
- the vector product is a CBSE line of Chapter 3 (taught in XI-3 as `phy11-03:vector-product`); here it is used for
  v = ω × r, τ = r × F and l = r × p;
- every board item carries `cbse11` (Class XI). The seven entrance-form generators (`cm-hole`, `burst-range`,
  `child-jump`, `axis-parallel`, `sheet-axis`, `roll-ke`, `roll-speed`) and hw 35 and 36 carry no cbse11 and sit only
  in the optional Entrance form level.

Choices the chapter makes:
- **Twelve concepts.** The pack rules allow at most 12. The momentum of a system joins the motion of the centre of mass
  (`cm-motion`), the couple joins `torque`, and the radius of gyration joins `moment-of-inertia`.
- **L = Iω comes after the moment of inertia.** `angular-momentum` covers l = r × p and dL/dt = τ (reprint 6.7);
  L = Iω and conservation about a fixed axis (6.12) come after `rotational-dynamics`, in the reprint's order.
- **Axis and sense.** Every torque, angular momentum and moment of inertia names its point or axis. Signed answers name
  their positive direction (“Take the direction in which the wheel turns as positive, and give the answer with its
  sign.”); vector items give the direction with $\hat{k}$.
- **Moments of inertia.** Each question gives the value or states the standard result it uses (“About this axle the
  moment of inertia of the disc is ½MR².”). No item asks for a derivation of a value. `roll-ke` and `roll-speed` name
  the body only: recalling its value is part of the entrance question.
- **g and π.** g = 9.8 m/s² (`fact('g')`) wherever a weight is needed, and stated. Items with 2π print “Take π = 3.14.”,
  and the kit's `hand` check makes sure that the rounding does not change the third figure.
- **By hand (XI-3 Ruling 3).** CBSE generators print the sines and cosines they need, use whole roots (I/M a perfect
  square) and tidy quotients. Of the entrance generators only `roll-speed` needs a root that is not whole; it says “A
  calculator may be used.”
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake on every branch; value tables are
  filtered so no named mistake lands within 1.5% of the answer, and the kit's `numeric` also rejects such a seed.
- **Verification.** `verify` finds the answer another way than the closed formula: moments of inertia by summing r² dm
  over slices, rotations by stepping θ and ω through time, conservation by steps of dI or by a rubbing torque,
  equilibrium by moments about another point.
- **No given-away answers.** No number set of a lesson example, a check or a card is a case that a generator can draw or
  that a hand-written question sets. Nor is any of them a lab's opening case: 1 kg and 4 kg on a 1 m rod; a shell
  at 28 m/s and 30°; a 4 kg disc of radius 0.5 m with 5 N at 0.4 m; 24 kg against 36 kg on a see-saw; a 3 kg disc of
  radius 0.2 m; a disc rolling down 2.4 m at 30°; a wheel of radius 0.2 m at 2 m/s.
- **Storyboard marks** equal the exam note's and the long answer's, 3 each: `sb-cm-motion` (hw 7), `sb-dl-dt` (hw 11),
  `sb-rot-ke` (hw 19), `sb-torque-alpha` (hw 24).

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode (to add at merge) |
|---|---|---|---|---|---|---|---|
| `centre-of-mass` | Centre of mass | `phy11-02:frame-position`, `phy11-03:scalars-vectors` | all | full | 6.1, 6.2 | 1–3 | `phy11-06.lab.com` mode `balance` |
| `cm-motion` | Motion of the centre of mass; momentum of a system | `centre-of-mass`, `phy11-04:momentum-conservation` | all | full | 6.3, 6.4 | 1–3 | `phy11-06.lab.com` mode `burst` |
| `angular-velocity` | Angular velocity; v = ω × r | `phy11-03:circular-motion`, `phy11-03:vector-product` | all | full | 6.5, 6.6 | 1–2 | — |
| `torque` | Torque; the couple | `phy11-03:vector-product`, `angular-velocity` | all | full | 6.7.1, 6.8 | 1–2 | `phy11-06.lab.rotation` mode `torque` |
| `angular-momentum` | Angular momentum and torque | `torque`, `phy11-04:second-law` | all | full | 6.7 | 1–3 | — |
| `rigid-equilibrium` | Equilibrium of a rigid body; centre of gravity | `torque`, `centre-of-mass`, `phy11-04:equilibrium` | all | full | 6.8 | 1–3 | `phy11-06.lab.rolling` mode `equilibrium` |
| `moment-of-inertia` | Moment of inertia and radius of gyration | `angular-velocity`, `phy11-05:kinetic-energy` | all | formula-only (values) | 6.9 | 1–3 | `phy11-06.lab.rotation` mode `inertia` |
| `rotational-kinematics` | Equations of rotational motion | `angular-velocity`, `phy11-02:kinematic-equations` | all | full | 6.10 | 1–3 | — |
| `rotational-dynamics` | Dynamics of rotation about a fixed axis | `moment-of-inertia`, `rotational-kinematics`, `phy11-05:work-energy-theorem`, `phy11-04:connected-bodies` | all | full | 6.9, 6.11 | 2–3 | `phy11-06.lab.rotation` mode `torque` |
| `angular-momentum-conservation` | Angular momentum about a fixed axis; its conservation | `angular-momentum`, `moment-of-inertia`, `rotational-dynamics` | all | full | 6.7.2, 6.12 | 1–3 | — |
| `axes-theorems` | Parallel and perpendicular axes theorems | `moment-of-inertia` | jee-main, jee-adv, neet | full | none | 4 | `phy11-06.lab.rolling` mode `axes` |
| `rolling` | Rolling without slipping | `rotational-dynamics`, `cm-motion`, `phy11-05:energy-conservation` | jee-adv | full | none (described in 6.1) | 4 | `phy11-06.lab.rolling` mode `race` (mode `wheel` for the speeds of its points) |

## Misconceptions

Each concept lists its own in `concepts.ts`; every wrong option and numeric error points to one of them. The ones the
chapter works hardest on: the centre of mass at the middle whatever the masses; an internal force moving the centre of
mass; one linear speed for all points of a wheel; torque judged by the size of the force; no angular momentum without a
circle; zero net force taken as full equilibrium; the beam's weight left out; one moment of inertia whatever the axis;
the tension taken as the weight on a heavy pulley; kinetic energy conserved together with angular momentum.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $X = \sum m_ix_i/\sum m_i$; $m_1r_1 = m_2r_2$ | m | any system | average position of the mass |
| $M\vec{V} = \vec{P}$, $M\vec{A} = \vec{F}_{\text{ext}}$ | | always | internal forces cancel |
| $\omega = 2\pi N/60$, $v = \omega r$, $\vec{v} = \vec{\omega}\times\vec{r}$ | rad/s | rigid body, fixed axis | same angle for all points |
| $\vec{\tau} = \vec{r}\times\vec{F}$, $\tau = rF\sin\theta$; couple $Fd$ | N m | about a stated point | only F sin θ turns |
| $\vec{l} = \vec{r}\times\vec{p}$, $d\vec{L}/dt = \vec{\tau}_{\text{ext}}$ | kg m²/s | same fixed point | product rule |
| $\sum\vec{F} = 0$, $\sum\vec{\tau} = 0$ | | equilibrium | P and L constant |
| $I = \sum mr^2 = Mk^2$ | kg m² | one stated axis | ½mv² with v = ωr |
| $\omega = \omega_0 + \alpha t$, $\theta = \omega_0t + \tfrac{1}{2}\alpha t^2$, $\omega^2 = \omega_0^2 + 2\alpha\theta$ | rad, s | α constant | integration |
| $\tau = I\alpha$, $K = \tfrac{1}{2}I\omega^2$, $P = \tau\omega$ | | fixed axis | power = rate of change of K |
| $L = I\omega$, $I_1\omega_1 = I_2\omega_2$ | | no external torque about the axis | dL/dt = 0 |
| $I = I_{\text{cm}} + Md^2$; $I_z = I_x + I_y$ | | any body; flat bodies | r² = x² + y² |
| $K = \tfrac{1}{2}mv^2(1 + \beta)$, $a = g\sin\theta/(1 + \beta)$ | β = I/mR² | rolling without slipping | contact point at rest |

## Derivations the board expects

1. **The centre of mass of two particles** (3 marks; hw 3).
2. **The centre of mass moves with MA = F_ext** (3 marks; storyboard `sb-cm-motion`, hw 7).
3. **dL/dt = τ_ext for a system** (3 marks; `sb-dl-dt`, hw 11).
4. **The kinetic energy of rotation and the meaning of I** (3 marks; `sb-rot-ke`, hw 19).
5. **θ = θ₀ + ω₀t + ½αt²** in order (3 marks; hw 22).
6. **τ = Iα from work and power** (3 marks; `sb-torque-alpha`, hw 24).

Stated with reasons, not derived: the conditions of equilibrium (hw 16) and the conservation of angular momentum with
examples (hw 27), 3 marks each.

## Diagrams to draw and label

- A force at a point, with r, θ and the perpendicular distance r sin θ.
- A beam on two supports and a ladder on a smooth wall, with every force and the weight at the middle.
- A block on a cord round a pulley: T and mg on the block, T on the rim.
- An ω–t graph with the angle turned as the area.
- A rolling wheel: at rest at the contact point, v at the centre, 2v at the top (JEE Advanced).

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Two balls on a rod; a heavy rod with a load; a hole in a disc | numeric / mcq / ar / long | foundation to entrance |
| Velocity of the centre of mass; walking on a raft; two astronauts; a bursting shell | numeric / mcq / ar / long | foundation to entrance |
| Rim speeds from rev/min; v = ω × r | numeric / mcq / ar | foundation / practice |
| Torque at an angle; torque from vectors; a force through the hinges | numeric / mcq | foundation / practice |
| Angular momentum on a straight path; dL/dt = τ | numeric / mcq / ar / long | foundation to board |
| See-saw; plank on trestles; ladder on a smooth wall; a balanced metre rule | numeric / mcq / ar / long | foundation to complex |
| Σmr² about an axis; radius of gyration; ring against disc; ½Iω² | numeric / mcq / ar / long / match | foundation to entrance |
| Angular acceleration; revolutions counted; angle to stop; an ω–t graph; the equations in order | numeric / mcq / order | foundation to board |
| A cord on a disc; shaft power; a block on a heavy pulley; τ = Iα | numeric / mcq / long | foundation to complex |
| L = Iω; arms in or out; one disc on another; work done by the arms; a jump on to a platform | numeric / mcq / ar / long / statements | foundation to entrance |
| Parallel and perpendicular axes; a square frame of rods | numeric / mcq / integer | entrance |
| Energy and speed of a rolling body; the race down a slope; speed of a point on the rim | numeric / mcq / multi | entrance |
| Case study: a potter's kick wheel (I, α, kinetic energy) | mcq (case) | board |

## Labs

Labs are written separately (`content/src/phy11-06/lab.ts` is a placeholder until then): `phy11-06.lab.com` (modes
`balance`, `burst`), `phy11-06.lab.rotation` (modes `torque`, `inertia`) and `phy11-06.lab.rolling` (modes
`equilibrium`, `axes`, `race`, `wheel`). The lab mode for each concept's lesson is in the concept table above; no lesson
has a lab block yet, and each lesson has room for one. The Discover level opens `phy11-06.lab.com`; until the labs
merge, content:check reports “unknown lab phy11-06.lab.com” for L01, and the content test “phy11-06 validates with the
full pack rules” fails on the same line.
