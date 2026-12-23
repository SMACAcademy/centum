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

## Later the same morning: the computer itself freezes at times

The full check at df9972e passed every step but the browser tests (three tests failed on timeouts, on the retry too).

- 10:05 to 10:12: 34 of those browser tests run alone: 23 failed on timeouts, in 433 s. Processor 9% busy, 36 GB free.
- 10:13 to 10:14, one small probe program per kind of operation: opening a network connection froze for up to 29.5 s and
  starting a program for up to 40 s. A plain timer, reading and writing files never froze.
- 10:15, no Centum tests running: no freezes in 55 s.
- 10:16, the same 34 tests, nothing changed: all passed in 55 s, no freezes.

So the freezes are on the computer, not in Centum, and they come and go. They probably also explain part of the unit-test
stalls above: threads start far fewer programs, so they meet the freezes less often. **Suspected, not proven:** the AVG
antivirus, whose drivers check new connections and new programs; it installed new definitions at 09:56 and 10:14.
If the browser tests time out again, run them again before looking for a fault in the code, and note the time.

10:17 to 10:18, the next full check, with the probes beside it: connections froze four times (about 10 s each) and one
program start for 28 s. All 4,614 tests passed, but the clean-up step of `static-server.test.ts` met its 10 s limit in that
window, so the check failed. Set-up and clean-up steps now have 60 s (`hookTimeout`), like the tests: only a hang meets it.
AVG installed no new definitions at that time, which weakens that part of the suspicion.

10:22 to 10:35 and 10:37 to 10:43, two more full checks: every step before the browser tests passed; the browser tests failed on
timeouts, in the second run only one of 153, in a freeze that lasted from 10:39:45 to 10:41:44. Another project's tests ran on
the computer in 63 of that run's 74 samples, frozen or not, so they do not explain it alone. No freeze was seen in the two
55 s spells without Centum's tests (10:15 and 10:36). The browser tests' limits (30 s for a page, 10 s for an element) were shorter than a freeze (up to 40 s), so a freeze alone
could fail them. They are now 90 s and 45 s, and 240 s for a test: only a hang meets them. What the tests check is the same.

10:44 to 10:51, a full check with those limits passed at 73e6ac7, through 8 freezes. No tests of the other project ran during the
first six, so it is not the cause. 10:58 to 11:09, the next check: connections were frozen in 33 of 94 samples, one page needed several
frozen connections in a row, and one test met the 90 s limit twice. Since then the test server keeps connections open for 2 min
(18 tests: 148 new connections, not 176) and the release check names every test that
needed a retry; before, it named only the first.

11:13 to 11:26, with two retries: 3 of 154 failed, connections frozen in 26 of 76 samples. The same test files alone, on the laptop size,
ten minutes later: 5 of 5 passed in 26 s. Over all recordings connections were frozen in 8% of the samples without test browsers and in
32% with 16 or more, so the tests help to bring the freezes on, and retries inside the same freeze do not help. So now: one retry; then the
release check names the tests that failed, waits until 30 connections in a row open normally, and runs only those once more, one at a time
and without retries. A real fault fails again.
