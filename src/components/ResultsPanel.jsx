import { useEffect, useState } from 'react';
import { PAGE_SIZE } from '../useCompanySearch.js';
import { NoResults } from './NoResults.jsx';
import { FilterChips } from './Filters.jsx';
import { Results, ResultsTitle, ResultTools } from './Results.jsx';

const Skeleton = () => (
  <div role="status">
    <span className="visually-hidden">Searching…</span>
    {[0, 1, 2].map((i) => <div className="skeleton" key={i} aria-hidden="true"><i /><i /><i /></div>)}
  </div>
);

export function ResultsPanel({ ref, filters, view, answer, compared, onCompare, onChange, onSearch }) {
  const { found, failed, loading, retry } = answer;
  // Coming from the home view, the answer on hand is the whole list, not this search.
  const waiting = !failed && (!found || (loading && found.mode === 'browse' && view.query.trim()));

  // Only worth saying if the answer takes a moment.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!loading) { setSlow(false); return undefined; }
    const timer = setTimeout(() => setSlow(true), 600);
    return () => clearTimeout(timer);
  }, [loading]);

  // Someone who scrolled down and searches again should see the new results from the top.
  useEffect(() => {
    if (ref.current.getBoundingClientRect().top < 0) ref.current.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [ref, found?.query]);

  return (
    <section className="results" ref={ref} aria-label="Search results" aria-busy={loading}>
      <div className="results-head">
        {!waiting && found?.visibleCount > 0 && <ResultsTitle found={found} />}
        <div className="toolbar">
          {!failed && filters}
          {!waiting && found?.visibleCount > 0 && <ResultTools found={found} sort={view.sort} onSort={(sort) => onChange({ sort })} />}
        </div>
      </div>
      <FilterChips view={view} onChange={(changes) => onChange({ ...changes, browse: true })} />
      {failed && (
        <div className="no-results" role="alert">
          <h2>Search isn’t responding</h2>
          <p>Check your internet connection, then try again.</p>
          <button type="button" className="button" onClick={retry} disabled={loading}>Try again</button>
        </div>
      )}
      {slow && !waiting && <p className="searching-note" role="status">Searching… the list below is from your last search.</p>}
      {waiting && <Skeleton />}
      {!waiting && found?.visibleCount > 0 && (
        <Results
          found={found}
          compared={compared}
          onCompare={onCompare}
          onMore={() => onChange({ limit: found.results.length + PAGE_SIZE })}
        />
      )}
      {!waiting && found?.visibleCount === 0 && (
        <NoResults found={found} onSearch={onSearch} onClearFilters={() => onChange({ state: '', statuses: [], browse: true })} />
      )}
    </section>
  );
}
