# Physics house rules (draft, Phase 0)

Every Physics question, card, lesson block and lab must follow these rules. Where a rule depends on a
convention, the question **states the convention in its text**. Rulings made later go in
`docs/plans/rulings-*.md` and are copied here when they become general.

**Status:** draft. Items marked ⟲ are re-checked against the CBSE marking scheme in the content plan before
Phase 1 content is written.

## Units, numbers and rounding

1. **Units are SI**, written in the NCERT style.
   - Use a space between the number and the unit: `9.8 m s⁻²` or `9.8 m/s²`. One form is used consistently
     per screen, with the negative-exponent form preferred in solutions.
   - Quantity symbols are italic and unit symbols upright (as KaTeX does by default).
2. **Value of g.**
   - The default is `g = 9.8 m s⁻²`, which is the textbook value.
   - A question may use `g = 10 m s⁻²` (common in JEE and NEET) only if it **says so in the prompt**.
   - Generators state g every time.
3. **Significant figures.**
   - Multiplication and division keep the least number of significant figures.
   - Addition and subtraction keep the least number of decimal places.
   - Exact numbers (counting numbers, the 2 in 2πr) do not limit precision.
   - In multi-step work, intermediate steps keep one extra digit.
4. **Rounding when the dropped digit is exactly 5.** The textbook uses a parity rule: drop it if the
   preceding digit is even, raise it if odd. Many students learn "round half up".
   - Generators **reject seeds** whose answer lands exactly on that boundary.
   - Questions that *teach* rounding state the rule they use.
5. **Numeric answers.** Each numeric question states one of:
   - the required precision (for example "to 2 significant figures" or "to 1 decimal place"), or
   - the accepted tolerance.
   
   The default tolerance is ±1% of the answer or ±1 in the last stated digit, whichever is larger.
   Entrance-style numerical-value questions follow the exam's stated format (for example "nearest
   integer").
6. **Wrong options are separated** from the answer and from each other by at least 3% (or by a clear
   physical difference). No two options are the same value in another form.

## Constants and data

7. All constants come from the `@centum/facts` module, which records its source (textbook appendix or CODATA)
   and checked date. Questions use the rounded value the textbook uses, for example:
   - `e = 1.6 × 10⁻¹⁹ C`
   - `ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻²`
   - `1/(4πε₀) = 9 × 10⁹ N m² C⁻²`
   - `h = 6.63 × 10⁻³⁴ J s`
   - `c = 3 × 10⁸ m s⁻¹`
   
   Any question where a different rounding changes the answer states the value in its prompt. ⟲
8. Measured or tabulated data (resistivities, Young's moduli, specific heats, refractive indices) are shown
   as data with their facts-module entry, never "derived". Values the source does not give are marked
   missing.

## Conventions to state

9. **Ray optics:** the Cartesian sign convention.
   - Distances are measured from the pole or optical centre.
   - Measured along the incident light, distances are positive; against it, negative.
   - Heights are positive above the axis.
   
   Every mirror or lens question says "use the Cartesian sign convention" unless it asks for magnitudes
   only.
10. **Current** means conventional current unless the question says electron flow.
11. **Directions and angles.** Angles are in degrees unless radians are stated. Directions use "east of
    north" style phrasing or unit vectors î, ĵ, k̂, never both in one question.
12. **Thermodynamics sign convention:** heat supplied *to* the system is positive, and work done *by* the
    system is positive, so ΔQ = ΔU + ΔW. This matches the textbook's summary for the 2026-27 reprint, checked
    2026-11-27.
    - Chemistry uses the opposite IUPAC convention (work done *on* the system is positive).
    - Any question that crosses subjects states which convention it uses.
13. **Vectors** are written in bold or with an arrow, consistently per screen. Magnitudes are in italic.

## Wording and people

14. Use original wording only (ADR 0005). Never reuse textbook example or exercise text.
15. **Names and places are Indian and varied.** Use no gendered pronouns for people in questions ("the
    student", the name again, or "they").
16. **Use believable values:** a cricket ball at 25 m/s, not 250 m/s; a room at 300 K, not 30 K. A
    generator's ranges reflect real situations.
17. **Each question tests one idea at its level.** Easy questions use one formula. Medium questions use two
    steps. Complex questions are multi-step or give data indirectly, at board long-answer or entrance level.

## Exam form (what a solution shows)

18. A solution shows four steps:
    1. the formula in symbols;
    2. the substitution with units;
    3. the answer with its unit and correct significant figures;
    4. a one-line reason where the marking scheme gives a mark for it. ⟲
19. Derivations list their steps with the marks the scheme gives for each. ⟲ Diagrams list the labels that
    earn marks.
20. "Beyond syllabus" content (in JEE Advanced but not CBSE, for example) is tagged and never placed in
    CBSE levels or mocks.
