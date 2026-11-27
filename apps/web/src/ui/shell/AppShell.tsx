'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useStore } from '@/state/StoreProvider';
import { Icon } from '@/ui/primitives/Icon';
import { Ring } from '@/ui/primitives/Ring';
import { NAV, isCurrent } from './nav';

const SUBJECTS = [
  { id: 'phy', name: 'Physics', note: '', ready: true },
  { id: 'math', name: 'Maths', note: 'coming', ready: false },
  { id: 'chem', name: 'Chemistry', note: 'coming', ready: false },
  { id: 'bio', name: 'Biology', note: 'coming', ready: false },
] as const;

function NotSavingBanner() {
  return (
    <p className="not-saving" role="status">
      Progress is not being saved in this browser (private browsing or blocked storage). Back up from Me before you close the tab.
    </p>
  );
}

/** Layout of every page after the profile gate. Without an active profile it sends the learner to the start page. */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, active, persistent, reloadNeeded, notice, progress } = useStore();

  useEffect(() => {
    if (ready && !active) router.replace('/');
  }, [ready, active, router]);

  if (!ready || !active) {
    return (
      <main className="gate">
        <p className="soft" role="status">
          Opening Centum…
        </p>
      </main>
    );
  }

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className="sidebar" aria-label="Centum">
        <Link href="/home/" className="brand">
          <Ring value={88} size={30} stroke={5} label="Centum" />
          <span>Centum</span>
        </Link>
        <nav aria-label="Main">
          <ul className="side-nav">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}>
                  <Icon name={item.icon} /> {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="side-subjects">
          <p className="label">Subjects</p>
          <ul>
            {SUBJECTS.map((s) => (
              <li key={s.id} className={s.ready ? 'subj on' : 'subj'}>
                <i className={`dot dot-${s.id}`} aria-hidden="true" />
                {s.name}
                <small>{s.id === 'phy' ? `Class ${active.classLevel === 'XII' ? '12' : '11'}` : s.note}</small>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="main-col">
        <header className="topbar">
          <Link href="/home/" className="brand brand-compact">
            <Ring value={88} size={26} stroke={4} label="Centum" />
            <span>Centum</span>
          </Link>
          <span className="topbar-spacer" />
          {progress && (
            <>
              <span className="pill" aria-label={`${progress.streak.current}-day streak`}>
                <Icon name="streak" size={16} /> {progress.streak.current}
              </span>
              <span className="pill" aria-label={`${progress.xpTotal} XP in total`}>
                <Icon name="xp" size={16} /> {progress.xpTotal}
              </span>
            </>
          )}
          <Link href="/settings/" className="avatar" aria-label={`Profile and settings for ${active.nickname}`}>
            {active.nickname.slice(0, 2).toUpperCase()}
          </Link>
        </header>
        {!persistent && <NotSavingBanner />}
        {reloadNeeded && (
          <p className="not-saving" role="status">
            Centum was updated in another tab.{" "}
            <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>
              Reload to continue
            </button>
          </p>
        )}
        {notice && (
          <p className="not-saving" role="alert">
            {notice}
          </p>
        )}
        <main id="main" className="content" tabIndex={-1}>
          {children}
        </main>
      </div>
      <nav className="bottom-tabs" aria-label="Main">
        <ul>
          {NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href} aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}>
                <Icon name={item.icon} size={22} />
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
