# Phase 1A: Foundation (monorepo, Pages deploy, storage, backup, design system, app shell)

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to carry out this plan task by task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** a deployed Centum shell at https://muthu4all.github.io/centum-pcmb/. A student can:
- create and switch local profiles;
- change theme and motion;
- back up and restore progress (merge or replace);
- find nothing broken under the Pages base path, on a phone or a laptop.

**Architecture:** a pnpm monorepo.
- `apps/web` is a Next.js 16 static export.
- `packages/units` and `packages/facts` are pure TypeScript, ported from Lumen and extended.
- `packages/progress-store` holds the IndexedDB event log and the backup, ported from CA Foundation and made
  subject-neutral, with event `uid`s so merging works.

Phase 1B (learning core), 1C (labs and the Current Electricity chapter) and 1D (offline and release
hardening) are planned after this one ships, against the code it actually produces.

**Tech stack:**

| Area | Tools |
|---|---|
| Runtime | pnpm 10.24, Node ≥ 22.12, TypeScript 5.9.3 (strict) |
| App | Next 16.4.x, React 19.3, Tailwind 4.3 |
| Storage | Dexie 4.4, Zod 4.6 |
| Tests | Vitest 5, Testing Library, fake-indexeddb 6, Playwright 1.64, @axe-core/playwright |
| Fonts | @fontsource (Outfit, Inter, JetBrains Mono) |

**Spec:**
- `docs/master-prompt.md` (§2, §7.1, §7.10, §8, §9, §11)
- `docs/adr/0001`–`0005`
- `docs/design/design-spec.md`
- `docs/content-plan.md`

**Reference code to port (read it, copy it, adapt it; never import it):**
- **CA Foundation** (`E:\Learn3AI\Claude\CA_Foundation`):
  - `next.config.ts`
  - `src/ui/basePath.ts`
  - `src/storage/*`
  - `scripts/static-server.mjs`
  - `scripts/release.mjs`
  - `playwright.pages.config.ts`
  - `.github/workflows/pages.yml`
  - `src/ui/theme/*`
  - `tests/unit/ui/themeTokens.test.ts`
- **Lumen** (`E:\Learn2\workspace2\ai_gitarea\cl_physics_engine`):
  - `tsconfig.base.json`
  - `vitest.config.ts`
  - `packages/units/*`
  - `apps/web/next.config.ts` (`transpilePackages`)
- Each port commit message names the source: `ported from CA_Foundation@<sha>` or `cl_physics_engine@<sha>`.

## Global Constraints

**Hosting and data:**
- GitHub Pages only. No server, database, accounts, sync, analytics, or third-party origins at runtime.
- Base path `/centum-pcmb`. `NEXT_PUBLIC_BASE_PATH` must match `^(\/[a-z0-9-]+)?$`.
- Static export with `output: 'export'` and `trailingSlash: true`.
- Learner data never leaves the device. The backup file is the only way to move it.

**Code:**
- Packages are named `@centum/<name>`, consumed as TS source through `transpilePackages`.
- TypeScript strict mode with `noUncheckedIndexedAccess`. No `any` in exported signatures.
- Every tunable number lives in one `config.ts` per package. Nothing is hard-coded in components.

**UI:**
- Phone first: works from 320 px with no horizontal page scroll, and touch targets of at least 44 × 44 px.
- WCAG 2.2 AA in the dark, light and high-contrast themes. Keyboard use everywhere.
  `prefers-reduced-motion` is respected.
- No emoji in the UI. Icons are inline SVG.
- Fonts are self-hosted.
- English only.

**Workflow:**
- Never commit PDFs, zips, `NCERT/`, `sources/`, `.audit/` or `test-results/`. The `.gitignore` already blocks
  them.
- Commit after every task. Push to `origin main`; the repo's local credential helper is `gh`.
- On Windows, Playwright runs with `--workers=2` (an antivirus stall was seen in earlier builds).

## Review Focus

1. **Assets that 404 under the Pages sub-path:** fonts, icons and fetched JSON requested from `/` instead of
   `/centum-pcmb/`. Expect zero failed requests on every page of the Pages build (Task 2 e2e, extended in
   Task 7).
