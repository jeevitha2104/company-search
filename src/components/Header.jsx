import { useState } from 'react';

const LINKS = [
  { id: 'search', text: 'Search' },
  { id: 'states', text: 'Browse by state' },
  { id: 'statuses', text: 'Status guide' },
];

export function Header({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const go = (event, id) => {
    event.preventDefault();
    setOpen(false);
    onNavigate(id);
  };
  return (
    <header className={open ? 'masthead open' : 'masthead'} onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}>
      <a className="wordmark" href="/" onClick={(event) => go(event, 'search')}>
        <img src="/favicon.svg" alt="" width="36" height="36" />
        FileSure
      </a>
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
        <span className="bars" aria-hidden="true" />
        Menu
      </button>
      <nav id="site-nav" aria-label="Main">
        <ul>
          {LINKS.map(({ id, text }) => (
            <li key={id}><a href={`/#${id}`} onClick={(event) => go(event, id)}>{text}</a></li>
          ))}
          <li><a className="nav-download" href="/data/companies.csv" download="companies.csv">Download list (CSV)</a></li>
        </ul>
      </nav>
    </header>
  );
}
