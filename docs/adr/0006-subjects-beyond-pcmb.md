# ADR 0006: Centum is not limited to PCMB

- **Status:** accepted (2026-11-28)
- **Context:** the owner may add more Class 11 and 12 subjects later. Computer Science (CBSE 083) and Informatics
  Practices (CBSE 065) are the most likely; others are possible.

## Decision

- **The product name stays subject-neutral.** It is "Centum", not "Centum PCMB".
- **No code assumes exactly four subjects.** Before Phase 1C adds the first real chapter, the subject list
  moves into one place:
  - a `SUBJECTS` table, with id, three-letter code, name, hue and status;
  - the `SubjectId` type;
  - the chapter-id pattern (`<code><class>-<nn>`);
  - the backup and pack schema enums;
  - the shell's subject list;
  - `chapterPrefixFor`.

  Every one of these reads from that table. Adding a subject is then one row plus its content, and old backups
  stay valid.
- **Reserved codes:**

  | Code | Subject |
  |---|---|
  | `phy` | Physics |
  | `che` | Chemistry |
  | `mat` | Mathematics |
  | `bio` | Biology |
  | `csc` | Computer Science |
  | `ipr` | Informatics Practices |

  Codes are permanent once a chapter uses them.
- **Subject hues** are a token per subject. A new subject needs an AA-checked hue (the token test covers it).
- **Computer Science and Informatics Practices** will need code-shaped question kinds: output prediction, find
  the error, fill in the code, and SQL queries. The content schema already treats question kinds as an open,
  validated union, so these are added the same way as the science kinds.

## Repository and URL

The repository is `muthu4all/centum-pcmb`, and the site is at https://muthu4all.github.io/centum-pcmb/. Renaming
the repository would change the site's path.

- Students' saved progress would survive a rename: IndexedDB belongs to the origin `muthu4all.github.io`, not to
  the path.
- The installed app, the offline cache scope, and any bookmarks would break.

So a rename (to `centum`, for example) is a deliberate owner decision. If it happens, do it before Phase 1D's
offline release, when there are fewest installs.

**Moved (2026-11-28, owner decision):** the repository is now `SMACAcademy/centum`, and the site is at
https://smacacademy.github.io/centum/ (base path `/centum/`). It moved after the Phase 2A release, a day after
launch; the owner confirmed that nobody else had used the old address, so no moving page was kept there. The origin
changed too (`smacacademy.github.io`), so progress saved on the old address does not carry over.

## Applied (2026-11-28)

The table is `packages/progress-store/src/subjects.ts` (`SUBJECTS`). It supplies:
- `SubjectId` and `SUBJECT_IDS`, used by the backup and pack schemas;
- `chapterIdPattern()`, used by `isChapterId`;
- `subjectById(...).code`, used by `chapterPrefixFor`;
- the shell and Home subject lists;
- the subject hues checked by `tokens.test.ts`.

To add a subject:
1. Add its row.
2. Add a `--<hue>` token in every theme. `tokens.test.ts` fails until it passes 3:1.
3. Add `.dot-<hue>` and `.subject-<hue>` styles.
4. Add its content.
