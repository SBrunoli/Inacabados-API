import express from "express";
import cors from "cors";
import db from "./db";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/projects", (req, res) => {
  const projects = db.prepare("SELECT * FROM projects").all();
  res.json(projects);
});

app.get("/projects/:id", (req, res) => {
  const project = db
    .prepare("SELECT * FROM projects WHERE id = ?")
    .get(req.params.id);
  if (!project) return res.status(404).json({ error: "Não encontrado" });
  res.json(project);
});

app.post("/projects", (req, res) => {
  const { title, category, progress, stopped, author, reason } = req.body;
  const stmt = db.prepare(`
    INSERT INTO projects (title, category, progress, stopped, author, reason)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(title, category, progress, stopped, author, reason);
  const newProject = db
    .prepare("SELECT * FROM projects WHERE id = ?")
    .get(info.lastInsertRowid);
  res.status(201).json(newProject);
});

app.patch("/projects/:id", (req, res) => {
  const fields = req.body;
  const keys = Object.keys(fields);
  if (keys.length === 0)
    return res.status(400).json({ error: "Nada para atualizar" });

  const setClause = keys.map((k) => `${k} = ?`).join(", ");
  const values = keys.map((k) => fields[k]);

  db.prepare(`UPDATE projects SET ${setClause} WHERE id = ?`).run(
    ...values,
    req.params.id,
  );

  const updated = db
    .prepare("SELECT * FROM projects WHERE id = ?")
    .get(req.params.id);
  res.json(updated);
});

app.delete("/projects/:id", (req, res) => {
  db.prepare("DELETE FROM projects WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

app.get("/categories", (req, res) => {
  const categories = db.prepare("SELECT * FROM categories").all();
  res.json(categories);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 API SQL rodando em http://localhost:${PORT}`);
});
