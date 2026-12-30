// The company list: reading it, checking it, and writing it back out as CSV.

export const COLUMNS = [
  'company_number', 'name', 'old_name', 'state', 'incorporated', 'status', 'paid_up_capital_inr',
];

/** Parse CSV text into rows of cells. Handles quotes, commas and line breaks inside quotes. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (source[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ',') { row.push(cell); cell = ''; }
    else if (char === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (char !== '\r') cell += char;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((cells) => cells.some(Boolean));
}

/** Turn CSV text into company objects. Throws if the file is not the list we expect. */
export function readCompanies(text) {
  const [header = [], ...rows] = parseCsv(text);
  const missing = COLUMNS.filter((column) => !header.includes(column));
  if (missing.length) throw new Error(`Company list is missing columns: ${missing.join(', ')}`);
  if (!rows.length) throw new Error('Company list is empty');

  const companies = rows.map((cells) => {
    const get = (column) => (cells[header.indexOf(column)] ?? '').trim();
    return {
      number: get('company_number'),
      name: get('name'),
      oldName: get('old_name'),
      state: get('state'),
      incorporated: get('incorporated'),
      status: get('status'),
      capital: Number(get('paid_up_capital_inr')),
    };
  });

  const nameCounts = new Map();
  for (const { name } of companies) nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
  for (const company of companies) company.sameNameCount = nameCounts.get(company.name);
  return companies;
}

/** Rows of text to CSV. A leading = + - or @ is defused so spreadsheets don't run it as a formula. */
export function csvText(rows) {
  const cell = (value) => {
    const safe = /^[=+\-@\t]/.test(value) ? `'${value}` : value;
    return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  return `${rows.map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`;
}

/** Write companies in the same columns as the source file. */
export function toCsv(companies) {
  return csvText([
    COLUMNS, ...companies.map((c) => [c.number, c.name, c.oldName, c.state, c.incorporated, c.status, String(c.capital)]),
  ]);
}
