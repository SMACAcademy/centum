/**
 * The sub-path the site is served under: '' at a domain's root (local runs and tests), '/centum-pcmb' on
 * GitHub Pages. Set at build time with NEXT_PUBLIC_BASE_PATH; next.config.ts passes the same value to Next
 * as `basePath`. Ported from CA_Foundation src/ui/basePath.ts, with the format check moved here so it is tested.
 */
const BASE_PATH_FORMAT = /^(\/[a-z0-9-]+)?$/;

export function resolveBasePath(raw: string | undefined): string {
  const value = raw ?? '';
  if (!BASE_PATH_FORMAT.test(value)) {
    throw new Error(`NEXT_PUBLIC_BASE_PATH must be '' or '/name' (lower-case letters, digits, '-'), not "${value}"`);
  }
  return value;
}

export const BASE_PATH = resolveBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

/**
 * A root path (`/version.json`) as the browser must ask for it. Next adds the base path to `<Link>` and the
 * router by itself; everything else (fetch, the worker, plain `<a>` and `<img>`, metadata icons) goes through here.
 */
export function withBase(path: string): string {
  if (!path.startsWith('/')) throw new Error(`withBase takes a root path, not "${path}"`);
  return `${BASE_PATH}${path}`;
}
