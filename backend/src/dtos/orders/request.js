const ORDER_STATUSES = [
  'OFFERED',
  'PENDING_PAYMENT',
  'PAID',
  'CANCELLED'
];

function isNonEmptyString(value, maxLength) {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.trim().length <= maxLength
  );
}

function isValidBirthday(value) {
  if (typeof value !== 'string') {
    return false;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return false;
  }

  const [, yearValue, monthValue, dayValue] = match;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    year >= 1000 &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isValidInsured(insured) {
  return Boolean(
    insured &&
    typeof insured === 'object' &&
    !Array.isArray(insured) &&
    isNonEmptyString(insured.first_name, 100) &&
    isNonEmptyString(insured.last_name, 100) &&
    isValidBirthday(insured.birthday) &&
    typeof insured.national_id === 'string' &&
    /^\d{13}$/.test(insured.national_id)
  );
}

function isValidOrderPlan(orderPlan) {
  return Boolean(
    orderPlan &&
    typeof orderPlan === 'object' &&
    !Array.isArray(orderPlan) &&
    Number.isSafeInteger(orderPlan.plan_id) &&
    orderPlan.plan_id > 0 &&
    orderPlan.plan_id <= 2147483647 &&
    isNonEmptyString(orderPlan.plan_name, 100) &&
    Array.isArray(orderPlan.insureds) &&
    orderPlan.insureds.length > 0 &&
    orderPlan.insureds.every(isValidInsured)
  );
}

function validateCreateOrderRequest(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    res.status(400).json({ error: 'Request body must be an object' });
    return;
  }

  if (!isNonEmptyString(body.purchaser_first_name, 100)) {
    res.status(400).json({
      error: 'purchaser_first_name must be a non-empty string up to 100 characters'
    });
    return;
  }

  if (!isNonEmptyString(body.purchaser_last_name, 100)) {
    res.status(400).json({
      error: 'purchaser_last_name must be a non-empty string up to 100 characters'
    });
    return;
  }

  if (
    !isNonEmptyString(body.purchaser_email, 255) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.purchaser_email.trim())
  ) {
    res.status(400).json({
      error: 'purchaser_email must be a valid email up to 255 characters'
    });
    return;
  }

  if (
    typeof body.purchaser_phone !== 'string' ||
    body.purchaser_phone.length > 10 ||
    !/^\+?[0-9]{9,15}$/.test(body.purchaser_phone)
  ) {
    res.status(400).json({
      error: 'purchaser_phone must match the phone format and be at most 10 characters'
    });
    return;
  }

  if (
    typeof body.shipping_address !== 'string' ||
    !body.shipping_address.trim() ||
    Buffer.byteLength(body.shipping_address.trim(), 'utf8') > 65535
  ) {
    res.status(400).json({
      error: 'shipping_address must be a non-empty address that fits in a TEXT column'
    });
    return;
  }

  const status = body.status === undefined ? 'OFFERED' : body.status;
  if (!ORDER_STATUSES.includes(status)) {
    res.status(400).json({
      error: `status must be one of: ${ORDER_STATUSES.join(', ')}`
    });
    return;
  }

  if (
    !Array.isArray(body.order_plans) ||
    body.order_plans.length === 0 ||
    !body.order_plans.every(isValidOrderPlan)
  ) {
    res.status(400).json({
      error: 'order_plans must contain valid plan details and a non-empty insureds array'
    });
    return;
  }

  req.validatedOrder = {
    purchaser_first_name: body.purchaser_first_name.trim(),
    purchaser_last_name: body.purchaser_last_name.trim(),
    purchaser_email: body.purchaser_email.trim(),
    purchaser_phone: body.purchaser_phone,
    shipping_address: body.shipping_address.trim(),
    status,
    order_plans: body.order_plans.map((orderPlan) => ({
      plan_id: orderPlan.plan_id,
      plan_name: orderPlan.plan_name.trim(),
      insureds: orderPlan.insureds.map((insured) => ({
        first_name: insured.first_name.trim(),
        last_name: insured.last_name.trim(),
        birthday: insured.birthday,
        national_id: insured.national_id
      }))
    }))
  };
  next();
}

function validateOrderId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  req.validatedOrderId = id;
  next();
}

module.exports = { validateCreateOrderRequest, validateOrderId };
