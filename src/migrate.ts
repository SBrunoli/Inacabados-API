import "dotenv/config";
import db, { initSchema } from "./db";
import fs from "fs";
import path from "path";

interface OldData {
  projects: any[];
  categories: any[];
}

async function migrate() {
  await initSchema();

  const dbPath = path.join(__dirname, "..", "db.json");
  console.log("Procurando arquivo em:", dbPath);
  const raw = fs.readFileSync(dbPath, "utf-8");
  const data: OldData = JSON.parse(raw);

  for (const cat of data.categories) {
    await db.execute({
      sql: "INSERT OR IGNORE INTO categories (id, label) VALUES (?, ?)",
      args: [cat.id, cat.label],
    });
  }

  for (const proj of data.projects) {
    await db.execute({
      sql: `INSERT INTO projects (id, title, category, progress, stopped, author, reason)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [
        proj.id,
        proj.title,
        proj.category,
        proj.progress,
        proj.stopped,
        proj.author,
        proj.reason,
      ],
    });
  }

  console.log("✅ Migração concluída!");
}

migrate();
