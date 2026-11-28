'use client';

import { useChapterLoadFailures } from '@/content/chapters';

/**
 * Names the chapters whose code could not be loaded, which happens offline when a chapter was never opened or saved
 * on this device (plan 1D final review, Important 1). Shown in the app shell, so every screen explains a missing chapter.
 */
export function ChapterLoadNotice() {
  const failed = useChapterLoadFailures();
  if (failed.length === 0) return null;
  const names = failed.map((f) => f.title).join(', ');
  return (
    <p className="not-saving" role="alert">
      {names} {failed.length === 1 ? 'is' : 'are'} not on this device yet. Connect to the internet once, or save the subject in Me and settings → Offline.
    </p>
  );
}
