// The search engine. Pure: takes companies and a query, returns ranked matches and
// an explanation the page can show. It never touches the DOM.

import { editDistance, foldSound, normalise } from './text.js';

export const MAX_QUERY_LENGTH = 120;

// Different ways of writing the same legal word.
const ALIASES = { pvt: 'private', pv: 'private', prv: 'private', ltd: 'limited', lt: 'limited' };
// Words almost every company has. They affect the order of results, never whether one appears.
const GENERIC = new Set(['private', 'limited', 'india']);
// Words people add that are not in any registered name here.
const IGNORED = new Set([
  'and', 'the', 'of', 'in', 'at', 'from', 'for', 'with', 'all', 'list', 'find', 'search', 'named', 'called',
  'co', 'company', 'companies', 'corp', 'inc', 'llp',
]);
// Everyday words for the register's own statuses.
const STATUS_ALIASES = { struck: 'strike', closed: 'strike', liquidated: 'liquidation', merged: 'amalgamated' };

const FULL_NUMBER = /[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}/;
const LOOKALIKES = { O: '0', I: '1', L: '1', S: '5', B: '8', Z: '2' };
const foldNumber = (text) => text.replace(/[OILSBZ]/g, (char) => LOOKALIKES[char]);

const wordsOf = (text) => normalise(text).split(' ').filter(Boolean);
const canonical = (word) => (Object.hasOwn(ALIASES, word) ? ALIASES[word] : word);

const withoutTitle = (text) => text.replace(/^\s*m\/s\.?\s+/i, '');

/** One spelling for a full name, so "M/s X (P) Ltd." equals "X Private Limited". */
export const canonicalName = (text) =>
  wordsOf(withoutTitle(text)).map((word, i) => (i > 0 && word === 'p' ? 'private' : canonical(word))).join(' ');

/** How many mistakes a word of this length may contain. Short words must be right. */
const allowedMistakes = (length) => (length < 4 ? 0 : length < 6 ? 1 : length < 9 ? 2 : 3);

/** Compare one typed word with one known word. Returns null when they are not alike. */
export function compareWords(typed, known) {
  if (typed === known) return { score: 1, kind: 'exact' };
  if (known.startsWith(typed)) {
    return { score: 0.9 + 0.08 * (typed.length / known.length), kind: 'prefix' };
  }
  const allowed = allowedMistakes(typed.length);
  if (!allowed) return null;

  const spelling = editDistance(typed, known);
  const sound = editDistance(foldSound(typed), foldSound(known));
  const full = Math.min(spelling.full, sound.full + 0.5);
  if (full <= allowed) return { score: 0.85 - 0.08 * full, kind: 'fuzzy' };
  if (typed.length >= 5 && spelling.prefix <= Math.max(1, allowed - 1)) {
    return { score: 0.7 - 0.08 * spelling.prefix, kind: 'fuzzy' };
  }
  return null;
}

/**
 * Find the known words a typed word could mean. Correct spellings win outright:
 * guesses are only considered when nothing starts with what was typed.
 */
function resolveWord(typed, vocabulary) {
  const matches = [];
  for (const term of vocabulary) {
    const match = compareWords(typed, term);
    if (match) matches.push({ term, ...match });
  }
  matches.sort((a, b) => b.score - a.score);
  const sure = matches.filter((match) => match.kind !== 'fuzzy');
  if (sure.length) return sure;
  return matches.filter((match) => match.score >= matches[0].score - 0.05);
}

