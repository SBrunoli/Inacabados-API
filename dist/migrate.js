"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const db_1 = __importStar(require("./db"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
async function migrate() {
    await (0, db_1.initSchema)();
    const dbPath = path_1.default.join(__dirname, "..", "db.json");
    console.log("Procurando arquivo em:", dbPath);
    const raw = fs_1.default.readFileSync(dbPath, "utf-8");
    const data = JSON.parse(raw);
    for (const cat of data.categories) {
        await db_1.default.execute({
            sql: "INSERT OR IGNORE INTO categories (id, label) VALUES (?, ?)",
            args: [cat.id, cat.label],
        });
    }
    for (const proj of data.projects) {
        await db_1.default.execute({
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
