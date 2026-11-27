'use client';

import dynamic from 'next/dynamic';

/**
 * Mounts the test bridge in the test build only. In production NEXT_PUBLIC_TEST_MODE is inlined as '', this becomes
 * `() => null`, and the bridge's code is never emitted (checked by scripts/check-no-test-code.mjs).
 */
export const TestHooks =
  process.env.NEXT_PUBLIC_TEST_MODE === '1' ? dynamic(() => import('./TestBridge').then((m) => m.TestBridge), { ssr: false }) : () => null;
