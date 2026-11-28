/**
 * Shown while the store is memory-only (IndexedDB missing or blocked), on the start page and inside the app shell
 * (1A review M3). Private windows are the usual cause, and they drop everything when they close.
 */
export function NotSavingBanner() {
  return (
    <p className="not-saving" role="status">
      Progress is not being saved in this browser, usually because this is a private window or storage is blocked.
      It will be lost when this tab or private window closes, so back up from Me before you close it.
    </p>
  );
}
