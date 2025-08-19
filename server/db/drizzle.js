const { drizzle } = require('drizzle-orm/better-sqlite3');
const Database = require('better-sqlite3');
const path = require('path');
const schema = require('./schema');

const dbPath = path.join(__dirname, '../../database/clinica.db');
const sqlite = new Database(dbPath);
const db = drizzle(sqlite, { schema });

module.exports = {
  db,
  sqlite,
  schema
};