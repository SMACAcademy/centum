// Ported from Lumen apps/web/components/lab/Panel.tsx@2f04f77, restyled on Centum tokens.
import type { ReactNode } from 'react';

export function Panel({ title, subtitle, children, className = '' }: { title: string; subtitle?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`lab-panel ${className}`.trim()} aria-label={title}>
      <header className="lab-panel-head">
        <h3>{title}</h3>
        {subtitle && <p className="soft small">{subtitle}</p>}
      </header>
      {children}
    </section>
  );
}
