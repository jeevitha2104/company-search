import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import searchHandler from '../api/search.js';
import exportHandler from '../api/export.js';
import { readCompanies } from '../src/lib/companies.js';
import { STATES, STATUSES } from '../src/lib/filters.js';
import { exportCompanies, readRequest, searchCompanies } from '../server/service.js';

async function withServer(handler, run) {
  const server = createServer(handler).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  try { await run(`http://127.0.0.1:${server.address().port}/`); } finally { server.close(); }
}

test('the filter options are exactly the ones in the data', () => {
  const companies = readCompanies(exportCompanies(readRequest(new URLSearchParams())));
  assert.deepEqual([...new Set(companies.map((c) => c.state))].sort(), STATES);
  assert.deepEqual([...new Set(companies.map((c) => c.status))].sort(), [...STATUSES].sort());
});

// Real searches a visitor might type: each must find its company.
const EXAMPLES = [
  {
    label: 'Wrong spelling', query: 'vasundara chemicals', number: 'U83597KA1990PTC155485',
    name: ['Vasund', 'hra', ' Chemicals Private Limited'], detail: 'Karnataka, since 1990',
  },
  {
    label: 'Old name', query: 'Everline Foods', number: 'U91543WB1991PTC100411',
    name: ['Quillon Agro India', '', ' Private Limited'], detail: 'Used to be Everline Foods Pvt Ltd',
  },
  {
    label: 'Part of a number', query: '100137', number: 'U26441RJ1988PLC100137',
    name: ['Bluepeak Infra', '', ' India Limited'], detail: 'Number ends in 100137',
  },
];

test('example searches find the right company', () => {
  for (const { query, number, name } of EXAMPLES) {
    const { results } = searchCompanies(readRequest(new URLSearchParams({ q: query })));
    const match = results.find(({ company }) => company.number === number);
    assert.equal(match?.company.name, name.join(''), query);
    assert.equal(match.company.status, 'Active');
  }
});

test('search returns one page and the full counts', () => withServer(searchHandler, async (url) => {
  const body = await (await fetch(url)).json();
  assert.equal(body.results.length, 20);
  assert.equal(body.visibleCount, 600);
  const filtered = await (await fetch(`${url}?q=kaveria+tradng&state=Karnataka&status=Active`)).json();
  assert.equal(filtered.matchCount, 6);
  assert.deepEqual(filtered.results.map((r) => r.company.number), ['U80190KA2024PTC165760']);
}));

test('bad values are ignored and writes are refused', () => withServer(searchHandler, async (url) => {
  const body = await (await fetch(`${url}?state=Atlantis&status=x&sort=constructor&limit=-5`)).json();
  assert.equal(body.visibleCount, 600);
  assert.equal(body.results.length, 1);
  assert.equal(searchCompanies(readRequest(new URLSearchParams('limit=99999'))).results.length, 600);
  assert.equal((await fetch(url, { method: 'POST' })).status, 405);
}));

test('export returns every match, not one page', () => withServer(exportHandler, async (url) => {
  const response = await fetch(`${url}?status=Active`);
  assert.match(response.headers.get('content-disposition'), /attachment/);
  assert.equal(readCompanies(await response.text()).length, 339);
}));
