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
