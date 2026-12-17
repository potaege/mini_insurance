const { pool } = require('../config/database');

async function withTransaction(operation) {
  const connection = await pool.getConnection();
  let transactionStarted = false;
  let destroyConnection = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    const result = await operation(connection);
    await connection.commit();
    transactionStarted = false;

    return result;
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        destroyConnection = true;
        throw new AggregateError(
          [error, rollbackError],
          'Database operation failed and rollback also failed'
        );
      }
    }

    throw error;
  } finally {
    if (destroyConnection) {
      connection.destroy();
    } else {
      connection.release();
    }
  }
}

module.exports = withTransaction;
