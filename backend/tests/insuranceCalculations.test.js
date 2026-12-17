const assert = require('node:assert/strict');
const { test } = require('node:test');
const {
  calculateAge,
  calculatePremiumTotal,
  selectPremiumRate,
  toCents,
  toDecimal
} = require('../src/utils/insuranceCalculations');

test('calculates age before the insured birthday in the current year', () => {
  const asOfDate = new Date('2026-12-17T00:00:00Z');

  assert.equal(calculateAge('2000-12-18', asOfDate), 25);
});

test('calculates age on the insured birthday', () => {
  const asOfDate = new Date('2026-12-17T00:00:00Z');

  assert.equal(calculateAge('2000-12-17', asOfDate), 26);
});

test('calculates leap-day birthdays correctly', () => {
  const asOfDate = new Date('2025-02-28T00:00:00Z');

  assert.equal(calculateAge('2004-02-29', asOfDate), 20);
});

test('returns negative age for a future birthday', () => {
  const asOfDate = new Date('2026-01-01T00:00:00Z');

  assert.equal(calculateAge('2027-01-01', asOfDate), -1);
});

test('converts decimal premium amounts to cents without rounding loss', () => {
  assert.equal(toCents('600'), 60000n);
  assert.equal(toCents('600.5'), 60050n);
  assert.equal(toCents('600.50'), 60050n);
});

test('rejects invalid decimal premium amounts', () => {
  assert.throws(
    () => toCents('600.505'),
    /invalid premium amount/
  );
});

test('sums insured premiums as integer cents', () => {
  assert.equal(
    calculatePremiumTotal(['600.50', '900', '1400.25']),
    290075n
  );
  assert.equal(toDecimal(calculatePremiumTotal(['600.50', '900'])), '1500.50');
});

test('selects one premium rate for the insured age', () => {
  const rate = selectPremiumRate(
    [{ premium: '1400.00', min_age: 31, max_age: 45 }],
    2,
    35
  );

  assert.equal(rate.premium, '1400.00');
});

test('rejects missing premium rate', () => {
  assert.throws(
    () => selectPremiumRate([], 2, 46),
    (error) =>
      error.code === 'PREMIUM_RATE_NOT_FOUND' &&
      /No premium rate found/.test(error.message)
  );
});

test('rejects ambiguous premium rate', () => {
  assert.throws(
    () => selectPremiumRate(
      [
        { premium: '600.00', min_age: 0, max_age: 30 },
        { premium: '900.00', min_age: 16, max_age: 45 }
      ],
      2,
      20
    ),
    (error) =>
      error.code === 'PREMIUM_RATE_AMBIGUOUS' &&
      /Multiple premium rates match/.test(error.message)
  );
});

test('rejects future birthdays when selecting a premium rate', () => {
  assert.throws(
    () => selectPremiumRate([{ premium: '600.00' }], 2, -1),
    (error) =>
      error.code === 'INVALID_INSURED_BIRTHDAY' &&
      /birthday cannot be in the future/.test(error.message)
  );
});
