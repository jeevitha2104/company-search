import { useEffect, useRef, useState } from 'react';
import { CheckPage, useListCheck } from './components/CheckPage.jsx';
import { CompareBar, CompareDialog, MAX_COMPARED } from './components/Compare.jsx';
import { Filters } from './components/Filters.jsx';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { Audiences, StatesSection, StatusGuide } from './components/HomeSections.jsx';
import { ResultsPanel } from './components/ResultsPanel.jsx';
import { SearchBox } from './components/SearchBox.jsx';
import { EXAMPLES } from './lib/examples.js';
import { EMPTY_VIEW, isHome } from './lib/urlState.js';
import { useSearch, useView } from './useCompanySearch.js';
import { useRecentSearches } from './useRecentSearches.js';

const SETTLED = 2000;

export default function App() {
  const [view, changeView] = useView();
  const answer = useSearch(view);
  const { recent, remember, forget } = useRecentSearches();
  const [destination, setDestination] = useState(() => window.location.hash.slice(1));
  const list = useListCheck();
  const [compared, setCompared] = useState([]);
  const [comparing, setComparing] = useState(false);
  const inputRef = useRef(null);
  const resultsRef = useRef(null);
  const home = isHome(view);
  const { found, loading } = answer;

  // Sections only exist on the home view, so scroll once they have been drawn.
  useEffect(() => {
    if (!destination) return;
    if (destination === 'search') {
      window.scrollTo({ top: 0 });
      inputRef.current.focus({ preventScroll: true });
    } else document.getElementById(destination)?.scrollIntoView();
    setDestination('');
  }, [destination]);

  // Remember a search once typing has stopped, so half-typed words are not kept.
  const finished = !loading && found?.mode !== 'browse' && found?.matchCount > 0 ? found.query : '';
  useEffect(() => {
    if (!finished) return undefined;
    const timer = setTimeout(() => remember(finished), SETTLED);
    return () => clearTimeout(timer);
  }, [finished, remember]);

  useEffect(() => {
    const page = view.check ? 'Check a list' : view.query.trim().slice(0, 60);
    document.title = page ? `${page} | Company Search` : 'Company Search: find the right company';
  }, [view.query, view.check]);

  const startFrom = (changes) => {
    changeView({ ...EMPTY_VIEW, ...changes });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const searchFor = (query) => startFrom({ query, browse: !query });
  const goTo = (id) => {
    if (id === 'check') { startFrom({ check: true }); return; }
    if (id !== 'statuses') changeView(EMPTY_VIEW);
    setDestination(id);
  };
  const browse = () => startFrom({ browse: true });
  const toggleCompared = (company) => setCompared((old) => {
    const rest = old.filter(({ number }) => number !== company.number);
    return rest.length < old.length || old.length >= MAX_COMPARED ? rest : [...old, company];
  });

  return (
    <div className={`site ${home ? 'is-home' : 'is-searching'}`}>
      <Header onNavigate={goTo} />
      <main>
        {view.check ? <CheckPage list={list} onSearch={searchFor} /> : (
          <div className="hero" id="search">
            <div className="intro">
              <div>
                {home ? <h1>Find the right company</h1> : <h1>Company search results</h1>}
                <p>Search by name, old name or company number. Spelling mistakes are fine.</p>
              </div>
            </div>
            <SearchBox
              inputRef={inputRef}
              query={view.query}
              loading={!home && loading}
              // Clearing the box while looking at results keeps the list open instead of jumping home.
              onChange={(query) => changeView(query || home ? { query } : { query, browse: true })}
              onSubmit={() => resultsRef.current?.scrollIntoView({ block: 'start' })}
              onBrowse={browse}
            />
            {home && (
              <div className="suggest">
                <span>{recent.length ? 'Recent' : 'Try'}</span>
                {recent.length
                  ? recent.map((query) => <button key={query} type="button" onClick={() => searchFor(query)}>{query}</button>)
                  : EXAMPLES.map(({ query, kind }) => (
                    <button key={query} type="button" onClick={() => searchFor(query)}>{query} <span>({kind})</span></button>
                  ))}
                {recent.length > 0 && <button type="button" className="forget" onClick={forget}>Clear recent</button>}
              </div>
            )}
          </div>
        )}
        {home && (
          <>
            <Audiences onCheckList={() => goTo('check')} onTry={searchFor} />
            <StatesSection counts={found?.counts} onPick={(state) => startFrom({ state })} onBrowse={browse} />
          </>
        )}
        {!home && !view.check && (
          <div className="workspace">
            <Filters
              view={view}
              counts={found?.counts}
              filtered={Boolean(view.state || view.statuses.length)}
              onChange={(changes) => changeView({ ...changes, browse: true })}
              onClear={() => changeView({ state: '', statuses: [], browse: true })}
            />
            <ResultsPanel
              ref={resultsRef}
              view={view}
              answer={answer}
              compared={compared}
              onCompare={toggleCompared}
              onChange={changeView}
              onSearch={searchFor}
            />
          </div>
        )}
        <StatusGuide onPick={(status) => startFrom({ statuses: [status] })} />
      </main>
      <Footer />
      {!home && !view.check && <CompareBar companies={compared} onRemove={toggleCompared} onClear={() => setCompared([])} onOpen={() => setComparing(true)} />}
      {comparing && <CompareDialog companies={compared} onClose={() => setComparing(false)} />}
    </div>
  );
}
