import { useCallback, useEffect, useState } from 'react';
import { isHome, readView, writeView } from './lib/urlState.js';

export const PAGE_SIZE = 20;
const TYPING_PAUSE = 120;

/** What the person has asked for, kept in step with the address bar. */
export function useView() {
  const [view, setView] = useState(() => ({ ...readView(window.location.search), limit: PAGE_SIZE }));
  // Any change to the search starts again from the first page of results.
  const change = useCallback((changes) => setView((old) => ({ ...old, limit: PAGE_SIZE, ...changes })), []);

  useEffect(() => {
    const next = writeView(view);
    const now = window.location.search;
    if (next === now) return undefined;
    const go = (method) => window.history[method](null, '', next || window.location.pathname);

    // Moving between pages is a step the Back button can undo, so record it at once.
    const onListPage = now.includes('check=');
    if (!now || isHome(view) || view.check !== onListPage) { go('pushState'); return undefined; }

    // Within a search, wait for a pause in typing: browsers limit how often the address may change.
    const timer = setTimeout(() => go('replaceState'), 250);
    return () => clearTimeout(timer);
  }, [view]);

  useEffect(() => {
    const restore = () => setView({ ...readView(window.location.search), limit: PAGE_SIZE });
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  return [view, change];
}

/** Ask the Node API. The last answer stays on screen until the next one arrives. */
export function useSearch(view) {
  const [answer, setAnswer] = useState({ found: null, failed: false });
  const [attempt, setAttempt] = useState(0);
  const params = new URLSearchParams(writeView(view));
  params.delete('check'); // The list check has its own request.
  params.set('limit', view.limit);
  const url = `/api/search?${params}`;
  const [settled, setSettled] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`Search returned ${response.status}`);
        const found = await response.json();
        setAnswer({ found, failed: false });
        setSettled(url);
      } catch (error) {
        if (controller.signal.aborted) return; // A newer search replaced this one.
        console.error(error);
        setAnswer({ found: null, failed: true });
        setSettled(url);
      }
    }, TYPING_PAUSE);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [url, attempt]);

  return { ...answer, loading: settled !== url, retry: () => { setSettled(''); setAttempt((n) => n + 1); } };
}
