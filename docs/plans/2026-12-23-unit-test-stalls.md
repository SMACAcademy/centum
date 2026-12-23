# Unit tests that timed out at random (23 Dec 2026)

**Seen:** the release check failed twice with 2 and then 5 timeouts, each time in other tests. Each of them takes well under a second alone.

**Cause.** Measured: near the end of the run, all workers stood still together for up to 18 s with the processor nearly
idle, then finished in bursts. Vitest started one new process for each of 257 test files; with
threads in place of processes the stalls are gone. Inferred, not measured: creating a process on this computer is slow, and
Vitest's main process waits for each one. Any test that was loading something at that moment timed out. More work on the machine (another
project, the other release checks) made it worse, but was not needed for it.

**Changed:**
- `pnpm test` runs its files in threads, not processes (`--pool=threads`): 56 s for the unit tests beside the other
  checks, against 99 to 138 s; no stalls. With 8 more processes
  filling the processor on purpose: 76 s, all 4,614 tests passed.
- Half the processor's threads as workers (`--maxWorkers=50%`), since lint, types and content:check run beside them.
- The 300-seed test of the generators, 109 s in one file, is split over six files (`content/src/harness`);
  `content.test.ts` checks that no chapter is left out.
- Time limits only catch a hang now: 20 s a test and 15 s a wait in `apps/web`, 20 s in `scripts`.
- `static-server.test.ts` asks 127.0.0.1, not localhost.

**Ruled out by measurement:** memory (23 GB or more stayed free in the slow runs; one 3 s sample showed 0.3 GB,
while another project's checks ran, and it did not come back), the disk and the antivirus
(no processor time during the stalls), and, for the web tests alone, the kind of pool (25 s against 23 s: the stall only
comes with the whole set).
