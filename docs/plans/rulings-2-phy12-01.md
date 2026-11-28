# Rulings 2: examiner, XII-1 Electric Charges and Fields (`phy12-01`)

Examined 2026-11-29 against the 2026-27 reprint of chapter 1 (checked privately, never quoted beyond a few words),
`docs/research/cbse-physics.md` (§3.1 row 1, §6.2 row 1, §7), `docs/content-plan.md` §3.2 (row 1) and §4,
`docs/briefs/es-authoring.md` and `docs/house-rules-physics.md`. The lab was run against
`packages/physics-models/src/efield.ts`. Each ruling gives the point, the decision and the reason. Rulings that become
general are copied into the house rules.

## R2-01 The flux through one face of a cube (q/6ε₀) is a CBSE use of Gauss's statement

- **Point.** CBSE asks Gauss's theorem as a **statement** plus three applications (the wire, the sheet, the thin
  shell). `cube-face-flux` (L07 and the checkpoint), the lesson's cube example, card 22 and the gauss-law exam note
  ask for the flux through one face of a cube with a point charge at its centre. Is that a fourth "application"?
- **Decision.** Keep it as a CBSE item (`cbse12`), in L07 and in the checkpoint. It uses nothing beyond the statement:
  the closed cube passes q/ε₀, and symmetry shares it equally among six faces. No field is derived, and no Gaussian
  surface is chosen to find E, which is what the three "applications" are. The charge **at a corner** (q/8ε₀,
  hand-written item 34) stays Entrance: its Gaussian surface passes through the point charge, which the gauss-law
  lesson itself says a Gaussian surface must not do, and it needs an eight-cube construction CBSE never asks.
- **Reason.** The reprint's own end-of-chapter questions set the net flux of a cube enclosing a charge, and the
  face-share is a routine one-mark board item that rests only on "flux = q_enc/ε₀ for any closed surface". Tagging
  it Entrance would leave the statement with almost no numerical use at CBSE level.

## R2-02 The direction of the torque on a dipole, against the reprint's figure

- **Point.** In §1.11 the reprint says that, for its drawing, the torque is normal to the page "coming out of it".
  Whether that is so depends entirely on how p is drawn relative to E. With E along +x and p turned anticlockwise from
  E, τ = p × E points **into** the page and turns p clockwise, back towards E. Copying "out of the page" as a general
  fact would teach the wrong sign for half the orientations.
- **Decision.** Centum takes the direction only from τ = p × E, with the orientation stated in each prompt (the kit's
  `AXES` note: x right, y up, ⊙ out, ⊗ in, angles anticlockwise from +x). This is em-sim's `dipole()` convention
  (angle anticlockwise from E; torque into the page for 0 < θ < π) and the efield model's. `torque-direction` draws
  its figure from params (p above or below E), and its key is checked by an r × F sum in the probes. No item, card or
  lesson states "out of the page" as a rule. The dipole-torque exam note now tells the learner to apply the right-hand
  rule to p × E in their own figure, with the worked case above. A board answer drawn like the reprint's figure is
  right when its direction follows p × E for that figure.
- **Reason.** The direction is a property of the cross product, not of one drawing; the examiner marks the rule.

## R2-03 `torque-direction`: the options name only the turning sense (v2)

- **Point.** Both turning options ended "towards E". For p above E the wrong option read "Out of the page: it turns p
  anticlockwise, towards E", which turns p away from E, contradicting its own named mistake ("took the torque to turn
  p away from E").
- **Decision.** The options are now "Into the page (⊗): it turns p clockwise" and "Out of the page (⊙): it turns p
  anticlockwise". The working still says the torque turns p towards E. Version raised to 2.
- **Reason.** A distractor must be the result of its named mistake, and must not assert a second, false thing.

## R2-04 `plane-flux`: the angle slip at 90° is a true zero (v2)

- **Point.** For a field at 90° to the plane (face-on), the "used the angle with the surface" slip gave
  cos 90° in floating point, 6 × 10⁻¹⁷, so a learner typing 0 would not be shown the mistake.
- **Decision.** The slip uses exact values at the four angles the generator uses (cos 0° = 1, cos 30° = √3/2,
  cos 60° = 0.5, cos 90° = 0). Version raised to 2.
- **Reason.** A wrong option must be the number the mistake gives.

## R2-05 `coulomb-scale`: never "made 1 times as large" (v2)

- **Point.** With the first factor 1 and the second not, the prompt read "The first charge is made 1 times as large",
  and the "changed the force for the first charge only" option said both charges were changed when one was not.
- **Decision.** A factor of 1 now reads "is left as it was" for either charge, and the one-charge-only option appears
  only when both charges change. `verify` reads the first factor by its words. Version raised to 2.
- **Reason.** Plain wording, and a reason that is true for the question it is attached to.

## R2-06 `dipole-torque`: the cos θ option is a size (v2)

- **Point.** At 150° the "used cos θ" option was −1.73 × 10⁻⁴ N m, though the question asks for the size of the
  torque.
- **Decision.** The option is |pE cos θ|. Version raised to 2.
- **Reason.** A learner who slips to cos θ when asked for a size types a positive number.

## R2-07 Quantisation and additivity carry no CBSE tag at all

- **Point.** The reprint teaches additivity and quantisation (§1.4.1, §1.4.3); the CBSE 2026-27 content lines name
  only "electric charges; conservation of charge" (cbse-physics §6.2 row 1: NCERT only). Should "electric charges"
  be read as including q = ne?
