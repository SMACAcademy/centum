# Chapter map: Physics Class XI, chapter 14, Waves (`phy11-14`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.1 and the research notes (cbse-physics, jee-physics, neet-physics):
- the CBSE 2026-27 lines are wave motion: transverse and longitudinal waves; speed of a travelling wave; displacement
  relation for a progressive wave; principle of superposition; reflection of waves; standing waves in strings and organ
  pipes; fundamental mode and harmonics; beats. JEE Main and NEET name the same topics;
- the reprint's body has sections 14.2 to 14.7. Its worked examples and exercises are not used or twinned number for number;
- **JEE Advanced** names progressive and stationary waves, longitudinal and transverse waves, superposition, vibration of
  strings and air columns, resonance, beats, speed of sound in gases and the Doppler effect in sound. It names neither the
  speed on a string by its tension nor the reflection of waves. So `wave-speed-string`, `reflection` and the generator
  `string-two-changes` (which needs √(T/μ)) leave `jee-adv` out;
- **the Doppler effect** is named by JEE Advanced alone and is not in the reprint. The concept `doppler`, its lesson, check,
  two cards, three generators and hw 32 and 34 carry `jee-adv` only. The texts say "JEE Advanced";
- **speed of sound in gases and resonance**, which JEE Advanced names by themselves, are part of the board's topics: the
  first is `sound-speed`, the second stands in `string-harmonics` and `pipe-harmonics`. They carry all four tags;
- **the resonance tube** is an experimental skill in all four: CBSE practical B10, JEE Main experiment 8, NEET experiment 8,
  and the resonance column of JEE Advanced. So `tube-speed` carries all four tags, and the case study is a board form;
- **two sources with a path difference** (`speaker-silence`) and **a pipe partly under water** (hw 33) apply named topics in
  an entrance form. They carry the three entrance tags without `cbse11`;
- **the size of the end correction** (0.3 of the diameter) and **the part of a wave reflected at a knot** are named in no line.
  Each is one sentence marked "extra" in a lesson, without a question. Matter waves are one sentence, as in the reprint.

Choices the chapter makes:
- **Twelve concepts**, with the ids that the labs use.
- **sin(kx − ωt) and sin(ωt − kx).** Lessons and labs write the first form, as the reprint does. Questions use both, since
  exams do. The direction is found from like or unlike signs, never from "the minus sign".
- **The sign of a reflected wave** is found by putting x = 0, not learnt. For a fixed end sin(ωt − kx) comes back as
  −sin(ωt + kx), but sin(kx − ωt) comes back as +sin(kx + ωt). `reflected-wave` always puts the end at x = 0.
- **Letters.** T is the tension on a string, the period and the absolute temperature; every item says which. L is the length
  of a string or pipe, l₁ and l₂ are the lengths of the resonance tube.
- **Closed pipe.** Storyboard and order item count n = 0, 1, 2 in (2n + 1)v/4L; the card and the quick sheet write nv/4L with
  n = 1, 3, 5. Both say "odd harmonics only".
- **Printed with every item that needs it:** the speed of sound, "no end correction", the units of x, y and t, 0 °C = 273 K,
  π = 3.14, the precision.
- **R is printed in no question.** The two gases are compared by a ratio, so R cancels; only `verify` uses 8.31, the labs 8.314.
- **By hand (XI-3 Ruling 3).** Tensions and densities are chosen for roots that come out, or the root stands in the question.
- **Named mistakes (XI-3 Ruling 6).** Every wrong option is exactly its named mistake on every branch; tables are filtered
  so that no named mistake lands within 1.5% of the answer.
- **Verification.** `verify` finds the answer another way than the closed formula where there is one: crests and
  signals followed in time, waves added as arrows, nodes and loud moments counted, numbers of quarter waves tried from below.
- **No given-away answers.** A script compared every distinct generator question and every hand-written one with each lesson
  sum, check, card, quick-sheet line and hand-written question of its concept and with every line of the lab file.
