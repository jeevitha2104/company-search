import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readCompanies, toCsv, parseCsv } from '../src/lib/companies.js';
import { createSearch } from '../src/lib/search.js';
import { applyFilters, countOptions, sortMatches } from '../src/lib/filters.js';

const text = readFileSync(new URL('../public/data/companies.csv', import.meta.url), 'utf8');
const companies = readCompanies(text);
const search = createSearch(companies);
const ranked = (query) => sortMatches(search(query).matches, 'best').map((match) => match.company);
const topName = (query) => ranked(query)[0]?.name;

test('the list loads completely', () => {
  assert.equal(companies.length, 600);
  assert.ok(companies.every((c) => c.number.length === 21 && c.name && c.state && c.capital > 0));
});

test('every company is found by its name, old name and number', () => {
  for (const company of companies) {
    assert.equal(ranked(company.name)[0].name, company.name);
    assert.deepEqual(ranked(company.number), [company]);
    if (company.oldName) assert.ok(ranked(company.oldName).slice(0, 12).includes(company), company.oldName);
  }
});

const misspelt = {
  'vasundara chemicals': 'Vasundhra Chemicals',
  'Vasundhara Chemicals Pvt. Ltd.': 'Vasundhra Chemicals Private Limited',
  'kaveria tradng': 'Kaveriya Trading Private Limited',
  'zefirus healthcare': 'Zephyrus Healthcare',
  'sahyadri foods': 'Sahyadriya Foods',
  'blue peak chemicals': 'Bluepeak Chemicals Private Limited',
  'bluepeakchemicals': 'Bluepeak Chemicals Private Limited',
  'trading kaveriya': 'Kaveriya Trading Private Limited',
  'M/s Manthan Logistics (P) Ltd': 'Manthan Logistics Private Limited',
  'mnathan logistics': 'Manthan Logistics',
  'quilon chemicals': 'Quillon Chemicals Private Limited',
  'WESTBROOK': 'Westbrooke',
  'harborly': 'Harbourly',
};
for (const [query, expected] of Object.entries(misspelt)) {
  test(`"${query}" finds ${expected}`, () => assert.ok(topName(query)?.startsWith(expected), topName(query)));
}

test('any single dropped, swapped or doubled letter in a brand still finds it', () => {
  const brands = new Set(companies.map((c) => c.name.split(' ')[0]));
  for (const brand of brands) {
    for (let i = 1; i < brand.length; i++) {
      const typos = [
        brand.slice(0, i) + brand.slice(i + 1),
        brand.slice(0, i) + brand[i] + brand.slice(i),
        brand.slice(0, i - 1) + brand[i] + brand[i - 1] + brand.slice(i + 1),
      ];
      for (const typo of typos) assert.ok(topName(typo)?.startsWith(brand), `${typo} → ${topName(typo)}`);
    }
  }
});

test('results never go blank while a name is being typed', () => {
  for (const name of ['Kaveriya Trading Pvt Ltd', 'Bluepeak Infra India Limited', 'blue peak trading']) {
    for (let i = 1; i <= name.length; i++) {
      assert.ok(ranked(name.slice(0, i)).length, `blank at "${name.slice(0, i)}"`);
    }
  }
});

test('an old name says so', () => {
  const [match] = sortMatches(search('Everline Foods Pvt Ltd').matches, 'best')
    .filter(({ company }) => company.name.startsWith('Quillon'));
  assert.equal(match.matchedOn, 'oldName');
});

test('state and year narrow a name', () => {
  assert.ok(ranked('kaveriya trading karnataka').every((c) => c.state === 'Karnataka'));
  assert.equal(ranked('kaveriya trading 2011')[0].number, 'U66002MH2011PTC161650');
});

test('everyday phrasing works', () => {
  assert.ok(ranked('companies in kerala').length === 52);
  assert.ok(ranked('active chemicals in karnataka').every((c) => c.status === 'Active' && c.state === 'Karnataka' && `${c.name} ${c.oldName}`.includes('Chemicals')));
  assert.ok(ranked('active chemicals in karnataka').length > 0);
  const struck = ranked('struck off kaveriya');
  assert.ok(struck.length > 0 && struck.every((c) => c.status === 'Strike Off' && `${c.name} ${c.oldName}`.includes('Kaveriya')));
  assert.ok(ranked('chemicals tamilnadu').every((c) => c.state === 'Tamil Nadu') && ranked('chemicals tamilnadu').length > 0);
  assert.equal(search('company').mode, 'browse');
  assert.ok(ranked('in').length < 600, 'a word being typed is still searched');
});

test('company numbers survive spaces, prefixes, fragments and mistakes', () => {
  const number = 'U26441RJ1988PLC100137';
  for (const query of ['CIN: u26441 rj 1988 plc 100137', '100137', 'U26441RJ', `Bluepeak ${number}`]) {
    assert.equal(ranked(query)[0].number, number, query);
  }
  for (const query of ['U26441RJ1988PLC100173', 'U26441RJ1988PLC10137', 'U26441RJI988PLCIOOI37']) {
    const result = search(query);
    assert.equal(result.approximate, true);
    assert.equal(result.matches[0].company.number, number, query);
  }
});

test('names that are not in the list find nothing', () => {
  for (const query of ['Tata', 'Infosys', 'Reliance', 'Wipro', 'Adani', 'Google', 'Mahindra', 'Zomato',
    'Maruti', 'Airtel', 'Bajaj', 'Flipkart', 'Tata Steels', 'xyz', 'U99999ZZ9999ZZZ999999', '777777']) {
    assert.deepEqual(ranked(query).map((c) => c.name), [], query);
  }
});

test('a failed search explains itself and offers something that works', () => {
  const result = search('Bluepeak Pharma');
  assert.deepEqual(result.unknown, ['pharma']);
  assert.deepEqual(result.suggestions, [{ text: 'bluepeak', count: ranked('bluepeak').length }]);
});

test('empty, unreadable, hostile and very long input is safe', () => {
  assert.equal(search('   ').mode, 'browse');
  assert.equal(search('   ').matches.length, 600);
  assert.equal(search('!!! ???').mode, 'unreadable');
  assert.equal(search('कावेरी').mode, 'unreadable');
  assert.equal(search('<script>alert(1)</script>').matches.length, 0);
  assert.equal(search('constructor').matches.length, 0);
  const long = search(`kaveriya ${'trading '.repeat(2000)}`);
  assert.equal(long.truncated, true);
  assert.ok(long.query.length <= 120);
});

test('filters combine, and counts match what choosing them gives', () => {
  const { matches } = search('kaveriya');
  const counts = countOptions(matches, { state: 'Karnataka', statuses: ['Active'] });
  assert.equal(applyFilters(matches, { state: 'Karnataka', statuses: ['Active'] }).length, counts.states.get('Karnataka') ?? 0);
  assert.equal(applyFilters(matches, { statuses: ['Active', 'Strike Off'] }).length,
    matches.filter(({ company }) => ['Active', 'Strike Off'].includes(company.status)).length);
});

test('CSV output reads back to the same companies', () => {
  assert.deepEqual(readCompanies(toCsv(companies)), companies);
  assert.deepEqual(parseCsv('a,"b, ""c""\nd"\r\n'), [['a', 'b, "c"\nd']]);
  assert.throws(() => readCompanies('<!doctype html>'), /missing columns/);
});
