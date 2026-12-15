'use client';

import { SUBJECTS, type SubjectId } from '@centum/progress-store';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { useStore } from '@/state/StoreProvider';
import { Ring } from '@/ui/primitives/Ring';
import { LandingWorld } from './LandingWorld';
import { stopFor, WORLD_OBJECTS } from './objects';
import type { LandingStats, SubjectStats } from './stats';

const LUMEN_URL = 'https://smacacademy.github.io/lumen/';
const SOURCE_URL = 'https://github.com/SMACAcademy/centum';

/** What each subject covers, in a line, and which side of the screen its card sits (its objects float on the other). */
const ZONES: Record<SubjectId, { promise: string; side: 'left' | 'right' }> = {
  physics: { promise: 'Fields, circuits, optics, atoms and nuclei. Move each one in a lab before you meet its formula.', side: 'right' },
  maths: { promise: 'Calculus, vectors, conics and probability, for the board paper and for JEE.', side: 'left' },
  chemistry: { promise: 'Bonding, shapes of molecules, reactions and the periodic table.', side: 'right' },
  biology: { promise: 'Cells, genetics, the human body and ecology, for the board paper and for NEET.', side: 'left' },
};

const STATUS_WORDS = { open: 'Live now', next: 'Coming next', later: 'Coming later' } as const;

/** The part of a chapter title before any colon: "Semiconductor Electronics: Materials, ..." reads "Semiconductor Electronics". */
const short = (title: string | undefined) => (title ?? '').split(':')[0]!.trim();

/**
 * The front door: a glass page over a 3D world. Scrolling flies the camera through Physics, then Maths and
 * Chemistry, then Biology; each section's `data-world-z` says where the camera should be while it is on screen.
 * Every number on it comes from `stats`, worked out from the real chapters when the site is built. A learner who
 * already has a profile on this device gets Continue, straight into the app. Its look is Lumen's home page (MIT,
 * SMAC Academy); its theme is its own (landing.css), so the rest of Centum is untouched.
 */
