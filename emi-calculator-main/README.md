# emi-calculator

A loan EMI calculator in plain HTML, CSS and JavaScript. It has no dependencies and no build step.

Enter a loan amount, a yearly interest rate and a tenure. The page shows the monthly EMI, the total interest, the total payment and a year by year repayment table. Every number updates as you type or drag a slider.

## Run

Open `index.html` in a browser.

## Test

The EMI math has unit tests that run in Node 18 or newer:

```bash
node --test
```

## Files

- `index.html` has the markup.
- `styles.css` has the styles. The layout is mobile first and uses Grid and Flexbox, rem units and CSS custom properties.
- `emi.js` has the math: `calculateEmi` and `buildYearlySchedule`.
- `app.js` has the page behaviour.
- `emi.test.js` has the tests for `emi.js`.

## How it works

One `update()` function in `app.js` runs after every change. It reads the three inputs, validates them, recomputes and re-renders. One `input` listener on the form calls it, so typing, slider moves and the years and months switch all go through the same path.

The EMI comes from the amortisation formula:

```
EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
```

`P` is the loan amount, `r` is the monthly interest rate and `n` is the number of months. At a rate of zero the formula divides by zero, so `calculateEmi` returns `P / n` for that case.

Amounts are formatted with `toLocaleString('en-IN')`, which groups digits the Indian way: `25,00,000`.

## Validation

Each input has an error message under it that stays hidden until the value is invalid.

| Input | Invalid when |
| --- | --- |
| Loan amount | empty, zero or negative |
| Interest rate | empty or negative. Zero is allowed. |
| Loan tenure | empty, zero, negative, not a whole number, or more than 40 years |

While any input is invalid, the results show a dash in place of each number.