- **Decision.** No. The `quantisation` concept is tagged `jee-main, jee-adv, neet` only, and nothing about it carries
  `cbse12`: its template (`electron-count`) and hand-written item 31 sit only in the optional Entrance form (L10); its
  lesson check is Entrance-tagged; its lesson, card 5, the quick-sheet formula, the lab equation and the lab's
  `electrons12` readout are all labelled "NCERT only". It is still taught, in the lesson, because students meet it in
  the reprint (content-plan §3.3), and the lesson's exam note says a CBSE answer may still use q = ne inside a longer
  question. The probes assert that no CBSE level, and no planned CBSE session, can serve it.
- **Reason.** CBSE says untagged NCERT sections are not tested as such; the content plan's rule for NCERT-only
  sections is exactly this.

## R2-08 The lab's Explain cards, read with the values the app fills in (efield model)

- **Point.** Cards are filled with values that already carry units (`fillQuantities`). Four read oddly or claimed
  something false for some states: the field card ("would feel 1.80 × 10⁵ N/C for each coulomb"); the dipole card
  ("compared with p it is 0.35", for what is a cosine); the flux card ("passes through −50.0 cm² of the surface
  face-on" past 90°); the Gauss card ("−2.26 × 10⁵ N m²/C of flux leaves it, however big it is", though the flux
  changes when the sphere grows past q₂); and the sources card asked "Inside the shell? no" for the line and sheet.
- **Decision.** Reworded: the field at P "is" its value, with what that means per coulomb; fieldAlongP is called the
  cosine of the angle between E and p; the flux card gives A cos θ and Φ and says both turn negative past 90°; the
  Gauss card gives the net outward flux and says it changes only when a charge crosses the surface; the line and sheet
  card no longer mentions a shell, and the shell has its own card (`shell`, excluded exactly on the shell where
  `appField` is a stand-in). Every other Watch narration, Predict outcome and Challenge was recomputed on the model
  and is true and reachable (5.4 N; 0.636 N up; 1.77 × 10⁵ and 3.67 × 10⁵ N/C; 5 × 10⁻⁴ N m; 250 N m²/C;
  2.26 × 10⁵ N m²/C; 1.80 × 10⁵ N/C; 0 and 4.5 × 10⁵ N/C; the balance point at x = −5 cm only; 60° for half the flux;
  20 cm for the shell). Every stand-in readout has an `unavailable` rule (fieldAngle, fieldAlongP, netAngle, the field
  and forces at P when tooClose, pairMoment, hitX, exitAngle, appField on the shell). The probes fill every card
  across every mode and check that none shows a stand-in.
- **Reason.** A card is read as a sentence with its numbers in; it must be true for every value it can show.

## R2-09 Originality of the flux illustration, and the ε₀ card

- **Point.** The flux lesson showed zero net flux with a closed cylinder whose axis lies along a uniform field: the
  same illustration the reprint uses for the same point. Card 8 said "k and 1/4πε₀ differ by about 0.1%", on a card
  that defines k as 1/4πε₀.
- **Decision.** The lesson now uses a cube with two faces at right angles to E (−EA, +EA and four grazing faces).
  Card 8 says 9 × 10⁹ is 1/4πε₀ rounded, so the two differ by about 0.1%. The originality audit with the real
  denylist reports no finding.
- **Reason.** ADR 0005: no reuse of the reprint's examples or illustrations; and a card must not contradict itself.

## R2-10 Scope: nothing Entrance-only or NCERT-only reaches a CBSE level or the checkpoint

- **Point.** Checked every level that draws questions: L04–L09 and L11–L13 by their hand-written lists and template
  pools, and 40 planned sessions each; L12's filter (stages practice and board) excludes the three Entrance
  templates, whose stage is `entrance`; the checkpoint lists only CBSE templates.
- **Decision.** No change. Quantisation, the ring and the charge fired across a field (`beyond`) appear only in L10,
  in Entrance-tagged lesson checks, in card 27 and the quick sheet's ring formula (both labelled Entrance), and in the
  lab's plates mode, which is labelled Entrance and used by no Watch step, Predict or Challenge (es-authoring: the
  plates view is beyond the reprint). The depth tags match content-plan §3.2 row 1: `gauss-law` is
  `statement-only`; the three applications are `derivation-required`, since CBSE asks each as a 2–3 mark
  derivation; no CBSE item asks a proof of the theorem or a Gauss application beyond the wire, sheet and shell.
- **Reason.** House rules §20 and content-plan §3.3.

## R2-11 Three hand-written mistakes re-tagged

- **Point.** Item 13's "chose the position of largest torque" was tagged `torque-greatest-aligned` (torque greatest
  when p is along E); item 21's "chose the surface before the symmetry" was tagged `finite-wire-same`; item 22's "used
  the full length 2a as the arm" was tagged `torque-uses-cos`.
- **Decision.** New misconceptions on their concepts: `equilibrium-at-max-torque`, `gauss-surface-without-symmetry`
  and `arm-full-length`.
- **Reason.** A learner's weak-spot list must name the mistake they made.

## Checked and left as written

- Every template re-worked by hand at two report seeds or more (see the examiner reply), and by the probes at seeds
  4–203 from the printed prompt, with k = 9 × 10⁹ or ε₀ = 8.854 × 10⁻¹² as each prompt states (never both).
- Hand-written items 27 (√3 × 0.2 N ≈ 0.35 N) and 30 (10 cm; 1.2 × 10⁶ N/C towards the +1 µC charge), the lesson
  examples (0.8 N; 1.56 N; 678 and 113 N m²/C; 2 × 10¹⁰ electrons) and every card example are correct.
- The p × E sign in the dipole storyboards and the 1/r³ far fields, the shell's zero inside, σ/2ε₀ for an isolated
  sheet and λ/2πε₀r for the wire agree with the reprint.
