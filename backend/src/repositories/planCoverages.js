const { pool } = require('../config/database');

const SELECT_COLUMNS = `
  pc.plan_id,
  plans.name AS plan_name,
  pc.coverage_id,
  coverages.name AS coverage_name,
  pc.sum_insured,
  pc.limit_type,
  pc.created_at,
  pc.updated_at
`;
const FROM_JOINS = `
  FROM plan_coverages AS pc
  INNER JOIN plans ON plans.id = pc.plan_id
  INNER JOIN coverages ON coverages.id = pc.coverage_id
`;

async function findAll() {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_COLUMNS} ${FROM_JOINS} ORDER BY pc.plan_id, pc.coverage_id`
  );

  return rows;
}

async function findByPlanId(planId, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT ${SELECT_COLUMNS} ${FROM_JOINS}
     WHERE pc.plan_id = ?
     ORDER BY pc.coverage_id`,
    [planId]
  );

  return rows;
}

async function findByIds(planId, coverageId, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT ${SELECT_COLUMNS} ${FROM_JOINS}
     WHERE pc.plan_id = ? AND pc.coverage_id = ?`,
    [planId, coverageId]
  );

  return rows[0] || null;
}

async function create(
  { plan_id, coverage_id, sum_insured, limit_type },
  connection
) {
  await connection.execute(
    `INSERT INTO plan_coverages
      (plan_id, coverage_id, sum_insured, limit_type)
     VALUES (?, ?, ?, ?)`,
    [plan_id, coverage_id, sum_insured, limit_type]
  );

  const planCoverage = await findByIds(plan_id, coverage_id, connection);

  if (!planCoverage) {
    throw new Error('Created plan coverage could not be retrieved');
  }

  return planCoverage;
}

async function updateByIds(
  planId,
  coverageId,
  { sum_insured, limit_type },
  connection
) {
  await connection.execute(
    `UPDATE plan_coverages
     SET sum_insured = ?, limit_type = ?
     WHERE plan_id = ? AND coverage_id = ?`,
    [sum_insured, limit_type, planId, coverageId]
  );

  return findByIds(planId, coverageId, connection);
}

async function deleteByIds(planId, coverageId, connection) {
  const [result] = await connection.execute(
    'DELETE FROM plan_coverages WHERE plan_id = ? AND coverage_id = ?',
    [planId, coverageId]
  );

  return result.affectedRows > 0;
}

module.exports = {
  findAll,
  findByPlanId,
  findByIds,
  create,
  updateByIds,
  deleteByIds
};
