import { STATES, STATUSES } from '../lib/filters.js';
import { StatusBadge } from './Status.jsx';

const MEANINGS = {
  Active: 'Registered and able to do business.',
  'Strike Off': 'Removed from the register. It can no longer trade under this registration.',
  'Under Liquidation': 'Being closed down, with its assets sold to pay what it owes.',
  Amalgamated: 'Merged into another company.',
};

export const Audiences = ({ onCheckList, onTry }) => (
  <section className="audiences" aria-label="Who it helps">
    <div>
      <h2>For CAs and company secretaries</h2>
      <p>Paste a client list and confirm every registered name, number and status before you file.</p>
      <button type="button" className="button" onClick={onCheckList}>Check a list</button>
    </div>
    <div>
      <h2>For business owners</h2>
      <p>Before you sign or pay, make sure the company is active and is not another one with the same name.</p>
      <button type="button" className="button quiet" onClick={() => onTry('Vasundhra Chemicals')}>See 5 companies with one name</button>
    </div>
  </section>
);

export const StatesSection = ({ counts, onPick, onBrowse }) => (
  <section className="home-section" id="states">
    <div className="section-head">
      <h2>Browse by state</h2>
      <button type="button" className="link-button" onClick={onBrowse}>Browse all companies</button>
    </div>
    <ul className="state-list">
      {STATES.map((state) => (
        <li key={state}>
          <button type="button" onClick={() => onPick(state)}>
            <span>{state}</span>
            {counts && <span className="count">{counts.states[state] ?? 0}<span className="visually-hidden"> companies</span></span>}
          </button>
        </li>
      ))}
    </ul>
  </section>
);

export const StatusGuide = ({ onPick }) => (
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
