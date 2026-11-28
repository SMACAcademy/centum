# Chapter map: Physics Class XII, chapter 10, Wave Optics (`phy12-10`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 10:
- polarisation (NCERT 10.7) is not in the CBSE 2026-27 theory syllabus, so it is an **Entrance** concept (JEE Main,
  JEE Advanced, NEET);
- Brewster's law is not in the 2026-27 reprint at all; it is an **Entrance extra** for JEE Main and NEET;
- YDSE is **final expression only** for CBSE;
- the width of the central maximum is **qualitative** for CBSE.

The 2026-27 reprint has no section on resolving power, thin films or the Doppler effect for light, so none of them is
taught here.

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically |
|---|---|---|---|---|---|---|
| `wavefront` | Wavefronts and Huygens' principle | Class 11 waves | all | full | 10.2 | 1–2 |
| `huygens-refraction` | Refraction of a plane wave by Huygens' construction; v, λ and ν in a medium | `wavefront` | all | derivation-required | 10.3.1, 10.3.2 | 1–3 |
| `huygens-reflection` | Reflection of a plane wave; wavefronts through a prism, lens and mirror | `wavefront` | all | derivation-required | 10.3.3 | 2–3 |
| `superposition` | Path and phase difference; conditions; I = 4I₀cos²(φ/2) | `wavefront` | all | full | 10.4 | 1–2 |
| `coherence` | Coherent sources and sustained interference | `superposition` | all | full | 10.4, 10.5 | 1–2 |
| `ydse` | Young's experiment: fringe positions and β = λD/d | `superposition`, `coherence` | all | formula-only | 10.5 | 1–5 |
| `fringe-pattern` | How the fringes change with λ, d, D, a medium and white light | `ydse`, `huygens-refraction` | all | full | 10.5 with 10.3.1 | 1–3 |
| `single-slit` | Diffraction at a single slit: minima at θ ≈ nλ/a | `wavefront`, `superposition` | all | full | 10.6, 10.6.1, 10.6.2 | 1–3 |
| `central-maximum` | Width of the central maximum | `single-slit` | all | qualitative | 10.6.1 | 1 |
| `polarisation` | Polarisation, polaroids and Malus's law (Entrance) | `wavefront` | jee-main, jee-adv, neet | full | 10.7 | — |
| `brewster` | Brewster's law (Entrance extra) | `polarisation`, `huygens-refraction` | jee-main, neet | full | none | — |

**Misconceptions to target:**
- rays run along wavefronts;
- light speeds up in a denser medium, or keeps its speed;
- the frequency changes on refraction;
- the wavelength grows in glass;
- two lamps of the same colour interfere steadily;
- coherent waves add intensities at a bright fringe;
- a half-wavelength path difference gives a bright point;
- β = λd/D, or 2λD/d;
- the central fringe counts as the first bright fringe;
- a narrower slit gives a narrower central maximum;
- dark fringes destroy energy;
- (Entrance) the first polaroid passes all unpolarised light; crossed polaroids block light even with a third between
  them.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $\dfrac{\sin i}{\sin r} = \dfrac{v_1}{v_2} = \dfrac{n_2}{n_1}$ | v in m s⁻¹ | plane wave, plane surface | BC = v₁t and AE = v₂t on a common hypotenuse |
