// Ported from Lumen apps/web/components/lab/VariablePanel.tsx@2f04f77. Centum: restyled on tokens; each slider steps
// by exactly its step with the arrow keys (and Page Up/Down by ten steps, Home/End to the ends) in every browser;
// ids are unique per panel, so the panel can appear on more than one tab.
'use client';

import type { ChoiceControl, RangeControl, Variable } from '@centum/lab';
import { UNITS } from '@centum/units';
import { type KeyboardEvent, useId, useRef, useState } from 'react';
import { LabSymbol } from './LabSymbol';
import { displayDigits, displayUnitFor, formatControlValue, fromDisplay, spansFullTurn, toDisplay } from './format';
import { useLab } from './lab-context';
import { Panel } from './Panel';
import { useLabSelector } from './useLabSession';

/** Builds controls from the spec's variables; `only` limits them (a challenge's controls). */
export function VariablePanel() {
  const { spec, mode } = useLab();
  // A mode may name the variables it uses, so a lab with several scenes shows only this scene's controls.
  const shown = mode.variables ? spec.variables.filter((v) => mode.variables!.includes(v.id)) : spec.variables;
  const primary = shown.filter((v) => v.group === 'primary');
  const motion = shown.filter((v) => v.group === 'motion');
  return (
    <Panel title="Variables" subtitle="Change them and watch everything respond.">
      <div className="lab-variables">
        {primary.map((v) => (
          <VariableControl key={v.id} variable={v} prominent />
        ))}
        {motion.length > 0 && (
          <div className="lab-variables lab-variables-motion">
            <p className="label">Motion</p>
            {motion.map((v) => (
              <VariableControl key={v.id} variable={v} />
            ))}
          </div>
        )}
      </div>
    </Panel>
  );
}

export function useVariableValue(variable: Variable): number | string | boolean | undefined {
  const { session } = useLab();
  return useLabSelector(session, (snap) => (variable.binding.kind === 'state' ? session.model.getVariable(snap.state, variable.binding.key) : snap.params[variable.binding.key]));
}

export function useSetVariable(variable: Variable) {
  const { session, emit } = useLab();
  return (value: number | string) => {
    if (variable.binding.kind === 'state') {
      if (typeof value !== 'number') return;
      session.setVariable(variable.binding.key, value, 'sweep');
    } else {
      session.setParam(variable.binding.key, value);
    }
    emit(`variable:${variable.id}`);
  };
}

export function VariableControl({ variable, prominent = false }: { variable: Variable; prominent?: boolean }) {
  return variable.control.type === 'range' ? <RangeVariable variable={variable} control={variable.control} prominent={prominent} /> : <ChoiceVariable variable={variable} control={variable.control} />;
}

function VariableHeading({ id, variable, value }: { id: string; variable: Variable; value?: string }) {
  return (
    <div className="lab-var-head">
      <label htmlFor={id}>
        <span className="lab-symbol"><LabSymbol text={variable.symbol} /></span> <span className="lab-var-name">{variable.name}</span>
      </label>
      {value !== undefined && <output htmlFor={id}>{value}</output>}
    </div>
  );
}

const roundTo = (value: number, step: number, min: number) => Number((min + Math.round((value - min) / step) * step).toFixed(10));

