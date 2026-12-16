'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useStore } from '@/state/StoreProvider';
import { Button } from '@/ui/primitives/Button';
import { Card } from '@/ui/primitives/Card';
import { Ring } from '@/ui/primitives/Ring';
import { RestorePanel } from '@/ui/settings/RestorePanel';
import { NotSavingBanner } from '@/ui/shell/NotSavingBanner';
import { OpenFailed } from '@/ui/shell/OpenFailed';
import { CreateProfileForm } from './CreateProfileForm';
import { replaceSurely } from '@/ui/navigation/replaceSurely';

/** The start page: create a profile, pick one, or restore a backup. With an active profile it goes Home. */
export function ProfileGate() {
  const router = useRouter();
  const { store, ready, openFailed, persistent, learners, active } = useStore();
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (ready && active) replaceSurely(router, '/home/');
  }, [ready, active, router]);

  if (openFailed) return <OpenFailed />;
  if (!ready || active) {
    return (
      <main className="gate">
        <p className="soft" role="status">
          Opening Centum…
        </p>
      </main>
    );
  }

  const choosing = learners.length > 0 && !adding;

  return (
    <main className="gate">
      {!persistent && <NotSavingBanner />}
      <div className="gate-brand">
        <Ring decorative value={100} size={56} stroke={7} />
        <div>
          <h1 className="gate-title">Centum</h1>
          <p className="soft">Learn it, practise it, score a centum.</p>
        </div>
      </div>
      <Card className="gate-card">
        {choosing ? (
          <>
            <h2>Who is learning?</h2>
            <ul className="profile-list">
              {learners.map((l) => (
                <li key={l.id}>
                  <Button className="profile-pick" onClick={() => void store?.setSettings({ activeLearnerId: l.id })}>
                    <span>{l.nickname}</span>
                    <span className="soft">Class {l.classLevel === 'XII' ? '12' : '11'}</span>
                  </Button>
                </li>
              ))}
            </ul>
            <Button variant="ghost" onClick={() => setAdding(true)}>
              Add another profile
            </Button>
          </>
        ) : (
          <>
            <h2>Create your profile</h2>
            <CreateProfileForm onCreated={() => replaceSurely(router, '/home/')} />
            {learners.length > 0 && (
              <Button variant="ghost" onClick={() => setAdding(false)}>
                Back to profiles
              </Button>
            )}
          </>
        )}
      </Card>
      <details className="card gate-restore">
        <summary>Have a backup file? Restore it here</summary>
        <RestorePanel />
      </details>
    </main>
  );
}
