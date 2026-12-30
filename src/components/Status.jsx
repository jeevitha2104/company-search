const TONES = {
  Active: 'active',
  'Strike Off': 'struck',
  'Under Liquidation': 'liquidation',
  Amalgamated: 'merged',
};

const MEANINGS = {
  Active: 'Registered and able to do business.',
  'Strike Off': 'Removed from the register.',
  'Under Liquidation': 'Being closed down.',
  Amalgamated: 'Merged into another company.',
};

export const StatusDot = ({ status }) => <span className={`dot ${TONES[status] ?? ''}`} aria-hidden="true" />;

export const StatusBadge = ({ status }) => (
  <span className={`badge ${TONES[status] ?? ''}`} title={MEANINGS[status]}><StatusDot status={status} />{status}</span>
);
