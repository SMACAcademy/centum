'use client';

import type { ClassLevel, NewEvent } from '@centum/progress-store';
import { useEffect } from 'react';
import { useStore } from '@/state/StoreProvider';

/** Test-only: lets end-to-end tests seed a learner without clicking through onboarding. Mounted only in test mode. */
export function TestBridge() {
  const { store } = useStore();
  useEffect(() => {
    if (!store) return;
    (window as unknown as { __centum: unknown }).__centum = {
      async seedLearner(fixture: { nickname?: string; classLevel?: ClassLevel; events?: Omit<NewEvent, 'learnerId'>[] } = {}) {
        const learner = await store.createLearner({ nickname: fixture.nickname ?? 'Tester', classLevel: fixture.classLevel ?? 'XII', subject: 'physics', target: 'board-jee', dailyGoalXp: 50, avatar: 0 });
        if (fixture.events?.length) await store.appendEvents(fixture.events.map((e) => ({ ...e, learnerId: learner.id })));
        await store.setSettings({ activeLearnerId: learner.id });
        return learner.id;
      },
    };
  }, [store]);
  return null;
}