2. **No IndexedDB** (Firefox private mode, blocked storage, quota): the app must still open, use memory, and
   show a "progress is not being saved" banner (Task 4 unit test, Task 7 e2e).
3. **Restoring a backup from another device that shares history with this one:** merge must not duplicate
   events or learners, and replace must not leave old data behind (Task 5).
4. **A wrong file at restore** (another app's JSON, an edited or truncated file, a newer schema version, a
   PDF renamed to .json): reject it with a plain reason and leave the store untouched (Task 5).
5. **First paint in the wrong theme, or motion despite reduced-motion:** there must be no flash of the light
   theme for a dark-theme user, and no animation when the OS asks for reduced motion (Task 6 unit test, Task 7
   e2e).

---

### Task 1: Monorepo and the web app skeleton with base-path handling

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `.nvmrc` (`22`), `tsconfig.base.json` (copied from Lumen),
  `vitest.config.ts`, `eslint.config.mjs`
- Create: `apps/web/package.json` (name `@centum/web`), `apps/web/tsconfig.json`, `apps/web/next.config.ts`,
  `apps/web/postcss.config.mjs`
- Create: `apps/web/src/app/layout.tsx`, `apps/web/src/app/page.tsx`
- Create: `apps/web/src/config/basePath.ts`
- Test: `apps/web/src/config/basePath.test.ts`

**Interfaces:**
- Produces:
  - `resolveBasePath(raw: string | undefined): string`
  - `BASE_PATH: string`
  - `withBase(path: string): string` (from `apps/web/src/config/basePath.ts`)
- Root scripts:

  | Script | What it runs |
  |---|---|
  | `dev` | `pnpm --filter @centum/web dev` |
  | `build` | static export to `apps/web/out` |
  | `build:pages` | `cross-env NEXT_PUBLIC_BASE_PATH=/centum-pcmb pnpm build` |
  | `test` | `vitest run` |
  | `lint` | `eslint .` |
  | `typecheck` | `pnpm -r typecheck` |
  | `check` | `lint`, then `typecheck`, then `test`, then `build` |

- [ ] **Step 1: Write the failing tests.** Create `basePath.test.ts` with:
  - `resolveBasePath(undefined)` and `resolveBasePath('')` return `''`;
  - `resolveBasePath('/centum-pcmb')` returns `'/centum-pcmb'`;
  - `resolveBasePath('centum')`, `resolveBasePath('/Centum')` and `resolveBasePath('/a/b')` throw an error
    whose message contains `NEXT_PUBLIC_BASE_PATH`;
  - `withBase('/icons/a.svg')` returns `BASE_PATH + '/icons/a.svg'`;
  - `withBase('icons/a.svg')` throws.
- [ ] **Step 2: Run the tests.** `pnpm test apps/web/src/config`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement.**
  - `basePath.ts` ports CA's `withBase` and adds `resolveBasePath` with the regex `^(\/[a-z0-9-]+)?$`.
  - `next.config.ts` calls `resolveBasePath(process.env.NEXT_PUBLIC_BASE_PATH)` and sets:
    - `output: 'export'`, `trailingSlash: true`, `images.unoptimized`, `basePath` (when non-empty);
    - `transpilePackages: ['@centum/units','@centum/facts','@centum/progress-store']`;
    - `turbopack.root` (as in Lumen);
    - `env: { NEXT_PUBLIC_BASE_PATH, NEXT_PUBLIC_TEST_MODE }`.
  - `page.tsx` renders `<h1>Centum</h1>`.
  - `layout.tsx` sets `<html lang="en">` and `metadata.title = 'Centum'`.
  - Before writing Next code, read `node_modules/next/dist/docs/` for the installed version.
- [ ] **Step 4: Run the tests again** (`pnpm test apps/web/src/config`), expecting PASS. Then run
  `pnpm build:pages`, expecting `apps/web/out/index.html` to exist and to contain `/centum-pcmb/_next/`.
- [ ] **Step 5: Commit.** `chore: monorepo, Next static export with validated base path`

### Task 2: Static server, Playwright under the Pages base path, the Pages workflow and the first deploy

