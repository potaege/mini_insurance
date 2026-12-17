const MAX_ID = 2147483647;

function isValidInteger(value, minimum) {
  return Number.isSafeInteger(value) && value >= minimum && value <= MAX_ID;
}

function isValidPremium(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return false;
  }

  const match = /^(\d+)(?:\.(\d+))?$/.exec(String(value));

  return Boolean(
    match &&
    match[1].length <= 10 &&
    (match[2] || '').length <= 2
  );
}

function validatePremiumRateRequest(req, res, next) {
  const body = req.body;

  if (!body || !isValidInteger(body.plan_id, 1)) {
    res.status(400).json({ error: 'plan_id must be a positive integer' });
    return;
  }

  if (!isValidInteger(body.min_age, 0)) {
    res.status(400).json({ error: 'min_age must be a non-negative integer' });
    return;
  }

  if (!isValidInteger(body.max_age, body.min_age)) {
    res.status(400).json({ error: 'max_age must be an integer greater than or equal to min_age' });
    return;
  }

  if (!isValidPremium(body.premium)) {
    res.status(400).json({
      error: 'premium must be positive with at most 10 integer digits and 2 decimal places'
    });
    return;
  }

  req.validatedPremiumRate = {
    plan_id: body.plan_id,
    min_age: body.min_age,
    max_age: body.max_age,
    premium: body.premium
  };
  next();
}

function validatePremiumRateId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  const id = Number(req.params.id);

  if (!isValidInteger(id, 1)) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  req.validatedPremiumRateId = id;
  next();
}

module.exports = { validatePremiumRateRequest, validatePremiumRateId };
