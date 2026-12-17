const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

function getConfig() {
  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  };
}

async function ensureDatabase(config) {
  if (!config.database) {
    throw new Error('DB_NAME is required');
  }

  const connection = await mysql.createConnection({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    multipleStatements: true
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS ${connection.escapeId(config.database)}
     CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci`
  );
  await connection.end();
}

async function openDatabase() {
  const config = getConfig();
  await ensureDatabase(config);
  return mysql.createConnection(config);
}

function readSql(relativePath) {
  return fs.readFileSync(path.join(__dirname, '..', relativePath), 'utf8');
}

module.exports = { openDatabase, readSql };
