# Chapter map: Physics Class XI, chapter 2, Motion in a Straight Line (`phy11-02`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 2 and the research notes (cbse-physics §2.1 row 2 and the CBSE–NCERT comparison row 2):
- the CBSE 2026-27 lines are frame of reference; motion in a straight line; elementary concepts of differentiation
  and integration for describing motion; uniform and non-uniform motion; average speed, average velocity,
  instantaneous velocity; uniformly accelerated motion; v-t and x-t graphs; relations for uniformly accelerated motion
  (graphical and calculus treatment);
- the reprint's body has sections 2.1 to 2.4 only (introduction and point objects, instantaneous velocity and speed,
  acceleration, the kinematic equations with their worked uses: free fall, the odd-number rule, stopping distance,
  reaction time). Its body no longer has sections on position, path length, displacement, average velocity or average
  speed (the summary still uses them), and the phrase "frame of reference" does not occur. CBSE lists all of these, so
  the chapter teaches them in full: `frame-position` and `calculus-motion` are original lessons, and `average-velocity`
  is taught from the CBSE line;
- relative velocity is in neither the CBSE lines nor the reprint body (the reprint's contents list still names 2.5,
  but there is no such section). It is an **Entrance extra** (concept `relative-velocity-1d`, no cbse11 tag, Entrance
  form only), tagged JEE Main, JEE Advanced and NEET, following XI-3 Ruling 2 (NEET's syllabus lists relative velocity
  under kinematics);
- every board item carries `cbse11` (Class XI).

Choices the chapter makes:
- **Frame.** Every prompt fixes the origin and the positive direction it needs (“east positive”, “+x is positive”,
  “take upwards as positive”), and signed answers say “with its sign”.
- **g and air resistance.** Every free-fall question says “take g = 9.8 m/s² and ignore air resistance” (the reprint's
  value, `fact('g')`). Two entrance items (hw 27 integer, hw 33 multi) use g = 10 m/s² and say so.
- **By hand (XI-3 Ruling 3).** CBSE generators choose heights h = 4.9t² for whole t, throw speeds that are multiples of
  4.9 or 7 m/s, speeds in km/h that are multiples of 18 (whole multiples of 5 m/s), perfect squares under every root,
  and answers with at most two decimals. No entrance item here needs a calculator, so none says so.
- **Named mistakes (XI-3 Ruling 6).** Every value table is filtered up front so that no named mistake lands within
  1.5% of the answer; the kit's `numeric` also rejects such a seed.

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode (to add at merge) |
|---|---|---|---|---|---|---|---|
| `frame-position` | Frame of reference, position and displacement | — | all | full | 2.1 (point objects); frame: none | 1 | `phy11-02.lab.motion` mode `position` |
| `average-velocity` | Uniform and non-uniform motion; average speed and velocity | `frame-position` | all | full | none in the body (summary only) | 1–2 | `phy11-02.lab.motion` mode `position` |
| `x-t-graphs` | Position–time graphs | `average-velocity` | all | full | 2.2 | 1–2 | `phy11-02.lab.motion` mode `position` |
| `instantaneous-velocity` | Instantaneous velocity and speed (v = dx/dt) | `x-t-graphs` | all | full | 2.2 | 1–2 | `phy11-02.lab.motion` mode `velocity` |
| `acceleration` | Acceleration: average and instantaneous; signs | `instantaneous-velocity` | all | full | 2.3 | 1–2 | `phy11-02.lab.motion` mode `acceleration` |
| `v-t-graphs` | Velocity–time graphs: slope and area | `acceleration` | all | full | 2.3 | 1–3 | `phy11-02.lab.motion` mode `velocity` |
| `calculus-motion` | Differentiation and integration for motion | `instantaneous-velocity`, `acceleration` | all | full | none (original) | 2–3 | `phy11-02.lab.motion` mode `acceleration` |
| `kinematic-equations` | Uniformly accelerated motion: the three equations | `v-t-graphs`, `calculus-motion` | all | full | 2.4 | 2–5 | `phy11-02.lab.motion` mode `acceleration` |
| `free-fall` | Free fall and vertical throws; the odd-number rule | `kinematic-equations` | all | full | 2.4 (worked uses) | 1–3 | `phy11-02.lab.relative` mode `freefall` |
| `stopping-distance` | Stopping distance and reaction time | `kinematic-equations` | all | full | 2.4 (worked uses) | 1–3 | `phy11-02.lab.motion` mode `velocity` |
| `relative-velocity-1d` | Relative velocity in one dimension (Entrance) | `average-velocity`, `kinematic-equations` | jee-main, jee-adv, neet | full | none | — | `phy11-02.lab.relative` mode `cars` |

“all” is cbse11, jee-main, jee-adv, neet. The Discover level (L01) points at `phy11-02.lab.motion` (mode `position` or
`velocity` fits it best).

**Misconceptions to target:**
- rest taken as absolute; displacement taken as the path length; its sign dropped; position taken as distance
  travelled; only tiny bodies taken as point objects;
- the mean of two speeds for the average speed; a round trip given an average velocity; one leg used as the whole
  path; the legs' times swapped; motion called uniform over chosen intervals only, or when the speed changes steadily;
  the equal-distance and equal-time results swapped;
- the x–t graph read as the path; its height read as the velocity; a falling line read as slowing down; a flat line
  read as motion; a curve read as constant velocity; Δt/Δx; a vertical line thought possible;
- x/t for the instantaneous velocity; the power not brought down; the position given as the velocity; a speedometer
  reading taken as a velocity;
