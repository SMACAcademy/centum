# Explore Wing (Lumen merge, step M3): Design

**Status:** draft by Aasha, 2026-12-11, written from the owner's merge decision and a read-only survey of Lumen at
`2fe2ebc`. The rulings below are the executor's. Each one says what it costs if wrong, and the owner can overturn any
of them.

**Goal:** Lumen's discovery content becomes Centum's **Explore** wing at `/centum/explore`:
- 139 worlds, 388 levels and 137 labs across maths, physics and chemistry, Class 6–12, plus the arcade;
- inside Centum's platform, which means offline packs, the CSP, size budgets and one progress store;
- without changing anything in Centum's examined Class 11–12 exam wing.

## What the survey found (facts this design rests on)

- **Same stack.** Lumen is Next 16 (static export), React 19, Tailwind 4 and Zod 4, all in TypeScript, like Centum.
  Its content is TypeScript files (`defineConcept`, `defineWorld`, `defineLevel`), aggregated by `@ise/content`.
- **Routes.** Lumen uses path routes: `/play/[levelId]`, `/lab/[conceptId]` and `/arcade/[game]`, about 540 static
  pages. Centum uses query routes on single pages (`/play?level=`). Both apps have `/home`, `/learn`, `/play` and
  `/practice`.
- **Size.** Lumen's `lib/registry.ts` imports every model and renderer statically, so every lab or level page carries
  roughly 1.5–2 MB. Client screens import `@ise/content` whole (about 5 MB of source). Lumen's schemas contain the
  exact string Centum's `SHELL_FORBIDS` rejects. Lumen has no CSP, no service worker and no manifest.
- **Progress.** Lumen keeps an IndexedDB database `ise-progress` (v1): an event log of `profile-set`,
  `level-completed`, `law-discovered`, `formula-reviewed`, `arcade-played`, `day-active` and `preference-set`
  events, with `Profile.year` 6–12. Its backup file is `{kind: 'ise-progress', version: 1, events}`.
- **Same origin.** Both sites are served from `smacacademy.github.io`, so Centum can open `ise-progress` directly.
- **Class and exam tags.** A concept carries `meta.grade {min, max}`. The curriculum tags exams as `jee-main`,
  `jee-adv` or `neet`. Levels and worlds carry no class tag.
- **Styling clashes.** Both apps define `@theme` utilities with the same names but different values (`surface`,
  `ink`, `line`, `bg`). Lumen's theme attributes are `data-contrast="high"` and `data-motion="reduced"`; Centum's are
  `data-theme="contrast"` and `data-motion="reduce"`.
- **CSP.** Lumen has no eval and no CDN. Its fonts are Outfit from Google at build time; Centum already self-hosts
  Outfit through `@fontsource`. Lumen's landing page uses three.js (about 720 KB).

## Rulings

1. **Routes.** Explore uses Centum's query-route pattern:
   - `/explore` (subjects, classes and worlds);
   - `/explore/world?id=`;
   - `/explore/level?id=`;
   - `/explore/lab?id=`;
   - `/explore/arcade?game=`.

   This keeps one exported HTML page per screen rather than about 540, so the precache stays small.
   *Cost if wrong:* Lumen's URLs need a redirect map (M4 builds one anyway).
2. **Content packs.**
   - Worlds are grouped into packs, one per subject per class band (6–8, 9–10, 11, 12). Each pack exports a marker
     `__explorePack:<subject>:<band>` and has a budget of 1 MB, like a chapter.
   - Only a small index (world titles, level ids, class tags) is in the shell. It has its own budget, starting at
     100 KB for all three subjects.
   - Settings → Offline gains Explore packs per subject.

   *Cost if wrong:* a re-grouping, which is mechanical.
3. **Labs.**
   - Every Explore lab loads through Centum's lazy lab registry (one `import()` per lab, a `__labModule:<id>` marker,
     60 KB each).
   - This needs M2's single model set. Lumen's static registry is not carried over.
   - A lab that cannot fit in 60 KB gets a ruling of its own: split it, or give it a raised budget recorded in
     `build-sw.mjs`.
