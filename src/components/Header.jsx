export function Header({ onHome, onBrowse }) {
  const go = (event, action) => {
    event.preventDefault();
    action();
  };
  return (
    <header className="masthead">
      <a className="wordmark" href="/" onClick={(event) => go(event, onHome)}>
        <img src="/favicon.svg" alt="" width="30" height="30" />
        Company Search
      </a>
      <nav aria-label="Main">
        <a href="/?browse=1" onClick={(event) => go(event, onBrowse)}>Browse all</a>
      </nav>
    </header>
  );
}
