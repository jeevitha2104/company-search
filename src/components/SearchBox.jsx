import { useState } from 'react';
import { MAX_QUERY_LENGTH } from '../lib/search.js';

export function SearchBox({ inputRef, placeholder, query, loading, onChange, onSubmit, onBrowse }) {
  const [askedForNothing, setAskedForNothing] = useState(false);
  const truncated = query.trim().length > MAX_QUERY_LENGTH;
  const empty = askedForNothing && !query.trim();

  function submit(event) {
    event.preventDefault();
    if (!query.trim()) {
      setAskedForNothing(true);
      inputRef.current.focus();
      return;
    }
    inputRef.current.blur(); // Puts the phone keyboard away.
    onSubmit();
  }

  return (
    <div className="search-bar">
      <form role="search" className={loading ? 'searching' : undefined} onSubmit={submit}>
        <label className="visually-hidden" htmlFor="company-query">Company name, old name or number</label>
        <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
        <input
          ref={inputRef}
          id="company-query"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck="false"
          placeholder={placeholder}
          value={query}
          aria-describedby="query-note"
          onChange={(event) => { setAskedForNothing(false); onChange(event.target.value); }}
          onKeyDown={(event) => event.key === 'Escape' && onChange('')}
        />
        {query && (
          <button type="button" className="clear-query" onClick={() => { onChange(''); inputRef.current.focus(); }}>
            Clear<span className="visually-hidden"> search</span>
          </button>
        )}
        <button type="submit" className="button search-button">Search</button>
      </form>
      <p id="query-note" className="query-note" role="status">
        {truncated && `That’s a long search, so we used the first ${MAX_QUERY_LENGTH} characters. A name or number is enough.`}
        {empty && (
          <>Type a company name or number first, or <button type="button" className="link-button" onClick={onBrowse}>browse all companies</button>.</>
        )}
      </p>
    </div>
  );
}
