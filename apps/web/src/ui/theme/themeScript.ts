/**
 * Theme bootstrapping shared by the inline <head> script (runs before first paint) and StoreProvider's applyTheme. Settings in
 * IndexedDB are the source of truth; localStorage mirrors theme and motion because IndexedDB is asynchronous and
 * the first paint must already be in the right theme. Ported in spirit from CA_Foundation src/ui/theme/themeScript.ts.
 */
import type { DeviceSettings } from '@centum/progress-store';

export type ResolvedTheme = 'dark' | 'light' | 'contrast';
export type ResolvedMotion = 'reduce' | 'full';

export const THEME_MIRROR_KEY = 'centum:theme';
export const DARK_QUERY = '(prefers-color-scheme: dark)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function resolveTheme(
  settings: Pick<DeviceSettings, 'theme' | 'motion'>,
  os: { dark: boolean; reduce: boolean },
): { theme: ResolvedTheme; motion: ResolvedMotion } {
  const theme = settings.theme === 'system' ? (os.dark ? 'dark' : 'light') : settings.theme;
  const motion = settings.motion === 'system' ? (os.reduce ? 'reduce' : 'full') : settings.motion;
  return { theme, motion };
}

/**
 * Plain ES5 so it runs anywhere. Any failure leaves the device's choice in place: dark or light from the OS, and
 * reduced motion when the OS asks. It writes data-theme and data-motion on <html>.
 */
export const themeScript = `(function(){var d=document.documentElement;function q(x){try{return !!(window.matchMedia&&window.matchMedia(x).matches)}catch(e){return false}}var s={};try{s=JSON.parse(window.localStorage.getItem("${THEME_MIRROR_KEY}")||"{}")||{}}catch(e){s={}}var t=s.theme,m=s.motion;if(t!=="dark"&&t!=="light"&&t!=="contrast")t=q("${DARK_QUERY}")?"dark":"light";if(m!=="reduce"&&m!=="full")m=q("${REDUCED_MOTION_QUERY}")?"reduce":"full";d.setAttribute("data-theme",t);d.setAttribute("data-motion",m)})();`;

/**
 * Applies settings now and, while theme or motion is 'system' ("Device"), again whenever the OS colour scheme or
 * reduced-motion setting changes, so the page follows the device without a reload (1A review M9). Returns a stop
 * function that removes the listeners.
 */
export function followDevice(settings: Pick<DeviceSettings, 'theme' | 'motion'>): () => void {
  applyTheme(settings);
  if (typeof matchMedia !== 'function') return () => undefined;
  const queries = [settings.theme === 'system' ? DARK_QUERY : null, settings.motion === 'system' ? REDUCED_MOTION_QUERY : null];
  const onChange = () => applyTheme(settings);
  const stops = queries
    .filter((q): q is string => q !== null)
    .map((q) => {
      const list = matchMedia(q);
      if (typeof list.addEventListener === 'function') {
        list.addEventListener('change', onChange);
        return () => list.removeEventListener('change', onChange);
      }
      // Safari before 14 has only the older listener API.
      list.addListener?.(onChange);
      return () => list.removeListener?.(onChange);
    });
  return () => stops.forEach((stop) => stop());
}

/** Applies settings to <html> and mirrors them for the next first paint. */
export function applyTheme(settings: Pick<DeviceSettings, 'theme' | 'motion'>): void {
  const os = {
    dark: typeof matchMedia === 'function' && matchMedia(DARK_QUERY).matches,
    reduce: typeof matchMedia === 'function' && matchMedia(REDUCED_MOTION_QUERY).matches,
  };
  const { theme, motion } = resolveTheme(settings, os);
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.motion = motion;
  try {
    localStorage.setItem(THEME_MIRROR_KEY, JSON.stringify({ theme: settings.theme, motion: settings.motion }));
  } catch {
    // Storage blocked: the next load falls back to the device's choice.
  }
}