- **Storyboard marks** equal the hand-written item's: `sb-standing-wave` 5 (hw 15), `sb-closed-pipe` 3 (hw 21), `sb-beats` 3
  (hw 24).

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically | Lab mode |
|---|---|---|---|---|---|---|---|
| `wave-types` | Transverse and longitudinal waves | `phy11-08:shear-modulus`, `phy11-08:bulk-modulus` | all | full | 14.1, 14.2 | 1–2 | `phy11-14.lab.wave` mode `travelling` |
| `progressive-wave` | The equation of a progressive wave | `wave-types`, `phy11-13:shm-equation` | all | full | 14.3, 14.3.1 | 1–2 | `phy11-14.lab.wave` mode `travelling` |
| `wavelength-frequency` | Wavelength, frequency and speed | `progressive-wave` | all | full | 14.3.2, 14.3.3, 14.4 | 1–2 | `phy11-14.lab.wave` mode `travelling` |
| `wave-speed-string` | Speed of a wave on a string | `wavelength-frequency`, `phy11-04:common-forces` | cbse11, jee-main, neet | formula-only | 14.4.1 | 1–3 | `phy11-14.lab.wave` mode `string` |
| `sound-speed` | Speed of sound | `wavelength-frequency`, `phy11-08:bulk-modulus`, `phy11-11:adiabatic`, `phy11-12:ideal-gas-equation` | all | full | 14.4.2 | 1–3 | `phy11-14.lab.wave` mode `air` |
| `superposition` | The principle of superposition | `progressive-wave`, `phy11-03:analytical-addition` | all (path difference: entrance) | full | 14.5 | 1–2 | `phy11-14.lab.wave` mode `superpose` |
| `reflection` | Reflection of waves | `superposition` | cbse11, jee-main, neet | full | 14.6 | 1–2 | `phy11-14.lab.wave` mode `reflect` |
| `standing-waves` | Standing waves | `superposition`, `reflection` | all | derivation-required | 14.6.1 | 1–5 | `phy11-14.lab.sound` mode `standing` |
| `string-harmonics` | Harmonics of a string | `standing-waves`, `wave-speed-string` | all (with √(T/μ): not jee-adv) | full | 14.6.1 | 1–3 | `phy11-14.lab.sound` mode `standing` |
| `pipe-harmonics` | Organ pipes and the resonance tube | `standing-waves`, `sound-speed` | all (pipe in water: entrance) | derivation-required | 14.6.1 | 1–3 | `phy11-14.lab.sound` mode `standing`, then `tube` |
| `beats` | Beats | `superposition`, `pipe-harmonics` | all | full | 14.7 | 1–3 | `phy11-14.lab.sound` mode `beats` |
| `doppler` | The Doppler effect in sound (JEE Advanced) | `sound-speed`, `beats`, `phy11-02:relative-velocity-1d` | jee-adv | full | not in the textbook | 4 (entrance) | `phy11-14.lab.sound` mode `doppler` |

XI-13 Oscillations is not registered on this branch. When it is, `progressive-wave` should also build on its simple harmonic
motion and `string-harmonics` on its resonance.

## Misconceptions

Each concept lists its own in `concepts.ts`; every wrong option and numeric error points to one of them, and none is unused.
The ones the chapter works hardest on: water that travels with the wave; transverse waves in a gas; a minus sign read as
"towards −x"; ωa given for ω/k; ω taken for the frequency; a wavelength that stays in a new medium; a source that sets the
speed; μ left in g/m or taken as proportional to the diameter; sound judged by the density alone; a pressure that changes the
speed of sound; °C under the root; amplitudes added without the phase; fixed and free ends changed over; pressure and
displacement with the same node; a loop taken for a whole wave; the overtone number taken for the harmonic number; even
harmonics in a closed pipe; the first resonance length taken for exactly λ/4; half the difference for the beats; the candidate
on the wrong side; a listener who changes the wavelength.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $y = a\sin(kx - \omega t + \varphi)$ | k in rad/m, ω in rad/s | sine wave towards +x | on a crest the bracket keeps its value |
| $k = 2\pi/\lambda$, $\omega = 2\pi f$, $v = f\lambda = \omega/k$ | λ in m, f in Hz | every progressive wave | one wavelength in one period |
| $v_{max} = \omega a$ | a in m | sine wave | simple harmonic motion of each particle |
| $\Delta\varphi = 2\pi\,\Delta x/\lambda$ | Δx along the way of the wave | one wave, one moment | one wavelength is 2π |
| $v = \sqrt{T/\mu}$ (not JEE Advanced) | μ in kg/m | small transverse waves | tension pulls back, mass is moved |
| $v = \sqrt{\gamma P/\rho} = \sqrt{\gamma RT/M}$ | M in kg/mol, T in K | ideal gas | adiabatic changes, B = γP |
| $A = \sqrt{a_1^2 + a_2^2 + 2a_1a_2\cos\varphi}$ | φ phase difference | equal frequency and line of swinging | amplitudes add like arrows |
| $y = 2a\sin kx\cos\omega t$ | nodes λ/2 apart | equal waves in opposite directions | sum of two sines |
| $f_n = nv/2L$, n = 1, 2, 3 … | string, or pipe open at both ends | no end correction | n half waves |
| $f = nv/4L$, n = 1, 3, 5 … | pipe closed at one end | no end correction | odd number of quarter waves |
| $v = 2f(l_2 - l_1)$ | first and second resonance length | same end correction both times | the lengths differ by λ/2 |
| $f_{beat} = \lvert f_1 - f_2\rvert$ | mean note ½(f₁ + f₂) | nearly equal frequencies | loud twice in each slow period |
| $f' = f(v + v_o)/(v - v_s)$ (JEE Advanced) | speeds positive towards the other one | air at rest, speeds below v | source changes λ, listener the rate |