**Files:**
- Create: `scripts/static-server.mjs` (port from CA; default dir `apps/web/out`)
- Create: `scripts/write-version.mjs` (writes `apps/web/public/version.json` =
  `{ commit: <git sha>, builtAt: <ISO> }`, run by `prebuild`)
- Create: `playwright.config.ts` (projects `phone`: Pixel 7, `laptop`: 1366×768; serves the plain export)
- Create: `playwright.pages.config.ts` (`PAGES_BASE = '/centum-pcmb'`, port 4392, serves `apps/web/out` under
  the base)
- Create: `tests/e2e-pages/smoke.spec.ts`
- Create: `.github/workflows/pages.yml` (port: pnpm via `pnpm/action-setup@v4`, `pnpm install
  --frozen-lockfile`, `pnpm build:pages`, upload `apps/web/out`)
- Create: `scripts/release.mjs` (port: `SITE = 'https://muthu4all.github.io/centum-pcmb'`; checks the live
  `/version.json` commit instead of the outline; runs `pnpm release:check`)
- Create: `Deploy.bat`
- Modify: root `package.json` scripts:
  - `test:e2e` and `test:e2e:pages` (`playwright test -c playwright.pages.config.ts --workers=2`);
  - `release:check` = `check` + `build:pages` + `test:e2e:pages`;
  - `release` = `node scripts/release.mjs`.

**Interfaces:**
- Consumes: `build:pages` (Task 1).
- Produces: the `test:e2e:pages` harness that later tasks add specs to. `PAGES_BASE` is exported from
  `playwright.pages.config.ts`.

- [ ] **Step 1: Write the failing e2e test.** In `smoke.spec.ts`, test `home loads under the base path with no
  failed requests`:
  - collect `page.on('requestfailed')` and every response with status ≥ 400;
  - `await page.goto('./')`;
  - expect the heading `Centum` to be visible;
  - expect the collected failures to equal `[]`.
- [ ] **Step 2: Run** `pnpm build:pages && pnpm test:e2e:pages`. Expected: FAIL, because the config and server
  don't exist yet.
- [ ] **Step 3: Implement** the files listed above. `release.mjs` keeps CA's guards word for word in meaning:
  - main branch only;
  - clean tree;
  - at most one deploy per 24 h (`--again` overrides);
  - `--dry`;
  - `--status`.
- [ ] **Step 4: Run** `pnpm test:e2e:pages`. Expected: PASS on `phone` and `laptop`.
- [ ] **Step 5: Commit and push.** `feat: Pages workflow, static server, base-path e2e, release script`
- [ ] **Step 6: First deploy.** Run `node scripts/release.mjs --again`. Expected:
  `✓ <sha> is live on https://muthu4all.github.io/centum-pcmb`. Fetching `/centum-pcmb/version.json` returns
  that sha.

### Task 3: `@centum/units` (ported) with significant figures, and `@centum/facts`

**Files:**
- Create: `packages/units/` by copying Lumen `packages/units/src/*` and its tests, renamed to `@centum/units`.
- Create: `packages/units/src/sigfig.ts`
- Test: `packages/units/src/sigfig.test.ts`
- Create: `packages/facts/src/constants.ts`, `packages/facts/src/index.ts`
- Test: `packages/facts/src/constants.test.ts`

**Interfaces:**
- `@centum/units` re-exports Lumen's `angle`, `format` and `registry` APIs unchanged (`formatSignificant`,
  `UNITS`, `getUnit`, …), plus:
  - `countSigFigs(text: string): number`
  - `roundSig(value: number, figures: number, rule?: 'ncert' | 'half-up'): number` (default `'ncert'`)
  - `isRoundingBoundary(value: number, figures: number): boolean`
- `@centum/facts` exports:
  - `type FactId`
  - `interface Fact { id: FactId; symbol: string; value: number; unit: string; tex: string; source: string;
    checked: string }`
  - `FACTS: Record<FactId, Fact>`
  - `fact(id: FactId): Fact`

