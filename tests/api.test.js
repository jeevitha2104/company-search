import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import searchHandler from '../api/search.js';
import exportHandler from '../api/export.js';
import { readCompanies } from '../src/lib/companies.js';
import { EXAMPLES } from '../src/lib/examples.js';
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

test('every example on the welcome page finds the company it shows', () => {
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
