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
    // Wait for a pause in typing: browsers limit how often the address may change.
    const timer = setTimeout(() => {
      const next = writeView(view);
      if (next !== window.location.search) {
        // Leaving the welcome page or returning to it is a step the Back button can undo.
        const leaps = !window.location.search || isHome(view);
        window.history[leaps ? 'pushState' : 'replaceState'](null, '', next || window.location.pathname);
      }
    }, 250);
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
  params.set('limit', view.limit);
  const url = `/api/search?${params}`;
  const [settled, setSettled] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let giveUp;
    const timer = setTimeout(async () => {
      // A plain timer rather than AbortSignal.any, which older phones do not have.
      const request = new AbortController();
      controller.signal.addEventListener('abort', () => request.abort());
      giveUp = setTimeout(() => request.abort(), 10000);
      try {
        const response = await fetch(url, { signal: request.signal });
        if (!response.ok) throw new Error(`Search returned ${response.status}`);
        const found = await response.json();
        setAnswer({ found, failed: false });
        setSettled(url);
      } catch (error) {
        if (controller.signal.aborted) return; // A newer search replaced this one.
        console.error(error);
        setAnswer({ found: null, failed: true });
        setSettled(url);
      } finally {
        clearTimeout(giveUp);
      }
    }, TYPING_PAUSE);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [url, attempt]);

  return { ...answer, loading: settled !== url, retry: () => { setSettled(''); setAttempt((n) => n + 1); } };
}
