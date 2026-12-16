'use client';

import type { DeviceSettings } from '@centum/progress-store';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { useSettings, useStore } from '@/state/StoreProvider';
import { Button } from '@/ui/primitives/Button';
import { Card } from '@/ui/primitives/Card';
import { AutoBackupPanel } from '@/ui/backup/AutoBackupPanel';
import { BackupPanel } from './BackupPanel';
import { OfflinePanel } from './OfflinePanel';
import { RestorePanel } from './RestorePanel';
import { replaceSurely } from '@/ui/navigation/replaceSurely';

function Choice<K extends 'theme' | 'motion'>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: K;
  value: DeviceSettings[K];
  options: { value: DeviceSettings[K]; label: string }[];
  onChange: (v: DeviceSettings[K]) => void;
}) {
  return (
    <fieldset className="segmented">
      <legend>{legend}</legend>
      <div className="segmented-row">
        {options.map((o) => (
          <label key={o.value} className={o.value === value ? 'seg on' : 'seg'}>
            <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="toggle">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id}>
        {label}
        {hint && <span className="soft small block">{hint}</span>}
      </label>
    </div>
  );
}

export function SettingsPage() {
  const router = useRouter();
  const { store, active, learners } = useStore();
  const [settings, update] = useSettings();
  const confirmId = useId();
  const [confirmName, setConfirmName] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function deleteProfile() {
    if (!store || !active || confirmName.trim() !== active.nickname) return;
    setDeleteError(null);
    try {
      await store.deleteLearner(active.id);
    } catch {
      setDeleteError(`${active.nickname}'s profile could not be deleted just now. Nothing was removed. Reload the page and try again.`);
      return;
    }
    replaceSurely(router, '/start/');
  }

  return (
    <div className="page-stack">
      <h1>Me and settings</h1>

      <Card>
        <h2>Profile</h2>
        {active && (
          <p>
            {active.nickname} · Class {active.classLevel === 'XII' ? '12' : '11'} · Physics
          </p>
        )}
        {learners.length > 1 && (
          <div className="row-wrap">
            {learners
              .filter((l) => l.id !== active?.id)
              .map((l) => (
                <Button key={l.id} variant="ghost" onClick={() => void update({ activeLearnerId: l.id })}>
                  Switch to {l.nickname}
                </Button>
              ))}
          </div>
        )}
        <Button variant="ghost" onClick={() => void update({ activeLearnerId: null }).then(() => replaceSurely(router, '/start/'))}>
          Add or change profile
        </Button>
      </Card>

      <Card>
        <h2>Appearance</h2>
        <Choice
          legend="Theme"
          name="theme"
          value={settings.theme}
          onChange={(theme) => void update({ theme })}
          options={[
            { value: 'system', label: 'Device' },
            { value: 'dark', label: 'Dark' },
            { value: 'light', label: 'Light' },
            { value: 'contrast', label: 'High contrast' },
          ]}
        />
        <Choice
          legend="Motion"
          name="motion"
          value={settings.motion}
          onChange={(motion) => void update({ motion })}
          options={[
            { value: 'system', label: 'Device' },
            { value: 'reduce', label: 'Reduced' },
            { value: 'full', label: 'Full' },
          ]}
        />
      </Card>

      <Card>
        <h2>Learning</h2>
        <Toggle label="Sound" checked={settings.sound} onChange={(sound) => void update({ sound })} />
        <Toggle label="Celebrations" checked={settings.celebrations} onChange={(celebrations) => void update({ celebrations })} />
        <Toggle
          label="Challenge timer"
          hint="A countdown on challenge levels. It pauses when you leave the tab."
          checked={settings.challengeTimer}
          onChange={(challengeTimer) => void update({ challengeTimer })}
        />
        <Toggle
          label="Unlock all levels on this device"
          hint="For revision or teachers. Leave it off to unlock levels by passing them."
          checked={settings.unlockAll}
          onChange={(unlockAll) => void update({ unlockAll })}
        />
      </Card>

      <Card>
        <h2>Offline</h2>
        <OfflinePanel />
      </Card>

      <Card>
        <h2>Back up</h2>
        <BackupPanel />
        <AutoBackupPanel />
      </Card>

      <Card>
        <h2>Restore</h2>
        <RestorePanel />
      </Card>

      {active && (
        <Card className="danger-zone">
          <h2>Delete this profile</h2>
          <p className="soft">This removes {active.nickname}&apos;s progress from this device. It cannot be undone, so back up first.</p>
          <div className="field">
            <label htmlFor={confirmId}>Type the nickname to confirm</label>
            <input id={confirmId} value={confirmName} onChange={(e) => setConfirmName(e.target.value)} autoComplete="off" />
          </div>
          <Button variant="danger" disabled={confirmName.trim() !== active.nickname} onClick={() => void deleteProfile()}>
            Delete this profile
          </Button>
          {deleteError && (
            <p className="field-error" role="alert">
              {deleteError}
            </p>
          )}
        </Card>
      )}
    </div>
  );
}