| $v = c/n$, $\lambda_m = \lambda/n$, ν unchanged | c = 3 × 10⁸ m s⁻¹ | from air or vacuum | the source fixes ν |
| $\sin i_c = n_2/n_1$ | | denser to rarer | r = 90° at the critical angle |
| $\phi = \dfrac{2\pi}{\lambda}\Delta$ | φ in rad | | one wavelength is 2π |
| Bright Δ = nλ; dark Δ = (n + ½)λ | n = 0, 1, 2, … | sources in phase | crest on crest, crest on trough |
| $I = 4I_0\cos^2(\phi/2)$; incoherent $I = 2I_0$ | I₀ from one source | equal amplitudes | resultant amplitude 2a cos(φ/2) |
| $y_n = n\lambda D/d$; dark $y = (n + \tfrac12)\lambda D/d$ | | D ≫ d, small angles | Δ ≈ yd/D |
| $\beta = \lambda D/d$ | mm or m | as above | neighbouring fringes |
| Angular width $\lambda/d$ | rad | small angles | β/D |
| In a liquid: $\beta/n$ | | whole set-up immersed | λ → λ/n |
| Single slit: $a\sin\theta = n\lambda$, n = ±1, ±2, …; secondary maxima near (n + ½)λ/a | | parallel beam | wavelets across the slit cancel |
| (Entrance) central width $2\lambda D/a$ | | small angles | between the first minima |
| (Entrance) $I = I_0\cos^2\theta$ | I₀ after the first polaroid | ideal polaroids | E cos θ passes |
| (Entrance) $\tan i_B = n$, $i_B + r = 90°$ | | from air | reflected ⟂ refracted |
| (Entrance) $I_{max}/I_{min} = \left(\dfrac{\sqrt{I_1} + \sqrt{I_2}}{\sqrt{I_1} - \sqrt{I_2}}\right)^2$ | | unequal coherent sources | amplitudes add |
| (Entrance) sheet shift $(\mu - 1)tD/d$ | | thin sheet over one slit | extra optical path (μ − 1)t |

## Derivations the board expects

1. **Laws of refraction by Huygens' principle** (3 marks). The steps:
   1. a labelled figure with AB, BC = v₁t, AE = v₂t, CE, i and r;
   2. sin i = BC/AC and sin r = AE/AC;
   3. the ratio v₁/v₂ = n₂₁ (Snell's law), with the rays and the normal in one plane.
2. **Law of reflection by Huygens' principle** (2–3 marks). The steps:
   1. a labelled figure with AE = BC = vt;
   2. the congruence of triangles EAC and BAC;
   3. i = r.
3. **YDSE fringe width**: CBSE 2026-27 asks for the final expression only. The steps (difference of squares, Δ ≈ yd/D,
   the bright and dark conditions, β) are taught for understanding and appear only in entrance form.

## Diagrams to draw and label

- Spherical and plane wavefronts with rays at right angles.
- Refraction and reflection of a plane wavefront by Huygens' construction.
- Wavefronts through a thin prism, a convex lens and a concave mirror.
- Young's arrangement: S, S₁, S₂, d, D, O, P, y and the fringes.

## Graphs to sketch or read

- Intensity against position for two slits: equal fringes between 0 and 4I₀.
- Intensity against θ for a single slit: a tall central peak twice as wide as the fading secondary maxima.
- (Entrance) Transmitted intensity against the angle between two polaroids: cos²θ.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Speed, wavelength and frequency in a medium of stated index | numeric | foundation / practice |
| Huygens' construction: n or v₂ from BC and AE | numeric | practice |
| Shapes of wavefronts; the wave–particle test | mcq | foundation |
| Phase from path; bright, dark or between | numeric / mcq | foundation |
| Intensity at a point from Δ, or from a height y on the screen | numeric | practice / board |
| Coherent and incoherent sources; one slit covered | mcq / ar | foundation / board |
| Fringe width; nth bright and dark fringe; angular width | numeric | foundation / practice |
| Wavelength from the distance between two fringes; bright to dark on either side | numeric | practice / board |
| Changes of λ, d, D; a liquid; two wavelengths coinciding; white light | numeric / mcq / ar | practice / board |
| Single-slit minima as angles and on a screen; how the central maximum changes | numeric / mcq | foundation / practice |
| Huygens proofs in order and as 3- and 5-mark answers; 5-mark YDSE with the final expression | order / long | board |
| Entrance: unequal sources, sheet over one slit, central width 2λD/a, YDSE derivation steps, Malus, three polaroids, Brewster | numeric / mcq / order / ar | entrance |

## Labs

- **Discover (`phy12-10.lab.ydse`, `waveoptics` model):** two slits with a probe on the screen (path difference,
  phase, intensity and the fringe width), separate lamps and one slit covered, white light, a single slit, and Huygens'
  wavelets entering a medium. The learner predicts how β responds to d, D and λ, finds β = λD/d from a table, and
  places the probe on the third dark fringe. The model's polaroid, Brewster, resolving-power and thin-film views are
  not used.