- [ ] **Step 1: Write the failing tests.**
  - `sigfig.test.ts`, following the NCERT rules (house rules §3–4):
    - `countSigFigs('2.308')` is 4, `'0.02308'` is 4, `'3.500'` is 4, `'0.06900'` is 4, `'123'` is 3;
    - `countSigFigs('1.28e7')` is 3, `'6.023e23'` is 4;
    - `roundSig(2.746, 3)` is 2.75 and `roundSig(1.743, 3)` is 1.74;
    - `roundSig(2.745, 3, 'ncert')` is 2.74 and `roundSig(2.735, 3, 'ncert')` is 2.74;
    - `roundSig(2.745, 3, 'half-up')` is 2.75;
    - `isRoundingBoundary(2.745, 3)` is true and `isRoundingBoundary(2.746, 3)` is false.
  - `constants.test.ts` pins the house-rule values:
    - `e` = 1.6e-19 C
    - `c` = 3e8 m s⁻¹
    - `h` = 6.63e-34 J s
    - `eps0` = 8.854e-12
    - `k` = 9e9
    - `mu0` = 4π × 10⁻⁷
    - `me` = 9.1e-31
    - `mp` = 1.7e-27
    - `NA` = 6.023e23
    - `u_MeV` = 931.5
    - `g` = 9.8
    
    Every fact has a non-empty `source` and `checked`, the latter matching `^\d{4}-\d{2}-\d{2}$`.
