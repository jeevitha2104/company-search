import { useEffect, useRef, useState } from 'react';
import { CompareBar, CompareDialog, MAX_COMPARED } from './components/Compare.jsx';
import { Filters } from './components/Filters.jsx';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { ResultsPanel } from './components/ResultsPanel.jsx';
import { SearchBox } from './components/SearchBox.jsx';
import { Orbits } from './components/Orbits.jsx';
import { plural } from './lib/format.js';
import { EMPTY_VIEW, isHome } from './lib/urlState.js';
import { useSearch, useView } from './useCompanySearch.js';
import { useTypedPlaceholder } from './useTypedPlaceholder.js';

export default function App() {
  const [view, changeView] = useView();
  const answer = useSearch(view);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [compared, setCompared] = useState([]);
  const [comparing, setComparing] = useState(false);
  const inputRef = useRef(null);
  const resultsRef = useRef(null);
  const home = isHome(view);
  const { found, loading } = answer;
  // With nothing to filter, four filters reading zero only look broken.
  const nothing = !loading && found?.matchCount === 0 && !view.state && !view.statuses.length;
  const placeholder = useTypedPlaceholder(home && playing && !view.query);

  useEffect(() => {
    document.title = view.query.trim() ? `${view.query.trim().slice(0, 60)} | Company Search` : 'Company Search';
  }, [view.query]);

  const startFrom = (changes) => {
    changeView({ ...EMPTY_VIEW, ...changes });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const searchFor = (query) => startFrom({ query, browse: !query });
  const browse = () => startFrom({ browse: true });
  const goHome = () => {
    startFrom({});
    inputRef.current.focus({ preventScroll: true });
  };

  // "/" jumps to the search box from anywhere.
  useEffect(() => {
    const jump = (event) => {
      if (event.key !== '/' || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
      event.preventDefault();
      inputRef.current.focus();
    };
    window.addEventListener('keydown', jump);
    return () => window.removeEventListener('keydown', jump);
  }, []);
  const toggleCompared = (company) => setCompared((old) => {
    const rest = old.filter(({ number }) => number !== company.number);
    return rest.length < old.length || old.length >= MAX_COMPARED ? rest : [...old, company];
  });

  return (
    <div className={`site ${home ? 'is-home' : 'is-searching'}${playing ? '' : ' is-paused'}`}>
      <Header onHome={goHome} onBrowse={browse} />
      <main>
        <div className="hero">
          <Orbits />
          <div className="intro">
            <div>
              {home ? <h1>Find the <span className="hi">right company</span></h1> : <h1>Company search results</h1>}
              <p>Search {plural(600, 'company', 'companies')} by name, old name or number.<span>Rough spelling is fine.</span></p>
            </div>
          </div>
          <SearchBox
            inputRef={inputRef}
            placeholder={placeholder}
            query={view.query}
            loading={!home && loading}
            // Clearing the box while looking at results keeps the list open instead of jumping home.
            onChange={(query) => changeView(query || home ? { query } : { query, browse: true })}
            onSubmit={() => resultsRef.current?.scrollIntoView({ block: 'start' })}
            onBrowse={browse}
          />
          {home && (
            <>
              <button type="button" className="motion" aria-label={playing ? 'Pause motion' : 'Play motion'} title={playing ? 'Pause motion' : 'Play motion'} onClick={() => setPlaying(!playing)}>
                <svg viewBox="0 0 16 16" aria-hidden="true">{playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="m5 3 8 5-8 5z" />}</svg>
              </button>
            </>
          )}
        </div>
        {!home && (
          <div className="workspace">
            <ResultsPanel
              ref={resultsRef}
              filters={!nothing && (
                <Filters
                  view={view}
                  counts={found?.counts}
                  total={loading ? undefined : found?.visibleCount}
                  onChange={(changes) => changeView({ ...changes, browse: true })}
                  onClear={() => changeView({ state: '', statuses: [], browse: true })}
                />
              )}
              view={view}
              answer={answer}
              compared={compared}
              onCompare={toggleCompared}
              onChange={changeView}
              onSearch={searchFor}
            />
          </div>
        )}
      </main>
      <Footer />
      {!home && <CompareBar companies={compared} onRemove={toggleCompared} onClear={() => setCompared([])} onOpen={() => setComparing(true)} />}
      {comparing && <CompareDialog companies={compared} onClose={() => setComparing(false)} />}
    </div>
  );
}
