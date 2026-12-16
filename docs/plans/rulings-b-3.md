# Phase B rulings, batch 3 (XII-11 to XII-14)

One examiner round on the 27 new hand-written items that remain (28 written; one withdrawn below), under plan W5–W7:
real errors are fixed in place, everything else is logged. Every number was recomputed from the printed prompt with
the chapter kit's stated constants (`h = 6.63 × 10⁻³⁴ J s`, `mₑ = 9.1 × 10⁻³¹ kg`, `e = 1.6 × 10⁻¹⁹ C`,
`1/(4πε₀) = 9 × 10⁹`, `1 MeV = 1.6 × 10⁻¹³ J`, `mₙ = 1.008665 u`, `1 u = 931.5 MeV/c²`, `R₀ = 1.2 fm`).

The JEE Advanced syllabus was checked against the published 2026 physics syllabus, unchanged from 2025. I read a
reproduced copy, because the official syllabus page was not yet live on 2026-12-16. Its Modern Physics section is the nucleus (decay, binding energy, fission, fusion), the photoelectric effect,
Bohr's theory of hydrogen-like atoms, X-rays and de Broglie waves. It has no semiconductor or electronic devices
anywhere. Its Electromagnetic Waves section covers "electromagnetic waves and their characteristics".

## Real errors fixed

| Item | What was wrong | What I changed |
| --- | --- | --- |
| hw:phy12-14:36 (multi, rectifier values) | Tagged `jee-adv`, but the JEE Advanced syllabus has no semiconductor devices. No topic of XII-14 is on it, so the item could not be re-framed within the chapter. | Withdrew the item: XII-14 now has 6 Phase B items (integer 33, statements 34, match 35, case 37–39). The id is not reused. Removed the now unused `multi` helper and `JEE_ADV` tag from the file; the Phase B comments in `handwritten.ts` and `index.ts` say why. |
| Case `cs-photocell-filters` (hw:phy12-11:34–36) | The "green" filter passed 2.6 eV photons. hc/E = 1240 eV nm ÷ 2.6 eV ≈ 477 nm, which is blue, not green (green photons are about 2.2–2.5 eV). A physically false statement in the case text. | Renamed the filter "blue" in the case text and in items 34 (options a and d, working, mistake d) and 36 (prompt). The numbers (K_max = 0.3 eV, V₀ = 0.3 V) are unchanged. Red 1.9 eV (≈ 650 nm) and violet 3.1 eV (≈ 400 nm) were right. |

## The author's open points

1. **hw:phy12-14:36 on `jee-adv`.** Not honest; withdrawn (above).
   **hw:phy12-11:33 (radiation pressure) on `jee-adv`.** Honest. The force and pressure of light follow from the
   momentum a photon carries. The JEE Advanced syllabus lists the photoelectric effect and "electromagnetic waves
   and their characteristics", and the momentum and pressure of a beam are among those characteristics. The NCERT reprint's dropping of radiation pressure bears on `cbse12` only.
   The concept already carries Entrance depth and no `cbse12`. Kept.
2. **Rounded integer answers and odd typed error values.**
   - hw:phy12-11:30: with the stated constants V = 150.95 V, keyed 151 with "nearest whole number" in the prompt
     and the conventions. Sound. The two easy variants also round to 151: the NCERT shortcut λ = 1.227/√V nm gives
     150.55, and a learner's own mₑ = 9.11 × 10⁻³¹ kg gives 150.79.
   - Error value 2 on hw:phy12-11:30 (nm slip, λ = 1.0 × 10⁻⁹ m): V = 1.51 V, which the stated rounding rule makes 2.
     That is what the learner types. Sound.
   - Error value 24000000 on hw:phy12-12:26 (MeV taken as 1.6 × 10⁻¹⁹ J): d = 2.4 × 10⁻⁸ m = 2.4 × 10⁷ fm. Asked in
     fm, that learner types 24000000. Sound.
