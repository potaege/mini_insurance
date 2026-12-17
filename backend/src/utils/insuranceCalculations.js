const MAX_TOTAL_CENTS = 999999999999n;

function calculateAge(birthday, asOfDate) {
  const [birthYear, birthMonth, birthDay] = birthday
    .split('-')
    .map(Number);
  let age = asOfDate.getUTCFullYear() - birthYear;

  if (
    asOfDate.getUTCMonth() + 1 < birthMonth ||
    (asOfDate.getUTCMonth() + 1 === birthMonth &&
      asOfDate.getUTCDate() < birthDay)
  ) {
    age -= 1;
  }

  return age;
}

function toCents(amount) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(amount));

  if (!match) {
    throw new Error('Premium rate contains an invalid premium amount');
  }

  return BigInt(match[1]) * 100n + BigInt((match[2] || '').padEnd(2, '0'));
}

function toDecimal(cents) {
  if (cents <= 0n || cents > MAX_TOTAL_CENTS) {
    const error = new Error('Calculated total exceeds the supported order amount');
    error.code = 'ORDER_TOTAL_OUT_OF_RANGE';
    throw error;
  }

  return `${cents / 100n}.${String(cents % 100n).padStart(2, '0')}`;
}

function calculatePremiumTotal(premiumAmounts) {
  return premiumAmounts.reduce(
    (total, premium) => total + toCents(premium),
    0n
  );
}

function selectPremiumRate(rates, planId, age) {
  if (age < 0) {
    const error = new Error('Insured birthday cannot be in the future');
    error.code = 'INVALID_INSURED_BIRTHDAY';
    throw error;
  }

  if (rates.length === 0) {
    const error = new Error(
      `No premium rate found for plan ${planId} at age ${age}`
    );
    error.code = 'PREMIUM_RATE_NOT_FOUND';
    throw error;
  }

  if (rates.length > 1) {
    const error = new Error(
      `Multiple premium rates match plan ${planId} at age ${age}`
    );
    error.code = 'PREMIUM_RATE_AMBIGUOUS';
    throw error;
  }

  return rates[0];
}

module.exports = {
  calculateAge,
  calculatePremiumTotal,
  selectPremiumRate,
  toCents,
  toDecimal
};
