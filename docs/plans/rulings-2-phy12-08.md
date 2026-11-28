# Rulings 2: examiner, XII-8 Electromagnetic Waves (`phy12-08`)

Examined 2026-11-28 against the 2026-27 reprint (checked privately, never quoted), `docs/research/cbse-physics.md`,
`docs/content-plan.md` §3.2 (row 8) and §4, and `docs/house-rules-physics.md`. Each ruling gives the point, the
decision and the reason. Rulings that become general are copied into the house rules.

## R2-01 Spectrum facts, and where the reprint disagrees with itself

- **Point.** Band order, wavelength and frequency ranges, sources and uses in the lesson tables, cards 16–24, the
  quick sheet and the kit's `BANDS` and `inside` values, against the reprint's summary table and its band sections.
- **Decision.** The order (gamma, X-rays, ultraviolet, visible, infrared, microwaves, radio by increasing
  wavelength) and every use are right. The ranges follow the reprint's summary table exactly (radio above 0.1 m;
  microwaves 0.1 m to 1 mm; infrared 1 mm to 700 nm; visible 700–400 nm; ultraviolet 400 nm to 1 nm; X-rays 1 nm to
  10⁻³ nm; gamma below 10⁻³ nm), and that table stays the chapter's one classification. No change to the ranges.
  The reprint is inconsistent in these places, all recorded here and none taught as exact:
  - ultraviolet ends at 1 nm in the table but at 0.6 nm in its own section;
  - X-rays are 1 nm to 10⁻³ nm in the table but 10 nm down to 10⁻⁴ nm in their section;
  - gamma rays are below 10⁻³ nm (10⁻¹² m) in the table, "about 10⁻¹⁰ m to less than 10⁻¹⁴ m" in their section,
    10⁻¹⁴ to 10⁻¹⁵ m in the points to ponder, and about 10⁻¹² m in the introduction;
  - radio waves are above 0.1 m (below 3 GHz) in the table, but their section gives 500 kHz to about 1000 MHz
    (0.3 m and longer), while microwaves are put in "the gigahertz range", so 1–3 GHz is radio by one and microwave
    by the other;
  - visible light is 4 × 10¹⁴ to 7 × 10¹⁴ Hz and 700–400 nm, but 400 nm is 7.5 × 10¹⁴ Hz (both are "about");
  - microwave sources are klystron or magnetron valves in the table, with Gunn diodes added in the text;
  - ultraviolet is made by inner-shell electrons dropping a level in the table, by special lamps, very hot bodies
    and the sun in the text;
  - Hertz's demonstration is dated 1885 in the introduction and 1887 in the text and summary (the chapter gives no
    date, so nothing changes).
- **Reason.** A board answer may use either the table or the text. So the band generators use only wavelengths that
  lie in exactly one band under the table and under the text's wider ranges together; the probes check this for
  every seed. The UV source now gives both forms (lesson table, item 18 (a)). Card 18 and the lesson already say the
  bands overlap.

## R2-02 Depth: displacement current is the basic idea, transverse nature qualitative

- **Point.** content-plan §3.2 row 8 and the CBSE content line restrict displacement current to the "basic idea" and
  transverse nature to "qualitative only".
- **Decision.** Confirmed. CBSE-tagged displacement-current items are qualitative: the definition, the
  two-surface inconsistency, Φ_E = Q/ε₀ so ε₀ dΦ_E/dt = dQ/dt = i, the Ampère–Maxwell law, and i_d = i_c between the
  plates (items 1, 9, 12, 15, 16, 19, check 1, the storyboard). That short argument is the basic idea as boards ask
  it ("explain how Maxwell modified Ampère's law"); there is no CBSE numerical. Every number (ε₀A dE/dt, C dV/dt, B
  between circular plates) is in the Entrance concept `displacement-current-calc`. Transverse nature is taught and
  tested without calculation: the sketch (item 17), mutual perpendicularity, and directions from E × B
  (`e-b-direction`). The amplitude relation E₀ = cB₀, the speed in a medium and reading k and ω from a wave
  equation belong to the content line "EM waves and their characteristics" and to the reprint's own worked
  examples, so they stay CBSE.
- **Reason.** The probes check that no CBSE-tagged displacement-current item is numeric and that no CBSE prompt
  mentions energy density, intensity, a field rate in V m⁻¹ s⁻¹ or a point inside the plates.

## R2-03 Scope: no CBSE level or the checkpoint can reach an Entrance item

- **Point.** Entrance extras (`displacement-current-calc`, `em-energy`, `c-from-constants`, items 22–24, check 2)
  must never be served by L03–L08, L10–L12.
- **Decision.** Board form (L08) named hand-written items only. The planner reads a source with no template filter
  as every template, so once its list fell below its count of 6 it would have drawn from all 22, Entrance ones
  included. It now also names `stages: ['board']`. Today's sessions are unchanged (15 items for 6 places). Every
  other level was already safe: L03–L07 and L12 list template ids, all CBSE; L10 and L11 filter by the practice and
  board stages, which hold no Entrance template. The Entrance level is optional, so it blocks nothing.
- **Reason.** A probe checks each non-Entrance level's possible pool and 40 planned sessions per level.

## R2-04 The storyboard against the CBSE marking pattern

- **Point.** `sb-displacement-current` gave ½ to each of six steps, with no figure step: ½ for the flat surface and
  ½ for the pouch. CBSE marks derivations per step with a labelled figure, and board item 19 (the same answer)
  gives ½ to the figure and ½ to the flat-surface/pouch contradiction.
- **Decision.** The first step is now the labelled figure (capacitor, loop, flat surface, pouch), and the second
  is the contradiction. The other four steps are unchanged: E and Φ_E = Q/ε₀, ε₀ dΦ_E/dt = i, the Ampère–Maxwell
  law, and i_c = i_d with its consequence. That makes 3 marks in all, split exactly as item 19. The exam note says
  so.
