const { pool } = require('../config/database');

const SELECT_COLUMNS = `
  p.id,
  p.name,
  p.insurer_id,
  insurers.name AS insurer_name,
  p.category_id,
  categories.name AS category_name,
  p.created_at,
  p.updated_at
`;
const FROM_JOINS = `
  FROM plans AS p
  INNER JOIN insurers ON insurers.id = p.insurer_id
  INNER JOIN categories ON categories.id = p.category_id
`;

async function findAll() {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_COLUMNS} ${FROM_JOINS} ORDER BY p.id`
  );

  return rows;
}

async function findById(id, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT ${SELECT_COLUMNS} ${FROM_JOINS} WHERE p.id = ?`,
    [id]
  );

  return rows[0] || null;
}

async function create({ name, insurer_id, category_id }, connection) {
  const [result] = await connection.execute(
    'INSERT INTO plans (name, insurer_id, category_id) VALUES (?, ?, ?)',
    [name, insurer_id, category_id]
  );
  const plan = await findById(result.insertId, connection);

  if (!plan) {
    throw new Error('Created plan could not be retrieved');
  }

  return plan;
}

async function updateById(id, { name, insurer_id, category_id }, connection) {
  await connection.execute(
    `UPDATE plans
     SET name = ?, insurer_id = ?, category_id = ?
     WHERE id = ?`,
    [name, insurer_id, category_id, id]
  );

  return findById(id, connection);
}

async function deleteById(id, connection) {
  const [result] = await connection.execute(
    'DELETE FROM plans WHERE id = ?',
    [id]
  );

  return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, updateById, deleteById };
