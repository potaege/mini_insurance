const { pool } = require('../config/database');

const SELECT_COLUMNS = 'id, name, created_at, updated_at';

async function findAll() {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_COLUMNS} FROM coverages ORDER BY id`
  );

  return rows;
}

async function findById(id, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT ${SELECT_COLUMNS} FROM coverages WHERE id = ?`,
    [id]
  );

  return rows[0] || null;
}

async function create(name, connection) {
  const [result] = await connection.execute(
    'INSERT INTO coverages (name) VALUES (?)',
    [name]
  );
  const coverage = await findById(result.insertId, connection);

  if (!coverage) {
    throw new Error('Created coverage could not be retrieved');
  }

  return coverage;
}

async function updateById(id, name, connection) {
  await connection.execute(
    'UPDATE coverages SET name = ? WHERE id = ?',
    [name, id]
  );

  return findById(id, connection);
}

async function deleteById(id, connection) {
  const [result] = await connection.execute(
    'DELETE FROM coverages WHERE id = ?',
    [id]
  );

  return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, updateById, deleteById };