- negative acceleration always taken as slowing down; zero velocity taken to mean zero acceleration; one derivative
  for the acceleration; km/h left unconverted; v/t for Δv/Δt; no acceleration without a turn;
- the top speed times the whole time; only the steady part counted; the trapezium taken as one triangle; area and
  slope swapped; a negative acceleration expected only with a negative velocity;
- v = u + at used for a changing a; the end value times the time; the starting value dropped; integrating twice;
  differentiating instead;
- the ½ or the 2 dropped; the square root forgotten; the distance in n seconds for the nth second; (v − u)² for
  v² − u²; distance proportional to t from rest; the order of a derivation;
- heavier bodies falling faster; zero acceleration at the top; the time to the top for the time of flight; a thrown
  ball treated as dropped; the launch-level time for a throw from a roof; 1 : 4 : 9 for the odd-number rule; the speed
  drawn for the velocity;
- braking distance proportional to the speed, fixed, or as its square root; the reaction distance left out, or scaled
  as u²; u²/a; the time to stop given as a distance;
- (Entrance) speeds added for the same direction or subtracted for opposite ones; v_B − v_A; one train's length; the
  ground speed for the relative speed; catching up when the speeds match; meeting halfway.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $\Delta x = x_2 - x_1$ | m, signed | any frame fixed | end points only |
| $\bar{v} = \Delta x/\Delta t$; average speed = path length/Δt; equal distances $2v_1v_2/(v_1 + v_2)$ | m/s, km/h | any interval | path ≥ size of displacement |
| $v = dx/dt$, $a = dv/dt = d^2x/dt^2$ | m/s, m/s² | any motion | limit of the average |
| $v = v_0 + \int a\,dt$, $x = x_0 + \int v\,dt$ | | any a | areas under a–t and v–t |
| $v = u + at$, $x = ut + \tfrac{1}{2}at^2$, $v^2 = u^2 + 2ax$, $x = \tfrac{1}{2}(u + v)t$ | | constant a | slope and area of a straight v–t line |
| $s_n = u + \tfrac{a}{2}(2n - 1)$ | m | constant a | x(n) − x(n − 1) |
| $h = \tfrac{1}{2}gt^2$, $v^2 = 2gh$, $H = u^2/(2g)$, $T = 2u/g$ | g = 9.8 m/s² | no air resistance | a = −g, up positive |
| $d = u\,t_r + u^2/(2a)$; reaction time $t_r = \sqrt{2d/g}$ (falling ruler) | | steady braking | full speed while reacting |
| (Entrance) $v_{AB} = v_A - v_B$, $a_{AB} = a_A - a_B$ | signs along the line | JEE, NEET | B's own motion taken away |

## Derivations the board expects

1. **The three equations from the v–t graph** (5 marks; storyboard `sb-graphical`, hw 17, order hw 19): graph with A,
   B, C, D; slope; rectangle and triangle; trapezium and t = (v − u)/a.
2. **The three equations by calculus** (3 marks; `sb-calculus`, hw 18): integrate a = dv/dt, then v = dx/dt, then
   use a = v dv/dx.
3. **Braking distance u²/(2a) and its square law** (3 marks; hw 31).
4. **Sketches of x–t and v–t for uniform velocity and uniform acceleration** (2 marks; hw 35).

## Diagrams to draw and label

- x–t graphs: rest, uniform motion (both signs), uniform acceleration (a parabola).
- The v–t graph of uniform acceleration with u, v, t, the slope a, the rectangle ut and the triangle ½at².
- The v–t graph of a vertical throw (up positive): +u to −u through zero at u/g, slope −g.
- A v–t graph of start, steady run and stop, with its area split into a triangle, a rectangle and a triangle.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Frames: at rest or moving; displacement with a sign against path length | mcq / ar / numeric | foundation / board |
| Uniform or not; average speed over two times or two equal distances; round trips | mcq / ar / numeric | foundation / practice |
| Velocity from an x–t line; reading three x–t lines; a steepening curve; no vertical lines | numeric / mcq / ar | foundation / practice |
| Velocity from x(t); speedometer readings | numeric / mcq / ar | foundation / practice |
| Average acceleration from km/h; signs of v and a; a from x(t); stopping instant | numeric / mcq / ar | foundation / practice |
| Distance as the area under v–t; acceleration as its slope; slope and area matched | numeric / mcq / ar / match | foundation to entrance |
| v from a(t) and x from v(t) by integration | numeric / mcq / statements | practice / board |
| v = u + at, x = ut + ½at², v² = u² + 2ax, the nth second, x ∝ t² from rest | numeric / mcq / long / order | foundation to board |
| Drop times and impact speeds; vertical throws; a throw from a roof; the odd-number rule | numeric / mcq / ar / integer | foundation to board |
| Braking distance; total stopping distance; the square law | numeric / mcq / long | practice / board |
| Case study: a school van (reaction distance, braking distance, the school-zone limit) | mcq (case) | board |
| Entrance: trains crossing and overtaking; a police jeep catching a car; walking in a train; two balls meeting | numeric / mcq / multi | entrance |

## Labs

Labs are ported separately (`content/src/phy11-02/lab.ts` is a placeholder until then): `phy11-02.lab.motion`
(modes `position`, `velocity`, `acceleration`) and `phy11-02.lab.relative` (modes `freefall`, `cars`). The lab mode for
each concept's lesson is in the concept table above; no lesson has a lab block yet, and each lesson has room for one
(3–5 teaching blocks now, 6 at most). The Discover level opens `phy11-02.lab.motion`; until the labs merge,
content:check reports “unknown lab phy11-02.lab.motion” for L01.
