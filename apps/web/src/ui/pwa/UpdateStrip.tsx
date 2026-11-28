'use client';

import { useEffect, useReducer } from 'react';
import { Button } from '@/ui/primitives/Button';
import { registerServiceWorker } from './register';
import { INITIAL_UPDATE_NOTICE, isNoticeVisible, updateNoticeReducer } from './updateNotice';

/**
 * Registers the service worker and, when a new version is saved and waiting, offers to reload (plan 1D Task 4). It is
 * a strip, not a timed toast, so it stays until the learner chooses: the page never reloads on its own while a level
 * is open. "Later" hides it until a newer version arrives. Ported from CA_Foundation src/ui/pwa/UpdateToast.tsx.
 */
export function UpdateStrip() {
  const [notice, dispatch] = useReducer(updateNoticeReducer, INITIAL_UPDATE_NOTICE);

  useEffect(() => registerServiceWorker((apply) => dispatch({ type: 'ready', apply })), []);

  return (
    <div role="status" aria-live="polite">
      {isNoticeVisible(notice) && notice.apply ? (
        <div className="update-strip">
          <p>A new version is ready</p>
          <Button variant="primary" onClick={notice.apply}>
            Reload
          </Button>
          <Button variant="ghost" onClick={() => dispatch({ type: 'later' })}>
            Later
          </Button>
        </div>
      ) : null}
    </div>
  );
}
