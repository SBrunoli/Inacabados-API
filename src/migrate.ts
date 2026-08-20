import db from "./db";
import fs from "fs";
import path from "path";

interface OldData {
  projects: any[];
  categories: any[];
}

const dbPath = path.join(__dirname, "..", "db.json");
console.log("Procurando arquivo em:", dbPath);

const raw = fs.readFileSync(dbPath, "utf-8");
const data: OldData = JSON.parse(raw);

const insertCategory = db.prepare(
  "INSERT OR IGNORE INTO categories (id, label) VALUES (?, ?)",
);
const insertProject = db.prepare(`
  INSERT INTO projects (id, title, category, progress, stopped, author, reason)
  VALUES (@id, @title, @category, @progress, @stopped, @author, @reason)
`);

const migrate = db.transaction(() => {
  for (const cat of data.categories) {
    insertCategory.run(cat.id, cat.label);
  }
  for (const proj of data.projects) {
    insertProject.run(proj);
  }
});

migrate();
console.log("✅ Migração concluída!");
