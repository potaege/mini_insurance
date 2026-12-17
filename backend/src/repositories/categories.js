const { pool } = require('../config/database');

const SELECT_COLUMNS = 'id, name, created_at, updated_at';

async function findAll() {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_COLUMNS} FROM categories ORDER BY created_at, id`
  );

  return rows;
}

async function findById(id, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT ${SELECT_COLUMNS} FROM categories WHERE id = ?`,
    [id]
  );

  return rows[0] || null;
}

async function create(name, connection) {
  const [result] = await connection.execute(
    'INSERT INTO categories (name) VALUES (?)',
    [name]
  );
  const category = await findById(result.insertId, connection);

  if (!category) {
    throw new Error('Created category could not be retrieved');
  }

  return category;
}

async function updateById(id, name, connection) {
  await connection.execute(
    'UPDATE categories SET name = ? WHERE id = ?',
    [name, id]
  );

  return findById(id, connection);
}

async function deleteById(id, connection) {
  const [result] = await connection.execute(
    'DELETE FROM categories WHERE id = ?',
    [id]
  );

  return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, updateById, deleteById };