export function Landing({ stats }: { stats: LandingStats }) {
  const { ready, learners, active } = useStore();
  const returning = ready && learners.length > 0;
  const enter = returning
    ? { href: active ? '/home/' : '/start/', label: active ? `Continue as ${active.nickname}` : 'Continue', short: 'Continue' }
    : { href: '/start/', label: 'Start learning', short: 'Start learning' };
  const levels = stats.levels.min === stats.levels.max ? `${stats.levels.max}` : `up to ${stats.levels.max}`;

  return (
    <div className="landing">
      <LandingWorld />
      <div className="lp-page">
        <header className="lp-header">
          <nav aria-label="Main" className="lp-glass lp-nav">
            <Link href="/" className="lp-brand">
              <Ring decorative value={100} size={22} stroke={4} />
              Centum
            </Link>
            {SUBJECTS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="lp-nav-link">
                {s.name}
              </a>
            ))}
            <a href="#how" className="lp-nav-link">
              How it works
            </a>
            <Link href={enter.href} className="lp-btn lp-btn-primary lp-btn-small">
              {enter.short}
            </Link>
          </nav>
        </header>

        <main>
          <section data-world-z={stopFor('hero')} className="lp-hero" aria-labelledby="hero-title">
            <div className="lp-wrap">
              <div className="lp-glass lp-hero-card">
                <p className="lp-eyebrow">Class 11 and 12 · CBSE · JEE · NEET</p>
                <h1 id="hero-title" className="lp-hero-title">
                  Learn, practise, score <span className="lp-gradient">a centum</span>
                </h1>
                <p className="lp-lead">
                  Exam prep for Class 11 and 12, built chapter by chapter for the CBSE board, JEE and NEET. Learn each idea in
                  a live lab, practise until exam questions feel routine, and see honestly how close you are to full marks.
                </p>
                <div className="lp-actions">
                  <Link href={enter.href} className="lp-btn lp-btn-primary">
                    {enter.label}
                    <Chevron />
                  </Link>
                  <a href="#physics" className="lp-glass lp-btn lp-btn-glass">
                    Fly through it
                  </a>
                </div>
                {returning && <p className="lp-note">Welcome back. Your progress is on this device.</p>}
                <dl className="lp-hero-stats">
                  <HeroStat label="chapters live" value={stats.chapters} />
                  <HeroStat label="concepts" value={stats.concepts} />
                  <HeroStat label="labs" value={stats.labs} />
                </dl>
              </div>
              <p className="lp-scroll-hint">
                <span aria-hidden="true" className="lp-mouse">
                  <span />
                </span>
                Scroll to fly in
              </p>
            </div>
          </section>

          {SUBJECTS.map((s) => (
            <ZoneSection key={s.id} id={s.id} name={s.name} status={s.status} stats={stats.subjects[s.id]} enter={enter.href} />
          ))}

          <section id="how" data-world-z={stopFor('how')} className="lp-section" aria-labelledby="how-title">
            <div className="lp-wrap">
              <h2 id="how-title" className="lp-section-title">
                How you learn here
              </h2>
              <p className="lp-section-lead">Four ways in, the same in every chapter.</p>
              <ol className="lp-grid lp-grid-4">
                <Step n={1} title="Learn">
                  Short lessons, one step at a time, with worked examples. Each chapter has a quick sheet of formulas,
                  derivations and traps to revise from.
                </Step>
                <Step n={2} title="Labs">
                  {stats.labs} labs. Move a charge, bend a ray, light up a metal: watch the law happen before you read it.
                </Step>
                <Step n={3} title="Practise">
                  Each chapter is a ladder of {levels} short levels, from easy to exam-hard, ending in a mastery checkpoint.{' '}
                  {stats.templates} question templates give new numbers every time, beside {stats.questions} hand-written
                  questions.
                </Step>
                <Step n={4} title="Revise">
                  Flashcards come back just before you would forget them. Mistakes go to a notebook and clear only when you get
                  them right in a later session. Mock exams are coming.
                </Step>
              </ol>
            </div>
          </section>

          <section id="exams" data-world-z={stopFor('exams')} className="lp-section" aria-labelledby="exams-title">
            <div className="lp-wrap">
              <h2 id="exams-title" className="lp-section-title">
                Built for your exams
              </h2>
              <p className="lp-section-lead">
                Every concept is tagged with the exams that test it. Every chapter has a board-form level and an entrance-form
                level. Choose what you are aiming for when you make your profile.
              </p>
              <dl className="lp-grid lp-grid-4">
                <ExamCard label="CBSE board" value={stats.exams.board} note="Class 11 and 12 papers" />
                <ExamCard label="JEE Main" value={stats.exams.jeeMain} note="Physics, Chemistry and Maths" />
                <ExamCard label="JEE Advanced" value={stats.exams.jeeAdv} note="The same, in more depth" />
                <ExamCard label="NEET" value={stats.exams.neet} note="Physics, Chemistry and Biology" />
              </dl>
            </div>
          </section>

          <section id="private" data-world-z={stopFor('private')} className="lp-section" aria-labelledby="private-title">
            <div className="lp-wrap">
              <h2 id="private-title" className="lp-section-title">
                Works offline. No account. Your progress stays on your device.
              </h2>
              <ul className="lp-grid lp-grid-3">
                <Pledge title="Works offline">
                  After one visit Centum opens without a connection. Save a whole subject for offline use in Settings.
                </Pledge>
                <Pledge title="No account">
                  Pick a nickname and start. No email, no password, no tracking. Several learners can share one computer.
                </Pledge>
                <Pledge title="On your device">
                  Progress stays in this browser and is never sent anywhere. Back it up to a file and restore it on another
                  computer.
                </Pledge>
              </ul>
              <p className="lp-section-lead">Free, and no AI at run time: every question, answer and mark is worked out by code on your device.</p>
            </div>
          </section>

          <section data-world-z={stopFor('begin')} className="lp-section lp-begin" aria-labelledby="begin-title">
            <div className="lp-glass-strong lp-begin-card">
              <h2 id="begin-title" className="lp-section-title">
                Start with Physics today
              </h2>
              <p className="lp-section-lead">
                Make a profile in a few seconds, pick your class and your exam, and open your first chapter.
              </p>
              <Link href={enter.href} className="lp-btn lp-btn-primary">
                {enter.label}
                <Chevron />
              </Link>
              <p className="lp-note">
                Building the foundation in class 6–10? <a href={LUMEN_URL}>Try Lumen</a>, our science world for younger
                learners.
              </p>
            </div>
            <footer className="lp-footer">
              <p>
                Centum: Class 11 and 12 exam prep. Free and <a href={SOURCE_URL}>open source</a>. No account and no tracking:
                your progress stays in this browser.
              </p>
              <p>
                Centum is a learning aid, provided as is, and may contain mistakes: always check with your NCERT textbook. Not
                affiliated with NCERT, CBSE or NTA.
              </p>
            </footer>
          </section>
        </main>
      </div>
    </div>
  );
}

