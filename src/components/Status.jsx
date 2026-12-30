const TONES = {
  Active: 'active',
  'Strike Off': 'struck',
  'Under Liquidation': 'liquidation',
  Amalgamated: 'merged',
};

export const StatusDot = ({ status }) => <span className={`dot ${TONES[status] ?? ''}`} aria-hidden="true" />;

export const StatusBadge = ({ status }) => (
  <span className={`badge ${TONES[status] ?? ''}`}><StatusDot status={status} />{status}</span>
);
