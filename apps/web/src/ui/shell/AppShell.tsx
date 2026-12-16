'use client';

import { SUBJECTS } from '@centum/progress-store';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useStore } from '@/state/StoreProvider';
import { Icon } from '@/ui/primitives/Icon';
import { Ring } from '@/ui/primitives/Ring';
import { NAV, isCurrent } from './nav';
import { ChapterLoadNotice } from './ChapterLoadNotice';
import { NotSavingBanner } from './NotSavingBanner';
import { OpenFailed } from './OpenFailed';
import { replaceSurely } from '@/ui/navigation/replaceSurely';

/** Layout of every page after the profile gate. Without an active profile it sends the learner to the chooser (/start/). */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, openFailed, active, persistent, reloadNeeded, notice, dismissNotice, progress } = useStore();

  useEffect(() => {
    if (ready && !active) replaceSurely(router, '/start/');
  }, [ready, active, router]);

  if (openFailed) return <OpenFailed />;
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
          <Ring decorative value={88} size={30} stroke={5} />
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
              <li key={s.id} className={s.status === 'open' ? 'subj on' : 'subj'}>
                <i className={`dot dot-${s.hue}`} aria-hidden="true" />
                {s.name}
                <small>{s.status === 'open' ? `Class ${active.classLevel === 'XII' ? '12' : '11'}` : 'coming'}</small>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="main-col">
        <header className="topbar">
          <Link href="/home/" className="brand brand-compact">
            <Ring decorative value={88} size={26} stroke={4} />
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
        <ChapterLoadNotice />
        {reloadNeeded && (
          <p className="not-saving" role="status">
            Centum was updated in another tab.{" "}
            <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>
              Reload to continue
            </button>
          </p>
        )}
        {notice && (
          <div className="not-saving notice-row">
            <p role="alert">{notice}</p>
            <button type="button" className="btn btn-ghost" onClick={dismissNotice}>
              Dismiss
            </button>
          </div>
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
