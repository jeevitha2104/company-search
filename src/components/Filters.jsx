import { useEffect, useRef, useState } from 'react';
import { STATES, STATUSES } from '../lib/filters.js';
import { plural } from '../lib/format.js';
import { CloseIcon, FilterIcon, PinIcon } from './Icons.jsx';
import { StatusIcon } from './Status.jsx';

const without = (statuses, status) => STATUSES.filter((item) => (item === status) !== statuses.includes(item));

/** One button that opens every filter. Changes apply as they are made. */
export function Filters({ view, counts, total, onChange, onClear }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const buttonRef = useRef(null);
  const active = view.statuses.length + (view.state ? 1 : 0);

  useEffect(() => {
    if (!open) return undefined;
    const outside = (event) => !boxRef.current.contains(event.target) && setOpen(false);
    const escape = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    // Tabbing out of the panel closes it, so it never stays open behind the focus.
    <div className="filters" ref={boxRef} onBlur={(event) => event.relatedTarget && !boxRef.current.contains(event.relatedTarget) && setOpen(false)}>
      <button ref={buttonRef} type="button" className="filters-toggle" aria-expanded={open} aria-controls="filter-panel" onClick={() => setOpen(!open)}>
        <FilterIcon />
        <span className="label">Filter</span>
        {active > 0 && <span className="active-count">{active}<span className="visually-hidden"> on</span></span>}
      </button>
      {open && (
        <div id="filter-panel" className="filter-panel" role="group" aria-label="Filters">
          <fieldset>
            <legend>Status</legend>
            <div className="status-options">
              {STATUSES.map((status) => (
                <label key={status}>
                  <StatusIcon status={status} />
                  <span>{status}</span>
                  <span className="count">{counts && (counts.statuses[status] ?? 0)}</span>
                  <input type="checkbox" checked={view.statuses.includes(status)} onChange={() => onChange({ statuses: without(view.statuses, status) })} />
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <label htmlFor="state-filter">State</label>
            <div className="picker">
              <PinIcon />
              <select id="state-filter" value={view.state} onChange={(event) => onChange({ state: event.target.value })}>
                <option value="">All states</option>
                {STATES.map((state) => (
                  <option key={state} value={state}>{state}{counts && ` (${counts.states[state] ?? 0})`}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="panel-actions">
            <button type="button" className="link-button" onClick={onClear} disabled={!active}>Clear all</button>
            <button type="button" className="button" onClick={() => { setOpen(false); buttonRef.current.focus(); }}>
              {total === undefined ? 'Done' : `Show ${plural(total, 'company', 'companies')}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** What is narrowing the list right now, each removable on its own. */
export function FilterChips({ view, onChange }) {
  const chips = [
    ...(view.state ? [{ label: view.state, changes: { state: '' } }] : []),
    ...view.statuses.map((status) => ({ label: status, status, changes: { statuses: without(view.statuses, status) } })),
  ];
  if (!chips.length) return null;
  return (
    <ul className="chips" aria-label="Filters in use">
      {chips.map(({ label, status, changes }) => (
        <li key={label}>
          <button type="button" onClick={() => onChange(changes)}>
            {status ? <StatusIcon status={status} /> : <PinIcon />}
            {label}
            <CloseIcon />
            <span className="visually-hidden">: remove filter</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