function RangeVariable({ variable, control, prominent }: { variable: Variable; control: RangeControl; prominent: boolean }) {
  const { ui, session } = useLab();
  const id = `${useId()}-var-${variable.id}`;
  const raw = useVariableValue(variable);
  const value = typeof raw === 'number' ? raw : control.min;
  const set = useSetVariable(variable);
  const unit = ui.angleUnit;
  const displayUnit = displayUnitFor(control.unit, unit);
  const digits = displayDigits(control, unit);

  // A state-bound angle that spans a full turn wraps, so the slider covers [min, max) to avoid 360° ≡ 0°; a narrower
  // span (the dipole's 0–180°) reaches its last value.
  const isWrapping = variable.binding.kind === 'state' && spansFullTurn(control);
  const maxInternal = isWrapping ? control.max - control.step : control.max;
  const dMin = toDisplay(control.min, control, unit);
  const dMax = toDisplay(maxInternal, control, unit);
  const dStep = toDisplay(control.step, control, unit);
  const dValue = toDisplay(value, control, unit);
  const fill = ((dValue - dMin) / (dMax - dMin)) * 100;
  const accent = variable.color ? `var(--lab-${variable.color})` : 'var(--lab-accent)';

  // Native sliders step differently across browsers (and not at all in some test DOMs); this keeps one rule.
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const steps: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
    let next: number | null = null;
    if (e.key in steps) next = roundTo(value + steps[e.key]! * control.step, control.step, control.min);
    else if (e.key === 'Home') next = control.min;
    else if (e.key === 'End') next = maxInternal;
    if (next === null) return;
    e.preventDefault();
    session.pause();
    set(Math.min(maxInternal, Math.max(control.min, next)));
  };

  return (
    <div className="lab-var">
      <VariableHeading id={id} variable={variable} value={formatControlValue(value, control, unit)} />
      <input
        id={id}
        type="range"
        className="lab-range"
        min={dMin}
        max={dMax}
        step={dStep}
        value={Math.min(dMax, dValue)}
        aria-valuetext={formatControlValue(value, control, unit)}
        aria-describedby={`${id}-meaning`}
        style={{ '--fill': `${Math.max(0, Math.min(100, fill))}%`, '--thumb': accent } as React.CSSProperties}
        onPointerDown={() => session.pause()}
        onKeyDown={onKeyDown}
        onChange={(e) => set(fromDisplay(Number(e.target.value), control, unit))}
      />
      <div className="row-wrap lab-var-tools">
        <NumericInput
          label={displayUnit === '1' ? variable.name : `${variable.name} in ${UNITS[displayUnit].name}s`}
          value={dValue}
          digits={digits}
          min={dMin}
          max={toDisplay(control.max, control, unit)}
          suffix={UNITS[displayUnit].symbol}
          onCommit={(v) => set(fromDisplay(v, control, unit))}
        />
        {prominent &&
          control.presets?.map((preset) => (
            <button
              key={preset}
              type="button"
              className="lab-chip"
              aria-pressed={Math.abs(preset - value) < 1e-6}
              onClick={() => {
                session.pause();
                set(preset);
              }}
            >
              {formatControlValue(preset, control, unit)}
            </button>
          ))}
      </div>
      <p id={`${id}-meaning`} className="soft small">
        {variable.meaning}
      </p>
    </div>
  );
}

export function NumericInput({ label, value, digits, min, max, suffix, onCommit }: { label: string; value: number; digits: number; min: number; max: number; suffix: string; onCommit: (value: number) => void }) {
  // Shows the live value unless the learner is typing; the draft is seeded on focus. Blur commits only a draft the
  // learner changed (tabbing through must not round a dragged value to the shown digits); Escape cancels. The refs
  // are read by the blur that `.blur()` fires synchronously, before React has re-rendered with new state.
  const formatted = value.toFixed(digits);
  const [draft, setDraft] = useState(formatted);
  const [editing, setEditing] = useState(false);
  const seeded = useRef(formatted);
  const cancelled = useRef(false);
  const commit = () => {
    setEditing(false);
    if (cancelled.current) {
      cancelled.current = false;
      setDraft(formatted);
      return;
    }
    if (draft === seeded.current) return;
    const parsed = Number(draft);
    if (draft.trim() !== '' && Number.isFinite(parsed)) onCommit(Math.min(max, Math.max(min, parsed)));
    else setDraft(formatted);
  };
  return (
    <span className="lab-number">
      <input
        type="text"
        inputMode="decimal"
        aria-label={label}
        value={editing ? draft : formatted}
        onFocus={() => {
          cancelled.current = false;
          seeded.current = formatted;
          setEditing(true);
          setDraft(formatted);
        }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          if (e.key === 'Escape') {
            cancelled.current = true;
            setDraft(formatted);
            setEditing(false);
            (e.target as HTMLInputElement).blur();
          }
        }}
      />
      {suffix && <span className="soft small">{suffix}</span>}
    </span>
  );
}

function ChoiceVariable({ variable, control }: { variable: Variable; control: ChoiceControl }) {
  const value = useVariableValue(variable);
  const set = useSetVariable(variable);
  const id = `${useId()}-var-${variable.id}`;
  const isNumeric = typeof control.options[0]?.value === 'number';
  return (
    <div className="lab-var">
      <p className="lab-var-head" id={id}>
        <span>
          <span className="lab-symbol"><LabSymbol text={variable.symbol} /></span> <span className="lab-var-name">{variable.name}</span>
        </span>
      </p>
      <div role="group" aria-labelledby={id} className="lab-seg">
        {control.options.map((option) => {
          const active = isNumeric ? typeof value === 'number' && Math.abs(value - Number(option.value)) < 1e-9 : value === option.value;
          return (
            <button key={String(option.value)} type="button" aria-pressed={active} className="lab-seg-btn" onClick={() => set(option.value)}>
              {option.label}
            </button>
          );
        })}
      </div>
      <p className="soft small">{variable.meaning}</p>
    </div>
  );
}