## Derivations the board expects

1. **The standing wave** with its nodes and antinodes (5 marks; `sb-standing-wave`, hw 15).
2. **The harmonics of a closed pipe** in order (3 marks; `sb-closed-pipe`, hw 21).
3. **The number of beats in a second** (3 marks; `sb-beats`, hw 24).

Long answers without a storyboard: Newton's formula and Laplace's correction (3 marks; hw 8), the harmonics of a string
(3; hw 18).

## Diagrams to draw and label

- A sine wave against x, with a, λ and the direction.
- The first three harmonics of a string, and of a pipe closed at one end.
- A pulse that is reflected at a fixed end and at a free end.
- Beats with their envelope.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Kind of a wave; two waves from one earthquake; what crosses empty space | mcq / numeric / ar | foundation to board |
| Direction and speed; displacement at a place; particle speed; building the equation; reading a snapshot | mcq / numeric | foundation to practice |
| λ and f from an equation; a graph against x or t; phase difference; change of medium | numeric / mcq | foundation to practice |
| Speed on a string; tension and thickness changed; two strings tied together | numeric / mcq | foundation to board |
| Speed from γ, P, ρ; change of T; two gases at one temperature; Newton and Laplace | numeric / mcq / ar / long | foundation to board |
| Amplitude of a sum; two loudspeakers and a silent place; pulses that meet | numeric / mcq / ar | foundation to entrance |
| Echo and sonar; a pulse there and back; the reflected wave as an equation | numeric / mcq / ar | foundation to practice |
| Distance of nodes; speed and nodes from the equation; amplitude at a place; energy | numeric / long / ar / multi | foundation to entrance |
| Sonometer length; harmonic n; two neighbours; tension and length both changed; loops | numeric / mcq / long / integer | foundation to entrance |
| Fundamental; overtones; resonance tube; two pipes in tune; a pipe in water | numeric / mcq / order / match / statements / integer | foundation to entrance |
| Number of beats; wax, file and tension; two pipes that beat | numeric / mcq / long | foundation to board |
| Moving source or listener; both; an echo from a wall (JEE Advanced) | numeric / mcq / multi | entrance |
| Case study: the resonance tube (node at the water, wavelength, another fork) | mcq (case) | board |

## Labs

Two labs, in `content/src/phy11-14/lab.ts`:
`phy11-14.lab.wave` (modes `travelling`, `string`, `air`, `reflect`, `superpose`) and `phy11-14.lab.sound` (modes `standing`,
`tube`, `beats`, `doppler`). Every lesson opens on the lab mode the concept table names: `travelling` and
`standing` serve three lessons each, the other modes one each. `pipe-harmonics` opens on `standing` (the pipes and their missing
harmonics) and shows `tube` as a second lab before the resonance tube is worked out. The Discover level opens `phy11-14.lab.wave`.

## Open points for the examiner

1. **`wave-speed-string`, `reflection` and `string-two-changes` without `jee-adv`**, because no JEE Advanced line names them,
   although "vibration of strings" may be read as including √(T/μ).
2. **The resonance tube with all four tags** (`tube-speed`, hw 35), as an experimental skill of each syllabus.
3. **`speaker-silence` and hw 33 without `cbse11`**: named topics in an entrance form.
4. **The sign of the reflected wave** is taught by the test at x = 0. The reprint gives it for one form of the equation only.
5. **Two ways to count the harmonics of a closed pipe**, (2n + 1) with n from 0 and n = 1, 3, 5.
6. **Derivation marks:** standing wave 5, closed pipe 3, beats 3.
7. **hw 32 and the lab's Doppler mode** both treat source and listener that move at the same speed. The lab does it with
   numbers and hw 32 with letters and a third person beside the road.
8. **hw 34 speaks of 20 beats in a second**, more than the ear can follow one by one; its explanation says so.
