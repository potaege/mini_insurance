const fs = require('node:fs');
const path = require('node:path');
const { openDatabase } = require('./db');

async function migrate() {
  const connection = await openDatabase();

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name VARCHAR(255) NOT NULL,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
    `);

    const migrationsDirectory = path.join(__dirname, '..', 'migrations');
    const migrationFiles = fs.readdirSync(migrationsDirectory)
      .filter((file) => /^\d+.*\.sql$/.test(file))
      .filter((file) => !/_seed\.sql$/.test(file))
      .sort();

    for (const file of migrationFiles) {
      const [rows] = await connection.execute(
        'SELECT name FROM schema_migrations WHERE name = ?',
        [file]
      );

      if (rows.length > 0) {
        console.log(`skip  ${file}`);
        continue;
      }

      const sql = fs.readFileSync(path.join(migrationsDirectory, file), 'utf8');
      await connection.query(sql);
      await connection.execute(
        'INSERT INTO schema_migrations (name) VALUES (?)',
        [file]
      );
      console.log(`apply ${file}`);
    }
  } finally {
    await connection.end();
  }
}

migrate().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
