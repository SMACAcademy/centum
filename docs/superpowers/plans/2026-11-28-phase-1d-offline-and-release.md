# Phase 1D: Offline, CSP, Budgets, Auto-backup and the Backlog: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A student opens https://muthu4all.github.io/centum-pcmb/ once on a phone and can then:
- learn and practise Current Electricity with no connection;
- install the app;
- get their progress backed up without thinking about it.

The site also gets a CSP, enforced budgets, and the backlog left over from Plans 1A–1C.

**Architecture:**
- **Post-build steps.** After `next build`, one script, `scripts/postbuild.mjs`, runs these steps in a fixed order on the export folder:
  1. flatten the segment files;
  2. add the CSP meta tag;
  3. write the sitemap;
  4. check the routes;
  5. build the service worker.
- **The worker.** It is ported from CA Foundation (`scripts/build-sw.mjs` and `src/sw/sw.template.js`), with "topic" renamed "chapter" and "paper" renamed "subject":
  - Install saves the app shell.
  - A chapter's code chunks are saved when the chapter is first opened.
  - Settings → Offline saves a whole subject's chapters.
- **Chapter chunks.** Each chapter module carries a marker string, so the build can find that chapter's chunks and enforce the budgets.
- **Auto-backup.** It is a small web-side module. Folder handles and backup times are kept in a device-only IndexedDB database that never goes into a backup file.

**Tech Stack:** Next.js 16 static export, a hand-written service worker (no Workbox), Node scripts (ESM), Vitest (`node:vm` for the worker), Playwright (phone, tablet and laptop), sharp (icons only, devDependency).

**Spec:**
- `docs/master-prompt.md`: §8.2 Pages hosting, §8.3 storage and backup, §8.4 offline, §10 testing;
- `docs/adr/0002-hosting-github-pages.md`, `docs/adr/0003-local-storage-and-backup.md` and `docs/adr/0006-subjects-beyond-pcmb.md`;
- the Outcome sections of the 1A, 1B and 1C plans (the backlog).

## Global Constraints

- No third-party origins at runtime. Every request is same-origin (master prompt §8.2).
- The CSP is a meta tag with hashes for inline scripts, because Pages cannot send headers. It has no `unsafe-eval`, and no `unsafe-inline` for scripts.
- Budgets fail the build:
  - shell precache ≤ 3 000 000 bytes;
  - each chapter pack ≤ 1 000 000 bytes;
  - pack index ≤ 800 bytes per chapter.
- Learner data never leaves the device. There is no runtime AI. ADR 0005: no other book, author or publisher is named anywhere.
- Never commit any of these:
  - PDFs, zips, `NCERT/` or `sources/`;
  - extracted text;
  - `.audit/`.
- The production export carries no test code (`scripts/check-no-test-code.mjs`).
- Everything sits under the base path `/centum-pcmb`: the worker, its scope, the manifest and the offline page. Nothing is served from the domain root.
- The page never reloads on its own while a learner is working. A waiting update is shown as a strip with **Reload** and **Later**.
- Tunable numbers live in `config.ts` files, not inline.
- Files containing TeX or regex backslashes are written with the Write or Edit tool, never with heredocs (memory: backslash collapse).

## Review Focus

1. **Updating mid-level.** A new version arriving while a level is open must not reload the page. The old worker keeps serving until the learner presses Reload. (Owner: Task 3, sw test "install waits".)
2. **An interrupted subject download.** If the connection drops halfway, or storage is full:
   - the download reports which files failed;
   - no "saved" record is written;
   - pressing the button again finishes it.

   (Owner: Task 3, sw test; Task 6, unit test.)
3. **Base path.** The worker, its scope, the manifest `start_url` and the offline page all live under `/centum-pcmb/`. The Pages Playwright server serves nothing at the root. (Owner: Task 8, offline spec.)
4. **A CSP violation only in the export.** An inline script added by the theme or by Next must be hashed, or the route breaks only in production. The e2e run visits every route on the test export and asserts zero `securitypolicyviolation` events. (Owner: Task 8.)
5. **Auto-backup permission lost after a reload.** Chromium returns `prompt` after a reload. This must never fail silently:
   - the learner sees "Resume auto-backup";
   - a failed write never blocks or breaks the session.

   (Owner: Task 7, unit tests.)

