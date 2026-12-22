# Chapter map: Physics Class XI, chapter 3, Motion in a Plane (`phy11-03`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 row 3 and the research notes (cbse-physics §2.1 row 3 and the CBSE–NCERT comparison row 3):
- the CBSE 2026-27 lines are scalars and vectors; position and displacement vectors; general vectors and notation;
  equality of vectors; multiplication by a real number; addition and subtraction; unit vector; resolution in a
  plane; rectangular components; scalar and vector product of vectors; motion in a plane; uniform velocity and
  uniform acceleration cases; projectile motion; uniform circular motion;
- the reprint's sections 3.1 to 3.10 match them, except the two products: the reprint has the scalar product in its
  work chapter (5.1.1) and the vector product in its rotation chapter (6.5). CBSE places both here, so this chapter
  teaches them in full (concepts `scalar-product`, `vector-product`);
- relative velocity in two dimensions is in neither the CBSE lines nor the reprint body. It is in the JEE Main, JEE
  Advanced and NEET syllabi, so it is an **Entrance extra** (concept `relative-velocity`, no cbse11 tag, Entrance
  form only);
- every board item carries `cbse11` (Class XI), not `cbse12`.

Choices the chapter makes:
- **g and air resistance.** Every projectile question says “take g = 9.8 m/s² and ignore air resistance” (the
  reprint's value, `fact('g')`). One entrance item (hw 30, integer) uses g = 10 m/s² and says so.
- **Angles.** In degrees, measured as each prompt states (above the horizontal, from an axis, between two vectors
  drawn tail to tail). Directions use î, ĵ, k̂ or compass words, never both in one question.
- **Vectors in prompts** are written with an arrow ($\vec{A}$) in TeX; magnitudes in italic.
- **Launch and landing at the same level** unless the prompt gives a height; horizontal throws from a height use
  t = √(2h/g).

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode (to add at merge) |
|---|---|---|---|---|---|---|---|
| `scalars-vectors` | Scalars and vectors; position and displacement | — | all | full | 3.2, 3.2.1, 3.2.2 | 1 | `phy11-03.lab.vectors` mode `add` |
| `vector-algebra` | Multiplying by a number; adding and subtracting | `scalars-vectors` | all | full | 3.3, 3.4 | 1–2 | `phy11-03.lab.vectors` mode `add` |
| `resolution` | Unit vectors and rectangular components | `vector-algebra` | all | full | 3.5 | 1–2 | `phy11-03.lab.vectors` mode `resolve` |
| `analytical-addition` | Adding by components; the resultant of two vectors | `resolution` | all | full | 3.6 | 2–4 | `phy11-03.lab.vectors` mode `add` |
| `scalar-product` | The scalar (dot) product | `resolution` | all | full | 5.1.1 (work chapter) | 1–2 | `phy11-03.lab.vectors` mode `resolve` |
| `vector-product` | The vector (cross) product | `scalar-product` | all | full | 6.5 (rotation chapter) | 1–3 | `phy11-03.lab.vectors` mode `add` |
| `plane-kinematics` | Position, velocity and acceleration in a plane | `analytical-addition` | all | full | 3.7, 3.7.1 | 1–2 | `phy11-03.lab.projectile` mode `components` |
| `constant-acceleration` | Uniform velocity and constant acceleration | `plane-kinematics` | all | full | 3.8 | 2–3 | `phy11-03.lab.projectile` mode `components` |
| `projectile` | Projectile: components, path, time of flight, height | `constant-acceleration` | all | full | 3.9 | 2–5 | `phy11-03.lab.projectile` mode `launch` |
| `projectile-range` | Horizontal range; the greatest range at 45° | `projectile` | all | full | 3.9 | 2–5 | `phy11-03.lab.projectile` mode `range` |
| `circular-motion` | Uniform circular motion | `plane-kinematics` | all | full | 3.10 | 2–4 | `phy11-03.lab.circular` mode `circular` |
| `relative-velocity` | Relative velocity in two dimensions (Entrance) | `analytical-addition`, `constant-acceleration` | jee-main, jee-adv, neet | full | none | — | `phy11-03.lab.circular` mode `relative` |

“all” is cbse11, jee-main, jee-adv, neet. The Discover level (L01) points at `phy11-03.lab.projectile` (mode `launch`
fits it best).

**Misconceptions to target:**
- speed, distance and current taken for vectors; a negative value taken to mean a vector; displacement taken as the
  path length; equal vectors needing the same place, or the same size only;
- magnitudes added whatever the angle; the resultant always bigger than both; A − B = B − A; −λA only resized;
- sin and cos swapped in components; a component equal to the whole vector; components added for a magnitude; the
  square root or the k̂ part left out;
- −2AB cos θ in the resultant (the triangle's inside angle); tan α = B/A at any angle;
- sin θ in the dot product; cross terms kept; a sign dropped; the parallel condition used for perpendicular;
- cos θ in the cross product; A × B = B × A; the two products added in the k̂ part; antiparallel vectors forgotten;
- d(t²)/dt = t; velocity towards the centre of a curve; constant speed means no acceleration;
- |u| + |a|t; the ½ left out; components of u and a crossed;
- time to the top for the time of flight; sin θ for sin² θ; 2g or 2h dropped; speeds added instead of combined; u − gt
  for the speed; cos² θ left out of the path; zero velocity or zero acceleration at the top; the horizontal speed
  falling; a faster horizontal throw falling more slowly;
- sin θ for sin 2θ; u²/g at any angle; 180° − θ or 2θ for the partner angle; the steeper throw going farther;
  complementary angles giving the same height;
- 2π left out of ω; centimetres left in; v/R for the acceleration; 2πR/T² for 4π²R/T²; uniform circular motion
  unaccelerated; the centripetal acceleration along the tangent, outwards, or a constant vector;
- (Entrance) a current across the heading changing the crossing time; tan α for sin α; the angle with the horizontal
  for the angle with the vertical; the umbrella tilted backwards.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $A_x = A\cos\theta$, $A_y = A\sin\theta$, $A = \sqrt{A_x^2 + A_y^2 + A_z^2}$ | θ from the x-axis | any vector | perpendicular components |
| $R = \sqrt{A^2 + B^2 + 2AB\cos\theta}$, $\tan\alpha = \dfrac{B\sin\theta}{A + B\cos\theta}$ | θ between A and B, α from A | any two vectors | right triangle in the parallelogram |
| $\vec{A}\cdot\vec{B} = AB\cos\theta = A_xB_x + A_yB_y + A_zB_z$ | scalar | any | î·î = 1, î·ĵ = 0 |
| $\lvert\vec{A}\times\vec{B}\rvert = AB\sin\theta$; $(A_xB_y - A_yB_x)\hat{k}$ in the xy-plane | right-hand rule | any | î × ĵ = k̂ |
| $\vec{v} = d\vec{r}/dt$, $\vec{a} = d\vec{v}/dt$ | m/s, m/s² | any motion | componentwise derivatives |
| $\vec{v} = \vec{v}_0 + \vec{a}t$, $\vec{r} = \vec{r}_0 + \vec{v}_0t + \tfrac{1}{2}\vec{a}t^2$ | per axis | constant a | two straight-line motions |
| $y = x\tan\theta - \dfrac{gx^2}{2u^2\cos^2\theta}$ | g = 9.8 m/s² | no air resistance | eliminate t |
| $T = \dfrac{2u\sin\theta}{g}$, $H = \dfrac{u^2\sin^2\theta}{2g}$, $R = \dfrac{u^2\sin 2\theta}{g}$, $R_{max} = u^2/g$ | | level ground | rise time doubled; R = u_x T |
| $t = \sqrt{2h/g}$, $x = u\sqrt{2h/g}$, $v = \sqrt{u^2 + 2gh}$ | horizontal throw from h | no air resistance | free fall plus steady drift |
| $\omega = 2\pi/T$, $v = \omega R$, $a_c = v^2/R = \omega^2R$ | rad/s | constant speed on a circle | velocity turns with the radius |
| (Entrance) $\vec{v}_{AB} = \vec{v}_A - \vec{v}_B$; drift $ud/v$; $\sin\alpha = u/v$; rain at $\tan^{-1}(v_p/v_r)$ | river d, boat v, current u | JEE, NEET | perpendicular motions independent |

## Derivations the board expects

1. **Resultant by the parallelogram law** (3–4 marks; storyboard `sb-resultant`, hw 8): diagram with the
   perpendicular; PN = B cos θ, SN = B sin θ; R²; tan α; special cases.
2. **The path is a parabola** (3 marks; `sb-trajectory`, hw 20, order hw 22): axes and components; x(t); y(t);
   eliminate t.
3. **Time of flight, greatest height and range; maximum at 45°** (5 marks; `sb-range`, hw 21).
4. **Centripetal acceleration a = v²/R** (3–4 marks; `sb-centripetal`, hw 27): velocities at two instants; similar
   triangles; limit; direction.
5. **v = v₀ + at and r = r₀ + v₀t + ½at² in vector form** (3 marks; hw 17).

## Diagrams to draw and label

- Triangle and parallelogram of two vectors, with the angle θ between them and the resultant.
- A vector resolved along x and y, with A cos θ and A sin θ marked.
- The right-hand rule for A × B.
- A projectile's path: u at θ, the constant u cos θ, v_y = 0 at the top, H and R.
- Uniform circular motion: radius, velocity along the tangent, acceleration towards the centre.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Scalars or vectors; distance against displacement; equal vectors | mcq / ar | foundation / board |
| −A, A − B, the range of possible resultants | mcq / ar | foundation / practice |
| Components of a force; magnitude from components; unit vectors | numeric / mcq / long | foundation / board |
| Resultant at right angles and at any angle; its direction; sums and differences by components | numeric / mcq / long | foundation to board |
| Scalar product from size and angle; the angle between two vectors; perpendicular test; work | numeric / mcq / ar | foundation / practice |
| Vector product: size as an area; k̂ component; unit-vector products; zero cross product | numeric / mcq / ar / long | foundation / practice |
| Velocity and acceleration from x(t), y(t); constant acceleration in components | numeric / mcq / long | practice / board |
| Time of flight, greatest height, range, greatest range, partner angle | numeric / mcq / long | foundation to board |
| Horizontal throw from a height: distance, impact speed | numeric / mcq | practice / board |
| Speed at a time; height at a distance (equation of the path) | numeric | board |
| Angular speed, rim speed, centripetal acceleration from v or T | numeric / mcq / ar / long | foundation to board |
| Case study: a park fountain (height, time, partner angle) | mcq (case) | board |
| Entrance: river drift; heading to land opposite; rain and umbrella | numeric / mcq | entrance |
| Entrance kinds: integer range (g = 10), Statement I/II on circular motion, match of projectile formulas, one-or-more-correct on a 30° launch | integer / statements / match / multi | entrance |

## Labs

Labs are ported separately (`content/src/phy11-03/lab.ts` is a placeholder until then): `phy11-03.lab.vectors`
(modes `add`, `resolve`), `phy11-03.lab.projectile` (modes `launch`, `components`, `range`) and
`phy11-03.lab.circular` (modes `relative`, `circular`). The lab mode for each concept's lesson is in the concept
table above; the Discover level opens `phy11-03.lab.projectile`.
