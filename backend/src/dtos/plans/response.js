function toPlanResponse(plan) {
  return {
    id: plan.id,
    name: plan.name,
    insurer_id: plan.insurer_id,
    insurer_name: plan.insurer_name,
    category_id: plan.category_id,
    category_name: plan.category_name,
    created_at: plan.created_at,
    updated_at: plan.updated_at
  };
}

function toPlanListResponse(plans) {
  return plans.map(toPlanResponse);
}

function toPlanDetailResponse(plan, planCoverages, premiumRates) {
  const minAge = premiumRates.length
    ? Math.min(...premiumRates.map(({ min_age }) => min_age))
    : null;
  const maxAge = premiumRates.length
    ? Math.max(...premiumRates.map(({ max_age }) => max_age))
    : null;
  const startingRate = premiumRates
    .filter(({ min_age }) => min_age === minAge)
    .reduce(
      (lowestIdRate, rate) =>
        !lowestIdRate || rate.id < lowestIdRate.id ? rate : lowestIdRate,
      null
    );

  return {
    ...toPlanResponse(plan),
    coverages: planCoverages.map((planCoverage) => ({
      coverage_id: planCoverage.coverage_id,
      coverage_name: planCoverage.coverage_name,
      sum_insured: planCoverage.sum_insured,
      limit_type: planCoverage.limit_type
    })),
    min_age: minAge,
    max_age: maxAge,
    starting_price: startingRate ? startingRate.premium : null
  };
}

function toPlanDetailListResponse(plans, planCoverages, premiumRates) {
  const coveragesByPlanId = new Map();
  const premiumRatesByPlanId = new Map();

  for (const planCoverage of planCoverages) {
    const coverages = coveragesByPlanId.get(planCoverage.plan_id) || [];
    coverages.push(planCoverage);
    coveragesByPlanId.set(planCoverage.plan_id, coverages);
  }

  for (const premiumRate of premiumRates) {
    const rates = premiumRatesByPlanId.get(premiumRate.plan_id) || [];
    rates.push(premiumRate);
    premiumRatesByPlanId.set(premiumRate.plan_id, rates);
  }

  return plans.map((plan) =>
    toPlanDetailResponse(
      plan,
      coveragesByPlanId.get(plan.id) || [],
      premiumRatesByPlanId.get(plan.id) || []
    )
  );
}

module.exports = {
  toPlanResponse,
  toPlanListResponse,
  toPlanDetailResponse,
  toPlanDetailListResponse
};
