# Chapter map: Physics Class XII, chapter 1, Electric Charges and Fields (`phy12-01`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 1 and plan 2C: Gauss's theorem is its **statement plus the three applications** (an infinitely long straight
wire, a uniformly charged infinite plane sheet, a uniformly charged thin spherical shell, field inside and outside) for
CBSE; any other use is Entrance. The additivity and quantisation of charge (1.4.1, 1.4.3) are in the 2026-27 reprint
but not named by the CBSE syllabus: they are taught and tagged NCERT-only, with no CBSE item of their own. The reprint
has no section on charging by induction, on Coulomb's law in a medium, on the field of a ring, or on a charge fired
sideways across a field; the last two are Entrance extras here, and the first two are not taught.

Constants: every question states which Coulomb constant it uses, 1/(4πε₀) = 9 × 10⁹ N m² C⁻² or
ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻² (they differ by about 0.13%), and the medium (vacuum, with air the same).

## Concepts

| id | Title | Builds on | Exams | Depth | Marks typically |
|---|---|---|---|---|---|
| `charge` | Two kinds of charge, conductors and insulators, conservation (1.1–1.3, 1.4.2) | — | all four | full | 1 |
| `quantisation` | Additivity and quantisation, q = ne (1.4.1, 1.4.3; NCERT only) | `charge` | jee-main, jee-adv, neet | full | — |
| `coulomb` | Coulomb's law, vector form, k and ε₀ (1.5) | `charge` | all four | full | 1–2 |
| `superposition` | Forces between several charges (1.6) | `coulomb` | all four | full | 2–3 |
| `field` | Field, field of a point charge and of several, F = qE, field lines (1.7, 1.8) | `superposition` | all four | full | 1–3 |
| `flux` | Electric flux, area vector, outward normal (1.9) | `field` | all four | full | 1 |
| `dipole` | Dipole moment; field on the axis and the equatorial line (1.10) | `field` | all four | derivation-required | 3–5 |
| `dipole-torque` | Torque in a uniform field; net force zero; non-uniform field (1.11) | `dipole` | all four | derivation-required | 2–3 |
| `continuous` | λ, σ and ρ; the field as a sum over elements (1.12) | `field` | all four | full | 1 |
| `gauss-law` | Gauss's theorem as a statement and its use (1.13) | `flux` | all four | statement-only | 1–2 |
| `gauss-applications` | Wire, plane sheet, thin shell inside and outside (1.14) | `gauss-law`, `continuous` | all four | derivation-required | 2–5 |
| `beyond` | Ring on its axis; a charge fired across a field (Entrance) | `continuous`, `field` | jee-main, jee-adv, neet | formula-only | — |

**Misconceptions to target:**
- rubbing creates charge; a positive body gained protons (or electrons); a neutral body has no charge; conservation per body;
- attraction proves both bodies charged; metals cannot be charged; charge spreads on an insulator;
- 1/r for 1/r²; r in cm; µ as 10⁻³; the larger charge pulls harder; the force halves when r doubles; no square root;
- forces added as numbers; every force a repulsion; a third charge changes the pair force; 60° and 120° confused; √2 for √3;
- balance and zero-field points split in the ratio of the charges, put nearer the larger charge, or between unlike charges;
- E depends on the test charge; a negative charge's field points outward; an electron pushed along E;
- field lines cross, close, or are the paths of charges; their spacing means nothing;
- flux with the angle from the surface; area in cm²; flux never negative;
- p = qa; p from + to −; axial and equatorial formulas swapped; a dipole's field as 1/r²; zero total charge means zero field;
- torque with cos θ; a net force in a uniform field; the torque greatest when aligned; the couple turns p away from E;
- the total charge used as λ; densities' units mixed;
- flux depends on the surface's size; outside charges counted; zero flux means zero field; flux written kq;
- the line's field as 1/r² or kλ/r; the sheet's field falling with distance or σ/ε₀; a field inside the shell; R for r.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $F = k\|q_1q_2\|/r^2$ | k ≈ 9 × 10⁹ N m² C⁻² | point charges, vacuum | measured |
| $\mathbf F_1 = \sum \mathbf F_{1j}$ | vector sum | any number of charges | each pair is independent |
| $\mathbf E = \mathbf F/q_0$, $E = k\|q\|/r^2$ | N/C | small test charge | force per unit charge |
| $\Phi = EA\cos\theta$ | θ from the normal; N m² C⁻¹ | flat surface, uniform E | counts lines through |
| $p = q\times2a$ | C m, −q to +q | | far field depends on qa |
| $E_{\text{axis}} = 2kpr/(r^2 - a^2)^2 \approx 2kp/r^3$ | along p | approximation for r ≫ a | fields subtract on one line |
| $E_{\text{eq}} = kp/(r^2 + a^2)^{3/2} \approx kp/r^3$ | against p | approximation for r ≫ a | parts along OP cancel |
| $\tau = pE\sin\theta$, $\boldsymbol\tau = \mathbf p\times\mathbf E$ | N m | uniform field | couple of arm 2a sin θ |
| $\lambda = \Delta Q/\Delta l$, $\sigma = \Delta Q/\Delta S$, $\rho = \Delta Q/\Delta V$ | C/m, C/m², C/m³ | elements hold many electrons | smoothed average |
| $\oint\mathbf E\cdot d\mathbf S = q_{\text{enc}}/\varepsilon_0$ | | any closed surface | inverse-square law |
| $E = \lambda/2\pi\varepsilon_0r = 2k\lambda/r$ | radial | long wire, far from its ends | coaxial cylinder |
| $E = \sigma/2\varepsilon_0$ | normal to the sheet | infinite sheet | cylinder through the sheet |
| $E = kq/r^2$ outside, $0$ inside | r from the centre | thin uniform shell | concentric spheres |
| NCERT only: $q = ne$ | e = 1.6 × 10⁻¹⁹ C | | charge comes in electrons |
| Entrance: $E = kQx/(R^2 + x^2)^{3/2}$; $y = eEx^2/2mv^2$ | | ring axis; charge across a field | axial parts; projectile |

