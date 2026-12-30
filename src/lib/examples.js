// Real searches shown in the hero. A test checks that each one finds its company.
export const EXAMPLES = [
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
