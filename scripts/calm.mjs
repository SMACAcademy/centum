// Waits until new connections on this computer open normally. At times it freezes each new connection, and each program
// start, for up to 40 s (docs/plans/2026-12-23-unit-test-stalls.md); a test that runs then fails on time, not on a fault.
import { connect, createServer } from 'node:net';
import { performance } from 'node:perf_hooks';

/** Opens one connection to a server of our own and gives the time it took, ms. */
async function openOne(port) {
  const started = performance.now();
  await new Promise((done, fail) => {
    const socket = connect(port, '127.0.0.1', () => {
      socket.destroy();
      done();
    });
    socket.on('error', fail);
  });
  return performance.now() - started;
}

/** Resolves to true after `inRow` connections in a row that each took less than 1 s, or to false after `limitMs`. */
export async function waitForCalm({ inRow = 30, everyMs = 500, limitMs = 300_000, open } = {}) {
  const server = open ? null : createServer((s) => s.on('error', () => {}).end());
  if (server) await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const time = open ?? (() => openOne(server.address().port));
  const end = Date.now() + limitMs;
  try {
    for (let good = 0; Date.now() < end; ) {
      good = (await time()) < 1000 ? good + 1 : 0;
      if (good >= inRow) return true;
      await new Promise((done) => setTimeout(done, everyMs));
    }
    return false;
  } finally {
    server?.close();
  }
}
