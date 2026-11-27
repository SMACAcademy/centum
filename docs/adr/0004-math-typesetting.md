# ADR 0004: Maths and chemistry typesetting with KaTeX + mhchem, pre-rendered at build time

- **Status:** accepted (Phase 0, 2026-11-27)
- **Context:** QuantMaster had no maths renderer and used Unicode text, which is a gap for science.

## Decision

- Formulas, equations and chemical equations are authored in TeX, using mhchem's `\ce{}` for chemistry.
- Static content (lessons, cards, sheets) is rendered with KaTeX **at build time** into HTML.
- Generated questions are rendered with KaTeX on the client. KaTeX is loaded with the play route.
- KaTeX CSS and fonts are self-hosted and prefixed with the base path.
- Every rendered formula carries a spoken-text `aria-label` (KaTeX MathML output plus a short words form).
- In labs, the live formula with substituted values stays the Lumen `LiveFormula` component (tokens), so
  symbols can be highlighted against the drawing.

## Alternatives rejected

- **MathJax:** heavier, and slower on low-end phones.
- **Unicode-only:** cannot handle fractions, integrals, vectors or chemistry at board quality.
