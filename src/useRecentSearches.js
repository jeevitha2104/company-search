import { useCallback, useState } from 'react';

const KEY = 'recent-searches';
const LIMIT = 4;

// Storage can be switched off or full; the site must work the same without it.
function read() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved.filter((item) => typeof item === 'string').slice(0, LIMIT) : [];
  } catch { return []; }
}
function write(list) {
  try { window.localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* Kept for this visit only. */ }
}

/** Searches that found something, newest first. They stay on this device. */
export function useRecentSearches() {
  const [recent, setRecent] = useState(read);
  const remember = useCallback((query) => setRecent((old) => {
    const next = [query, ...old.filter((item) => item.toLowerCase() !== query.toLowerCase())].slice(0, LIMIT);
    write(next);
    return next;
  }), []);
  const forget = useCallback(() => { write([]); setRecent([]); }, []);
  return { recent, remember, forget };
}
