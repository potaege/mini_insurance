const ORDER_PLAN_COLUMNS = `
  id,
  order_id,
  plan_id,
  plan_name,
  total,
  created_at,
  updated_at
`;

async function findById(id, executor) {
  const [rows] = await executor.execute(
    `SELECT ${ORDER_PLAN_COLUMNS} FROM order_plans WHERE id = ?`,
    [id]
  );

  return rows[0] || null;
}

async function create(orderId, orderPlan, connection) {
  const [result] = await connection.execute(
    `INSERT INTO order_plans (order_id, plan_id, plan_name, total)
     VALUES (?, ?, ?, ?)`,
    [orderId, orderPlan.plan_id, orderPlan.plan_name, orderPlan.total]
  );
  const createdOrderPlan = await findById(result.insertId, connection);

  if (!createdOrderPlan) {
    throw new Error('Created order plan could not be retrieved');
  }

  return createdOrderPlan;
}

async function updateTotalFromInsureds(id, connection) {
  const [rows] = await connection.execute(
    `SELECT COALESCE(SUM(premium), 0) AS total
     FROM order_plan_insureds
     WHERE order_plan_id = ?`,
    [id]
  );
  const total = rows[0].total;

  await connection.execute(
    'UPDATE order_plans SET total = ? WHERE id = ?',
    [total, id]
  );

  const orderPlan = await findById(id, connection);

  if (!orderPlan) {
    throw new Error('Updated order plan could not be retrieved');
  }

  return orderPlan;
}

module.exports = { create, updateTotalFromInsureds };
