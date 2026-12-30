// Answers search requests. Knows the data and the search rules, but nothing about HTTP.

import { readFileSync } from 'node:fs';
import { MAX_ENTRIES, checkEntry } from '../src/lib/checkList.js';
import { readCompanies, toCsv } from '../src/lib/companies.js';
import { STATES, STATUSES, SORTS, applyFilters, countOptions, sortMatches } from '../src/lib/filters.js';
import { createSearch } from '../src/lib/search.js';

const companies = readCompanies(readFileSync(new URL('../public/data/companies.csv', import.meta.url), 'utf8'));
const search = createSearch(companies);
const PAGE_SIZE = 20;

/** Turn untrusted URL parameters into a safe request. Unknown values are ignored. */
export function readRequest(params) {
  const state = params.get('state') ?? '';
  const sort = params.get('sort') ?? '';
  const limit = Number.parseInt(params.get('limit') ?? '', 10);
  return {
    query: params.get('q') ?? '',
    state: STATES.includes(state) ? state : '',
    statuses: STATUSES.filter((status) => params.getAll('status').includes(status)),
    sort: Object.hasOwn(SORTS, sort) ? sort : 'best',
    limit: Number.isNaN(limit) ? PAGE_SIZE : Math.min(Math.max(limit, 1), companies.length),
  };
}

function run(request) {
  const found = search(request.query);
  return { found, visible: sortMatches(applyFilters(found.matches, request), request.sort) };
}

export function searchCompanies(request) {
  const { found: { matches, ...explanation }, visible } = run(request);
  const counts = countOptions(matches, request);
  return {
    ...explanation,
    // What was applied, so the page describes this answer and not a newer request.
    state: request.state,
    statuses: request.statuses,
    sort: request.sort,
    matchCount: matches.length,
    visibleCount: visible.length,
    counts: { states: Object.fromEntries(counts.states), statuses: Object.fromEntries(counts.statuses) },
    results: visible.slice(0, request.limit).map(({ company, matchedOn, terms }) => ({ company, matchedOn, terms: [...terms] })),
  };
}

export const exportCompanies = (request) => toCsv(run(request).visible.map(({ company }) => company));

/** Returns null when the list itself is not usable. */
export function checkCompanies(entries) {
  if (!Array.isArray(entries) || !entries.length || entries.length > MAX_ENTRIES) return null;
  if (!entries.every((entry) => typeof entry === 'string')) return null;
  return { results: entries.map((entry) => checkEntry(search, entry)) };
}