3. **Approximations.**
   - hw:phy12-13:35: the prompt itself says to treat all 235 nucleons as ending in the fragments, so
     235 × 0.8 = 188 MeV shown as "about 190 MeV" follows the stated model. The wrong options (0.8, 1970 and
     1790 MeV) are far apart. Sound.
   - hw:phy12-11:32 option c with `rate-inverted`: the option and its mistake ("Swapped the photon rate and the beam
     power") agree. The misconception's own text (E/P for P/E) is a near relative, not an exact match. Minor, logged.
   - hw:phy12-12:26 with `mev-not-converted`: the value follows from the mistake as worded. The misconception's text
     ("uses an energy in MeV as if it were in joules") describes a slightly different slip. Minor, logged.
4. **The XII-11 case and items 4 and 9.** Item 36 tests the same idea as AR item 4 (intensity leaves V₀ unchanged),
   but in a numerical setting and together with the saturation current. Item 9 is about K_max and intensity in AR
   form. There is no duplication. Minor, logged.

## Items checked and found sound

- **XII-11.** 30 (integer; recomputed 150.95 → 151; 302 without the factor 2; 1.51 → 2 for the nm slip),
  31 (C), 32 (b), 33 (a, b, d: 2.0 × 10⁻⁸ N, 4.0 × 10⁻⁸ N, 1.0 × 10⁻² Pa, 2.0 × 10⁻² Pa; c = F × A = 4.0 × 10⁻¹⁴),
  34 (a), 35 (0.8 V; 3.1 and 5.4 V follow their mistakes), 36 (a; V₀ = 0.3 V).
- **XII-12.** 26 (2.304 × 10⁻²⁶ / 9.6 × 10⁻¹³ = 2.4 × 10⁻¹⁴ m = 24 fm; 12 fm with charge e), 27 (C; T ∝ n³),
  28 (c: −3.40, −6.80, +3.40, 10.2 eV), 29 (a, b, c for Li²⁺: −122.4 eV, 3r₁, 13.6 eV; d wrong, v is 3 times as
  large), 30 (12.09 eV), 31 (three lines), 32 (1.51 eV; 4.53 eV from 13.6/3).
- **XII-13.** 31 (125; 5 and 25 follow), 32 (C), 33 (d: Ar-40 and Ca-40 isobars, O-16 and O-18 isotopes, Li-7 and
  Be-9 none, Ar-38 and K-39 isotones with N = 20), 34 (a, c, d: Δm = 4.028204 − 4.024694 = 0.003510 u,
  Q = 3.27 MeV; the electrons cancel as the convention says), 35 (≈ 190 MeV), 36 (1.0 × 10¹⁹ s⁻¹; 10²⁵, 10¹³ and
  2.0 × 10²¹ each follow their mistakes; about 4 mg of uranium-235 a second checks), 37 (a).
- **XII-14.** 33 (53 mA; 60, 46, 0 and 67 follow), 34 (C: r_d = 2 Ω, V/I ≈ 24.7 Ω), 35 (a; diamond 5.4 eV,
  silicon 1.1 eV), 37 (50 pulses a second), 38 (11.3 mA; 8.0 = 11.3/√2), 39 (a).
- Exam tags: integer `jee-main`, statements and match `neet` with `jee-main`, the multi items in XII-11 to XII-13
  `jee-adv` (photon momentum, hydrogen-like ions, Q-value: all on the JEE Advanced syllabus), case studies `cbse12`
  on concepts that are in the 2026-27 CBSE syllabus. All are honest.

## Minor points logged (not changed)

1. hw:phy12-11:32: `rate-inverted` is a near match for option c (see point 3).
2. hw:phy12-12:26: `mev-not-converted` is a near match for the MeV-as-eV slip (see point 3).
3. hw:phy12-11:36 overlaps in idea with item 4 (see point 4).
4. hw:phy12-11:30: the nm-slip feedback says "about 1.5 V". The learner typed 2, so the feedback could add "which
   rounds to 2".
5. hw:phy12-12:30 option d gives 3.40 eV, the size of E₂, for the "difference of the n values" mistake. The
   mistake strictly gives −3.40 eV, but a learner offering an energy to supply would drop the sign.
6. hw:phy12-12:28 option d also pairs the kinetic energy with 10.2 eV. Its mistake names only the D pairing.
7. hw:phy12-13:35: the fission is by a neutron, so 236 nucleons share the binding. The prompt's "all 235 nucleons"
   simplification is stated, and the answer is unaffected at "about 190 MeV".
8. Ladder placement: the brief says no case study in these four chapters is in Mixed practice, but
   `content/src/phy12-11/index.ts` puts hw 34–36 in L11 Mixed practice (beside hw 10 and 11, with generated items
   still drawn by stage). This is settled by the controller, and I have not changed it. It is flagged only because
   the code and the brief differ.
9. The comments in `phy12-12/index.ts`, `phy12-13/index.ts` and `phy12-14/index.ts` cite
   `content/src/ladderMix.test.ts`, which does not exist on this branch.
10. Out of scope (Phase A, not a batch 3 item): the XII-14 concept `rectifier-values` and its templates
    `average-output` and `centre-tap-piv`, and the CBSE `breakdown-rating` template, carry `jee-adv`. By the same
    syllabus reading, that tag is not honest. `phy12-14/chapter.test.ts` and `docs/syllabus-coverage.md` pin it, so
    it is left for the controller to rule on.

## Verdict

- phy12-11: sound after corrections.
- phy12-12: sound.
- phy12-13: sound.
- phy12-14: sound after corrections.