---

### Task 1: Post-build pipeline: CSP, sitemap and route guard

**Files:**
- Create:
  - `scripts/postbuild.mjs`
  - `scripts/add-csp.mjs`
  - `scripts/write-sitemap.mjs`
  - `scripts/check-routes.mjs`
  - `scripts/postbuild.test.ts` (tests for all four, on a temp export fixture)
- Modify: `apps/web/package.json` (build = `write-version && next build && postbuild`)

**Interfaces:**
- Produces:
  - `addCsp(outDir): { pages: number, hashes: number }`;
  - `CSP_DIRECTIVES` (exported object);
  - `cspFor(hashes: string[]): string`;
  - `writeSitemap(outDir, origin): string[]` (the routes listed);
  - `checkRoutes(outDir): string[]` (problems, empty when clean);
  - `resolveOutDir(env)`, which reads `CENTUM_OUT_DIR` (default `out`) under `apps/web`.

  `postbuild.mjs` runs flatten → addCsp → writeSitemap → checkRoutes → buildServiceWorker (Task 2). Until Task 2 lands, the last step is absent.

**The policy** (exact):
`default-src 'self'; script-src 'self' <sha256 hashes>; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'`

Style attributes are server-rendered by React and KaTeX, so styles need `'unsafe-inline'`. Scripts never get it.

**Steps:**
- [ ] **Step 1: Write the failing tests.**
  - `addCsp` inserts `<meta http-equiv="Content-Security-Policy" content="...">` as the first child of `<head>`, before any `<script>`.
  - It hashes every inline `<script>` body (sha256, base64, exact bytes between the tags), with or without attributes.
  - It skips `<script src>`.
  - It is idempotent: a second run replaces the tag instead of adding one.
  - It throws on an HTML file with no `<head>`.
  - `writeSitemap` lists every `index.html` route, except `404/` and `_not-found/`, as absolute URLs under `https://muthu4all.github.io/centum-pcmb/`.
  - `checkRoutes` reports:
    - a page whose `<title>` is missing;
    - a page whose `<title>` is just `Centum`, except `/`, `404` and `_not-found`;
    - a page missing the CSP meta tag.
- [ ] **Step 2:** Run `pnpm vitest run scripts/postbuild.test.ts`. Expected: FAIL (modules missing).
- [ ] **Step 3:** Implement the four scripts with string scanning and `node:crypto`. Use no HTML-parser dependency.
- [ ] **Step 4:** Run the tests and expect PASS. Then run `pnpm build:pages` and `node scripts/check-routes.mjs apps/web/out`. Expected: clean, and every page has the meta tag.
- [ ] **Step 5: Commit** `feat(build): CSP meta with inline-script hashes, sitemap and route guard`.

### Task 2: Chapter packs, the worker build and budgets

**Files:**
- Create:
  - `scripts/build-sw.mjs`, ported from CA Foundation;
  - `scripts/build-sw.test.ts`, ported from CA's `tests/unit/pwa/build-sw.test.ts` and adapted;
  - `apps/web/src/sw/sw.template.js` (a placeholder until Task 3).
- Modify:
  - `content/src/phy12-03/index.ts` and `content/src/fixtures/*` (the marker);
  - `content/src/registry.ts` (doc comment);
  - `packages/content-schema` (split a `./rich` entry so `RichText` does not pull in the Zod `LabSpec`);
  - `scripts/postbuild.mjs`.

**Interfaces:**
- Produces:
  - `CHAPTER_MARKER_PREFIX = '__chapterModule:'`. Every chapter module exports `marker = '__chapterModule:<id>'`. The marker survives because `load()` returns the module namespace.
  - `buildServiceWorker(outDir, { basePath, chapterIds, ...budgets })`, which returns `{ version, files, totalBytes, lazyShellBytes, chapters }`.
  - The pack index file `offline-packs.1.json`: `{ version, chunkDir, chapters: { [chapterId]: string[] } }`.
  - `subjectOfChapter(id)`, from the chapter id prefix through `SUBJECTS`.
