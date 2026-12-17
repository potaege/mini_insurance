const MAX_ID = 2147483647;

function isValidId(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= MAX_ID;
}

function validatePathId(value) {
  if (!/^\d+$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return isValidId(id) ? id : null;
}

function validatePlanCoverageIds(req, res, next) {
  const planId = validatePathId(req.params.planId);
  const coverageId = validatePathId(req.params.coverageId);

  if (planId === null || coverageId === null) {
    res.status(400).json({ error: 'planId and coverageId must be positive integers' });
    return;
  }

  req.validatedPlanCoverageIds = {
    plan_id: planId,
    coverage_id: coverageId
  };
  next();
}

function validatePlanCoverageValues(body, res) {
  if (!body || body.sum_insured === undefined) {
    res.status(400).json({ error: 'sum_insured is required' });
    return null;
  }

  if (typeof body.sum_insured !== 'number' || !Number.isFinite(body.sum_insured) || body.sum_insured <= 0) {
    res.status(400).json({ error: 'sum_insured must be a positive number' });
    return null;
  }

  const amountMatch = /^(\d+)(?:\.(\d+))?$/.exec(String(body.sum_insured));

  if (!amountMatch || amountMatch[1].length > 10 || (amountMatch[2] || '').length > 2) {
    res.status(400).json({
      error: 'sum_insured must have at most 10 integer digits and 2 decimal places'
    });
    return null;
  }

  if (body.limit_type === undefined) {
    res.status(400).json({ error: 'limit_type is required; use null if not set' });
    return null;
  }

  const limitType = body.limit_type;

  if (
    limitType !== null &&
    limitType !== 'PER_TIME' &&
    limitType !== 'PER_DAY'
  ) {
    res.status(400).json({
      error: 'limit_type must be PER_TIME, PER_DAY, or null'
    });
    return null;
  }

  return { sum_insured: body.sum_insured, limit_type: limitType };
}

function validateCreatePlanCoverageRequest(req, res, next) {
  const body = req.body;

  if (!body || !isValidId(body.plan_id)) {
    res.status(400).json({ error: 'plan_id must be a positive integer' });
    return;
  }

  if (!isValidId(body.coverage_id)) {
    res.status(400).json({ error: 'coverage_id must be a positive integer' });
    return;
  }

  const values = validatePlanCoverageValues(body, res);

  if (!values) {
    return;
  }

  req.validatedPlanCoverage = {
    plan_id: body.plan_id,
    coverage_id: body.coverage_id,
    ...values
  };
  next();
}

function validateUpdatePlanCoverageRequest(req, res, next) {
  const values = validatePlanCoverageValues(req.body, res);

  if (!values) {
    return;
  }

  req.validatedPlanCoverage = values;
  next();
}

module.exports = {
  validatePlanCoverageIds,
  validateCreatePlanCoverageRequest,
  validateUpdatePlanCoverageRequest
};
