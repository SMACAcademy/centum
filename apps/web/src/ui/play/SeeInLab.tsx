'use client';

import type { ChapterPack } from '@centum/content-schema/lite';
import Link from 'next/link';
import { useId, useState } from 'react';
import { labHref } from '@/ui/lab/catalog';
import { LabArt, labColours } from '@/ui/lab/LabArt';
import { LazyLab } from '@/ui/lab/LazyLab';
import { labForConcept } from './labForConcept';
import './see-in-lab.css';

/**
 * After an answer: the simulation of the question's concept, opened live in place at that concept's mode (root-cause
 * panel N1, 17 Dec). It loads only when asked, so the question screen stays light. Nothing when the concept has no lab.
 */
export function SeeInLab({ pack, conceptId }: { pack: Pick<ChapterPack, 'chapter' | 'labs' | 'lessons'>; conceptId: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const found = labForConcept(pack, conceptId);
  if (!found) return null;
  const { spec, mode } = found;
  const modeTitle = spec.modes.find((m) => m.id === mode)?.label ?? spec.modes[0]?.label;
  return (
    <div className="see-in-lab" style={labColours(spec)}>
      <button type="button" className="see-in-lab-open" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
        <LabArt spec={spec} size={44} />
        <span className="see-in-lab-text">
          <span className="see-in-lab-title">{open ? 'Hide the lab' : 'See it in the lab'}</span>
          <span className="see-in-lab-mode">
            {spec.title}
            {modeTitle ? ` · ${modeTitle}` : ''}
          </span>
        </span>
      </button>
      {open && (
        <div id={panelId} className="see-in-lab-panel">
          <LazyLab spec={spec} initialTab="play" initialMode={mode} />
          <Link className="see-in-lab-full" href={labHref(pack.chapter.id, spec.id, mode)}>
            Open full screen
          </Link>
        </div>
      )}
    </div>
  );
}