4. **No schemas on the client.** Lumen content is validated at build time and in content tests (as Centum's packs
   are). Screens import only plain data and `lite` types. This keeps `SHELL_FORBIDS` and the CSP's no-eval rule
   intact.
5. **Profile and class range.**
   - The learner profile gains `year: 6–12`. `classLevel` (`XI | XII`) is derived from it: XI or XII when `year ≥ 11`,
     otherwise none.
   - The exam wing (Learn, Practice and Exam for chapters) shows only for Class 11–12. Explore shows for every year.
   - The backup format moves to `schemaVersion: 2`, with a tested migration from v1 (`classLevel` becomes `year` 11
     or 12).

   *Cost if wrong:* a second migration later.
6. **Lumen progress import.**
   - The first time Explore opens, if `ise-progress` exists on this origin, Centum offers to bring it in.
     - `level-completed` and `law-discovered` events become Explore progress events.
     - `profile-set` sets `year`.
     - `formula-reviewed` and `arcade-played` events are kept for their streaks.
   - Lumen's backup file can also be imported from Settings.
   - Nothing is deleted from `ise-progress`.

   *Cost if wrong:* none to the learner, whose Lumen data stays where it was.
7. **Styling.**
   - Lumen's components are ported onto Centum's tokens and theme attributes. Its `--lab-*` canvas variables map to
     Centum's, and `data-contrast` and `data-motion="reduced"` map to Centum's values.
   - Lumen's Tailwind `@theme` block is not imported.
   - Fonts: Centum's `@fontsource` Outfit.
   - The three.js landing scene is dropped; Explore's landing is a normal Centum screen.

   *Cost if wrong:* the look differs slightly from Lumen's.
8. **Step kinds.**
   - Lumen's 11 step kinds (`intro`, `explore`, `target`, `predict`, `estimate`, `discover`, `sort`, `match`, `order`,
     `tap`, `build`) come in as Explore's own level player, ported from `LevelPlayer` and its boards.
   - Centum's chapter ladder is untouched.
   - Grading (`target`, `predict`, `estimate`, `sort`, `match`, `order`, `tap`, `build`) records Explore events in
     Centum's store.
9. **Tags.**
   - Exam tags from Lumen's curriculum map to Centum's exam enum (`jee-main`, `jee-adv`, `neet`).
   - Where an Explore world covers a Centum chapter's concept, the chapter shows "Explore more" linking to it, and the
     world shows "Practise for the boards" linking back. The link table is checked by a content test, so no link can
     point at a missing id.
10. **Originality and accuracy.**
    - Lumen content passes Centum's originality audit.
    - Class 11–12 physics worlds shown next to an examined chapter get a light check: constants from `fact()`, and no
      stand-in readouts. They do not get the full examiner pass. They are labelled "Explore" and never "CBSE".

## Phasing (each phase is one plan, released on the owner's "Deploy now")

- **M3a:** the shell. `/explore` routes, the pack format and budgets, the level player, the profile `year` with the
  v2 backup and migration, and the Lumen progress import. Physics Class 11–12 worlds first, because they sit beside
  the live chapters.
- **M3b:** the rest of physics (Class 6–10) and the arcade.
- **M3c:** chemistry and maths, Class 6–12.
- **M4** (held for the owner's go): Lumen's site redirects each `/lumen/play/<id>/` to
  `/centum/explore/level?id=<id>` (and the same for labs and the arcade), and the Lumen repository is archived.

## Tests that gate each phase

- **Budgets:** shell 3 MB, Explore index 100 KB, each pack 1 MB, each lab 60 KB.
- **Content tests:** every level's concept exists, every link resolves, and every world has a class band.
- **Progress:** the v1→v2 backup migration round-trips, and a recorded `ise-progress` fixture imports to the expected
  progress.
- **Browser tests:** phone, tablet and laptop; offline play of an Explore level; reduced motion; high contrast.
- **Security:** the CSP is unchanged, and no eval appears in the out folder.
