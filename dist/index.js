"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const db_1 = __importDefault(require("./db"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)({ origin: "https://projeto-inacabados.vercel.app" }));
app.use(express_1.default.json());
app.get("/projects", async (req, res) => {
    const result = await db_1.default.execute("SELECT * FROM projects");
    res.json(result.rows);
});
app.get("/projects/:id", async (req, res) => {
    const result = await db_1.default.execute({
        sql: "SELECT * FROM projects WHERE id = ?",
        args: [req.params.id],
    });
    if (result.rows.length === 0)
        return res.status(404).json({ error: "Não encontrado" });
    res.json(result.rows[0]);
});
app.post("/projects", async (req, res) => {
    const { title, category, progress, stopped, author, reason } = req.body;
    const info = await db_1.default.execute({
        sql: `INSERT INTO projects (title, category, progress, stopped, author, reason)
          VALUES (?, ?, ?, ?, ?, ?)`,
        args: [title, category, progress, stopped, author, reason],
    });
    if (info.lastInsertRowid === undefined)
        return res.status(500).json({ error: "Falha ao criar projeto" });
    const newProject = await db_1.default.execute({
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
    await db_1.default.execute({
        sql: `UPDATE projects SET ${setClause} WHERE id = ?`,
        args: [...values, req.params.id],
    });
    const updated = await db_1.default.execute({
        sql: "SELECT * FROM projects WHERE id = ?",
        args: [req.params.id],
    });
    res.json(updated.rows[0]);
});
app.delete("/projects/:id", async (req, res) => {
    await db_1.default.execute({
        sql: "DELETE FROM projects WHERE id = ?",
        args: [req.params.id],
    });
    res.status(204).send();
});
app.get("/categories", async (req, res) => {
    const result = await db_1.default.execute("SELECT * FROM categories");
    res.json(result.rows);
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 API SQL rodando em http://localhost:${PORT}`);
});
