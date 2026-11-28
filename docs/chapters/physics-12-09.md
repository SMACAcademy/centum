# Chapter map: Physics Class XII, chapter 9, Ray Optics and Optical Instruments (`phy12-09`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 9: the Cartesian sign convention is always stated, and the instruments are in CBSE, JEE Main and NEET but
not in the JEE Advanced list. The 2026-27 reprint has no section on eye defects (the eye is a Class X recap), on the
colours of the sky or on the rainbow; dispersion appears only as a one-line definition.

## Concepts

| id | Title | Builds on | Exams | Depth | Marks typically |
|---|---|---|---|---|---|
| `mirrors` | Reflection by spherical mirrors, the Cartesian sign convention, f = R/2 (9.2–9.2.2) | Class 10 light | cbse12, jee-main, jee-adv, neet | full | 1–2 |
| `mirror-equation` | Mirror equation and magnification (9.2.3) | `mirrors` | all | derivation-required | 2–3 |
| `refraction` | Snell's law, relative index, slab, apparent depth (9.3) | Class 10 light | all | full | 1–2 |
| `tir` | Total internal reflection, critical angle, prisms and optical fibres (9.4, 9.4.1) | `refraction` | all | full | 1–2 |
| `spherical-surface` | Refraction at a spherical surface (9.5.1) | `refraction`, `mirrors` | all | derivation-required | 2–3 |
| `thin-lens` | Thin lens formula, ray rules, magnification (9.5.2) | `spherical-surface` | all | full | 2–3 |
| `lens-maker` | Lens maker's formula; a lens in a liquid (9.5.2) | `spherical-surface`, `thin-lens` | all | derivation-required | 3 |
| `power-combination` | Power of a lens; thin lenses in contact (9.5.3, 9.5.4) | `thin-lens` | all | full | 1–3 |
| `prism` | Refraction through a prism, minimum deviation, thin prism (9.6) | `refraction` | all | derivation-required | 2–5 |
| `microscope` | Simple and compound microscopes (9.7.1) | `thin-lens` | cbse12, jee-main, neet | full | 2–5 |
| `telescope` | Refracting and reflecting telescopes (9.7.2) | `thin-lens`, `mirrors` | cbse12, jee-main, neet | full | 2–3 |
| `lens-systems` | Separated lenses and the displacement method (Entrance) | `thin-lens`, `power-combination` | jee-main, jee-adv, neet | full | — |

**Misconceptions to target:**
- signing distances by the page instead of by the direction of the incident light;
- a concave mirror always gives a real image; a convex mirror or a concave lens can give a real image;
- f = R for a mirror; m = v/u for a mirror and −v/u for a lens;
- covering half a mirror or lens removes half the image;
- a real image needs a screen;
- optical density is mass density; apparent depth is d × n;
- total internal reflection from rarer to denser; sin C = n;
- R₂ positive for a biconvex lens; a convex lens converges in every medium;
- P = 1/f with f in centimetres; focal lengths add for lenses in contact;
- each deviation by a prism has one angle of incidence;
- the telescope's magnifying power is f_e/f_o; a small objective is better.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $f = \dfrac{R}{2}$ | cm, signed | paraxial rays | the reflected ray turns through twice the angle of the normal |
| $\dfrac{1}{v} + \dfrac{1}{u} = \dfrac{1}{f}$, $m = -\dfrac{v}{u}$ | signed distances | spherical mirrors | two pairs of similar triangles |
| $\dfrac{\sin i}{\sin r} = n_{21}$, $n_{12} = \dfrac{1}{n_{21}}$, $n = \dfrac{c}{v}$ | no unit | any boundary | light changes speed |
| $d' = \dfrac{d}{n}$, rise $d\left(1 - \dfrac{1}{n}\right)$ | | near the normal | rays bend away from the normal on leaving |
| $\sin C = \dfrac{1}{n}$ | | denser into air | r = 90° at i = C |
| $\dfrac{n_2}{v} - \dfrac{n_1}{u} = \dfrac{n_2 - n_1}{R}$ | | paraxial | Snell's law with small angles |
| $\dfrac{1}{v} - \dfrac{1}{u} = \dfrac{1}{f}$, $m = \dfrac{v}{u}$ | | thin lens | two surfaces in turn |
| $\dfrac{1}{f} = \left(\dfrac{n_2}{n_1} - 1\right)\left(\dfrac{1}{R_1} - \dfrac{1}{R_2}\right)$ | R₁ the face met first | thin lens in medium n₁ | add the two surface equations |
| $P = \dfrac{1}{f}$ | D = m⁻¹ | converging positive | shorter f bends more |
| $\dfrac{1}{f} = \dfrac{1}{f_1} + \dfrac{1}{f_2}$, $P = P_1 + P_2$, $m = m_1 m_2$ | | thin lenses in contact | image of one is object of the next |
| $r_1 + r_2 = A$, $\delta = i + e - A$ | degrees | ray emerges | geometry of faces and normals |
| $n = \dfrac{\sin\frac{A + D_m}{2}}{\sin\frac{A}{2}}$, thin prism $D_m = (n - 1)A$ | | minimum deviation | the symmetric ray |
| $m = 1 + \dfrac{D}{f}$ (image at D), $m = \dfrac{D}{f}$ (at infinity) | D = 25 cm | magnifier | object held closer than D |
| $m = \dfrac{L}{f_o}\cdot\dfrac{D}{f_e}$ | L tube length | compound microscope, normal adjustment | m = m_o m_e |
| $m = \dfrac{f_o}{f_e}$, length $f_o + f_e$ | | telescope, normal adjustment | ratio of angles |

