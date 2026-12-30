import { useState } from 'react';
import { STATES, STATUSES } from '../lib/filters.js';
import { StatusDot } from './Status.jsx';

export function Filters({ view, counts, filtered, onChange, onClear }) {
  const [open, setOpen] = useState(false); // Only matters on small screens.
  const active = view.statuses.length + (view.state ? 1 : 0);
  const toggle = (status) => onChange({
    statuses: STATUSES.filter((item) => (item === status) !== view.statuses.includes(item)),
  });
  return (
    <section className="filters" aria-label="Filters">
      <button type="button" className="filters-toggle" aria-expanded={open} aria-controls="filter-fields" onClick={() => setOpen(!open)}>
        Filter by state or status{active > 0 && <span className="active-count">{active} on</span>}
      </button>
      <div id="filter-fields" className={open ? 'filter-fields open' : 'filter-fields'}>
        <div className="field">
          <label htmlFor="state-filter">State</label>
          <select id="state-filter" value={view.state} onChange={(event) => onChange({ state: event.target.value })}>
            <option value="">All states</option>
            {STATES.map((state) => (
              <option key={state} value={state}>{state}{counts && ` (${counts.states[state] ?? 0})`}</option>
            ))}
          </select>
        </div>
        <fieldset>
          <legend>Status</legend>
          <div className="status-options">
            {STATUSES.map((status) => (
              <label key={status}>
                <input type="checkbox" checked={view.statuses.includes(status)} onChange={() => toggle(status)} />
                <StatusDot status={status} />
                <span>{status}</span>
                <span className="count">{counts && (counts.statuses[status] ?? 0)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      {filtered && <button type="button" className="link-button" onClick={onClear}>Clear filters</button>}
    </section>
  );
}
