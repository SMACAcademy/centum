# ADR 0005: Source books stay private; all content is original; no AI at runtime

- **Status:** accepted (Phase 0, 2026-11-27). The licence choice is still open (see the end).
- **Context:** master prompt §2, §4.4, §11.4

## Decision

### Where the source books live

- Source books live outside the repo at `E:\Learn3AI\Claude\PCMB\NCERT\<Subject>\`.
- `.gitignore` also blocks `*.pdf`, `*.zip`, `sources/`, `**/_notes/` and `.audit/`.
- No script, test or build step reads the source books. Only authoring agents read them, as study aids.

### How books may be named in the app

- **NCERT:** the app may say "NCERT-aligned" and use chapter numbers and titles to help students find
  their way, since these are curriculum facts.
- The app never reproduces NCERT text, figures, tables, worked examples or exercise wording.
- Exercises and past exam papers are covered only by original **pattern twins**: questions that test the
  same skill and the same trap, written with a new context and new numbers.
- No other book, author or publisher is ever named.

### Originality audit

- `scripts/audit-originality.ts` checks every tracked file against a gitignored `.audit/denylist.txt` and
  generic phrases ("the book", "page 12", "study material").
- It prints only the file path and category.
- Every new chapter also gets a human similarity review.

### No AI at runtime

- Questions, marking, labs and recommendations are deterministic code.
- The only AI-related feature is a "Copy tutor prompt" button. It copies text to the clipboard; the app
  sends nothing.

## Open: licence (owner decision)

The proposed default copies the earlier builds:

- MIT for code.
- CC BY-NC-SA 4.0 for content.
- A `DISCLAIMER.md` saying the content is original and AI-assisted, and errors can be reported through the
  "Report a mistake" issue form.
