import { StatusShape } from './Icons.jsx';

const TONES = {
  Active: 'active',
  'Strike Off': 'struck',
  'Under Liquidation': 'liquidation',
  Amalgamated: 'merged',
};

// A few plain words under the legal term, for people who don't deal in it daily.
const SHORT = {
  Active: 'Can do business',
  'Strike Off': 'Off the register',
  'Under Liquidation': 'Being closed down',
  Amalgamated: 'Merged away',
};

const MEANINGS = {
  Active: 'Registered and able to do business.',
  'Strike Off': 'Removed from the register.',
  'Under Liquidation': 'Being closed down.',
  Amalgamated: 'Merged into another company.',
};

export const StatusIcon = ({ status }) => <StatusShape status={status} className={`icon status-icon ${TONES[status] ?? ''}`} />;

export const StatusBadge = ({ status }) => (
  <span className={`badge ${TONES[status] ?? ''}`} title={MEANINGS[status]}>
    <StatusIcon status={status} />
    <span className="status-text"><b>{status}</b><small>{SHORT[status]}</small></span>
  </span>
);