## Derivations the board expects

1. **Mirror equation** (3 marks): labelled ray diagram; triangles A′B′F and MPF; triangles A′B′P and ABP; equate;
   apply the signs; divide by v; m = −v/u.
2. **Refraction at a spherical surface** (3 marks): figure with O, N, M, C, I; small-angle forms of the angles;
   exterior-angle relations for i and r; n₁i = n₂r; signs OM = −u, MI = +v, MC = +R.
3. **Lens maker's formula** (3 marks): figure; first-surface equation; second-surface equation with a virtual
   object; add with BI₁ = DI₁; object at infinity; signs BC₁ = +R₁, DC₂ = −R₂. The same sum gives the lens formula.
4. **Thin lenses in contact** (2 marks): the two lens equations; add; 1/f = 1/f₁ + 1/f₂; P = P₁ + P₂.
5. **Prism formula** (3 marks): r₁ + r₂ = A from the quadrilateral; δ = i + e − A; i = e at D_m; Snell's law.
6. **Compound microscope magnifying power** (2 marks): m_o = L/f_o, m_e = D/f_e, m = m_o m_e.

## Diagrams to draw and label

- Concave mirror for each object position; convex mirror; covering part of a mirror.
- Convex and concave lens ray diagrams with F₁, F₂, 2F₁, 2F₂ and O.
- Refraction through a slab (lateral shift) and apparent depth.
- Total internal reflection at a boundary; 90° and 180° reflecting prisms; an optical fibre (core and cladding).
- Ray through a prism with i, r₁, r₂, e, δ and A.
- Compound microscope; astronomical telescope in normal adjustment; Cassegrain reflecting telescope.

## Graphs to sketch or read

- Deviation against angle of incidence for a prism: U-shaped, least at D_m, two values of i for each larger δ.
- 1/v against 1/u for a lens (a straight line of slope 1 meeting the axes at 1/f).

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Focal length from R with its sign | numeric | foundation |
| Nature of the image for each object position (mirror or lens) | mcq | foundation |
| Image distance and image height for mirrors and lenses, real and virtual | numeric | practice |
| Object position for a given magnification | numeric | board |
| Speed of light and refractive index; apparent depth; shift through a slab | numeric | foundation / practice |
| Critical angle; whether a ray is totally reflected; lit circle on a pool surface | numeric / mcq | foundation / practice / entrance |
| Image by one spherical surface | numeric | practice |
| f from u and v (bench method); lens maker's f and n; lens in water | numeric | foundation / practice / board / entrance |
| Power; lenses in contact (power, f and image) | numeric | foundation / practice / board |
| Prism deviation, r₂, thin prism, index from D_m | numeric | foundation / practice |
| Magnifier, compound microscope (power and object position), telescope (power, length, image size, power with the final image at the near point) | numeric | foundation / practice / board |
| Assertion–reason on images, slabs, optical density, TIR, lenses in liquids, prisms, instruments | ar | board |
| Derivations in order (mirror equation, lens maker, prism) | order | board |
| 2-, 3- and 5-mark long answers with marks per point | long | board |
| Entrance: separated lenses, displacement method, cut lens | numeric / mcq | entrance |

## Labs

- **Discover (`phy12-09.lab.mirrors-lenses`, rayoptics model):** one bench for mirrors, lenses and a single surface,
  a boundary for Snell's law and total internal reflection, a prism with its deviation graph, and the three
  instruments. The learner predicts how the image grows as the object nears a concave mirror, how a denser glass
  shortens f, how a sharper prism deviates more and how a shorter objective magnifies more; then finds the mirror
  formula from a u–v table. The model's sky view and corrected eyes are not used (outside the 2026-27 text).