- [ ] **Step 2: Run** `pnpm test packages/units packages/facts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `roundSig` works on the decimal string, not on floats, so 2.745 is exact.
  - `isRoundingBoundary` is true when the first dropped digit is 5 and every later digit is 0.
  - Each entry in `FACTS` gives as its `source` "CBSE SQP 2026-27 constants list" or "NCERT Physics 2026-27
    appendix", with `checked: '2026-11-27'`.
- [ ] **Step 4: Run.** Expected: PASS. Lumen's ported unit tests also pass.
- [ ] **Step 5: Commit.** `feat(units,facts): port units from cl_physics_engine@<sha>; NCERT sig-fig rounding;
  dated constants`

### Task 4: `@centum/progress-store`: IndexedDB event log, learners, settings, memory fallback

**Files:**
- Create: `packages/progress-store/src/{types,config,db,events,learners,settings,memory,notifier,index}.ts`,
  ported from CA `src/storage/*` and made subject-neutral.
- Test: `packages/progress-store/src/store.test.ts` (runs against both Dexie with `fake-indexeddb/auto` and
  memory, through `describe.each`).

**Interfaces:**
- **Types:**
  - `type ClassLevel = 'XI' | 'XII'`
  - `type SubjectId = 'physics' | 'chemistry' | 'maths' | 'biology'`
  - `type TargetProfile = 'board' | 'board-jee' | 'board-neet' | 'board-all'`
- **Learner:**
  - `interface Learner { id: string; nickname: string; classLevel: ClassLevel; subject: SubjectId;
    target: TargetProfile; dailyGoalXp: 20 | 50 | 100 | 200; avatar: number; createdAt: number;
    examDates?: Partial<Record<'board' | 'jee-main' | 'neet', string>> }`
- **Events:**
  - `type EventType = 'learner_created' | 'learner_updated' | 'session_started' | 'preference_set'`. Later
    plans widen this union.
  - `interface NewEvent { type: EventType; learnerId: string; at: number; payload: Record<string, unknown> }`
  - `interface StoredEvent extends NewEvent { id?: number; uid: string }`. `uid` comes from
    `crypto.randomUUID()` at append time.
- **Settings:**
  - `interface DeviceSettings { theme: 'system' | 'dark' | 'light' | 'contrast'; motion: 'system' | 'reduce' |
    'full'; sound: boolean; celebrations: boolean; unlockAll: boolean; challengeTimer: boolean;
    activeLearnerId: string | null }`
  - `DEFAULT_SETTINGS`: theme `'system'`, motion `'system'`, sound `false`, celebrations `true`, **unlockAll
    `false`**, challengeTimer `true`, activeLearnerId `null`.
- **Store:**
  - `interface Store { persistent: boolean; appendEvents(e: NewEvent[]): Promise<StoredEvent[]>;
    eventsFor(learnerId: string): Promise<StoredEvent[]>; listLearners(): Promise<Learner[]>;
    createLearner(input: Omit<Learner,'id'|'createdAt'>): Promise<Learner>; updateLearner(id: string,
    patch: Partial<Learner>): Promise<Learner>; deleteLearner(id: string): Promise<void>;
    getSettings(): Promise<DeviceSettings>; setSettings(patch: Partial<DeviceSettings>):
    Promise<DeviceSettings>; dump(): Promise<StoreDump>; replaceAll(d: StoreDump): Promise<void>;
    mergeIn(d: StoreDump): Promise<{ learnersAdded: number; eventsAdded: number }>; subscribe(fn: () =>
    void): () => void }`
  - `interface StoreDump { learners: Learner[]; events: StoredEvent[]; settings: DeviceSettings }`
- `openStore(opts?: { dbName?: string; forceMemory?: boolean }): Promise<Store>`
- `requestPersistence(): Promise<'granted' | 'denied' | 'unsupported'>`
- **Dexie schema v1:** `learners: 'id'`, `events: '++id, &uid, learnerId, at'`, `settings: 'key'`.

- [ ] **Step 1: Write the failing tests** for both implementations:
  - `createLearner then listLearners returns it with an id and createdAt`;
  - `createLearner also appends a learner_created event in the same transaction`: after it,
    `eventsFor(id)` has length 1;
  - `appendEvents assigns a unique uid to each event`;
  - `getSettings returns DEFAULT_SETTINGS on a new store, and unlockAll is false`;
  - `mergeIn adds unseen events by uid and skips known uids`: merging the same dump twice adds 0 the second
    time;
  - `mergeIn adds learners whose id is new and keeps existing learners unchanged`;
  - `replaceAll leaves exactly the dump's contents`;
  - `subscribe is called after a committed write`.
  
  Dexie only: `openStore falls back to memory with persistent=false when indexedDB is undefined` (delete
  `globalThis.indexedDB` in the test).
- [ ] **Step 2: Run** `pnpm test packages/progress-store`. Expected: FAIL.
- [ ] **Step 3: Implement**, porting CA's `db.ts`, `events.ts`, `learners.ts`, `memory.ts`, `notifier.ts` and
  `settings.ts` with the types above.
  - `createLearner`, `deleteLearner`, `replaceAll` and `mergeIn` each run in one Dexie `rw` transaction.
  - `mergeIn` uses the `&uid` unique index: add the events whose `uid` is not present, and drop their local
    `id`.
- [ ] **Step 4: Run.** Expected: PASS on both implementations.
- [ ] **Step 5: Commit.** `feat(progress-store): event log with uids, learners, settings, memory fallback
  (ported from CA_Foundation@<sha>)`

### Task 5: Backup file: export, validate, preview, restore by merge or replace

**Files:**
- Create: `packages/progress-store/src/backup.ts`, ported from CA `src/storage/backup.ts` with the
  domain-specific schemas removed.
- Test: `packages/progress-store/src/backup.test.ts`

**Interfaces:**
- `interface BackupFile { app: 'centum'; schemaVersion: 1; exportedAt: string; checksum: string; learners:
  Learner[]; events: StoredEvent[]; settings: DeviceSettings }`
- `exportBackup(store: Store, learnerId?: string): Promise<BackupFile>`. With a `learnerId`, only that learner
  and their events are exported.
- `backupFileName(file: BackupFile): string` returns `centum-backup-<nickname-or-all>-<YYYY-MM-DD>.json`.
- `validateBackup(json: unknown): Promise<BackupValidation>`
  - `BackupValidation = { ok: true; file: BackupFile; preview: { exportedAt: string; learners: { nickname:
    string; classLevel: ClassLevel; events: number }[] } } | { ok: false; reason: string }`
- `importBackup(store: Store, file: BackupFile, mode: 'merge' | 'replace'): Promise<{ learnersAdded: number;
  eventsAdded: number }>`
- `checksum` is the SHA-256 hex (`crypto.subtle`) of the canonical JSON of the file without `checksum`, with
  keys sorted.

- [ ] **Step 1: Write the failing tests.**
  - `export then validate round-trips and preview counts events per learner`;
  - `exportBackup(store, id) contains only that learner and their events`;
  - `merge import from a device that shares history adds only new events`: device A exports; B restores
    (replace); A adds 3 events and exports again; B merges, and the result is `eventsAdded === 3`;
  - `replace import leaves no learner that was only on this device`.
  - Each of these is rejected with a `reason` matching the pattern, and the store is unchanged (its `dump()`
    is deep-equal before and after):

    | Input | Reason pattern |
    |---|---|
    | `{ app: 'foundation-ladder' }` | `/not a Centum backup/` |
    | `schemaVersion: 2` | `/newer version of Centum/` |
    | a tampered event | `/damaged/` (checksum mismatch) |
    | missing `events` | `/damaged/` |
    | `'%PDF-1.7'` | `/not a Centum backup/` |
    | an event whose learnerId is absent from `learners` | `/damaged/` |
- [ ] **Step 2: Run** `pnpm test packages/progress-store/src/backup`. Expected: FAIL.
- [ ] **Step 3: Implement** with Zod schemas for `Learner`, `StoredEvent` (payload: `z.record(z.string(),
  z.unknown())`) and `DeviceSettings`.
  - `importBackup` validates first, then calls `store.mergeIn` or `store.replaceAll`.
  - In merge mode, this device's settings are kept.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(progress-store): versioned, checksummed backup with merge and replace`

### Task 6: Design tokens, no-flash theme, fonts and UI primitives

**Files:**
- Create: `apps/web/src/ui/theme/tokens.css`. These are the design-spec §2 tables, exactly:
  - dark values under `[data-theme=dark]`, light under `[data-theme=light]`;
  - a `[data-theme=contrast]` set (ink `#ffffff` on bg `#000000`, line `#ffffff`, primary `#a5b4ff`);
  - subject hues `--phy`, `--chem`, `--math`, `--bio`;
  - radii and the motion easing from §4.
- Create: `apps/web/src/ui/theme/themeScript.ts` (port from CA: an inline script that sets
  `document.documentElement.dataset.theme` and `dataset.motion` from the stored settings or the OS before
  first paint).
- Create: `apps/web/src/ui/theme/ThemeProvider.tsx`, `apps/web/src/app/globals.css` (Tailwind v4 `@theme`
  mapped to the tokens, plus `@fontsource` imports for Outfit 600/700, Inter 400/500/600 and JetBrains Mono 400)
- Create: `apps/web/src/ui/primitives/{Ring,Card,Chip,Button,Icon}.tsx`
- Test: `apps/web/src/ui/theme/tokens.test.ts`, `apps/web/src/ui/theme/themeScript.test.ts`,
  `apps/web/src/ui/primitives/Ring.test.tsx`

**Interfaces:**
- `Ring({ value: number /*0..100*/, size: number, stroke: number, hue?: 'primary'|'phy'|'chem'|'math'|'bio',
  label: string, children?: ReactNode })`
- `Chip({ kind: 'board'|'jee-main'|'jee-adv'|'neet'|'entrance'|'neutral', children })`
- `Button({ variant: 'primary'|'secondary'|'ghost', ...ButtonHTMLAttributes })`
- `Card({ as?, children, className? })`
- `Icon({ name: IconName, size?: number })`, where `IconName` is one of `home | learn | practice | exam | me |
  labs | revise | search | settings | streak | xp | check | cross | lock`
- `resolveTheme(settings: Pick<DeviceSettings,'theme'|'motion'>, os: { dark: boolean; reduce: boolean }):
  { theme: 'dark'|'light'|'contrast'; motion: 'reduce'|'full' }`

- [ ] **Step 1: Write the failing tests.**
  - `tokens.test.ts` parses `tokens.css` and asserts that the WCAG contrast is ≥ 4.5 in each theme for:
    - `ink`/`bg`, `ink`/`surface`, `ink-soft`/`surface`, `primary-ink`/`primary`;
    - `good`, `bad` and `warn` against `surface`.
    
    Hues may be ≥ 3.0 against `surface`, as non-text.
  - `themeScript.test.ts`:
    - `resolveTheme({theme:'system',motion:'system'},{dark:true,reduce:true})` returns
      `{theme:'dark',motion:'reduce'}`;
    - an explicit `'light'` beats an OS dark setting;
    - `'contrast'` is passed through.
  - `Ring.test.tsx`:
    - `value={68}` renders an `svg` with `aria-label` containing "68";
    - the progress circle's `stroke-dasharray` starts with `0.68 × circumference` (±0.5);
    - values outside 0..100 are clamped.
- [ ] **Step 2: Run** `pnpm test apps/web/src/ui`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - If a token fails the contrast test, adjust that token in **both** `tokens.css` and
    `docs/design/design-spec.md`, and say so in the commit message.
  - `themeScript` reads the settings that the app also mirrors to `localStorage['centum:theme']` (IndexedDB
    is async, so a synchronous mirror is needed before first paint).
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(ui): tokens with AA contrast test, no-flash theme, self-hosted fonts, primitives`

