/** Listener registry shared by both stores. A throwing listener never affects the others or the write. */
export function createNotifier(): { subscribe(listener: () => void): () => void; notify(): void } {
  const listeners = new Set<() => void>();
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    notify() {
      for (const listener of [...listeners]) {
        try {
          listener();
        } catch (error) {
          console.error('Storage listener failed', error);
        }
      }
    },
  };
}
