// Ported from Lumen apps/web/components/activities/ExperimentPanel.tsx@2f04f77. Centum: restyled on tokens; a column
// may be a variable as well as a quantity; the nudge after a wrong answer is lab-neutral.
'use client';

import { useId, useState } from 'react';
import { Button } from '@/ui/primitives/Button';
import { formatQuantity, formatVariable } from '../format';
import { useLab } from '../lab-context';
import { SymbolicEquation } from '../LiveFormula';

interface Row {
  id: number;
  cells: string[];
}

/** Discovery experiment: record observations with the formula hidden, spot the pattern, then reveal the equation. */
export function ExperimentPanel() {
  const { spec, session, ui, dispatch, emit, quantities } = useLab();
  const experiment = spec.activities.experiment;
  const name = useId();
  const [rows, setRows] = useState<Row[]>([]);
  const [answer, setAnswer] = useState<string | null>(null);
  const revealed = ui.revealed.includes(experiment.discovery.reveals);
  const columns = experiment.columns.flatMap((id) => {
    const q = quantities.get(id);
    if (q) return [{ id, symbol: q.symbol, read: () => formatQuantity(q, session.getSnapshot().results, ui.angleUnit) }];
    const v = spec.variables.find((x) => x.id === id);
    if (!v) return [];
    return [
      {
        id,
        symbol: v.symbol,
        read: () => {
          const snap = session.getSnapshot();
          return formatVariable(v, v.binding.kind === 'state' ? session.model.getVariable(snap.state, v.binding.key) : snap.params[v.binding.key], ui.angleUnit);
        },
      },
    ];
  });
  const ready = rows.length >= experiment.minRows;
  const chosen = experiment.discovery.choices.find((c) => c.id === answer);
  const equation = spec.equations.find((e) => e.id === experiment.discovery.reveals);
  const liveMode = spec.modes.find((m) => m.equations.includes(experiment.discovery.reveals));

  const record = () => {
    session.pause();
    setRows((prev) => [...prev, { id: prev.length, cells: columns.map((c) => c.read()) }]);
    emit('record');
  };

  return (
    <div className="lab-activity">
      <div>
        <p>
          <strong>{experiment.title}</strong>
        </p>
        <p className="soft small">{experiment.instructions}</p>
      </div>
      <div className="row-wrap">
        <Button variant="primary" onClick={record}>
          Record observation
        </Button>
        {rows.length > 0 && (
          <Button variant="ghost" onClick={() => setRows([])}>
            Clear table
          </Button>
        )}
        <span className="soft small">
          {rows.length} of {experiment.minRows} recorded
        </span>
      </div>
      <div className="table-wrap">
        <table className="lab-table">
          <caption className="sr-only">Recorded observations</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.id} scope="col">
                  {c.symbol}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="soft">
                  No observations yet. Set the lab and press Record.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  {row.cells.map((cell, i) => (
                    <td key={i}>{cell}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {ready && !revealed && (
        <fieldset className="lab-card">
          <legend>
            <strong>{experiment.discovery.question}</strong>
          </legend>
          <div className="lab-radios">
            {experiment.discovery.choices.map((c) => (
              <label key={c.id} className="lab-radio">
                <input
                  type="radio"
                  name={name}
                  value={c.id}
                  checked={answer === c.id}
                  onChange={() => {
                    setAnswer(c.id);
                    if (c.correct) {
                      dispatch({ type: 'reveal', equation: experiment.discovery.reveals });
                      emit('discover');
                    }
                  }}
                />
                {c.label}
              </label>
            ))}
          </div>
          {chosen && !chosen.correct && (
            <p className="lab-note warn" role="status">
              Not quite. Look at the table again: compare how the columns change from row to row.
            </p>
          )}
        </fieldset>
      )}

      {revealed && equation && (
        <div className="lab-note good" role="status">
          <p>
            <strong>You discovered a law.</strong>
          </p>
          <SymbolicEquation equation={equation} />
          <p className="soft">{experiment.discovery.insight}</p>
          {liveMode && liveMode.id !== ui.mode && (
            <button type="button" className="lab-link" onClick={() => dispatch({ type: 'setMode', mode: liveMode.id })}>
              See it live in {liveMode.label} mode
            </button>
          )}
        </div>
      )}
    </div>
  );
}
