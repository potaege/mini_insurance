const { pool } = require('../config/database');

const SELECT_COLUMNS = `
  id,
  purchaser_first_name,
  purchaser_last_name,
  purchaser_email,
  purchaser_phone,
  shipping_address,
  total,
  status,
  created_at,
  updated_at
`;

async function findById(id, executor = pool, lock = false) {
  const [rows] = await executor.execute(
    `SELECT ${SELECT_COLUMNS} FROM orders WHERE id = ?${lock ? ' FOR UPDATE' : ''}`,
    [id]
  );

  return rows[0] || null;
}

async function create(order, connection) {
  const [result] = await connection.execute(
    `INSERT INTO orders (
       purchaser_first_name,
       purchaser_last_name,
       purchaser_email,
       purchaser_phone,
       shipping_address,
       total,
       status
     ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      order.purchaser_first_name,
      order.purchaser_last_name,
      order.purchaser_email,
      order.purchaser_phone,
      order.shipping_address,
      order.total,
      order.status
    ]
  );
  const createdOrder = await findById(result.insertId, connection);

  if (!createdOrder) {
    throw new Error('Created order could not be retrieved');
  }

  return createdOrder;
}

async function updateTotalFromOrderPlans(id, connection) {
  const [rows] = await connection.execute(
    `SELECT COALESCE(SUM(total), 0) AS total
     FROM order_plans
     WHERE order_id = ?`,
    [id]
  );
  const total = rows[0].total;

  await connection.execute(
    'UPDATE orders SET total = ? WHERE id = ?',
    [total, id]
  );

  const order = await findById(id, connection);

  if (!order) {
    throw new Error('Updated order could not be retrieved');
  }

  return order;
}

async function updateStatus(id, status, connection) {
  await connection.execute(
    'UPDATE orders SET status = ? WHERE id = ?',
    [status, id]
  );

  return findById(id, connection);
}

module.exports = {
  findById,
  create,
  updateTotalFromOrderPlans,
  updateStatus
};
