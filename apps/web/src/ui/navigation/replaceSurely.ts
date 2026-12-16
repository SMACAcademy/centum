import { withBase } from '@/config/basePath';

/**
 * How long a client-side move may take before the page is loaded in full instead. A move fetches the next page's
 * payload in the background; when that request stalls (the browser holding it behind another, a flaky mobile
 * connection), the router waits with no end, and the learner would sit on "Opening Centum…".
 */
export const STALLED_AFTER_MS = 4000;

type Replacer = { replace: (path: string) => void };
type Options = {
  /** Loads a URL in full (window.location.assign). */
  assign?: (url: string) => void;
  /** The address bar's path now (window.location.pathname). */
  where?: () => string;
};

/**
 * router.replace(path), and if the address has not changed STALLED_AFTER_MS later, a full page load of the same path.
 * `path` is a root path without the base path, as the router takes it.
 */
export function replaceSurely(router: Replacer, path: string, options: Options = {}): void {
  const assign = options.assign ?? ((url: string) => window.location.assign(url));
  const where = options.where ?? (() => window.location.pathname);
  const from = where();
  router.replace(path);
  setTimeout(() => {
    if (where() === from) assign(withBase(path));
  }, STALLED_AFTER_MS);
}