### Task 7: App shell, profile gate, settings with backup and restore; e2e on phone and laptop

**Files:**
- Create: `apps/web/src/state/StoreProvider.tsx`. It opens the store once, exposes `useStore()`,
  `useLearners()`, `useActiveLearner()` and `useSettings()`, and mirrors the theme to localStorage.
- Create: `apps/web/src/ui/shell/{AppShell,Sidebar,TopBar,BottomTabs,NotSavingBanner}.tsx`
- Create: `apps/web/src/ui/learners/{ProfileGate,CreateProfileForm,ProfileSwitcher}.tsx`
- Create: `apps/web/src/ui/settings/{SettingsPage,BackupPanel,RestorePanel}.tsx`
- Create routes:
  - `apps/web/src/app/page.tsx`: the profile gate, then a redirect to `/home/`;
  - `apps/web/src/app/home/page.tsx`: greeting, a "Start here" card saying "Current Electricity arrives in
    the next update", and an empty daily-goal ring;
  - `learn/`, `practice/` and `exam/` pages: each an honest "coming soon" panel naming what arrives, with no
    dead links;
  - `apps/web/src/app/settings/page.tsx`.
- Test: `apps/web/src/ui/learners/ProfileGate.test.tsx`, `tests/e2e-pages/profile-and-backup.spec.ts`,
  `tests/e2e-pages/a11y.spec.ts`

