import "dotenv/config";
import db, { initSchema } from "./db";
import fs from "fs";
import path from "path";

interface OldData {
  projects: any[];
  categories: any[];
}

async function migrate() {
  try {
    await initSchema();

    const dbPath = path.join(__dirname, "..", "db.json");

    console.log("Lendo:", dbPath);

    const raw = fs.readFileSync(dbPath, "utf-8");
    const data: OldData = JSON.parse(raw);

    console.log("Limpando banco antigo...");

    await db.execute("DELETE FROM projects");
    await db.execute("DELETE FROM categories");

    console.log("Inserindo categorias...");

    for (const cat of data.categories) {
      await db.execute({
        sql: "INSERT INTO categories (id, label) VALUES (?, ?)",
        args: [cat.id, cat.label],
      });
    }

    console.log("Inserindo projetos...");

    for (const proj of data.projects) {
      await db.execute({
        sql: `INSERT INTO projects
          (id, title, category, progress, stopped, author, reason)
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

    console.log("✅ Banco atualizado com sucesso!");
  } catch (error) {
    console.error("❌ Erro na migração:", error);
    process.exit(1);
  }
}

migrate();