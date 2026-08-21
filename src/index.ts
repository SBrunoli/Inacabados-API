import "dotenv/config";
import express from "express";
import cors from "cors";
import db from "./db";

const app = express();
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') ?? []
}));
app.use(express.json());

app.get("/projects", async (req, res) => {
  const result = await db.execute("SELECT * FROM projects");
  res.json(result.rows);
});

app.get("/projects/:id", async (req, res) => {
  const result = await db.execute({
    sql: "SELECT * FROM projects WHERE id = ?",
    args: [req.params.id],
  });
  if (result.rows.length === 0)
    return res.status(404).json({ error: "Não encontrado" });
  res.json(result.rows[0]);
});

app.post("/projects", async (req, res) => {
  const { title, category, progress, stopped, author, reason } = req.body;
  const info = await db.execute({
    sql: `INSERT INTO projects (title, category, progress, stopped, author, reason)
          VALUES (?, ?, ?, ?, ?, ?)`,
    args: [title, category, progress, stopped, author, reason],
  });
  if (info.lastInsertRowid === undefined)
    return res.status(500).json({ error: "Falha ao criar projeto" });

  const newProject = await db.execute({
    sql: "SELECT * FROM projects WHERE id = ?",
    args: [info.lastInsertRowid.toString()],
  });
  res.status(201).json(newProject.rows[0]);
});

app.patch("/projects/:id", async (req, res) => {
  const fields = req.body;
  const keys = Object.keys(fields);
  if (keys.length === 0)
    return res.status(400).json({ error: "Nada para atualizar" });

  const setClause = keys.map((k) => `${k} = ?`).join(", ");
  const values = keys.map((k) => fields[k]);

  await db.execute({
    sql: `UPDATE projects SET ${setClause} WHERE id = ?`,
    args: [...values, req.params.id],
  });

  const updated = await db.execute({
    sql: "SELECT * FROM projects WHERE id = ?",
    args: [req.params.id],
  });
  res.json(updated.rows[0]);
});

app.delete("/projects/:id", async (req, res) => {
  await db.execute({
    sql: "DELETE FROM projects WHERE id = ?",
    args: [req.params.id],
  });
  res.status(204).send();
});

app.get("/categories", async (req, res) => {
  const result = await db.execute("SELECT * FROM categories");
  res.json(result.rows);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 API SQL rodando em http://localhost:${PORT}`);
});
