# Rulings 2C follow-ups: the findings Plan 2C deferred (XII-1, XII-2, labs, build)

Fixed 2026-12-11, each test-first: the test was written, seen to fail, then the fix made it pass. The units asks
(µJ, J/m³, N m, C m, N m²/C), an em-sim shell potential and a direct write of the capacitor lab's plate charge stay
deferred.

## F-01 `plane-flux` restated Φ = EA cos θ

- **Wrong.** `verify` multiplied E cos θ by the card's area through a kit integral of a constant: the generator's
  own formula again, not an independent check.
- **Changed.** `@centum/em-sim` gains `surfaceFlux(field, 'rectangle' | 'disc', { normal, ... })`, a composite
  Gauss–Legendre integral of E·n̂ dA over a flat open surface (any normal, any centre, a rectangle's width along an
  optional `along`). Its tests: EA cos θ at six angles for a rectangle and a disc, a tilted normal and its reverse, a
  field growing along x through an off-axis rectangle, a point charge through a square face (q/6ε₀) and through a
  disc (q(1 − cos α)/2ε₀), and refusals. `plane-flux` now builds the field as a vector at θ to the card's normal and
  integrates it over a square card of the printed area through `surfaceFlux`. Its questions do not change.
- **Proof.** `packages/em-sim/src/electrostatics.test.ts` › "surfaceFlux: …"; `content/src/phy12-01/followups.test.ts`
  › "verify calls em-sim surfaceFlux with the field as a vector and the card normal, and accepts every seed" (failed
  before: em-sim was never called).

## F-02 `electron-count`'s whole-number check always passed

- **Wrong.** `verify` compared the key with itself, and tested `Number.isInteger(Math.round(n))`, which is always
  true.
- **Changed.** `verify` works n = |q|/e from the printed charge (e = 1.6 × 10⁻¹⁹ C, as the prompt states), checks the
  key against it, and requires n to be whole to 12 significant figures (clear of the division's float noise; the
  charge has three figures at most). Its questions do not change.
- **Proof.** `content/src/phy12-01/followups.test.ts` › "verify rejects a deliberately wrong candidate whose count is
  not a whole number, though its key matches its charge" (a 2 × 10⁻¹⁹ C prompt with key 1.25; it passed the old
  check).

## F-03 `line-field` said "radially outward" for an unsigned λ (v2)

- **Wrong.** The prompt gave λ without a sign, yet the answer step said "radially outward" (its `lambda > 0` test was
  always true).
- **Changed.** λ is now drawn positive or negative, and the prompt says so twice: "carries negative charge spread
  evenly along it, λ = −4 µC/m". The answer step says "radially outward, away from the wire" for + and "radially
  inward, towards the wire" for −; the formula and hints write |λ|; the explanation adds the direction rule. The
  question still asks for the size, so the key and every option are sizes, each the exact result of its named mistake
  (kλ/r, ÷ r², r left in cm). `verify` takes the direction from the sign of em-sim's field and rejects an answer step
  that points the other way. The examiner probe's regex reads the signed λ. Version raised to 2.
- **Proof.** `content/src/phy12-01/followups.test.ts` › "the prompt states the sign of λ, both signs occur, and the
  answer step points outward for + and inward for −" and "every answer and wrong option is the exact result of its
  named mistake, worked from the printed prompt" (both failed before); "verify checks the direction against em-sim".

## F-04 The XII-1 and XII-2 number readers diverged

- **Wrong.** XII-1's `readNumbers` skipped Unicode powers, so 4 × 10⁻⁶ read as 4 and 10. XII-2's read a × 10ⁿ but not
  a bare 10⁻¹², and both dropped a mantissa's sign (−3.2 × 10⁻¹⁹ and $-1.6\times10^{-6}$ read positive). Both built
  powers as a × 10 ** b, with float noise.
- **Changed.** One reader, `content/src/kit/numbers.ts`, which both kits re-export. It reads Unicode powers (with or
  without spaces round ×, and a bare 10ⁿ), TeX powers (and a bare `10^{n}`), keeps a sign written against the
  mantissa, and parses each power exactly (`a e b`). Every other chapter keeps its own kit unchanged; no pinned
  question hash moved for XII-1 or XII-2 beyond `line-field` (F-03).
- **Proof.** `content/src/kit/numbers.test.ts` › "the phy12-01 kit reads Unicode and TeX powers of ten, signs and plain
  numbers" (failed: [4, 10]), the same for phy12-02 (failed on a bare 10⁻¹² and on float noise), "a power of ten is
  parsed exactly" and "both kits use the same function".

## F-05 No standing test tied the lab models to em-sim

