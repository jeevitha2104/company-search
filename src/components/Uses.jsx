const USES = [
  { when: 'Before you file', what: 'Get the exact registered name and number, not the one people say out loud.', action: 'Find by old name', query: 'Everline Foods', tone: 'plum' },
  { when: 'Before you sign', what: 'See if a company is active, struck off or being closed down.', action: 'See a struck off company', query: 'struck off kaveriya', tone: 'green' },
  { when: 'Before you pay', what: 'Some companies share the same name. Compare them side by side and pick the right one.', action: 'See 5 with one name', query: 'Vasundhra Chemicals', tone: 'red' },
];

export const Uses = ({ onTry }) => (
  <section className="uses" id="uses">
    <h2>Check first, and avoid the wrong company</h2>
    <ul>
      {USES.map(({ when, what, action, query, tone }) => (
        <li key={when} className={tone}>
          <h3>{when}</h3>
          <p>{what}</p>
          <button type="button" className="link-button" onClick={() => onTry(query)}>{action}</button>
        </li>
      ))}
    </ul>
  </section>
);
