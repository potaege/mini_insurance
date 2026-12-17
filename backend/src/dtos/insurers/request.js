const MAX_NAME_LENGTH = 100;
const MAX_INSURER_ID = 2147483647;

function validateInsurerRequest(req, res, next) {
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

  req.validatedInsurer = { name };
  next();
}

function validateInsurerId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1 || id > MAX_INSURER_ID) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  req.validatedInsurerId = id;
  next();
}

module.exports = { validateInsurerRequest, validateInsurerId };
