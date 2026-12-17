function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error.code === 'CATEGORY_NAME_CONFLICT') {
    res.status(409).json({ error: error.message });
    return;
  }

  if (error.code === 'COVERAGE_NAME_CONFLICT') {
    res.status(409).json({ error: error.message });
    return;
  }

  if (error.code === 'PLAN_COVERAGE_CONFLICT') {
    res.status(409).json({ error: error.message });
    return;
  }

  if (
    error.code === 'PREMIUM_RATE_NOT_FOUND' ||
    error.code === 'INVALID_INSURED_BIRTHDAY'
  ) {
    res.status(400).json({ error: error.message });
    return;
  }

  if (error.code === 'PREMIUM_RATE_AMBIGUOUS') {
    res.status(409).json({ error: error.message });
    return;
  }

  if (error.code === 'ORDER_TOTAL_OUT_OF_RANGE') {
    res.status(400).json({ error: error.message });
    return;
  }

  if (error.code === 'ORDER_STATUS_CONFLICT') {
    res.status(409).json({ error: error.message });
    return;
  }

  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    res.status(400).json({
      error: 'A referenced record does not exist'
    });
    return;
  }

  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    res.status(409).json({
      error: 'Cannot delete a record referenced by another record'
    });
    return;
  }

  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;
