import { useEffect, useRef } from 'react';
import { plural, shorten } from '../lib/format.js';
import { writeView } from '../lib/urlState.js';
import { PAGE_SIZE } from '../useCompanySearch.js';
import { MAX_COMPARED } from './Compare.jsx';
import { CompanyCard } from './CompanyCard.jsx';
import { DownloadIcon } from './Icons.jsx';

function headingFor({ mode, query, approximate }, count, filtered) {
  if (mode === 'browse') return filtered ? plural(count, 'company', 'companies') : `All ${plural(count, 'company', 'companies')}`;
  if (approximate) return `No exact match for ${shorten(query)}`;
  return `${plural(count, 'match', 'matches')} for “${shorten(query)}”`;
}

export function ResultsTitle({ found }) {
  const { visibleCount } = found;
  const filtered = Boolean(found.state || found.statuses.length);
  return (
    <div className="results-title" role="status">
      <h2>{headingFor(found, visibleCount, filtered)}</h2>
      {found.approximate && (
        <p className="notice">
          {visibleCount === 1 ? 'This is the closest company number.' : 'These are the closest company numbers.'} Check every digit before you rely on it.
        </p>
      )}
      {found.corrections.length > 0 && (
        <p className="notice">
          No company name has{' '}
          {found.corrections.map(({ from }, i) => <span key={from}>{i > 0 && ' or '}“{shorten(from, 24)}”</span>)}.
          {' '}Showing the closest spelling: <strong>{found.corrections.map(({ to }) => to).join(' ')}</strong>.
        </p>
      )}
    </div>
  );
}

export function ResultTools({ found, sort, onSort }) {
  const { visibleCount } = found;
  const browsing = found.mode === 'browse';
  const everything = browsing && !found.state && !found.statuses.length;
  return (
    <div className="results-tools">
      <label>
        <span className="visually-hidden">Sort by</span>
        <select value={browsing && sort === 'best' ? 'name' : sort} onChange={(event) => onSort(event.target.value)}>
          {!browsing && <option value="best">Best match</option>}
          <option value="name">Name, A to Z</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </label>
      {!everything && (
        <a className="export" href={`/api/export${writeView(found)}`} download="company-search-results.csv" title={`Download ${visibleCount === 1 ? 'this result' : `these ${visibleCount}`} as CSV`}>
          <DownloadIcon />
          <span className="label">CSV</span><span className="visually-hidden">: download {visibleCount === 1 ? 'this result' : `these ${visibleCount}`}</span>
        </a>
      )}
    </div>
  );
}

export function Results({ found, compared, onCompare, onMore }) {
  const { results, visibleCount } = found;
  const remaining = visibleCount - results.length;
  const focusNext = useRef(null);

  // After "Show more", keep keyboard users where they were: at the first new result.
  useEffect(() => {
    if (focusNext.current === null || results.length <= focusNext.current) return;
    document.getElementById(`result-${focusNext.current}`)?.focus({ preventScroll: true });
    focusNext.current = null;
  }, [results]);

  return (
    <>
      <div className="register">
        <div className="register-head" aria-hidden="true">
          <span>Company</span><span>Company number</span><span>State</span><span>Incorporated</span><span>Capital</span><span>Status</span><span />
        </div>
        <ol>
        {results.map((match, i) => (
          <CompanyCard
            key={match.company.number}
            index={i}
            match={match}
            picked={compared.some(({ number }) => number === match.company.number)}
            full={compared.length >= MAX_COMPARED}
            onCompare={onCompare}
            number={found.approximate ? '' : found.number} />
        ))}
      </ol>
      </div>
      {remaining > 0 && (
        <div className="more">
          <button type="button" className="button" onClick={() => { focusNext.current = results.length; onMore(); }}>Show {Math.min(PAGE_SIZE, remaining)} more</button>
          <p>Showing {results.length} of {visibleCount}</p>
        </div>
      )}
    </>
  );
}
