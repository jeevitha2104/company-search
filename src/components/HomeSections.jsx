import { STATES, STATUSES } from '../lib/filters.js';
import { plural } from '../lib/format.js';
import { StatusBadge } from './Status.jsx';

const MEANINGS = {
  Active: 'Registered and able to do business.',
  'Strike Off': 'Removed from the register. It can no longer trade under this registration.',
  'Under Liquidation': 'Being closed down, with its assets sold to pay what it owes.',
  Amalgamated: 'Merged into another company.',
};

const countText = (count) => (count === undefined ? ' ' : plural(count, 'company', 'companies'));

export function StatesSection({ counts, onPick, onBrowse }) {
  return (
    <section className="home-section" id="states">
      <div className="section-head">
        <h2>Browse by state</h2>
        <button type="button" className="link-button" onClick={onBrowse}>Browse all companies</button>
      </div>
      <ul className="state-tiles">
        {STATES.map((state) => (
          <li key={state}>
            <button type="button" onClick={() => onPick(state)}>
              <strong>{state}</strong>
              <span>{countText(counts?.states[state])}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StatusGuide({ onPick }) {
  return (
    <section className="status-guide" id="statuses">
      <h2>What each status means</h2>
      <ul>
        {STATUSES.map((status) => (
          <li key={status}>
            <h3><StatusBadge status={status} /></h3>
            <p>{MEANINGS[status]}</p>
            <button type="button" className="link-button" onClick={() => onPick(status)}>
              See these<span className="visually-hidden"> {status} companies</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
