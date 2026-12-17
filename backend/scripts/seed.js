const { openDatabase, readSql } = require('./db');

async function resetTables(connection) {
  await connection.query(`
    SET FOREIGN_KEY_CHECKS = 0;
    TRUNCATE TABLE order_plan_insureds;
    TRUNCATE TABLE order_plans;
    TRUNCATE TABLE orders;
    TRUNCATE TABLE premium_rates;
    TRUNCATE TABLE plan_coverages;
    TRUNCATE TABLE plans;
    TRUNCATE TABLE coverages;
    TRUNCATE TABLE categories;
    TRUNCATE TABLE insurers;
    SET FOREIGN_KEY_CHECKS = 1;
  `);
}

async function seed() {
  const connection = await openDatabase();
  const reset = !process.argv.includes('--no-reset');

  try {
    if (reset) {
      await resetTables(connection);
      console.log('reset seed tables');
    }

    await connection.query(readSql('migrations/002_seed.sql'));
    console.log('seed data applied');
  } finally {
    await connection.end();
  }
}

seed().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
