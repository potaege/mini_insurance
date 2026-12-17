function maskValue(value, visibleCharacters) {
  const maskedCharacters = 'x'.repeat(
    Math.max(0, value.length - visibleCharacters)
  );

  return `${maskedCharacters}${value.slice(-visibleCharacters)}`;
}

function toOrderResponse(order) {
  return {
    id: order.id,
    purchaser_first_name: order.purchaser_first_name,
    purchaser_last_name: order.purchaser_last_name,
    purchaser_email: order.purchaser_email,
    purchaser_phone: maskValue(order.purchaser_phone, 4),
    shipping_address: order.shipping_address,
    total: order.total,
    status: order.status,
    order_plans: order.order_plans.map((orderPlan) => ({
      id: orderPlan.id,
      order_id: orderPlan.order_id,
      plan_id: orderPlan.plan_id,
      plan_name: orderPlan.plan_name,
      total: orderPlan.total,
      insureds: orderPlan.insureds.map((insured) => ({
        id: insured.id,
        order_plan_id: insured.order_plan_id,
        first_name: insured.first_name,
        last_name: insured.last_name,
        birthday: insured.birthday,
        premium: insured.premium,
        national_id: maskValue(insured.national_id, 3),
        created_at: insured.created_at,
        updated_at: insured.updated_at
      })),
      created_at: orderPlan.created_at,
      updated_at: orderPlan.updated_at
    })),
    created_at: order.created_at,
    updated_at: order.updated_at
  };
}

function toOrderStatusResponse(order) {
  return {
    id: order.id,
    status: order.status,
    updated_at: order.updated_at
  };
}

module.exports = { toOrderResponse, toOrderStatusResponse };
