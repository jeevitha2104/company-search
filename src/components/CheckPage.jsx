import { useRef, useState } from 'react';
import { MAX_ENTRIES, readEntries } from '../lib/checkList.js';
import { csvText } from '../lib/companies.js';
import { SAMPLE_LIST } from '../lib/examples.js';
import { plural } from '../lib/format.js';
import { StatusBadge } from './Status.jsx';

const VERDICTS = {
  matched: { label: 'Matched', tone: 'active' },
  likely: { label: 'Close match, please check', tone: 'liquidation' },
  several: { label: 'More than one fits', tone: 'liquidation' },
  none: { label: 'Not found', tone: 'struck' },
};

function download(results) {
  const rows = results.map(({ entry, result, company }) => [
    entry, VERDICTS[result].label, company?.name, company?.number, company?.oldName, company?.state, company?.incorporated, company?.status,
  ].map((value) => value ?? ''));
  const text = csvText([['entered', 'result', 'registered_name', 'company_number', 'old_name', 'state', 'incorporated', 'status'], ...rows]);
  const url = URL.createObjectURL(new Blob([`\uFEFF${text}`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'company-check.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function summarise(results) {
  const count = (test) => results.filter(test).length;
  const matched = count(({ result }) => result === 'matched');
  const unsure = count(({ result }) => result === 'likely' || result === 'several');
  const missing = count(({ result }) => result === 'none');
  const inactive = count(({ result, company }) => result === 'matched' && company.status !== 'Active');
  return [
    `${matched} of ${results.length} matched`,
    unsure && `${unsure} ${unsure === 1 ? 'needs' : 'need'} your check`,
    missing && `${missing} not found`,
    inactive && `${inactive} matched but not active`,
  ].filter(Boolean).join(', ');
}

/** Kept outside the page, so the list survives a visit to the search results. */
export function useListCheck() {
  const [text, setText] = useState('');
  const [state, setState] = useState({ results: null, busy: false, problem: '' });
  return { text, setText, state, setState };
}

export function CheckPage({ list, onSearch }) {
  const { text, setText, state, setState } = list;
  const resultsRef = useRef(null);
  const entries = readEntries(text);

  async function check(event) {
    event.preventDefault();
    if (!entries.length) { setState({ results: null, busy: false, problem: 'Enter at least one company name or number.' }); return; }
    if (entries.length > MAX_ENTRIES) {
      setState({ results: null, busy: false, problem: `You can check ${MAX_ENTRIES} companies at a time. This list has ${entries.length}.` });
      return;
    }
    setState((old) => ({ ...old, busy: true, problem: '' }));
    try {
      const response = await fetch('/api/check', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries }),
      });
      if (!response.ok) throw new Error(`Check returned ${response.status}`);
      setState({ results: (await response.json()).results, busy: false, problem: '' });
      requestAnimationFrame(() => resultsRef.current?.focus());
    } catch (error) {
      console.error(error);
      setState({ results: null, busy: false, problem: 'The check didn’t go through. Check your internet connection, then try again.' });
    }
  }

  const { results, busy, problem } = state;
  return (
    <div className="check-page">
      <h1>Check a list of companies</h1>
      <p className="lead">Paste your client or supplier list to confirm registered names, numbers and status in one go.</p>
      <form onSubmit={check}>
        <label htmlFor="company-list">One company per line: name, old name or company number</label>
        <textarea id="company-list" rows={8} spellCheck="false" value={text} aria-describedby="list-note" aria-invalid={Boolean(problem)} onChange={(event) => setText(event.target.value)} />
        <p id="list-note" className={problem ? 'problem' : 'list-count'} role="status">
          {problem || (entries.length ? `${plural(entries.length, 'company', 'companies')} to check` : `Up to ${MAX_ENTRIES} at a time`)}
        </p>
        <div className="check-actions">
          <button type="submit" className="button" disabled={busy}>{busy ? 'Checking…' : 'Check list'}</button>
          {!text && <button type="button" className="link-button" onClick={() => setText(SAMPLE_LIST)}>Use a sample list</button>}
        </div>
      </form>
      {results && (
        <section className="check-results" aria-labelledby="check-summary">
          <div className="section-head">
            <h2 id="check-summary" tabIndex={-1} ref={resultsRef}>{summarise(results)}</h2>
            <button type="button" className="link-button" onClick={() => download(results)}>Download results (CSV)</button>
          </div>
          <ol>
            {results.map(({ entry, result, company, count, usedOldName }) => (
              <li key={entry}>
                <div className="entered"><span className="small-label">You entered</span>{entry}</div>
                <div>
                  <strong className={VERDICTS[result].tone}>{VERDICTS[result].label}</strong>
                  {usedOldName && <p>This is its old name.</p>}
                </div>
                <div className="found">
                  {company && (
                    <>
                      <strong>{company.name}</strong>
                      <span className="number">{company.number}</span>
                      <span>{company.state} <StatusBadge status={company.status} /></span>
                    </>
                  )}
                  {result === 'several' && <button type="button" className="link-button" onClick={() => onSearch(entry)}>Choose from {count}</button>}
                  {result === 'none' && <button type="button" className="link-button" onClick={() => onSearch(entry)}>See what to try</button>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
