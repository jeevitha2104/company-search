import { useEffect, useRef, useState } from 'react';
import { CompareBar, CompareDialog, MAX_COMPARED } from './components/Compare.jsx';
import { Filters } from './components/Filters.jsx';
import { FolderDemo } from './components/FolderDemo.jsx';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { HeroScene } from './components/HeroScene.jsx';
import { StatesSection, StatusGuide } from './components/HomeSections.jsx';
import { ResultsPanel } from './components/ResultsPanel.jsx';
import { SearchBox } from './components/SearchBox.jsx';
import { Uses } from './components/Uses.jsx';
import { EMPTY_VIEW, isHome } from './lib/urlState.js';
import { useSearch, useView } from './useCompanySearch.js';
import { useRecentSearches } from './useRecentSearches.js';

const SETTLED = 2000;

export default function App() {
  const [view, changeView] = useView();
  const answer = useSearch(view);
  const { recent, remember, forget } = useRecentSearches();
  const [destination, setDestination] = useState(() => window.location.hash.slice(1));
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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
    document.title = view.query.trim() ? `${view.query.trim().slice(0, 60)} | SahiNaam` : 'SahiNaam: find the right company';
  }, [view.query]);

  const startFrom = (changes) => {
    changeView({ ...EMPTY_VIEW, ...changes });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const searchFor = (query) => startFrom({ query, browse: !query });
  const goTo = (id) => {
    if (id !== 'statuses') changeView(EMPTY_VIEW);
    setDestination(id);
  };
  const browse = () => startFrom({ browse: true });
  const toggleCompared = (company) => setCompared((old) => {
    const rest = old.filter(({ number }) => number !== company.number);
    return rest.length < old.length || old.length >= MAX_COMPARED ? rest : [...old, company];
  });

  return (
    <div className={`site ${home ? 'is-home' : 'is-searching'}${playing ? '' : ' is-paused'}`}>
      <Header onNavigate={goTo} />
      <main>
        <div className="hero" id="search">
          {home && <HeroScene />}
          <div className="intro">
            <div>
              {home ? (
                <h1>Find the <span className="marked">right company,</span> even if you can’t <span className="misspelt">spell it</span></h1>
              ) : <h1>Company search results</h1>}
              <p>Search by <b className="red">name</b>, <b className="green">old name</b> or <b className="plum">company number</b>.</p>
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
          {home && recent.length > 0 && (
            <div className="recent">
              <span>Recent searches</span>
              {recent.map((query) => <button key={query} type="button" onClick={() => searchFor(query)}>{query}</button>)}
              <button type="button" className="link-button" onClick={forget}>Clear</button>
            </div>
          )}
          {home && <div className="demo-band"><FolderDemo playing={playing} onPlaying={setPlaying} onTry={searchFor} /></div>}
        </div>
        {home ? (
          <>
            <Uses onTry={searchFor} />
            <StatesSection counts={found?.counts} onPick={(state) => startFrom({ state })} onBrowse={browse} />
          </>
        ) : (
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
      {!home && <CompareBar companies={compared} onRemove={toggleCompared} onClear={() => setCompared([])} onOpen={() => setComparing(true)} />}
      {comparing && <CompareDialog companies={compared} onClose={() => setComparing(false)} />}
    </div>
  );
}