- **Wrong.** The `efield` and `capacitor` models were tested only against their own closed forms.
- **Changed.** `packages/physics-models/src/electrostatics.emsim.test.ts` samples both models over grids of settings
  and compares, through em-sim: the field and its direction at P, the forces on q₃ and between q₁ and q₂; the dipole's
  p, torque (as −τ_z, into the page) and energy, and zero net force; the flux through the card (`surfaceFlux`); the
  Gauss flux and q_enc (`gaussFlux` on the sphere round q₁); the line, sheet and shell fields; the shift and exit
  angle between the plates (RK4); the potential and field at P, V at A, the work from A to P, q₀V and the pair's
  energy; C, C in air, Q, V, the field and the energy of the plates, battery on or off; and C_eq, the charge drawn,
  each charge and voltage and the energy of the series, parallel, mixed and sharing networks. Skipped as the models'
  flags mark them: `tooClose`, `noField`, `noNetForce`, `onSphere`, `inside`, C₃ while sharing, `hitsPlate`; also the
  shell's field exactly on the shell (em-sim refuses that point) and the sphere in an outside field (no em-sim route).
  Settings with a charge within 1 cm of the Gaussian sphere are left out, where the quadrature converges slowly.
  `@centum/em-sim` is a devDependency of `@centum/physics-models`.
- **Found.** No model disagrees with em-sim. (The first run's two failures were the test's own: 180° against −180°,
  and the sphere integral's tolerance.)

## F-06 A lost lab marker went unnoticed

- **Wrong.** `scripts/build-sw.mjs` found each lab's chunks by `__labModule:<id>`. A lab whose marker was lost was
  skipped silently: its code counted as shell, and the 60 KB per-lab budget never applied to it.
- **Changed.** `registryLabIds` reads the lab ids from `LAB_MODELS` in `apps/web/src/ui/lab/registry.ts`, and
  `buildServiceWorker` takes `labIds`. Like the chapter check, the build fails naming every registered lab with no
  chunk carrying its marker, and the marker it expected.
- **Proof.** `scripts/build-sw.test.ts` › "fails, naming the lab, when a registered lab has no marker in the output"
  (it resolved before) and the two `registryLabIds` tests.

## F-07 Wrong values below 10⁻⁹ were taken for repeats of each other (XII-1, XII-3, XII-5 to XII-10)

Fixed 2026-12-15, test-first, after the XII-11 examiner found the same filter in that chapter's kit
(rulings-2-phy12-11 R2-06).

- **Wrong.** Each kit's `numeric()` drops a wrong value that repeats one already kept. The test was absolute,
  |v − w| ≤ 10⁻⁹ × max(1, |v|), so any two wrong values below about 10⁻⁹ (C, C m, m, J/m³ and the like) counted as
  repeats and the later one was dropped silently, leaving fewer named mistakes than the template lists. The kits of
  XII-1, XII-3, XII-5, XII-6, XII-7, XII-8, XII-9 and XII-10 had it; XII-2 (a 2% relative test) and XII-4 (already
  relative) did not.
- **Changed.** `content/src/kit/repeats.ts` exports `sameValue`, the XII-11 rule: the same to 1 part in 10⁹ of the
  larger value, relative only. The eight kits call it; nothing else in them changes. Every live template was sampled
  over seeds 1–200 before and after with the same random stream (and seeds 1–2000 with both rules run side by side):
  four templates change, and their versions rose.
  - `phy12-01.dipole-moment` v2: with ±1 nC charges 1 cm apart, "Left the separation in centimetres" (q × d with d
    in cm, 1 × 10⁻⁹ C m against the answer 1 × 10⁻¹¹) now appears; before, it was dropped as a repeat of "Used half
    the separation".
  - `phy12-03.drift-speed` v3: "Left the area in mm²" (I/(neA) with A in mm², the answer × 10⁻⁶, about 10⁻¹⁰ m/s)
    now appears on every seed; before, it was always dropped as a repeat of "Left e out" (about 10⁻²³).
  - `phy12-08.wave-equation` v2: for the X-ray wave (λ = 2.0 × 10⁻¹⁰ m), "Took λ = 1/k" (1/k, about
    3.2 × 10⁻¹¹ m) now appears beside "Left out the 2" (1 × 10⁻¹⁰ m).
  - `phy12-08.energy-density` v2: for E₀ = 10 V m⁻¹, "Counted only the electric field" (¼ε₀E₀², half the answer,
    2.2 × 10⁻¹⁰ J/m³) now appears beside "Left out the ½ from averaging".
  Each new option was checked: it is the exact result of its named mistake, positive, not the answer and not a
  repeat of another option at the shown figures. No option needed correcting.
- **Proof.** `content/src/phy12-NN/templates/kit.test.ts` for NN = 01, 03, 05, 06, 07, 08, 09 and 10 › "numeric:
  wrong values are told apart by their relative size (rulings-2c follow-up F-07)" › "keeps every distinct wrong value
  near 10⁻¹²" (each failed before, keeping only the first of three wrong values) and "still drops a true repeat, and
  a wrong value within 2% of the answer"; `content/src/kit/repeats.test.ts` › "sameValue". `content/content-hash.json`
  re-pins the four templates.
