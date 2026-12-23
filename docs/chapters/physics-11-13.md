# Chapter map: Physics Class XI, chapter 13, Oscillations (`phy11-13`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 13 and the research notes (cbse-physics §2.1 row 13, jee-physics, neet-physics):
- the CBSE 2026-27 lines are periodic motion (period, frequency, displacement as a function of time, periodic functions);
  simple harmonic motion (SHM) and its equation; phase; SHM and uniform circular motion; oscillations of a loaded spring
  (restoring force, force constant); kinetic and potential energy in SHM; the simple pendulum with the derivation of its
  period. JEE Main and NEET name the same topics, but for the link with circular motion;
- the reprint's body has sections 13.2 to 13.8. Its worked examples and exercises are not used or twinned number for number;
- **JEE Advanced** names linear and angular SHM, damped and forced oscillation (in one dimension) and resonance. It does not
  name periodic motion in general, so `periodic-motion` leaves `jee-adv` out;
- **damped, driven and angular oscillations** are named by JEE Advanced alone. `damped-forced` and `angular-shm`, their
  lessons, checks, four generators and hw 31–33 carry `jee-adv` only, and the text says "JEE Advanced", never "extra". The
  exam note of `damped-forced` mentions the one experiment of the other exams that touches it, the square of a pendulum's
  amplitude against time;
- **the circle behind SHM** (`shm-circle`) carries all four tags. CBSE names it; JEE Main and NEET name phase, which is the
  angle on that circle; for JEE Advanced it is the usual way to a time in linear SHM;
- **two springs that both act on the block** (`springs-both`, hw 18, check 8) carry all four tags. They need Hooke's law
  only, used twice, and that is the loaded spring;
- **springs in series and a piece of a spring** (`springs-series`, `cut-spring`, hw 17) are named by no syllabus line, but
  entrance papers ask them. They carry the three entrance tags without `cbse11`. Lesson, card and quick sheet call them
  "Extra", as the lab does.

Choices the chapter makes:
- **Twelve concepts**, with the ids that the labs use. None was changed.
- **Letters.** x = A cos(ωt + φ), φ in radians; every question that needs it says whether a cosine or a sine is used.
  Angles on the circle are also given in degrees where only a share of the turn is needed. k is the constant of any force
  law F = −kx, κ that of a torque, s the stretch of a hanging spring at rest. K and U in lessons are the KE and PE of the lab and
  the generators; the lesson says so, and that the lab's "spring constant" is the force constant.
- **Constants.** g = 9.8 m/s² or, where it makes the root come out, 10 m/s², always printed. π = 3.14 is printed wherever it
  is needed. **π² = 10 is not used**: it is 1.3% off and would mark a learner wrong who uses the full π. Periods are
  multiples of 6.28 instead, and the slope of T² against L has 4π² = 39.5 printed.
- **By hand.** k/m, s/g and the ratios of periods are perfect squares, or sines and cosines of 30°, 45° and 60° that are
  printed. The answers are worked out with the full π; tables keep only cases in which the way by hand gives the same
  within the tolerance. "A calculator may be used" stands on entrance items only.
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake on every branch; tables are filtered
  so that no named mistake lands within 1.5% of the answer.
- **Verification.** `verify` finds the answer another way than the closed formula where there is one: periods and travel times
  by stepping the motion, energies from the work against the force in strips, amplitudes of a sum by sampling a turn, the
  release from an empty spring by energy alone, bodies on a nail as many small bits.
- **No given-away answers.** A script compared every distinct generator question and every hand-written one with each
  lesson sum, check, figure, card, quick-sheet line, hand-written question and line of the lab file, by quantity and unit. The
  lab's own ratios (mass or length times 4, twice the amplitude, half a spring, A to A/2, x = A/2 and 0.707 A for energies,
  bob of five times the mass, disc of twice the radius) are not asked as ratios.
