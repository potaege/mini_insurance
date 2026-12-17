const { pool } = require('../config/database');

const SELECT_COLUMNS = `
  premium_rates.id,
  premium_rates.plan_id,
  plans.name AS plan_name,
  premium_rates.min_age,
  premium_rates.max_age,
  premium_rates.premium,
  premium_rates.created_at,
  premium_rates.updated_at
`;
const FROM_JOINS = `
  FROM premium_rates
  INNER JOIN plans ON plans.id = premium_rates.plan_id
`;

async function findAll() {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_COLUMNS} ${FROM_JOINS}
     ORDER BY premium_rates.id`
  );

  return rows;
}

async function findByPlanId(planId, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT ${SELECT_COLUMNS} ${FROM_JOINS}
     WHERE premium_rates.plan_id = ?
     ORDER BY premium_rates.min_age, premium_rates.id`,
    [planId]
  );

  return rows;
}

async function findByPlanAndAge(planId, age, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT ${SELECT_COLUMNS} ${FROM_JOINS}
     WHERE premium_rates.plan_id = ?
       AND premium_rates.min_age <= ?
       AND premium_rates.max_age >= ?
     ORDER BY premium_rates.min_age, premium_rates.id`,
    [planId, age, age]
  );

  return rows;
}

async function findById(id, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT ${SELECT_COLUMNS} ${FROM_JOINS}
     WHERE premium_rates.id = ?`,
    [id]
  );

  return rows[0] || null;
}

async function create({ plan_id, min_age, max_age, premium }, connection) {
  const [result] = await connection.execute(
    `INSERT INTO premium_rates (plan_id, min_age, max_age, premium)
     VALUES (?, ?, ?, ?)`,
    [plan_id, min_age, max_age, premium]
  );
  const premiumRate = await findById(result.insertId, connection);

  if (!premiumRate) {
    throw new Error('Created premium rate could not be retrieved');
  }

  return premiumRate;
}

async function updateById(id, { plan_id, min_age, max_age, premium }, connection) {
  await connection.execute(
    `UPDATE premium_rates
     SET plan_id = ?, min_age = ?, max_age = ?, premium = ?
     WHERE id = ?`,
    [plan_id, min_age, max_age, premium, id]
  );

  return findById(id, connection);
}

async function deleteById(id, connection) {
  const [result] = await connection.execute(
    'DELETE FROM premium_rates WHERE id = ?',
    [id]
  );

  return result.affectedRows > 0;
}

module.exports = {
  findAll,
  findByPlanId,
  findByPlanAndAge,
  findById,
  create,
  updateById,
  deleteById
};
