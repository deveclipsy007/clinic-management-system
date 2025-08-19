// Removed Drizzle adapter to avoid Node v24 export error.
// Re-export helpers from models/database so any legacy imports keep working.
const database = require('../models/database');

module.exports = {
  init: database.init,
  db: database.db,
  run: database.run,
  get: database.get,
  all: database.all,
};
