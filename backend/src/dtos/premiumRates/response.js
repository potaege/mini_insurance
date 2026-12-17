function toPremiumRateResponse(premiumRate) {
  return {
    id: premiumRate.id,
    plan_id: premiumRate.plan_id,
    plan_name: premiumRate.plan_name,
    min_age: premiumRate.min_age,
    max_age: premiumRate.max_age,
    premium: premiumRate.premium,
    created_at: premiumRate.created_at,
    updated_at: premiumRate.updated_at
  };
}

function toPremiumRateListResponse(premiumRates) {
  return premiumRates.map(toPremiumRateResponse);
}

module.exports = { toPremiumRateResponse, toPremiumRateListResponse };
