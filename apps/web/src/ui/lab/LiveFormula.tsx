// Ported from Lumen apps/web/components/lab/LiveFormula.tsx@2f04f77. Centum: restyled on tokens; a variable in an
// equation shows its live value too (Lumen showed "?").
'use client';

import type { Equation, EquationToken, Results } from '@centum/lab';
import { type AngleUnit, formatNumber } from '@centum/units';
import { Icon } from '@/ui/primitives/Icon';
import { LabSymbol } from './LabSymbol';
import { formatQuantity, formatVariable, splitSymbolForPower, superscript } from './format';
import { useLab } from './lab-context';
import { useHighlight } from './LiveValues';
import { Panel } from './Panel';
import { useLabSnapshot } from './useLabSession';

/** The mode's equations twice: in symbols, and with the live values put in. */
export function LiveFormula() {
  const { spec, mode, ui } = useLab();
  const equations = mode.equations.flatMap((id) => spec.equations.filter((e) => e.id === id));
  if (equations.length === 0) return null;
  return (
    <Panel title="Live formula" subtitle="The formula works out as you move the sliders.">
      <div className="lab-equations">
        {equations.map((eq) => (eq.discoverable && !ui.revealed.includes(eq.id) ? <LockedEquation key={eq.id} equation={eq} /> : <EquationCard key={eq.id} equation={eq} />))}
      </div>
    </Panel>
  );
}

function LockedEquation({ equation }: { equation: Equation }) {
  return (
    <div className="lab-locked">
      <Icon name="lock" />
      <div>
        <p>
          <strong>A hidden relationship: {equation.title}</strong>
        </p>
        <p className="soft small">Discover it yourself in the Experiment activity.</p>
      </div>
    </div>
  );
}

function EquationCard({ equation }: { equation: Equation }) {
  const { session, ui } = useLab();
  const snap = useLabSnapshot(session);
  return (
    <figure className="lab-equation">
      <figcaption className="label">{equation.title}</figcaption>
      <div className="lab-eq-symbols" aria-label={`${equation.title}, in symbols`}>
        {equation.tokens.map((t, i) => (
          <Token key={i} token={t} mode="symbolic" results={snap.results} angleUnit={ui.angleUnit} />
        ))}
      </div>
      <div className="lab-eq-values" aria-label={`${equation.title}, with the current values`}>
        {equation.tokens.map((t, i) => (
          <Token key={i} token={t} mode="values" results={snap.results} angleUnit={ui.angleUnit} />
        ))}
      </div>
      <p className="soft small">{equation.reading}</p>
      {equation.assumptions.length > 0 && <p className="soft small">Assumes: {equation.assumptions.join('; ')}.</p>}
    </figure>
  );
}

/** An equation's symbolic form only, e.g. for celebrating a discovery. */
export function SymbolicEquation({ equation }: { equation: Equation }) {
  const { ui } = useLab();
  return (
    <div className="lab-eq-symbols" aria-label={equation.title}>
      {equation.tokens.map((t, i) => (
        <Token key={i} token={t} mode="symbolic" results={{}} angleUnit={ui.angleUnit} />
      ))}
    </div>
  );
}

function Token({ token, mode, results, angleUnit }: { token: EquationToken; mode: 'symbolic' | 'values'; results: Results; angleUnit: AngleUnit }) {
  const { quantities, spec, session } = useLab();
  const quantity = token.kind === 'ref' ? quantities.get(token.id) : undefined;
  const handlers = useHighlight(quantity);

  if (token.kind === 'op') return <span className="lab-op">{token.value}</span>;
  if (token.kind === 'text') return <span>{token.value}</span>;

  const variable = spec.variables.find((v) => v.id === token.id);
  if (mode === 'symbolic') {
    const symbol = token.symbolic ?? quantity?.symbol ?? variable?.symbol ?? token.id;
    let content: React.ReactNode = <LabSymbol text={symbol} />;
    if (token.power !== undefined && token.symbolic === undefined) {
      const { head, tail } = splitSymbolForPower(symbol);
      content = (
        <>
          <LabSymbol text={head} />
          <sup>{token.power}</sup>
          {tail && <> <LabSymbol text={tail} /></>}
        </>
      );
    }
    return (
      <span tabIndex={quantity?.highlight ? 0 : undefined} {...handlers} className="lab-symbol">
        {content}
      </span>
    );
  }

  let shown = '?';
  if (quantity) {
    const raw = results[quantity.result];
    shown = token.power !== undefined && typeof raw === 'number' ? `(${formatNumber(raw, 4)})${superscript(token.power)}` : formatQuantity(quantity, results, angleUnit);
  } else if (variable) {
    const snap = session.getSnapshot();
    const value = variable.binding.kind === 'state' ? session.model.getVariable(snap.state, variable.binding.key) : snap.params[variable.binding.key];
    shown = formatVariable(variable, value, angleUnit);
  }
  return <span {...handlers}>{shown}</span>;
}
