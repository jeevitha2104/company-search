import { useEffect, useRef } from 'react';
import { formatCapital, formatDate } from '../lib/format.js';
import { StatusBadge } from './Status.jsx';

export const MAX_COMPARED = 3;

const ROWS = [
  { label: 'Company number', read: (c) => c.number, show: (c) => <>{c.number.slice(0, 12)}<wbr />{c.number.slice(12)}</>, className: 'number' },
  { label: 'Status', read: (c) => c.status, show: (c) => <StatusBadge status={c.status} /> },
  { label: 'State', read: (c) => c.state },
  { label: 'Incorporated', read: (c) => formatDate(c.incorporated) },
  { label: 'Paid-up capital', read: (c) => formatCapital(c.capital) },
  { label: 'Old name', read: (c) => c.oldName || 'None listed' },
];

/** The bar that collects companies while someone is choosing what to compare. */
export function CompareBar({ companies, onRemove, onClear, onOpen }) {
  if (!companies.length) return null;
  return (
    <section className="compare-bar" aria-label="Companies to compare">
      <ul>
        {companies.map((company) => (
          <li key={company.number}>
            <strong>{company.name}</strong>
            <span>{company.state}, {company.incorporated.slice(0, 4)}</span>
            <button type="button" onClick={() => onRemove(company)}>
              <span aria-hidden="true">×</span><span className="visually-hidden">Remove {company.name}, {company.state}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="compare-actions">
        <button type="button" className="button" disabled={companies.length < 2} onClick={onOpen}>
          {companies.length < 2 ? 'Pick one more to compare' : `Compare ${companies.length} companies`}
        </button>
        <button type="button" className="link-button" onClick={onClear}>Clear</button>
      </div>
    </section>
  );
}

export function CompareDialog({ companies, onClose }) {
  const dialogRef = useRef(null);
  useEffect(() => { dialogRef.current.showModal(); }, []);
  return (
    <dialog
      ref={dialogRef}
      className="compare-dialog"
      aria-labelledby="compare-title"
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
    >
      <div className="compare-body">
        <div className="compare-head">
          <h2 id="compare-title">Compare companies</h2>
          <button type="button" className="button" onClick={() => dialogRef.current.close()}>Close</button>
        </div>
        <p>Highlighted rows are where they differ.</p>
        <div className="compare-scroll" tabIndex={0} role="region" aria-labelledby="compare-title">
          {/* Phones lay the rows out as a grid, so the table roles are stated to keep them for screen readers. */}
          <table role="table" style={{ '--companies': companies.length }}>
            <thead role="rowgroup">
              <tr role="row"><td role="cell" />{companies.map((company) => <th key={company.number} role="columnheader" scope="col">{company.name}</th>)}</tr>
            </thead>
            <tbody role="rowgroup">
              {ROWS.map(({ label, read, show = read, className }) => {
                const differs = new Set(companies.map(read)).size > 1;
                return (
                  <tr key={label} role="row" className={differs ? 'differs' : undefined}>
                    <th role="rowheader" scope="row">{label}<span className="visually-hidden">{differs ? ' (different)' : ' (same)'}</span></th>
                    {companies.map((company) => <td key={company.number} role="cell" className={className}>{show(company)}</td>)}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </dialog>
  );
}
