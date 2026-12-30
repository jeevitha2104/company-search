// The search lives in the address bar, so it can be bookmarked, shared and reloaded.

import { SORTS, STATES, STATUSES } from './filters.js';
import { MAX_QUERY_LENGTH } from './search.js';

export const EMPTY_VIEW = { query: '', state: '', statuses: [], sort: 'best', browse: false };

/** The welcome page shows until someone searches, filters or asks to browse. */
export const isHome = ({ query, state, statuses, browse }) =>
  !query.trim() && !state && !statuses.length && !browse;

export function readView(queryString) {
  const params = new URLSearchParams(queryString);
  const state = params.get('state') ?? '';
  const sort = params.get('sort') ?? '';
  return {
    query: params.get('q') ?? '',
    state: STATES.includes(state) ? state : '',
    statuses: STATUSES.filter((status) => params.getAll('status').includes(status)),
    sort: Object.hasOwn(SORTS, sort) ? sort : 'best',
    browse: params.has('browse'),
  };
}

export function writeView(view) {
  const { query, state, statuses, sort, browse } = view;
  const params = new URLSearchParams();
  // Very long pastes stay out of the address bar; only the part we search is kept.
  if (query.trim()) params.set('q', query.trim().slice(0, MAX_QUERY_LENGTH));
  if (state) params.set('state', state);
  for (const status of statuses) params.append('status', status);
  if (sort !== 'best') params.set('sort', sort);
  // Only needed when nothing else in the address says "show the list".
  if (browse && isHome({ ...view, browse: false })) params.set('browse', '1');
  const text = params.toString();
  return text ? `?${text}` : '';
}