**Interfaces:**
- Consumes:
  - `openStore`, `Store`, `exportBackup`, `validateBackup`, `importBackup`, `backupFileName`,
    `requestPersistence` (Tasks 4 and 5);
  - the primitives and `resolveTheme` (Task 6);
  - `withBase` (Task 1).
- Produces:
  - the `useStore()`, `useActiveLearner()` and `useSettings()` hooks;
  - the `AppShell` layout. Phase 1B mounts the learning screens inside it.

**Behaviour:**
- **Create-profile form:**
  - fields: nickname (required, 1–24 characters), class (XII preselected; XI selectable), subject (Physics;
    the others disabled with "coming"), target (Board / Board + JEE / Board + NEET / Board + all entrance),
    daily goal;
  - an explainer: "Your progress stays in this browser on this device. Use Settings → Backup to move it."
- **Shell layout:** a sidebar from 1024 px; bottom tabs (Home · Learn · Practice · Exam · Me) below 1024 px.
- **Settings:**
  - theme, motion, sound, celebrations, challenge timer, and unlock-all (default off, with a warning);
  - "Keep my data on this device" shows the `requestPersistence()` result;
  - **Back up:** downloads `backupFileName(...)`;
  - **Restore:** pick a file, see the preview, choose Merge (default) or Replace (with a confirmation), then a
    result toast;
  - **Delete profile:** confirmation by typing the nickname.

