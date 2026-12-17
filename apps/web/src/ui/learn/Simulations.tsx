import Link from 'next/link';
import { labHref, type Simulation } from '@/ui/lab/catalog';
import { LabArt, labColours } from '@/ui/lab/LabArt';
import { Icon } from '@/ui/primitives/Icon';
import './simulations.css';

/**
 * The Learn page's first section (root-cause panel S1): every chapter's simulations as large cards, each opening the
 * lab ready to play. One link per card (the lab's title, stretched over the card), so the keyboard meets one stop
 * per simulation; its modes are listed as things to try.
 */
export function Simulations({ sims }: { sims: Simulation[] }) {
  if (sims.length === 0) return null;
  return (
    <section className="sims" aria-labelledby="sims-heading">
      <div className="sims-head">
        <h2 id="sims-heading">Simulations</h2>
        <p className="soft">Play first: move a slider, drag a ray, and watch the physics answer.</p>
      </div>
      <ul className="sim-grid">
        {sims.map((s) => (
          <SimCard key={s.spec.id} sim={s} />
        ))}
      </ul>
    </section>
  );
}

function SimCard({ sim }: { sim: Simulation }) {
  const { spec } = sim;
  return (
    <li className="sim-card" style={labColours(spec)}>
      <div className="sim-art">
        <LabArt spec={spec} />
        {spec.modes.length > 1 && (
          <span className="sim-count" aria-hidden="true">
            {spec.modes.length} views
          </span>
        )}
      </div>
      <div className="sim-body">
        <p className="label">
          Chapter {sim.chapterNumber} · {sim.chapterTitle}
        </p>
        <h3 className="sim-title">
          <Link className="sim-link" href={labHref(sim.chapterId, spec.id, spec.defaultMode)}>
            {spec.title}
          </Link>
        </h3>
        {spec.visualization.hint && <p className="soft small sim-hint">{spec.visualization.hint}</p>}
        <ul className="sim-modes" aria-label={`Things to try in ${spec.title}`}>
          {spec.modes.map((m) => (
            <li key={m.id}>{m.label}</li>
          ))}
        </ul>
        <span className="sim-play" aria-hidden="true">
          <Icon name="labs" size={18} /> Play
        </span>
      </div>
    </li>
  );
}
