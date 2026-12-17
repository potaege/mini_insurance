const { pool } = require('../config/database');

const SELECT_COLUMNS = 'id, name, created_at, updated_at';

async function findAll() {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_COLUMNS} FROM insurers ORDER BY created_at, id`
  );

  return rows;
}

async function findById(id, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT ${SELECT_COLUMNS} FROM insurers WHERE id = ?`,
    [id]
  );

  return rows[0] || null;
}

async function create(name, connection) {
  const [result] = await connection.execute(
    'INSERT INTO insurers (name) VALUES (?)',
    [name]
  );
  const insurer = await findById(result.insertId, connection);

  if (!insurer) {
    throw new Error('Created insurer could not be retrieved');
  }

  return insurer;
}

async function updateById(id, name, connection) {
  await connection.execute(
    'UPDATE insurers SET name = ? WHERE id = ?',
    [name, id]
  );

  return findById(id, connection);
}

async function deleteById(id, connection) {
  const [result] = await connection.execute(
    'DELETE FROM insurers WHERE id = ?',
    [id]
  );

  return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, updateById, deleteById };
