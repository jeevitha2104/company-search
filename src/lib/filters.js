// Narrowing, counting and ordering matches. Pure functions over search results.

export const STATES = [
  'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Maharashtra',
  'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal',
];
export const STATUSES = ['Active', 'Strike Off', 'Under Liquidation', 'Amalgamated'];

export function applyFilters(matches, { state = '', statuses = [] }) {
  return matches.filter(({ company }) =>
    (!state || company.state === state) && (!statuses.length || statuses.includes(company.status)));
}

/** How many matches each option would give, keeping the other filter as it is. */
export function countOptions(matches, { state, statuses }) {
  const tally = (list, key) => {
    const counts = new Map();
    for (const { company } of list) counts.set(company[key], (counts.get(company[key]) ?? 0) + 1);
    return counts;
  };
  return {
    states: tally(applyFilters(matches, { statuses }), 'state'),
    statuses: tally(applyFilters(matches, { state }), 'status'),
  };
}

const byName = (a, b) => a.company.name.localeCompare(b.company.name);
const byAge = (a, b) => a.company.incorporated.localeCompare(b.company.incorporated);
const activeFirst = (a, b) => (b.company.status === 'Active') - (a.company.status === 'Active');

export const SORTS = {
  best: (a, b) => b.score - a.score || byName(a, b) || activeFirst(a, b) || byAge(a, b),
  name: (a, b) => byName(a, b) || activeFirst(a, b) || byAge(a, b),
  newest: (a, b) => byAge(b, a),
  oldest: byAge,
};

export const sortMatches = (matches, sort) => [...matches].sort(SORTS[sort] ?? SORTS.best);
