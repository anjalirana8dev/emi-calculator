// Run with: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateEmi, buildYearlySchedule } = require('./emi.js');

test('EMI for 10,00,000 at 12% over 12 months', () => {
  assert.equal(Math.round(calculateEmi(1000000, 12, 12)), 88849);
});

test('EMI for 25,00,000 at 8.5% over 20 years', () => {
  assert.equal(Math.round(calculateEmi(2500000, 8.5, 240)), 21696);
});

test('a zero rate splits the loan evenly', () => {
  assert.equal(calculateEmi(120000, 0, 12), 10000);
});

test('the schedule repays the whole loan', () => {
  const rows = buildYearlySchedule(2500000, 8.5, 240);
  const principalPaid = rows.reduce((sum, row) => sum + row.principal, 0);

  assert.equal(rows.length, 20);
  assert.equal(Math.round(principalPaid), 2500000);
  assert.equal(Math.round(rows[rows.length - 1].balance), 0);
});

test('the schedule interest matches total payment minus the loan', () => {
  const rows = buildYearlySchedule(500000, 10, 36);
  const interestPaid = rows.reduce((sum, row) => sum + row.interest, 0);
  const expected = calculateEmi(500000, 10, 36) * 36 - 500000;

  assert.equal(Math.round(interestPaid), Math.round(expected));
});

test('a part year gets its own row', () => {
  assert.equal(buildYearlySchedule(100000, 9, 18).length, 2);
});

test('a zero rate schedule has no interest', () => {
  const rows = buildYearlySchedule(120000, 0, 12);
  assert.deepEqual(rows, [{ year: 1, principal: 120000, interest: 0, balance: 0 }]);
});