function ZoneSection({ id, name, status, stats, enter }: { id: SubjectId; name: string; status: keyof typeof STATUS_WORDS; stats: SubjectStats; enter: string }) {
  const zone = ZONES[id];
  const live = stats.chapters > 0;
  const inside = WORLD_OBJECTS.filter((o) => o.subject === id);
  const hue = { '--zone': `var(--lp-${id})` } as CSSProperties;
  const missing = (['XI', 'XII'] as const).filter((c) => !stats.classes.includes(c)).map((c) => (c === 'XI' ? 'Class 11' : 'Class 12'));
  return (
    <section id={id} data-world-z={stopFor(id)} className={`lp-zone lp-zone-${zone.side}`} aria-labelledby={`${id}-title`}>
      <div className="lp-wrap lp-zone-row">
        <div className="lp-glass lp-zone-card" style={hue}>
          <span aria-hidden="true" className="lp-zone-glow" />
          <p className="lp-eyebrow lp-zone-status">{live ? STATUS_WORDS.open : STATUS_WORDS[status === 'open' ? 'next' : status]}</p>
          <h2 id={`${id}-title`} className="lp-zone-title">
            {name}
          </h2>
          <p className="lp-zone-promise">{zone.promise}</p>
          {live ? (
            <>
              <dl className="lp-figures">
                <Figure label="chapters" value={stats.chapters} />
                <Figure label="concepts" value={stats.concepts} />
                <Figure label="labs" value={stats.labs} />
              </dl>
              <ul className="lp-bullets">
                <li>
                  {stats.chapters} {stats.classes.map((c) => (c === 'XI' ? 'Class 11' : 'Class 12')).join(' and ')} chapters live,
                  from {short(stats.first)} to {short(stats.last)}.
                </li>
                <li>
                  Lessons, flashcards and practice from easy to exam-hard in every chapter, and{' '}
                  {stats.withLabs === stats.chapters ? 'a lab in every one' : `a lab in ${stats.withLabs} of them`}.
                </li>
                <li>Board answers and JEE and NEET patterns, chapter by chapter.</li>
                {missing.length > 0 && <li>{missing.join(' and ')} {name} is coming.</li>}
              </ul>
            </>
          ) : (
            <p className="lp-zone-coming">
              Coming: nothing to open yet. When it arrives it gets the same lessons, labs and practice as Physics, for Class 11
              and 12.
            </p>
          )}
          <p className="lp-eyebrow lp-floating-title">Floating past you</p>
          <ul className="lp-chips">
            {inside.map((o) => (
              <li key={o.kind}>{o.title}</li>
            ))}
          </ul>
          {live && (
            <Link href={enter} className="lp-zone-link">
              Start with {name}
              <Chevron />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

function HeroStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="lp-hero-stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <div className="lp-figure">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="lp-glass lp-card">
      <span aria-hidden="true" className="lp-step-number">
        {n}
      </span>
      <h3 className="lp-card-title">{title}</h3>
      <p className="lp-card-body">{children}</p>
    </li>
  );
}

function ExamCard({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="lp-glass lp-card">
      <dt className="lp-eyebrow">{label}</dt>
      <dd className="lp-big-number">{value}</dd>
      <dd className="lp-card-body">concepts tagged · {note}</dd>
    </div>
  );
}

function Pledge({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="lp-glass lp-card">
      <h3 className="lp-card-title">{title}</h3>
      <p className="lp-card-body">{children}</p>
    </li>
  );
}

function Chevron() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
