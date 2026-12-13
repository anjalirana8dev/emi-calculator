// EMI math. These functions do not touch the page, so Node can test them.

// Monthly payment from the amortisation formula:
//   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
// P is the loan amount, r is the monthly rate and n is the number of months.
// At a rate of zero the formula divides by zero, so the loan is split evenly.
function calculateEmi(principal, annualRatePercent, months) {
  const monthlyRate = annualRatePercent / 12 / 100;
  if (monthlyRate === 0) return principal / months;

  const growth = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * growth) / (growth - 1);
}

// Walks the loan month by month and returns one row per year:
// { year, principal, interest, balance }.
function buildYearlySchedule(principal, annualRatePercent, months) {
  const emi = calculateEmi(principal, annualRatePercent, months);
  const monthlyRate = annualRatePercent / 12 / 100;
  const rows = [];
  let balance = principal;

  for (let month = 1; month <= months; month++) {
    const interest = balance * monthlyRate;
    // Rounding errors can leave the last payment slightly above the balance.
    const principalPaid = Math.min(emi - interest, balance);
    balance = Math.max(balance - principalPaid, 0);

    if (month % 12 === 1) {
      rows.push({ year: rows.length + 1, principal: 0, interest: 0, balance: 0 });
    }
    const row = rows[rows.length - 1];
    row.principal += principalPaid;
    row.interest += interest;
    row.balance = balance;
  }

  return rows;
}

// The page loads this file with a plain <script> tag, where "module" does not exist.
// Node defines "module", so the tests can require these functions.
if (typeof module !== 'undefined') {
  module.exports = { calculateEmi, buildYearlySchedule };
}