- **Reason.** content-plan §4 and research §7.1. A probe checks that the storyboard and item 19 have the same split.

## R2-05 Mark claims a learner reads

- **Point.** The wave-sketch exam note said "½ mark each" for the labels E, B and the direction of travel. No scheme
  shows that, and item 17 marks the same sketch differently. Separately, `wave-equation-band` and `field-vector`
  are CBSE multiple-choice items that displayed "2 marks".
- **Decision.** The note now says what item 17 marks: a labelled sketch, perpendicularity and phase. Both MCQs now
  carry 1 mark (`field-vector` v2; `wave-equation-band` v2). Every CBSE MCQ is a 1-mark Section A item. The 2-mark
  Section B form of these questions (as in the sample paper's question on this chapter: frequency, then which
  band) is a written answer.
- **Reason.** research §5.3, §5.4 and §7.1.

## R2-06 Believable field amplitudes

- **Point.** `b-from-e` (1.5–300 V m⁻¹) and `e-from-b` (20–600 nT, so 6–180 V m⁻¹) used "a radio signal arriving at
  a receiver" and "sunlight reaching a solar panel".
- **Decision.** Neither fits. A received broadcast is microvolts to millivolts per metre, and sunlight is about
  10³ V m⁻¹ (so 1.5 V m⁻¹ would be absurd). The settings are now a radar transmitter's beam, a lamp's beam, a
  laboratory microwave beam and a laboratory laser beam. Both templates are v2.
- **Reason.** House rules §16.

## R2-07 Microwave sources must give microwave wavelengths

- **Point.** `wavelength-from-frequency` had a ship's radar at 3 GHz and a microwave link at 1.5 and 2.5 GHz. These
  give 0.1, 0.2 and 0.12 m, which the chapter's table and its own band generators call radio.
- **Decision.** The radar now runs 5–15 GHz and the link 6–20 GHz (v2). A probe checks that every source's
  wavelength falls in the band its name implies.
- **Reason.** One classification per chapter (R2-01); otherwise one question calls a wave microwave and the next
  calls the same wavelength radio.

## R2-08 Wording

- **Point.** The band mistakes printed "Visible light have shorter wavelengths …".
- **Decision.** The kit now says "has" for visible light. `band-from-wavelength`, `band-from-frequency` and
  `wave-equation-band` are v2.
- **Reason.** It is what a learner reads. A probe checks for the phrase.

## R2-09 Originality

- **Point.** `pnpm audit:originality` with the real denylist, and a private 7-word overlap scan of the pack against
  the reprint's text.
- **Decision.** The audit finds nothing. The scan found that `source-frequency` followed one of the reprint's
  exercises (a charged particle oscillating about its mean position, and the frequency of the waves it produces)
  almost word for word. Its stem is now an electronic oscillator driving a charge along a wire, with a reworded
  question (v2). Item 7's assertion and two points of item 20 echoed sentences of the text and are reworded. What
  still overlaps is definitional terminology: "ε₀ times the rate of change of electric flux", and "perpendicular to
  each other and to the direction of travel". Rewording these would only blur the definitions. No worked example
  or exercise is reused: `field-vector`, `wave-equation`, `e-from-b` and `tuning-band` share the reprint's question
  types but none of its numbers.
- **Reason.** House rules §14 and ADR 0005.

## R2-10 Board answers mark only what they ask

- **Point.** Item 21 gave ½ for "slower in a material", which its prompt did not ask. Item 18 (a) accepted only the
  text's source of ultraviolet.
- **Decision.** Item 21 now asks whether the speed in a material is greater or less. Item 18 (a) also accepts the
  table's source (R2-01).
- **Reason.** CBSE marks per point asked ("write two …" means two).

## R2-11 Facts in the lesson and cards

- **Point.** Several statements were checked against the reprint and physics.
- **Decision.**
  - The short waves that followed Hertz were about 25 mm down to 5 mm. The lesson had "a few millimetres"; corrected.
  - Card 11's example ("a gamma burst and a radio pulse from the same star arrive together") is false across
    real interstellar space, where free electrons delay radio waves. It is replaced by "in vacuum, radio waves,
    light and X-rays each cover 3 × 10⁸ m every second". Item 5 keeps its star because it says "travelling
    through empty space", which is the idealisation the reprint makes.
  - The microwave oven: the reprint says the frequency matches a resonant frequency of water. The pack's "a
    frequency that water molecules absorb strongly" is kept: it is equivalent for marking and does not teach a
    sharp resonance.
  - `medium-speed` keeps μ_r = 2 or 3 for a few seeds. These are idealised exercise media (magnetic dielectrics
    exist), and the prompt says "non-conducting medium".
- **Reason.** House rules §16 and the check of every fact against the reprint (examiner brief, step 3).

## R2-12 Constants and notation

- **Point.** The printed constants and the symbols, against the reprint and the sample paper's constants list.
- **Decision.** Confirmed. The pack prints c = 3 × 10⁸ m s⁻¹, ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻² and
  μ₀ = 4π × 10⁻⁷ T m A⁻¹, all from `@centum/facts`. It writes E_x = E₀ sin(kz − ωt) and B_y = B₀ sin(kz − ωt), with
  k = 2π/λ, ω = 2πν, E₀/B₀ = c, i_c, i_d, Φ_E and v = 1/√(με), as the reprint does. Energy density and intensity
  stay Entrance (`em-energy`, ncertSection none). The reprint's text does not teach them; one exercise touches the
  equal E and B shares, but no CBSE content line names them.
- **Reason.** House rules §7 and content-plan §3.3.
