/**
 * Tells other tabs on the same database that something was written, so their screens can reload state (1A review M4).
 * BroadcastChannel never delivers a message back to the channel that sent it. Where it is missing, this does nothing.
 */
export function createBroadcast(name: string): { post(): void; listen(fn: () => void): () => void; close(): void } {
  if (typeof BroadcastChannel === 'undefined') {
    return { post: () => undefined, listen: () => () => undefined, close: () => undefined };
  }
  const channel = new BroadcastChannel(name);
  const listeners = new Set<() => void>();
  channel.onmessage = () => {
    for (const fn of [...listeners]) fn();
  };
  return {
    post: () => channel.postMessage('changed'),
    listen(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    close: () => channel.close(),
  };
}