export function createSearch(companies) {
  const vocabulary = new Set();
  const stateWords = new Set();
  const statusWords = new Set();
  const index = companies.map((company) => {
    const name = wordsOf(company.name).map(canonical);
    const oldName = wordsOf(company.oldName).map(canonical);
    // "Tamil Nadu" is often typed as one word.
    const state = [...new Set([...wordsOf(company.state), normalise(company.state).replaceAll(' ', '')])];
    const status = wordsOf(company.status);
    for (const word of [...name, ...oldName]) vocabulary.add(word);
    for (const word of state) stateWords.add(word);
    for (const word of status) statusWords.add(word);
    return { company, name, oldName, state, status, year: company.incorporated.slice(0, 4) };
  });

  const cache = new Map();
  const resolve = (word) => {
    if (!cache.has(word)) {
      if (cache.size > 500) cache.clear();
      cache.set(word, resolveWord(word, vocabulary));
    }
    return cache.get(word);
  };
  const statusFor = (word) => {
    const known = Object.hasOwn(STATUS_ALIASES, word) ? STATUS_ALIASES[word] : word;
    return statusWords.has(known) ? known : null;
  };
  const isExact = (word) => resolve(word)[0]?.kind === 'exact';

  /** "blue peak" → "bluepeak" */
  function joinSplitWords(words) {
    const result = [];
    for (let i = 0; i < words.length; i++) {
      const [a, b] = [words[i], words[i + 1]];
      const standsAlone = (word) => isExact(word) || statusFor(word) || stateWords.has(word);
      if (b && !(standsAlone(a) && standsAlone(b))) {
        const joined = resolve(a + b)[0];
        const certain = joined && joined.kind !== 'fuzzy';
        const likely = joined && !standsAlone(a) && !standsAlone(b) && (!resolve(a).length || !resolve(b).length);
        if (certain || likely) { result.push(a + b); i++; continue; }
      }
      result.push(a);
    }
    return result;
  }

  /** "bluepeaktrading" → "bluepeak", "trading" */
  function splitJoinedWord(word) {
    if (word.length < 6 || resolve(word).length) return [word];
    for (let i = word.length - 3; i >= 3; i--) {
      const [a, b] = [word.slice(0, i), word.slice(i)].map(canonical);
      if (isExact(a) && resolve(b).some((match) => match.kind !== 'fuzzy')) return [a, b];
    }
    return [word];
  }

  function readWords(query) {
    let words = wordsOf(withoutTitle(query));
    if (words.length > 1) {
      words = words.map((word, i) => (i > 0 && word === 'p' ? 'private' : canonical(word)));
      const useful = words.filter((word) => !IGNORED.has(word));
      if (useful.length) words = useful;
    } else words = words.map(canonical);
    words = [...new Set(joinSplitWords(words).flatMap(splitJoinedWord))];

    const tokens = words.map((word) => {
      const matches = resolve(word);
      const states = [...stateWords].filter((state) =>
        state === word
        || (word.length >= 4 && state.startsWith(word))
        || (!matches.length && word.length >= 5 && editDistance(word, state).full <= 1));
      return {
        word,
        matches,
        terms: new Map(matches.map((match) => [match.term, match.score])),
        states,
        status: statusFor(word),
        year: /^(19|20)\d\d$/.test(word) ? word : null,
        generic: matches.length > 0 && GENERIC.has(matches[0].term),
      };
    });
    // "Private Limited" on its own: the generic words are all we have to go on.
    if (tokens.every((token) => token.generic)) for (const token of tokens) token.generic = false;
    return tokens;
  }

  /** Score one name of a company, or null if a word that matters is missing. */
  function scoreName(entry, field, tokens) {
    const words = entry[field];
    let score = 0;
    let weight = 0;
    let usedName = false;
    const used = new Set();
    for (const token of tokens) {
      let best = 0;
      let bestWord = null;
      for (const word of words) {
        const value = token.terms.get(word) ?? 0;
        if (value > best) { best = value; bestWord = word; }
      }
      if (bestWord) { used.add(bestWord); usedName = true; }
      else if (token.states.some((state) => entry.state.includes(state))) best = 0.7;
      else if (token.status && entry.status.includes(token.status)) best = 0.7;
      else if (token.year === entry.year) best = 0.7;
      if (!best && !token.generic) return null;
      const importance = token.generic ? 0.1 : 1;
      score += best * importance;
      weight += importance;
    }
    // An old name must match by its own words, not only by the company's state, status or year.
    if (field === 'oldName' && !usedName) return null;
    // Extra words make a name a looser match. Nobody types "Private Limited", so those are free.
    const extra = words.filter((word) => !used.has(word) && word !== 'private' && word !== 'limited');
    score = score / weight - 0.01 * extra.length;
    if (tokens[0].terms.has(words[0])) score += 0.03;
    if (used.size === words.length && used.size === tokens.length) score += 0.05;
    return { score: field === 'oldName' ? score * 0.93 : score, terms: used };
  }

  function searchNames(query) {
    const tokens = readWords(query);
    const typed = query.trim().toLowerCase();
    const matches = [];
    for (const entry of index) {
      const current = scoreName(entry, 'name', tokens);
      const old = entry.oldName.length ? scoreName(entry, 'oldName', tokens) : null;
      if (!current && !old) continue;
      const best = !old || (current && current.score >= old.score) ? current : old;
      matches.push({
        company: entry.company,
        // Tells "X (India) Limited" from "X India Limited" when typed in full.
        score: best.score + (entry.company.name.toLowerCase() === typed ? 0.01 : 0),
        matchedOn: best === old ? 'oldName' : 'name',
        terms: best.terms,
      });
    }
    return { tokens, matches };
  }

  function searchNumbers(number) {
    const found = [];
    for (const { company } of index) {
      const at = company.number.indexOf(number);
      if (at < 0) continue;
      const atEnd = at + number.length === company.number.length;
      const score = number.length === company.number.length ? 1 : atEnd ? 0.95 : at === 0 ? 0.9 : 0.8;
      found.push({ company, score, matchedOn: 'number', terms: new Set() });
    }
    if (found.length || number.length < 8) return { matches: found, approximate: false };

    const typed = foldNumber(number);
    const complete = number.length >= 17;
    const allowed = complete ? 3 : number.length >= 12 ? 2 : 1;
    const near = index
      .map(({ company }) => {
        const distance = editDistance(typed, foldNumber(company.number));
        return { company, distance: complete ? distance.full : distance.prefix };
      })
      .filter(({ distance }) => distance <= allowed);
    const closest = Math.min(...near.map(({ distance }) => distance));
    return {
      approximate: true,
      matches: near
        .filter(({ distance }) => distance === closest)
        .map(({ company, distance }) => ({
          company, score: 0.7 - distance / 10, matchedOn: 'number', terms: new Set(),
        })),
    };
  }

  /**
   * mode:        'browse' | 'name' | 'number' | 'unreadable'
   * corrections: spelling guesses made, as {from, to}
   * unknown:     typed words that resemble nothing in the list
   * suggestions: simpler searches that do have results, as {text, count}
   */
  function search(rawQuery) {
    const trimmed = rawQuery.trim();
    const query = trimmed.slice(0, MAX_QUERY_LENGTH);
    const result = {
      query, mode: 'name', matches: [], truncated: trimmed.length > MAX_QUERY_LENGTH,
      corrections: [], unknown: [], suggestions: [], approximate: false, number: '',
    };
    const words = wordsOf(query);
    const saysNothing = words.length > 0 && words.every((word) => IGNORED.has(word) && !resolve(word).length);
    if (!query || saysNothing) {
      result.mode = 'browse';
      result.matches = companies.map((company) => ({ company, score: 0, matchedOn: null, terms: new Set() }));
      return result;
    }
    if (!normalise(query)) return { ...result, mode: 'unreadable' };

    const number = readNumber(query);
    if (number) return { ...result, mode: 'number', number, ...searchNumbers(number) };

    const { tokens, matches } = searchNames(query);
    result.matches = matches;
    result.corrections = tokens
      .filter((token) => token.matches[0]?.kind === 'fuzzy' && !token.states.length && !token.status)
      .map((token) => ({ from: token.word, to: token.matches[0].term }));
    if (!matches.length) {
      const known = (token) => token.matches.length || token.states.length || token.status || token.year;
      result.unknown = tokens.filter((token) => !known(token)).map((token) => token.word);
      result.suggestions = tokens
        .filter((token) => token.matches.length && !token.generic)
        .map((token) => token.matches[0].term)
        .map((text) => ({ text, count: searchNames(text).matches.length }))
        .slice(0, 3);
    }
    return result;
  }

  return search;
}

/** The company number inside a query, or '' if the query reads like a name. */
export function readNumber(query) {
  const upper = query.toUpperCase();
  const complete = upper.match(FULL_NUMBER);
  if (complete) return complete[0];
  const cleaned = upper.replace(/\b(CIN|COMPANY|NUMBER|NO)\b/g, ' ');
  const compact = cleaned.replace(/[^A-Z0-9]/g, '');
  const digits = compact.replace(/\D/g, '').length;
  const hasWord = cleaned.split(/[^A-Z0-9]+/).some((part) => /^[A-Z]{4,}$/.test(part));
  return digits >= 3 && !hasWord && digits / compact.length >= 0.35 ? compact : '';
}
