# ADR 0003: On-device storage: IndexedDB event log, file backup with merge, no sync

- **Status:** accepted (Phase 0, 2026-11-27)
- **Context:** owner constraint (no database; students keep using the same system); master prompt §8.3

## Decision

### Storage

- IndexedDB through Dexie 4, accessed only via `@centum/progress-store`.
- **Tables:** `learners`, `events` (append-only), `settings`, `mockRuns`.
- **Progress is derived, not stored.** A pure reducer turns the event log into a snapshot holding:
  - mastery
  - level results
  - card schedule
  - mistakes
  - XP and streak
  - mock history
- Writes that belong together go in one transaction. This is the lesson from the "level result lost" bug in
  the Accountancy build.
- An in-memory store is used in tests and whenever IndexedDB is blocked; the app shows a visible warning
  when that happens.

### Keeping data safe

- After the first real session, call `navigator.storage.persist()` and show the result in Settings.
- **Backup file:** `centum-backup-<learner>-<date>.json`. It holds:
  - a schema version
  - a checksum
  - the learner
  - events
  - settings
- **Restore:**
  1. Validate the file with Zod.
  2. Show a preview of what it contains.
  3. Apply it as either **merge** (the default: a union of events by id) or **replace**.

  A failed restore changes nothing.
- **Auto-backup** on Chromium desktop: through the File System Access API, after each session, into a
  folder the student picks. Other browsers get a weekly "Back up now" reminder instead.
- **Several local learner profiles** per device, with no sign-up.

### Not built

Accounts, a server, sync, analytics.

The store sits behind an interface, so sync could be added later without touching content or learning code.

## Consequences

- Progress stays in this browser on this computer. Onboarding and Settings say so plainly, including that
  clearing site data erases it.
- Moving to another device means restoring a backup file there.
