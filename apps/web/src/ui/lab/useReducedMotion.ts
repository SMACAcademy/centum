'use client';

import { useEffect, useState } from 'react';
import { REDUCED_MOTION_QUERY } from '@/ui/theme/themeScript';

/**
 * True when motion should become stills: the device setting (Me → Motion), which the theme writes to
 * `<html data-motion>`, or the operating system's prefers-reduced-motion when the setting follows the system.
 */
export function reducedMotionNow(): boolean {
  if (typeof document === 'undefined') return false;
  const attr = document.documentElement.getAttribute('data-motion');
  if (attr === 'reduce') return true;
  if (attr === 'full') return false;
  return typeof matchMedia === 'function' && matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(reducedMotionNow);
  useEffect(() => {
    const update = () => setReduced(reducedMotionNow());
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    const media = typeof matchMedia === 'function' ? matchMedia(REDUCED_MOTION_QUERY) : null;
    media?.addEventListener?.('change', update);
    return () => {
      observer.disconnect();
      media?.removeEventListener?.('change', update);
    };
  }, []);
  return reduced;
}
