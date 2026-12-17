const MAX_NAME_LENGTH = 100;
const MAX_PLAN_ID = 2147483647;

function isValidId(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= MAX_PLAN_ID;
}

function validatePlanRequest(req, res, next) {
  const body = req.body;

  if (!body || body.name === undefined) {
    res.status(400).json({ error: 'name is required' });
    return;
  }

  if (typeof body.name !== 'string') {
    res.status(400).json({ error: 'name must be a string' });
    return;
  }

  const name = body.name.trim();

  if (!name) {
    res.status(400).json({ error: 'name is required' });
    return;
  }

  if ([...name].length > MAX_NAME_LENGTH) {
    res.status(400).json({
      error: `name must be ${MAX_NAME_LENGTH} characters or fewer`
    });
    return;
  }

  if (!isValidId(body.insurer_id)) {
    res.status(400).json({ error: 'insurer_id must be a positive integer' });
    return;
  }

  if (!isValidId(body.category_id)) {
    res.status(400).json({ error: 'category_id must be a positive integer' });
    return;
  }

  req.validatedPlan = {
    name,
    insurer_id: body.insurer_id,
    category_id: body.category_id
  };
  next();
}

function validatePlanId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  const id = Number(req.params.id);

  if (!isValidId(id)) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  req.validatedPlanId = id;
  next();
}

module.exports = { validatePlanRequest, validatePlanId };
