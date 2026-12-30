// Searches offered on the first screen. A test checks that each one finds its company.
export const EXAMPLES = [
  { kind: 'misspelt name', query: 'vasundara chemicals', number: 'U83597KA1990PTC155485' },
  { kind: 'old name', query: 'Everline Foods', number: 'U91543WB1991PTC100411' },
  { kind: 'last 6 digits', query: '100137', number: 'U26441RJ1988PLC100137' },
];

export const SAMPLE_LIST = [
  'Quillon Agro India Pvt Ltd', 'U26441RJ1988PLC100137', 'Aarohan Agro Limited',
  'vasundara chemicals', 'Everline Foods Pvt Ltd', 'Sunrise Exports',
].join('\n');
