const MAX_NAME_LENGTH = 50;
const MAX_CATEGORY_ID = 2147483647;

function validateCategoryRequest(req, res, next) {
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

  req.validatedCategory = { name };
  next();
}

function validateCategoryId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1 || id > MAX_CATEGORY_ID) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  req.validatedCategoryId = id;
  next();
}

module.exports = { validateCategoryRequest, validateCategoryId };