- **Storyboard marks** equal the hand-written items': `sb-shm-energy` 3 (hw 37); `sb-pendulum-period` 3 (hw 21, and part (a) of
  hw 28).

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode |
|---|---|---|---|---|---|---|---|
| `periodic-motion` | Periodic motion | `phy11-02:x-t-graphs`, `phy11-03:circular-motion` | cbse11, jee-main, neet | full | 13.2 | 1–2 | `phy11-13.lab.spring` mode `motion` |
| `shm-equation` | The equation of SHM | `periodic-motion` | all | full | 13.3 | 1–2 | `phy11-13.lab.spring` mode `motion` |
| `phase` | Phase | `shm-equation` | all | full | 13.3 | 1–2 | `phy11-13.lab.spring` mode `circle` |
| `shm-circle` | SHM and uniform circular motion | `phase`, `phy11-03:circular-motion` | all | full | 13.4 | 1–3 | `phy11-13.lab.spring` mode `circle` |
| `shm-velocity-acceleration` | Velocity and acceleration in SHM | `shm-circle`, `phy11-02:calculus-motion` | all | full | 13.5 | 1–3 | `phy11-13.lab.spring` mode `motion` |
| `shm-force-law` | The force law of SHM | `shm-velocity-acceleration`, `phy11-04:second-law` | all | full | 13.6 | 1–2 | `phy11-13.lab.spring` mode `motion` |
| `spring-oscillator` | A block on a spring | `shm-force-law`, `phy11-05:spring` | all | full | 13.6 | 1–3 | `phy11-13.lab.spring` mode `motion` |
| `spring-combinations` | Two springs | `spring-oscillator` | all (series, piece of a spring: entrance) | full | 13.6 | 1–3 | `phy11-13.lab.spring` mode `springs` |
| `shm-energy` | Energy in SHM | `spring-oscillator`, `phy11-05:energy-conservation` | all | derivation-required | 13.7 | 1–3 | `phy11-13.lab.spring` mode `energy` |
| `simple-pendulum` | The simple pendulum | `shm-force-law`, `phy11-06:torque`, `phy11-04:pseudo-force` | all | derivation-required | 13.8 | 1–5 | `phy11-13.lab.pendulum` mode `pendulum` |
| `damped-forced` | Damped and driven oscillations | `shm-energy`, `phy11-04:friction` | jee-adv | full | none | 3–4 | `phy11-13.lab.pendulum` mode `damped` |
| `angular-shm` | Angular SHM | `simple-pendulum`, `phy11-06:moment-of-inertia`, `phy11-06:axes-theorems` | jee-adv | full | none | 3–4 | `phy11-13.lab.pendulum` mode `angular` |

## Misconceptions

Each concept lists its own in `concepts.ts`; every wrong option and numeric error points to one of them. The ones the
chapter works hardest on: every periodic motion taken for SHM; half an oscillation counted as a whole one; ω taken for the
frequency; the phase read in degrees; φ fixed from the place without the direction; equal ways in equal times; no
acceleration where the body stops; v = u + at in SHM; a force that points back taken for F = −kx; a wider swing that takes
longer on a spring; g in the period of a spring; the end of the empty spring taken for the middle of the swing; springs on
opposite sides that cancel; a piece of a spring taken for softer; energy proportional to the amplitude; energies with the
frequency of x; the mass in the period of a pendulum; the string alone taken for the length; the motion of a lift taken for
its acceleration; the amplitude of a damped swing that falls by equal lengths; a driven body that keeps its own frequency; the
moment of inertia about the wrong axis.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $f = 1/T$, $\omega = 2\pi f$ | T in s, f in Hz, ω in rad/s | every periodic motion | one oscillation is a phase of 2π |
| $x = A\cos(\omega t + \varphi)$ | φ in radians | SHM, x from the middle | projection of uniform circular motion |
| $a\sin\omega t + b\cos\omega t$: $A = \sqrt{a^2 + b^2}$ | same ω in both | SHM | a quarter of a period apart |
| $v = \pm\omega\sqrt{A^2 - x^2}$, $v_{max} = \omega A$ | A in m | SHM | slope of x |
| $a = -\omega^2x$, $a_{max} = \omega^2A$ | | SHM | slope of v |
| $F = -kx$, $T = 2\pi\sqrt{m/k}$ | k in N/m | restoring force proportional to x | F = ma |
| $T = 2\pi\sqrt{s/g}$ | s stretch at rest | hanging spring, Hooke's law | mg = ks |
| $k = k_1 + k_2$ | both act on the block | Hooke's law | the forces add |
| $1/k = 1/k_1 + 1/k_2$ (entrance) | in series | Hooke's law | the stretches add |
| $U = \tfrac{1}{2}kx^2$, $E = \tfrac{1}{2}kA^2$ | from the middle | no friction | sin² + cos² = 1 |
| $T = 2\pi\sqrt{L/g}$ | L to the centre of the bob | small swings | k = mg/L |
| $A = A_0e^{-bt/2m}$, $E = E_0e^{-bt/m}$ (JEE Advanced) | b in kg/s | weak drag −bv | equal factors in equal times |
| $A = F_0/\sqrt{m^2(\omega_0^2 - \omega^2)^2 + b^2\omega^2}$ (JEE Advanced) | ω of the force | steady state | at ω₀ only the drag is left |
| $T = 2\pi\sqrt{I/\kappa}$, $T = 2\pi\sqrt{I/(mgd)}$ (JEE Advanced) | I about the axis of turning | torque −κθ; small swings | I for m, κ for k |

