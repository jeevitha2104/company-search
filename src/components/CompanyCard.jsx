import { formatCapital, formatDate, formatRupees } from '../lib/format.js';
import { markFragment, markWords } from '../lib/highlight.js';
import { CopyButton } from './CopyButton.jsx';
import { StatusBadge } from './Status.jsx';

const NONE = new Set();
const Marked = ({ pieces }) => pieces.map(({ text, hit }, i) => (hit ? <mark key={i}>{text}</mark> : text));

/** Plain text, ready to paste into a letter, agreement or form. */
const describe = (company) => [
  company.name,
  `Company number: ${company.number}`,
  company.oldName && `Old name: ${company.oldName}`,
  `State: ${company.state}`,
  `Incorporated: ${formatDate(company.incorporated)}`,
  `Status: ${company.status}`,
  `Paid-up capital: ${formatRupees(company.capital)}`,
].filter(Boolean).join('\n');

export function CompanyCard({ index, match, number, picked, full, onCompare }) {
  const { company, matchedOn } = match;
  const terms = new Set(match.terms);
  const twins = company.sameNameCount - 1;
  const about = `${company.name}, ${company.state}`;
  return (
    <li className={picked ? 'card picked' : 'card'} id={`result-${index}`} tabIndex={-1} style={{ '--i': index % 20 }}>
      <div className="card-head">
        <h3><Marked pieces={markWords(company.name, matchedOn === 'name' ? terms : NONE)} /></h3>
        <StatusBadge status={company.status} />
      </div>
      {company.oldName && (
        <p className="old-name">
          Old name: <Marked pieces={markWords(company.oldName, matchedOn === 'oldName' ? terms : NONE)} />
        </p>
      )}
      <dl>
        <div className="fact-number">
          <dt>Company number</dt>
          <dd>
            <span className="number"><Marked pieces={markFragment(company.number, number)} /></span>
            <CopyButton className="copy" text={company.number} label="Copy" about={`company number ${company.number}`} />
          </dd>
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
        <CopyButton className="link-button" text={describe(company)} label="Copy details" about={`of ${about}`} />
        <label className="compare-pick">
          <input type="checkbox" checked={picked} disabled={full && !picked} onChange={() => onCompare(company)} />
          {full && !picked ? 'Compare (3 at most)' : 'Compare'}
          <span className="visually-hidden"> {about}</span>
        </label>
      </div>
    </li>
  );
}