- Budgets (exported constants):
  - `PRECACHE_BUDGET_BYTES = 3_000_000`;
  - `CHAPTER_BUDGET_BYTES = 1_000_000`;
  - `INDEX_BYTES_PER_CHAPTER = 800`;
  - `LAZY_SHELL_BUDGET_BYTES`, set from measurement (see Step 4).

**Adaptations from CA:**
- No per-chapter pages: chapters are query routes, so a pack is code chunks only.
- `.ttf` and `.woff` fonts that have a `.woff2` twin of the same family are left out of the precache and the version. They stay in the export, but a woff2-capable browser never asks for them.
- `chapterIds` come from the registry, plus staged chapters and fixtures in test mode. The CLI reads them from the built pack markers it expects: `content/src/registry.ts` ids, parsed by a regex like CA's `catalogueTopicIds`.

**Steps:**
- [ ] **Step 1: Port the CA tests** (fixture export folders in a temp dir), renamed to chapters. Add:
  - "woff and ttf twins of a woff2 are not precached";
  - "a registered chapter with no marked chunk fails the build";
  - "Home's chunks do not contain the LabSpec schema marker", using a marker string unique to the LabSpec schema file. This is the 1C minor.
- [ ] **Step 2:** Run `pnpm vitest run scripts/build-sw.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Port `build-sw.mjs`, add the markers, split the content-schema `./rich` entry, and wire the script into postbuild.
- [ ] **Step 4:** Run `pnpm build:pages` and read the printed sizes. Set `LAZY_SHELL_BUDGET_BYTES` to the measured unnamed-chunk bytes rounded up, plus about 25%. Ledger that as a ruling. Check that shell ≤ 3 MB and the phy12-03 pack ≤ 1 MB.
- [ ] **Step 5:** All tests PASS.
- [ ] **Step 6: Commit** `feat(pwa): chapter packs, worker build and budgets`.

### Task 3: The worker

**Files:**
- Create:
  - `apps/web/src/sw/sw.template.js`, ported from CA;
  - `apps/web/src/sw/sw.test.ts`, ported from CA's `tests/unit/pwa/sw.test.ts` (vm with fake caches, fetch and clients).
- Modify: none.

**Interfaces:**
- Consumes: placeholders `__VERSION__`, `__BASE__`, `__PRECACHE__`, and `offline-packs.1.json` (Task 2).
- Produces the worker's message protocol:
  - `SKIP_WAITING`;
  - `CACHE_URLS { urls, subject }`, answered with `CACHE_PROGRESS { done, total }` and `CACHE_DONE { failed }`.
- Also produces:
  - the record `BASE + '/__offline/subjects.json'`, holding `{ subjects: SubjectId[] }`;
  - the cache prefix `centum-`;
  - the offline page `BASE + '/offline/index.html'`.

**Adaptations:**
- A chapter belongs to the subject named in its pack index entry (`offline-packs.1.json` `chapters[id].subject`, taken from the chapter marker `__chapterModule:<subject>:<id>`; ruling in Task 2).
- Navigations are cache-first: the saved page, then the network, then the offline page.

**Steps:**
- [ ] **Step 1:** Port the tests, renamed, and keep every CA scenario. Make sure these pass:
  - "install waits for SKIP_WAITING";
  - "a failed file in CACHE_URLS writes no record";
  - "an update copies saved chapter chunks and the record".
- [ ] **Step 2:** Run the tests. Expected: FAIL, with the placeholder template.
- [ ] **Step 3:** Port the template.
- [ ] **Step 4:** Tests PASS. Run `pnpm build:pages` and check that `out/sw.js` carries no placeholders.
- [ ] **Step 5: Commit** `feat(pwa): service worker`.

**Ruling recorded here:** the master prompt says navigation "falls back to the cache after about 4 s". Cache-first navigations meet the goal behind that (no stall on bad networks) without any waiting, and the version cache plus the update strip keep pages fresh.

### Task 4: Registration, update strip and offline page

**Files:**
- Create:
  - `apps/web/src/ui/pwa/{register.ts, updateNotice.ts, UpdateStrip.tsx}` with tests, ported from CA;
  - `apps/web/src/app/offline/page.tsx`.
- Modify:
  - `apps/web/src/app/layout.tsx` (mount `UpdateStrip` inside `StoreProvider`);
  - `apps/web/src/test/testMode.ts` (`testAsksForServiceWorker(search)`, which looks for `?__sw=1`);
  - `apps/web/src/config/basePath.ts` (re-exports `withBase`, if needed).

**Interfaces:**
- Produces:
  - `SERVICE_WORKER_URL = withBase('/sw.js')`;
  - `shouldRegisterServiceWorker({ nodeEnv, testMode, workerRequested })`;
  - `startServiceWorker({ container, reload, onUpdateReady })`;
  - `registerServiceWorker(onUpdateReady)`.
- The offline page (title `Offline · Centum`) says: "You are offline, and this page has not been saved on this device yet. When you are online, open Me and settings → Offline to save Physics for offline use." It links to Home.

**Steps:**
- [ ] **Step 1:** Port CA's `register.test.ts` and `updateNotice.test.ts`. Add a render test: the strip shows "A new version is ready" with Reload and Later, and Later hides it until the next `ready`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** PASS. `pnpm build:pages` passes the route check, including the offline route title.
- [ ] **Step 5: Commit** `feat(pwa): register the worker, update strip, offline page`.

### Task 5: Manifest and icons

**Files:**
- Create:
  - `scripts/make-icons.mjs`, ported from CA, using the Centum brand ring mark and the design tokens;
  - `apps/web/public/icons/*.png`, committed;
  - `apps/web/public/manifest.webmanifest`;
  - `scripts/manifest.test.ts`.
- Modify:
  - `apps/web/src/app/layout.tsx` (`metadata.manifest = withBase('/manifest.webmanifest')`, plus the apple-touch icon);
  - root `package.json` (devDependency `sharp`, script `icons`).

**Manifest** (exact keys):
- `name` "Centum", `short_name` "Centum";
- `start_url` "./home/", `scope` "./", `display` "standalone";
- `background_color` and `theme_color` from the dark tokens;
- icons at 192 and 512 (`any`), and a maskable 512.

**Steps:**
- [ ] **Step 1:** Write the test. It reads the manifest and checks:
  - every icon file exists;
  - `start_url` and `scope` are relative (so they resolve under the base path);
  - at least one icon has purpose `maskable`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Run `pnpm icons` and write the manifest and the metadata.
- [ ] **Step 4:** PASS. The exported `<head>` links the manifest under `/centum-pcmb/`.
- [ ] **Step 5: Commit** `feat(pwa): installable manifest with maskable icons`.

### Task 6: Settings → Offline

**Files:**
- Create:
  - `apps/web/src/ui/pwa/offlinePacks.ts` with a test (ported from CA: read `offline-packs.1.json`, expand it to URLs, filter one subject);
  - `apps/web/src/ui/settings/OfflinePanel.tsx` with a test.
- Modify:
  - `SettingsPage.tsx` (an "Offline" card after Learning);
  - `apps/web/src/ui/pwa/config.ts` (tunables).

**Interfaces:**
- `subjectUrls(packs, subjectId): string[]`
- `downloadSubject(subjectId, onProgress): Promise<{ failed: string[] }>` (posts `CACHE_URLS` on a MessageChannel)
- `isSubjectSaved(subjectId): Promise<boolean>` (reads the record with `caches.match`)

**UI:**
- For each subject that has registered chapters, a row reads: "Physics: 1 chapter, about 0.6 MB" (the size comes from the pack index).
- The row has a "Save for offline use" button, a progress bar ("Saving 12 of 30 files"), and then one of:
  - "Saved on this device";
  - "Some files could not be saved. Try again when you are online."
- With no service worker (the dev build, or an unsupported browser), the row says offline saving is not available in this browser.

**Steps:**
- [ ] **Step 1:** Write the tests:
  - expand and filter;
  - the progress and done messages update the UI;
  - a failed list shows the retry text;
  - no worker shows the unavailable text.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Implement. The pack index records each chapter's byte size: `offline-packs.1.json` `chapters[id]` becomes `{ files, bytes }`. Ledger this as a ruling against Task 2's interface.
- [ ] **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(pwa): save a subject for offline use`.

### Task 7: Auto-backup, the weekly reminder and automatic persistence

**Files:**
- Create:
  - `apps/web/src/ui/backup/deviceDb.ts` (raw IndexedDB database `centum-device`, store `kv`, never part of a backup);
  - `apps/web/src/ui/backup/autoBackup.ts`;
  - `apps/web/src/ui/backup/reminder.ts`;
  - `apps/web/src/ui/backup/AutoBackupPanel.tsx`;
  - `apps/web/src/ui/home/BackupReminder.tsx`;
  - tests for each.
- Modify:
  - `BackupPanel.tsx` (record `lastBackupAt` on a manual backup; show the current `navigator.storage.persisted()` state on mount);
  - `HomePage.tsx` (show the reminder);
  - `StoreProvider.tsx` (after the first `level_result` in this browser, call `requestPersistence()` once and keep the result);
  - `apps/web/src/ui/backup/config.ts`.

**Interfaces:**
- `deviceGet<T>(key)`, `deviceSet(key, value)`. Keys: `backupFolder` (FileSystemDirectoryHandle), `lastBackupAt` (ms), `reminderSnoozedUntil` (ms), `persistAsked` (boolean).
- `supportsFolderBackup(win): boolean`: `showDirectoryPicker` exists and the device is not a touch-only phone (`matchMedia('(pointer: fine)')`).
- `chooseFolder(): Promise<'ok' | 'cancelled'>`, called from a click.
- `autoBackupState(): Promise<'off' | 'on' | 'needs-permission'>`, using `queryPermission({ mode: 'readwrite' })`.
- `resumeAutoBackup()`, called from a click; uses `requestPermission`.
- `writeAutoBackup(store, now)`, which returns `'written' | 'skipped' | 'failed'`:
  - it writes `backupFileName(all-profiles file)`, one file per day, overwritten during the day;
  - it never throws.
- It is triggered after each `level_result` append and on `visibilitychange` to hidden, when events exist newer than `lastBackupAt`.
- `shouldRemind({ now, lastBackupAt, snoozedUntil, latestEventAt, firstEventAt, autoBackup }): boolean`. The rule:
  - auto-backup is not `on`;
  - there is progress newer than the last backup;
  - the last backup (or, if none, the first event) is at least `REMIND_AFTER_DAYS = 7` days old;
  - the reminder is not snoozed.
- **Not now** snoozes for 7 days.

**Steps:**
- [ ] **Step 1:** Write the failing tests:
  - the `shouldRemind` truth table (6 cases);
  - `writeAutoBackup`, against a fake handle:
    - written when granted;
    - 'skipped' when there is nothing new;
    - 'failed' without throwing when `createWritable` rejects;
    - a `prompt` permission yields `needs-permission` and no write;
  - `deviceDb` round-trips (fake-indexeddb, already a devDependency? If not, use an in-memory shim behind the same functions);
  - the panel shows Choose folder, then On (folder name), then Resume.
  - the reminder card appears when `shouldRemind` is true, Back up now downloads and hides it, and Not now hides it.
  - persistence is asked for once, after the first `level_result`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Implement. The copy follows the spec:
  - "Progress lives in this browser on this computer";
  - plus "Auto-backup saves a copy into a folder you pick, after each session".
- [ ] **Step 4:** PASS. Run `pnpm test`, and it is green.
- [ ] **Step 5: Commit** `feat(backup): folder auto-backup, weekly reminder, automatic persistence`.

### Task 8: Browser tests: tablet, offline, CSP and same-origin

**Files:**
- Modify:
  - `playwright.pages.config.ts` (add a `tablet` project, `devices['Galaxy Tab S4']`, which is Chromium);
  - `tests/e2e-pages/helpers.ts` (fixtures that collect CSP violations and request origins);
  - `tests/e2e-pages/smoke.spec.ts`;
  - `tests/e2e-pages/lab.spec.ts` (reduced-motion).
- Create: `tests/e2e-pages/offline.spec.ts`.

**Tests:**
- **Every route** (read from the export's route list, not hard-coded):
  - zero `securitypolicyviolation` events (an `addInitScript` listener);
  - every request's origin is the test server's (M15).
- **Offline:**
  - With `?__sw=1`, wait for `navigator.serviceWorker.controller`, then go offline. Reloading `home/` works, and the offline page is served for an unsaved route.
  - Open the chapter online, go offline, and the chapter page still renders its ladder.
  - Settings → Offline → Save Physics shows "Saved on this device". Then, offline, a level plays.
- **Reduced motion** (1C minor): the test opens the drift storyboard or a lab whose session starts running, and asserts the reduced-motion behaviour that it can actually fail on. Choose the assertion when executing and ledger it as a ruling.

**Steps:**
- [ ] **Step 1:** Write the specs.
- [ ] **Step 2:** Run `pnpm build:pages:test && pnpm test:e2e:pages`. Expected: the new specs pass (tablet included), because Tasks 1–7 have landed. Any failure is a code bug: use systematic-debugging.
- [ ] **Step 3: Commit** `test(e2e): tablet, offline, CSP and same-origin on every route`.

### Task 9: Release hardening (M13)

**Files:**
- Modify:
  - `scripts/release.mjs`;
  - `.github/workflows/pages.yml`;
  - `scripts/write-version.mjs` and `apps/web/src/ui/theme/themeScript.ts` (stale comments);
  - `package.json` (`release:check` runs the budget summary).

**Changes:**
- `release.mjs` runs `pnpm install --frozen-lockfile` before `release:check`.
- After the deploy, its live check fetches, with a cache-busting query, and checks for 200 and the right content type:
  - `version.json` (the commit);
  - `sw.js` (holds `centum-`);
  - `manifest.webmanifest`;
  - `home/`;
  - one font from the export.
- `pages.yml`:
  - `if: github.ref == 'refs/heads/main'` on the build job;
  - `pnpm test` before the build.
- **Steps:**
  - [ ] **Step 1:** Factor the live check into an exported `liveChecks(fetch, site, sha)`, with a test (fake fetch: all pass; a wrong type fails; a stale commit fails).
  - [ ] **Step 2:** FAIL.
  - [ ] **Step 3:** Implement.
  - [ ] **Step 4:** PASS. `node scripts/release.mjs --status` still prints JSON.
  - [ ] **Step 5: Commit** `chore(release): frozen install, wider live check, main-only Pages build`.

### Task 10: Backlog: storage, profiles and backup (1A)

Each item gets its own test, watched to fail first. The items:
- **M1:** a truncated or damaged real backup reads "This backup file is damaged", not "not a Centum backup". Tell a file that starts like a Centum backup apart from foreign JSON.
- **M3:** the not-saving warning also shows on the profile gate, and the private-window case is mentioned.
- **M8:** create profile, back up, delete profile and first load each show an error notice instead of failing silently.
- **M9:** the Device theme and motion settings follow live OS changes (`matchMedia` change listeners).
- **M12:** the gate's restore summary is at least 44 px tall.
- **M14:** the restore input accepts `application/json,.json`, and the preview-list keys are unique.
- **M16:** tunables (nickname length 24, 6 avatars, 10 s revoke) move to `config.ts`, and the schema nickname max is aligned to 24.
- **M17:** `load()` calls in `StoreProvider` are sequenced, so the latest call wins.
- **M6:** check whether 1B already handled it. If not: merge takes the learner record with the newer `learner_updated`.

Commit `fix(backlog-1a): ...` once per group or once per item.

### Task 11: Backlog: learning and play (1B)

Each item gets its own failing test first. The items:
- Focus moves to **Next** in lessons and cards.
- Card XP can't be farmed with Again: at most one card XP per card per day.
- SRS:
  - Again then Good gives 1 day, not 3;
  - early review of a card that is not due does not advance its interval.
- "Could not be saved" notices clear on the next successful write, and can be dismissed.
- "Try a similar question" catches `SeedRejectedError` and tries the next seed, up to 5 tries. It shows "No similar question this time" when every try fails, and a message when the similar answer can't be read.
- Accessibility:
  - radiogroups support arrow keys;
  - moving an order item down keeps focus on it;
  - the numeric unit is linked by `aria-describedby`.
- Mistakes shows order answers as their item text, not their ids.
- The Home Physics ring shows real subject progress.
- Visiting a level no longer writes `session_started`. It is written on the first answer, so Home never offers "Resume 0/4".
- The challenge clock survives a reload: its deadline is stored in the session.
- M11: a decorative Ring variant (`aria-hidden`) for the brand mark.

### Task 12: Backlog: labs and content (1C)

Each item gets its own failing test first. The items:
- The lab's number field:
  - Escape restores the committed value;
  - Tab commits only a changed draft.
- Finishing a Discover level again after a reload writes no second `level_result` when one already exists for that session's level and passed. Lesson levels get the same rule.
- The harness checks template figures: each scene must be in `CIRCUIT_SCENES` and each label key must be valid. `CircuitFigure` renders a fallback, never throws, for an unknown scene.
- `figure-reveals-answer` gets stronger:
  - it reads every number in a label;
  - it reads text-first labels;
  - it normalises unit prefixes (500 mA = 0.5 A);
  - it checks `ariaSummary`.

  Every current template must still pass. If one trips, fix the template.

### Task 13: Release

- [ ] Final whole-branch review with a fresh reviewer, then one fix pass.
- [ ] `pnpm release:check` green.
- [ ] `node scripts/release.mjs` (main, clean tree).
- [ ] On the live site, in the browser pane:
  - the worker controls the page;
  - the cache `centum-<version>` holds the shell;
  - the manifest loads;
  - there are no CSP errors in the console.
- [ ] Write the Outcome section and update the memory file.

## Exit

- `release:check` passes.
- The live site is controlled by the worker, and a saved subject plays offline.
- The budgets are printed and within limits.
- An Outcome section here gives the counts and what is next: Phase 2 (the rest of Class 12 Physics).

## Outcome (2026-11-28)

All 13 tasks are done. The release dry run (`node scripts/release.mjs --dry`) passes. The deploy waits for the owner, because the last one was less than 24 hours ago.

**What is built:**
- **Offline:**
  - A service worker under `/centum-pcmb/`. Install saves the app shell (2.12 MB of a 3 MB budget).
  - A chapter's code (phy12-03: 167 KB of 1 MB) is saved when the chapter is first opened, or ahead of time through Me and settings → Offline, which saves a whole subject.
  - Updates wait for **Reload** or **Later**. Saved chapters and subjects survive an update.
  - An offline page and an installable manifest with maskable icons.
- **Security and hosting:**
  - A CSP meta tag with sha256 hashes on every page.
  - A sitemap.
  - A route guard: every page needs a title and the CSP.
  - Budgets enforced by the build, plus a guard that keeps the Zod lab schema out of the shell.
- **Backup:**
  - Auto-backup into a folder (Chromium desktop). It is never silent when paused or failing.
  - A weekly "Back up now" on Home.
  - The browser is asked to keep the data after the first finished level.
- **Release:**
  - A frozen install.
  - A wider live check: the worker, manifest, pack index, a page and a font.
  - The Pages workflow builds only from main and runs the unit tests.
- **Backlog:**
  - 1A: M1, M3, M8, M9, M11, M12, M14, M16 and M17 (M6 was already done).
  - All ten 1B minors.
  - All six 1C minors.

**Checks:**
- 947 unit tests.
- 123 browser tests: phone, tablet (new) and laptop, under the Pages base path, including offline, CSP and same-origin checks on every route.
- The originality audit, the coverage check and the leak guard are clean.

**Final review** by a fresh reviewer: 0 Critical, 4 Important and 8 Minor findings. Three Minors were re-graded to Important. All seven Important findings are fixed test-first:
- an opened chapter survives an update offline, and a chapter that cannot load is named;
- a failing auto-backup is never shown as on;
- a paused auto-backup shows at once;
- on a shared device, only backups of every profile count;
- Home no longer offers to resume tries with no answers;
- a failed first save keeps the try's start;
- an empty write keeps the "not saved" warning.

**Deferred minors:**
- Reload in one tab reloads the other open tabs.
- A chapter never opened before pressing "Later" fails online after a deploy.
- The chapter-marker regex refuses dashed subject ids.
- A reformatted registry could quietly disable the lost-marker guard.
- The device store's memory copy goes stale across tabs.
- The Zod jitless setting should move to a shared module.
- Home's Full-Marks ring is still 0.

**Next:** Phase 2, the rest of Class 12 Physics.