## Derivations the board expects

1. **Period of the simple pendulum** (3 marks; `sb-pendulum-period`, hw 21 in order, hw 28 with two short parts for 5 marks).
2. **Energy in SHM** (3 marks; `sb-shm-energy`, hw 37).

Long answers beside these: projection of uniform circular motion with v and a (3 marks; hw 8), the hanging spring (3; hw 15).

## Diagrams to draw and label

- x, v and a against time.
- The circle with the angle ωt + φ and the projection of the point.
- Kinetic, potential and total energy against x.
- The simple pendulum with its forces.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Counting oscillations; period of a sum; reading a graph; a ball that jumps; is a sum always periodic | numeric / mcq / ar | foundation to board |
| Reading an equation; place at a time; way covered; sine and cosine together; a start at the left end; a shifted middle | numeric / mcq | foundation to practice |
| φ from the start; a delay as a phase; two bodies that meet | mcq / numeric | foundation to practice |
| Shadow of a point; time between two places; a larger circle; projection as SHM | mcq / numeric / ar / long | foundation to board |
| Greatest values; acceleration at a place; A or T from two greatest values; ω from two speeds; shapes of graphs; a coin on a plate | numeric / mcq / ar / integer / match | foundation to entrance |
| ω from a force law; T from an a–x graph; a floating cylinder; which forces give SHM | numeric / mcq / ar | foundation to board |
| Period; what changes it; hanging load; added load; let go from the empty spring; a slab lifted off | numeric / mcq / long / multi | foundation to entrance |
| Two springs on a block; one taken away | numeric / mcq | foundation to practice |
| Springs in series; a piece of a spring; two ways to hang a block | numeric / mcq | entrance |
| Total energy; energy and speed at a place; amplitude from two energies; three times the amplitude; clay that sticks; the derivation | numeric / mcq / ar / integer / long | foundation to entrance |
| What changes T; length of the thread; lift; g from a graph; a clock that goes wrong; a racing car that speeds up; free fall | mcq / numeric / ar / order / long / statements | foundation to entrance |
| Fading swing; steady driven swing; halving times | numeric / mcq / multi | entrance (JEE Advanced) |
| Added moment of inertia; ring, disc and rod on a nail; a longer wire | numeric / mcq | entrance (JEE Advanced) |
| Case study: the weighing chair of a space station (period, mass, why it works) | mcq (case) | board |

## Labs

Two labs, in `content/src/phy11-13/lab.ts`:
`phy11-13.lab.spring` (modes `motion`, `circle`, `energy`, `springs`) and `phy11-13.lab.pendulum` (modes `pendulum`,
`measure`, `damped`, `driven`, `angular`). Every lesson opens on the mode the concept table names. `measure` and `driven`
have no lesson of their own: the lesson `simple-pendulum` names "Find g", and `damped-forced` also teaches resonance. The
Discover level opens `phy11-13.lab.spring`.

## Open points for the examiner

All eight are ruled on in `docs/plans/rulings-xi-13.md`.

1. **`shm-circle` with all four tags**, although only CBSE names the link in words.
2. **`springs-both`, hw 18 and check 8 with `cbse11`**; series and a piece of a spring without it.
3. **π² = 10 is not offered**, so numericals use periods that are multiples of 6.28 (see above).
4. **hw 25, a racing car that speeds up**, has entrance tags only: CBSE names the pendulum, but the slanting effective g is an
   entrance form. The lift generator `pendulum-lift` carries `cbse11`, because the pseudo force of a lift is taught in XI-4.
5. **`clock-error` tells the learner that a root halves a small percentage.** The exact value differs by less than 0.2%.
6. **`driven-amplitude` prints the formula of the steady amplitude.** The skill asked is to use it and to see what happens
   at the natural frequency.
7. **hw 23** needs momentum conservation (XI-4) beside the energy.
8. **The energy derivation had no hand-written long answer.** The examiner added hw 37.