## Derivations the board expects

1. **Field on the axis of a dipole** (3 marks): diagram; the two fields with directions; their difference;
   E = 2kpr/(r² − a²)²; the r ≫ a form (storyboard `sb-dipole-axial`).
2. **Field on the equatorial line** (3 marks): equal fields; components; E = kp/(r² + a²)^{3/2}, opposite to p
   (storyboard `sb-dipole-equatorial`).
3. **Torque on a dipole** (2–3 marks): diagram; net force zero; arm 2a sin θ; τ = pE sin θ = p × E; greatest and
   zero positions (storyboard `sb-dipole-torque`).
4. **Gauss: infinitely long wire** (2–3 marks): symmetry; coaxial cylinder; flux E·2πrl; λl/ε₀; E = λ/2πε₀r
   (storyboard `sb-gauss-line`).
5. **Gauss: infinite plane sheet** (2–3 marks): symmetry; cylinder through the sheet; 2EA = σA/ε₀; E = σ/2ε₀
   (storyboard `sb-gauss-sheet`).
6. **Gauss: thin spherical shell** (3 marks): concentric spheres outside and inside; kq/r² and 0; the E–r graph
   (storyboard `sb-gauss-shell`).
7. **Five-mark answers**: the dipole's moment, axial field and torque together; Gauss's statement with the sheet and
   the shell.

## Diagrams to draw and label

- Field lines of +q, of −q, of +q and −q (a dipole) and of +q and +q (with the neutral point).
- A dipole with p, an axial point and an equatorial point, and the field at each.
- A dipole in a uniform field: E, p, θ, the forces qE and −qE, the arm 2a sin θ.
- The Gaussian surfaces: a coaxial cylinder, a cylinder through the sheet, spheres inside and outside the shell.
- The flux through a tilted surface: the area vector along the normal.

## Graphs to sketch or read

- E against r for a point charge (1/r²), a long wire (1/r), a sheet (constant) and a thin shell (zero, then 1/r²).
- The far field of a dipole (1/r³) against that of a point charge.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Coulomb's law: force, rescaling, the distance from a force | numeric | foundation / practice |
| Three charges on a line: net force and its direction; the balance point | numeric / mcq | practice |
| Equal charges on a triangle: net force (√3 F or F) and its direction | numeric / mcq | practice / board |
| Field of a point charge; F = qE; field at the midpoint; the zero-field point | numeric | foundation / practice / board |
| Four charges on a square: field at the centre | numeric | board |
| Dipole moment; short-dipole field; exact axial and equatorial fields; field direction against p | numeric / mcq | foundation / practice / board |
| Torque on a dipole; the angle from the torque; the torque's direction (⊗ or ⊙) | numeric / mcq | foundation / practice |
| Flux through a tilted card (angle with the normal or with the surface) | numeric | foundation |
| Gauss: flux with charges inside and outside; one face of a cube round a central charge | numeric | foundation / practice |
| Wire, sheet (σ from E) and shell (outside) fields; a rod's λ and its field | numeric | foundation / practice / board |
| Assertion–reason on charging, superposition, field lines, flux sign, dipoles, torque, Gauss and the shell | ar | board |
| Derivations in order (axial field, line by Gauss, torque) | order | board |
| 2-, 3- and 5-mark long answers with marks per point | long | board |
| Entrance: q = ne; ring on its axis and its maximum; deflection between plates; a charge at a cube's corner | numeric / mcq | entrance |

## Labs

- **Discover (`phy12-01.lab.fields`, efield model):** Forces mode shows Coulomb's law and the sum of forces on a
  third charge; Field mode the field lines and the field at P, with the dipole's axial and equatorial fields; Dipole
  mode the torque in a uniform field; Flux mode a tilted surface; Gauss mode a sphere round q₁ whose flux depends only
  on the charge inside; Line, sheet, shell mode the three applications. The learner predicts how the force changes
  with distance, how the flux changes as the sphere grows, how the sheet's field changes with distance and how the
  torque changes with angle; then finds the sin θ law from a table. A "Plates (Entrance)" mode keeps the charge fired
  across a field, which the 2026-27 text does not have; no Watch step, prediction or challenge uses it. Every readout
  the model sets to a stand-in (a direction of no field or no force, values held near a charge, a pair moment for a
  pair that is not a dipole, where it hits or the exit angle, the shell's field exactly on the shell) names it
  instead. The dipole's potential energy belongs to XII-2 and is not read out.
