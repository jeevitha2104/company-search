import { useEffect, useRef, useState } from 'react';
import { Filters } from './components/Filters.jsx';
import { FolderDemo } from './components/FolderDemo.jsx';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { StatesSection, StatusGuide } from './components/HomeSections.jsx';
import { ResultsPanel } from './components/ResultsPanel.jsx';
import { SearchBox } from './components/SearchBox.jsx';
import { EMPTY_VIEW, isHome } from './lib/urlState.js';
import { useSearch, useView } from './useCompanySearch.js';

export default function App() {
  const [view, changeView] = useView();
  const answer = useSearch(view);
  const [destination, setDestination] = useState(() => window.location.hash.slice(1));
  const inputRef = useRef(null);
  const resultsRef = useRef(null);
  const home = isHome(view);

  // Sections only exist on the home view, so scroll once they have been drawn.
  useEffect(() => {
    if (!destination) return;
    if (destination === 'search') {
      window.scrollTo({ top: 0 });
      inputRef.current.focus({ preventScroll: true });
    } else document.getElementById(destination)?.scrollIntoView();
    setDestination('');
  }, [destination]);

  const startFrom = (changes) => {
    changeView({ ...EMPTY_VIEW, ...changes });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const goTo = (id) => {
    if (id !== 'statuses') changeView(EMPTY_VIEW);
    setDestination(id);
  };
  const browse = () => startFrom({ browse: true });

  return (
    <div className={home ? 'site is-home' : 'site is-searching'}>
      <Header onNavigate={goTo} />
      <main>
        <div className="intro" id="search">
          <div>
            <h1>Find the right company, even if you can’t spell it</h1>
            <p>Search by name, old name or company number.</p>
          </div>
        </div>
        <SearchBox
          inputRef={inputRef}
          query={view.query}
          loading={!home && answer.loading}
          // Clearing the box while looking at results keeps the list open instead of jumping home.
          onChange={(query) => changeView(query || home ? { query } : { query, browse: true })}
          onSubmit={() => resultsRef.current?.scrollIntoView({ block: 'start' })}
          onBrowse={browse}
        />
        {home ? (
          <>
            <div className="demo-band"><FolderDemo onTry={(query) => startFrom({ query })} /></div>
            <StatesSection counts={answer.found?.counts} onPick={(state) => startFrom({ state })} onBrowse={browse} />
          </>
        ) : (
          <div className="workspace">
            <Filters
              view={view}
              counts={answer.found?.counts}
              filtered={Boolean(view.state || view.statuses.length)}
              onChange={(changes) => changeView({ ...changes, browse: true })}
              onClear={() => changeView({ state: '', statuses: [], browse: true })}
            />
            <ResultsPanel ref={resultsRef} view={view} answer={answer} onChange={changeView} onSearch={(query) => startFrom({ query, browse: !query })} />
          </div>
        )}
        <StatusGuide onPick={(status) => startFrom({ statuses: [status] })} />
      </main>
      <Footer />
    </div>
  );
}
