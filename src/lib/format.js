// Values as people in India read them.

const decimal = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const formatRupees = (amount) => rupees.format(amount);

/** 14200000 → "₹1.42 crore" */
export function formatCapital(amount) {
  if (amount >= 1e7) return `₹${decimal.format(amount / 1e7)} crore`;
  if (amount >= 1e5) return `₹${decimal.format(amount / 1e5)} lakh`;
  return formatRupees(amount);
}

export function formatDate(iso) {
  const parsed = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? iso : date.format(parsed);
}

export const plural = (count, one, many = `${one}s`) => `${count.toLocaleString('en-IN')} ${count === 1 ? one : many}`;

export const shorten = (text, max = 48) => (text.length > max ? `${text.slice(0, max).trimEnd()}…` : text);
