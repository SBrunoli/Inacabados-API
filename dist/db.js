"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSchema = initSchema;
const client_1 = require("@libsql/client");
const db = (0, client_1.createClient)({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
});
async function initSchema() {
    await db.execute(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL
    )
  `);
    await db.execute(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      progress INTEGER NOT NULL,
      stopped TEXT,
      author TEXT,
      reason TEXT,
      FOREIGN KEY (category) REFERENCES categories(id)
    )
  `);
}
exports.default = db;
