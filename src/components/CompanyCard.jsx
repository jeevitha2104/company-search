import { useEffect, useState } from 'react';
import { formatCapital, formatDate, formatRupees } from '../lib/format.js';
import { markFragment, markWords } from '../lib/highlight.js';
import { StatusBadge } from './Status.jsx';

const Marked = ({ pieces }) => pieces.map(({ text, hit }, i) => (hit ? <mark key={i}>{text}</mark> : text));

function CopyButton({ number }) {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 2000);
    return () => clearTimeout(timer);
  }, [message]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(number);
      setMessage('Copied');
    } catch {
      setMessage('Couldn’t copy');
    }
  };
  return (
    <button type="button" className="copy" onClick={copy}>
      <span aria-live="polite">{message || 'Copy'}</span>
      <span className="visually-hidden"> company number {number}</span>
    </button>
  );
}

export function CompanyCard({ index, match, number, picked, full, onCompare }) {
  const { company, matchedOn } = match;
  const terms = new Set(match.terms);
  const none = new Set();
  const twins = company.sameNameCount - 1;
  return (
    <li className={picked ? 'card picked' : 'card'} id={`result-${index}`} tabIndex={-1} style={{ '--i': index % 20 }}>
      <div className="card-head">
        <h3><Marked pieces={markWords(company.name, matchedOn === 'name' ? terms : none)} /></h3>
        <StatusBadge status={company.status} />
      </div>
      {company.oldName && (
        <p className="old-name">
          Old name: <Marked pieces={markWords(company.oldName, matchedOn === 'oldName' ? terms : none)} />
        </p>
      )}
      <dl>
        <div className="fact-number">
          <dt>Company number</dt>
          <dd><span className="number"><Marked pieces={markFragment(company.number, number)} /></span> <CopyButton number={company.number} /></dd>
        </div>
        <div><dt>State</dt><dd>{company.state}</dd></div>
        <div><dt>Incorporated</dt><dd><time dateTime={company.incorporated}>{formatDate(company.incorporated)}</time></dd></div>
        <div><dt>Paid-up capital</dt><dd title={formatRupees(company.capital)}>{formatCapital(company.capital)}</dd></div>
      </dl>
      <div className="card-foot">
        {twins > 0 && (
          <p className="twins">
            {twins === 1 ? 'Another company has' : `${twins} other companies have`} this exact name. Compare before you choose.
          </p>
        )}
        <label className="compare-pick">
          <input type="checkbox" checked={picked} disabled={full && !picked} onChange={() => onCompare(company)} />
          {full && !picked ? 'Compare (3 at most)' : 'Compare'}
          <span className="visually-hidden"> {company.name}, {company.state}</span>
        </label>
      </div>
    </li>
  );
}
