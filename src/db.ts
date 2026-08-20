import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(__dirname, "..", "inacabados.db"));

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    progress INTEGER NOT NULL,
    stopped TEXT,
    author TEXT,
    reason TEXT,
    FOREIGN KEY (category) REFERENCES categories(id)
  );
`);

export default db;
