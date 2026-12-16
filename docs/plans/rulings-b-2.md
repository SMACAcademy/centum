# Rulings, Phase B batch 2 (phy12-06 to phy12-10, new-kind questions)

One examiner round, real errors only (owner-approved lighter process). Scope: the 35 hand-written questions added in
Phase B W6, 7 per chapter: phy12-06 hw 30–36, phy12-07 hw 34–40, phy12-08 hw 25–31, phy12-09 hw 31–37,
phy12-10 hw 33–39, and the new misconceptions in `concepts.ts` for 06–09. Every number in every answer, option,
working step, hint and explanation was recomputed by hand. The ladder ruling (only the three case MCQs per chapter
are in Mixed practice) is the controller's and is not reopened.

A Statement I/II wrong option is checked against its named mistake as follows: **B** (both false) and **A** (both
true) each need one mistake; **C** or **D**, when it is not the key, may need two, and the named mistake must then
name both. A match option's named mistake must give at least one of its pairings and contradict none; the other
pairings may follow by elimination.

## Real errors fixed

| Question | What was wrong | Change |
| --- | --- | --- |
| hw:phy12-07:35 (statements) | Wrong option D (I false, II true) was named only "Capped the inductor voltage at the source voltage". That mistake alone makes Statement I false but leaves II false, which is option B. Choosing D also needs Z = 0 at resonance. | Mistake now names both: capped V_L at the source voltage, and took Z at resonance as zero; the why adds "Z = R, not 0". |
| hw:phy12-08:26 (statements) | The named mistakes for B and D were the wrong way round. B (both false) follows from the out-of-phase mistake alone; D (I false, II true) needs the out-of-phase mistake and the reversed cross product. The item gave B the double mistake and D the single one. | Swapped the two mistake/why pairs, so B has "Put the fields a quarter cycle apart" and D has "Put the fields out of phase and reversed the cross product". |
| hw:phy12-10:34 (statements) | Wrong option D (I false, II true) was named only "Multiplied the fringe width by n in water". That makes Statement I false but Statement II still false (option B). D also needs the fringe width to grow with d. | Mistake now names both mistakes; the why adds that β = λD/d has d in the denominator. |
| hw:phy12-10:35 (match) | Wrong option d (A–1, B–4, C–3, D–2) was named "Took every path difference but an odd half wave as fully bright". That mistake would make A, C and D all 4I₀, which contradicts d's own A–2I₀ and D–I₀. | Mistake now reads "Took the quarter-wave path difference as fully bright" (gives C–3; the rest follow by elimination). Why unchanged. |

No answer key, number, unit, statement, case text, hint, exam tag or syllabus level was wrong.

## The author's open points

1. **Wrong options sharing one misconception id** (06 match; 07 match a and c; 09 Q37 c and d; 07 statements B and D).
   Shared ids are fine where each named mistake is right. Each was checked: 06 match a, b and d each name a
   mistake that gives at least one of their pairings (a: B–10 V; b: D–4 V; d: B–10 V and D–4 V), with the rest by
   elimination, so no change. 07 match a and c are both the X/Z mistake, a for the two mixed circuits only, c for
   all four; both are consistent with every pairing, so no change. 09 Q37 c and d: the named mistakes are right;
   d's misconception id (`tir-bends-towards`) is loose for "passed without bending" (minor, logged). 07 statements
   B and D: D's named mistake was incomplete; fixed above.
2. **Answers that can be argued.**
   - 06 match C: the prompt fixes the start (plane perpendicular to the field, so Φ = BA) and C says the plane
     "ends up along the field" (Φ = 0). ΔΦ = BA = 0.01 Wb per turn, |ε| = 100 × 0.01/0.1 = 10 V. Unambiguous; correct.
   - 09 Q35 "0 m": wrong, and its why is right. Apparent depth d/n is itself the near-normal (paraxial) result; the
     eye's narrow cone of rays round the normal is bent and the lamp seems 1.8 m deep, raised 0.6 m. Correct.
   - 09 multi "parallel to the base": the prompt states the prism is equilateral, so r₁ = r₂ = 30° makes the ray
     inside parallel to the base. Also checked d: δ runs from 30° (i = 45°) to 51.5° (i = 90°, e = 21.5°), so 40°
     is reached at two angles of incidence. Key a, b, c correct.
   - 10 match D: the prompt states each wave alone has intensity I₀ and the convention states equal amplitudes and
     sources in phase, so I = 4I₀cos²(φ/2). Δ = λ/3 gives φ = 2π/3 and I = 4I₀ × ¼ = I₀ exactly. Correct; the I₀
     convention is stated.
3. **08 integer, E₀ = vB₀ in a dielectric, tagged jee-main only.** Honest. The speed of light in a material
   medium, 1/√(με), is in the NCERT chapter; E₀/B₀ = v follows directly and is a common JEE Main item. It is tagged
   entrance only and is on no CBSE ladder level. Numbers: v = 1.5 × 10⁸ m/s, E₀ = 1.5 × 10⁸ × 2 × 10⁻⁷ = 30 V/m;
   the wrong values 60, 15, 120 and 30000 each follow from their mistakes.
4. **07 case (hill hydro plant).** 220 V × 50 = 11 kV rms; line current 22 000/11 000 = 2 A; loss 2² × 1 = 4 W;
   peak √2 × 11 kV = 15.6 kV. The case text gives everything each question needs (22 kW, 220 V rms, ideal
   transformer, 1 : 50, 1 Ω). The 10 kW quoted only in Q39's explanation is right (100 A, 100² × 1 Ω = 10 kW of the
   22 kW) and is not needed to answer. Every distractor value (5000 A, 100 A, 1.1 × 10⁴ A; 1.21 × 10⁸ W, 2 W,
   1.0 × 10⁴ W; 11 kV, 7.78 kV, 22 kV) follows from its named mistake. No change.

## Minor points (logged, not fixed)

1. hw:phy12-06:32 (match): in options a, b and d one or two pairings are forced by elimination rather than by the
   named mistake (a: C–20 V; b: A–6 V; d: A–6 V and C–20 V). Acceptable for a match item.
2. CHARGER case (hw:phy12-06:34–36): the case does not say the phone coil is open circuit. The answers assume no
   current in it (pad back emf L dI/dt; pad field energy ½LI²). A bench test implies it; a phrase would make it
   explicit.
3. hw:phy12-08:31: the explanation says microwaves are "long enough to pass through cloud and haze", while the case
   has a pulse reflected from a rain cloud. Not false (the echo is from raindrops, not cloud droplets) but reads
   oddly beside the case.
4. hw:phy12-08:29 option d: "33.3 m" is ν/c, whose unit is m⁻¹; the why says so. Fine as a distractor.
5. hw:phy12-09:36: options b and c share `circle-uses-sin`; c is really h/tan C (a cot slip). Mistake texts right.
6. hw:phy12-09:37 option d: misconception id `tir-bends-towards` for "passed without bending". Mistake text right.
7. hw:phy12-10:35 option c: under the named mistake (4I₀cos(φ/2)) C would give 2√2 I₀, which is not in List II,
   so C–I₀ is by elimination. D–2I₀, the pairing the why names, follows.
8. hw:phy12-07:38/39: strictly the line current is set by the load; the case's "feeds the power into a
   transmission line" reads as all 22 kW going through, which is the intended board reading.

## Verdict

- phy12-06: sound.
- phy12-07: sound after corrections.
- phy12-08: sound after corrections.
- phy12-09: sound.
- phy12-10: sound after corrections.