- [ ] **Step 1: Write the failing tests.**
  - `ProfileGate.test.tsx`, with the memory store:
    - `shows the create form when there are no learners`;
    - `submitting a nickname creates a learner and sets activeLearnerId`;
    - `empty nickname shows an error and creates nothing`.
  - `profile-and-backup.spec.ts`, on Pages build, phone and laptop:
    - `create a profile, reload, still signed in`;
    - `back up downloads centum-backup-*.json; delete profile; restore it; profile is back`;
    - `restoring a non-Centum file shows the reason and changes nothing`;
    - `at 320px width the page has no horizontal scroll`: `document.documentElement.scrollWidth <= 320`;
    - `dark theme has no light flash`: emulate `colorScheme: 'dark'`, and at `domcontentloaded`
      `<html data-theme>` is `'dark'`;
    - `with IndexedDB blocked the app still opens and shows the not-saving banner`, using
      `addInitScript(() => { Object.defineProperty(window,'indexedDB',{value:undefined}) })`;
    - `every page loads with zero failed requests` (re-use the Task 2 collector over `/`, `/home/`,
      `/learn/`, `/practice/`, `/exam/` and `/settings/`).
  - `a11y.spec.ts`:
    - `axe finds no serious or critical violations` on home and settings, in the dark and light themes;
    - `the whole create-profile flow works with the keyboard only`.
- [ ] **Step 2: Run** `pnpm test apps/web/src/ui/learners && pnpm build:pages && pnpm test:e2e:pages`.
  Expected: FAIL.
- [ ] **Step 3: Implement** the files above. Follow the mockup (`docs/design/mockup.html`) for layout and
  spacing. Use only the tokens; there are no hex values in components.
- [ ] **Step 4: Run** `pnpm release:check`. Expected: everything passes.
- [ ] **Step 5: Commit and push.** `feat(web): app shell, profiles, settings, backup and restore`
- [ ] **Step 6: Deploy.** Run `node scripts/release.mjs --again`. Expected: `✓ … is live`. Then check on the
  live URL: open it with a phone viewport in the browser pane, create a profile, reload, and see it kept.

---

## After 1A

Write `docs/superpowers/plans/<date>-phase-1b-learning-core.md`, covering:

- content schema;
- question kinds;
- generator harness, report and hash;
- KaTeX;
- the ladder and level player;
- mastery;
- Mistakes;
- the recommender.

Base it on the interfaces this plan actually shipped.

**Deliberately left out of 1A (each has a home in a later plan):**
- **CSP meta tag with script hashes (1D):** the inline scripts in Next's export differ per page, so hashing
  them needs a post-build step.
- **File System Access auto-backup and the weekly backup reminder (1D).**
- **Service worker and offline packs (1D).**
- **The `check-no-test-code` guard (1B):** it arrives with the first test-only seeding bridge.
- **The originality audit script (1C):** it arrives with the first authored content.

## Outcome (2026-11-27)

All 7 tasks are done and deployed (last commit 4daf41b at https://muthu4all.github.io/centum-pcmb/). The checks
passed: 152 unit tests and 32 end-to-end tests (phone and laptop, under the Pages base path).

A whole-branch review by a fresh reviewer found 2 Important issues and 17 Minor ones. Both Important issues are
fixed. Three of the Minor ones were re-graded to Important and fixed, each test-first:
- **M2:** backing up all profiles.
- **M7:** refusing an empty backup.
- **M10:** class-aware copy.

**Carried into Phase 1B. Do these before 1B appends or reduces any events:**
- **M4:** the store must notify other open tabs (`BroadcastChannel` or Dexie `liveQuery`). Handle `versionchange`
  with a "reload to update" prompt before any schema v2.
- **M5:** `eventsFor` must order by `(at, uid)` in both stores, so merged devices agree on the order.
- **M6:** when merging, take the learner record whose latest `learner_updated` event is newer.

**Carried as backlog** (from the review report):
- **M1:** a truncated backup is reported as "not a Centum backup" instead of "damaged".
- **M3:** the not-saving banner should also show on the profile gate; mention private windows.
- **M8:** handle errors in the async UI paths.
- **M9:** follow live OS theme and motion changes.
- **M11:** add a decorative Ring variant for the brand mark.
- **M12:** make the restore summary at least 44 px tall.
- **M13:** add a branch guard and `pnpm test` to `pages.yml`; run `--frozen-lockfile` in the release script;
  check more live files after deploy; fix stale comments.
- **M14:** check the Android file picker; fix the restore preview key.
- **M15:** add a same-origin request test.
- **M16:** move UI tunables to `config.ts`; align the nickname length.
- **M17:** sequence `load()` in StoreProvider.
