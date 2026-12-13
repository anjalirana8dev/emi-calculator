// Page behaviour. calculateEmi and buildYearlySchedule come from emi.js.

const MAX_MONTHS = 480;
const EMPTY = '—'; // A long dash, shown in place of a number while an input is invalid.

const form = document.getElementById('emi-form');
const amountInput = document.getElementById('amount');
const rateInput = document.getElementById('rate');
const tenureInput = document.getElementById('tenure');
const tenureRange = document.getElementById('tenure-range');

let tenureUnit = 'years';

function formatRupees(value) {
  return '₹' + Math.round(value).toLocaleString('en-IN');
}

// Returns an error message, or an empty string when the value is valid.
function validateNumber(rawValue, name, { allowZero }) {
  if (rawValue.trim() === '') return `Enter the ${name}.`;
  const value = Number(rawValue);
  if (value < 0) return `The ${name} cannot be negative.`;
  if (value === 0 && !allowZero) return `The ${name} must be more than zero.`;
  return '';
}

function validateTenure(rawValue) {
  const message = validateNumber(rawValue, 'loan tenure', { allowZero: false });
  if (message) return message;

  const value = Number(rawValue);
  if (!Number.isInteger(value)) return `Enter a whole number of ${tenureUnit}.`;
  const months = tenureUnit === 'years' ? value * 12 : value;
  if (months > MAX_MONTHS) return 'The loan tenure cannot be more than 40 years.';
  return '';
}

// Shows the message under the input, or hides the error when the message is empty.
function showError(input, message) {
  const errorElement = document.getElementById(input.id + '-error');
  errorElement.textContent = message;
  errorElement.hidden = message === '';
  input.setAttribute('aria-invalid', message === '' ? 'false' : 'true');
}

function renderEmpty() {
  for (const id of ['emi', 'principal', 'interest', 'total']) {
    document.getElementById(id).textContent = EMPTY;
  }
  document.getElementById('donut').style.setProperty('--interest-share', '0%');
  document.getElementById('schedule-body').innerHTML =
    '<tr><td colspan="4" class="empty-row">Fix the inputs above to see the table.</td></tr>';
}

function renderResult(principal, rate, months) {
  const emi = calculateEmi(principal, rate, months);
  const total = emi * months;
  const interest = total - principal;

  document.getElementById('emi').textContent = formatRupees(emi);
  document.getElementById('principal').textContent = formatRupees(principal);
  document.getElementById('interest').textContent = formatRupees(interest);
  document.getElementById('total').textContent = formatRupees(total);

  const interestShare = (interest / total) * 100;
  document.getElementById('donut').style.setProperty('--interest-share', interestShare + '%');

  document.getElementById('schedule-body').innerHTML = buildYearlySchedule(principal, rate, months)
    .map(
      (row) => `
        <tr>
          <td>${row.year}</td>
          <td>${formatRupees(row.principal)}</td>
          <td>${formatRupees(row.interest)}</td>
          <td>${formatRupees(row.balance)}</td>
        </tr>`
    )
    .join('');
}

// The one function that runs after every change.
// It reads the inputs, validates them, recomputes and re-renders.
function update() {
  const amountError = validateNumber(amountInput.value, 'loan amount', { allowZero: false });
  const rateError = validateNumber(rateInput.value, 'interest rate', { allowZero: true });
  const tenureError = validateTenure(tenureInput.value);

  showError(amountInput, amountError);
  showError(rateInput, rateError);
  showError(tenureInput, tenureError);

  if (amountError || rateError || tenureError) {
    renderEmpty();
    return;
  }

  const tenure = Number(tenureInput.value);
  const months = tenureUnit === 'years' ? tenure * 12 : tenure;
  renderResult(Number(amountInput.value), Number(rateInput.value), months);
}

// Each number input has a slider with the id "<input id>-range".
// A change to one is copied to the other.
function syncPair(changed) {
  if (changed.type === 'range') {
    document.getElementById(changed.dataset.for).value = changed.value;
  }
  if (changed.type === 'number' && changed.value !== '') {
    document.getElementById(changed.id + '-range').value = changed.value;
  }
}

// Converts the tenure between years and months and resets the slider limits.
function switchTenureUnit(newUnit) {
  const value = Number(tenureInput.value);
  if (tenureInput.value !== '' && value > 0) {
    tenureInput.value = newUnit === 'months' ? value * 12 : Math.max(Math.round(value / 12), 1);
  }

  tenureUnit = newUnit;
  tenureRange.max = newUnit === 'months' ? 360 : 30;
  tenureRange.value = tenureInput.value;
  document.getElementById('tenure-min').textContent = newUnit === 'months' ? '1 month' : '1 year';
  document.getElementById('tenure-max').textContent = newUnit === 'months' ? '360 months' : '30 years';
}

// One listener on the form catches typing, slider moves and the unit switch.
form.addEventListener('input', (event) => {
  if (event.target.name === 'unit') {
    switchTenureUnit(event.target.value);
  } else {
    syncPair(event.target);
  }
  update();
});

form.addEventListener('submit', (event) => event.preventDefault());

update();
