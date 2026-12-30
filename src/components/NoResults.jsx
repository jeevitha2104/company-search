import { plural, shorten } from '../lib/format.js';

const NUMBER_LENGTH = 21;

/** Work out the most useful explanation and next step for this particular failure. */
function explain({ mode, query, number, unknown, suggestions }) {
  if (mode === 'unreadable') {
    return {
      title: 'We can’t read that search',
      body: 'Type the company name in English letters, or enter its company number.',
      tips: [],
    };
  }
  if (mode === 'number') {
    const length = number.length;
    return {
      title: `No company has the number ${shorten(number, 24)}`,
      body: length === NUMBER_LENGTH
        ? 'The length is right, so check each letter and digit against your document.'
        : `A full company number has ${NUMBER_LENGTH} characters. Yours has ${length}.`,
      tips: ['Try only the last 6 digits.', 'Or search by the company’s name.'],
    };
  }
  return {
    title: `No company matches “${shorten(query)}”`,
    body: unknown.length
      ? `Nothing in the list looks like ${unknown.slice(0, 3).map((word) => `“${shorten(word, 24)}”`).join(' or ')}.`
      : 'We know these words, but no single company has all of them.',
    tips: [
      suggestions.length ? null : 'Try only the first word of the name.',
      'Try the company’s old name, if it has changed.',
      'Try the company number. The last 6 digits are enough.',
    ].filter(Boolean),
  };
}

export function NoResults({ found, onSearch, onClearFilters }) {
  if (found.matchCount > 0) {
    const chosen = [found.statuses.join(' or '), found.state && `in ${found.state}`].filter(Boolean).join(' ');
    return (
      <div className="no-results" role="status">
        <h2>Your filters hide every match</h2>
        <p>
          {found.query
            ? `${plural(found.matchCount, 'company matches', 'companies match')} “${shorten(found.query)}”, but none ${found.matchCount === 1 ? 'fits' : 'fit'}: ${chosen}.`
            : `No company fits: ${chosen}.`}
        </p>
        <button type="button" className="button" onClick={onClearFilters}>
          Clear filters and show {found.matchCount}
        </button>
      </div>
    );
  }
  const { title, body, tips } = explain(found);
  return (
    <div className="no-results" role="status">
      <h2>{title}</h2>
      <p>{body}</p>
      {found.suggestions.length > 0 && (
        <div className="suggestions">
          <p>Search for one word instead:</p>
          {found.suggestions.map(({ text, count }) => (
            <button key={text} type="button" className="button" onClick={() => onSearch(text)}>{text} ({count})</button>
          ))}
        </div>
      )}
      {tips.length > 0 && <ul>{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}
      <button type="button" className="link-button" onClick={() => onSearch('')}>Show all companies</button>
    </div>
  );
}
