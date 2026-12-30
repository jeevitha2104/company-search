// Checks many names or numbers at once. Careful by design: it only says "matched"
// when exactly one company fits, and otherwise hands the choice back to a person.

import { sortMatches } from './filters.js';
import { canonicalName } from './search.js';

export const MAX_ENTRIES = 200;

/** One entry per line. Blank lines and repeated entries are dropped. */
export function readEntries(text) {
  const lines = text.split(/\r?\n/).map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean);
  return [...new Set(lines)];
}

/** result: 'matched' | 'likely' | 'several' | 'none' */
export function checkEntry(search, entry) {
  const { matches, mode, approximate } = search(entry);
  if (!matches.length || mode === 'browse') return { entry, result: 'none', company: null, count: 0 };

  const ranked = sortMatches(matches, 'best').map(({ company }) => company);
  const answer = (result, company, count = 1, usedOldName = false) => ({ entry, result, company, count, usedOldName });
  if (mode === 'number') {
    if (ranked.length > 1) return answer('several', null, ranked.length);
    return answer(approximate ? 'likely' : 'matched', ranked[0]);
  }

  const typed = canonicalName(entry);
  const current = ranked.filter(({ name }) => canonicalName(name) === typed);
  const former = ranked.filter(({ oldName }) => oldName && canonicalName(oldName) === typed);
  const exact = [...new Set([...current, ...former])];
  if (exact.length === 1) return answer('matched', exact[0], 1, !current.length);
  if (exact.length > 1) return answer('several', null, exact.length);
  return ranked.length === 1 ? answer('likely', ranked[0]) : answer('several', null, ranked.length);
}
