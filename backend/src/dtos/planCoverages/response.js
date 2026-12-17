function toPlanCoverageResponse(planCoverage) {
  return {
    plan_id: planCoverage.plan_id,
    plan_name: planCoverage.plan_name,
    coverage_id: planCoverage.coverage_id,
    coverage_name: planCoverage.coverage_name,
    sum_insured: planCoverage.sum_insured,
    limit_type: planCoverage.limit_type,
    created_at: planCoverage.created_at,
    updated_at: planCoverage.updated_at
  };
}

function toPlanCoverageListResponse(planCoverages) {
  return planCoverages.map(toPlanCoverageResponse);
}

module.exports = {
  toPlanCoverageResponse,
  toPlanCoverageListResponse
};
