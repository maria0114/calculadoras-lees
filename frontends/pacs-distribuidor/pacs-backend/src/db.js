// SQLite. Usa better-sqlite3 si está instalado; si no, el módulo
// integrado node:sqlite (Node 22.13+). Ambos tienen la misma API síncrona.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const rutaBD = process.env.DATABASE_FILE || path.join(aqui, "..", "data", "pacs.db");

async function abrir(archivo) {
  if (archivo !== ":memory:") fs.mkdirSync(path.dirname(archivo), { recursive: true });

  let db;
  try {
    const { default: Database } = await import("better-sqlite3");
    db = new Database(archivo);
  } catch (e) {
    if (e.code !== "ERR_MODULE_NOT_FOUND") throw e;
    const { DatabaseSync } = await import("node:sqlite");
    db = new DatabaseSync(archivo);
  }

  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  return db;
}

export const db = await abrir(rutaBD);

// Crea las tablas y carga los datos iniciales (es seguro repetirlo).
export function inicializar() {
  for (const f of ["schema.sql", "seed.sql"]) {
    db.exec(fs.readFileSync(path.join(aqui, "..", "db", f), "utf8"));
  }
}

// Ejecuta fn dentro de una transacción. Es síncrono: dentro de fn no uses await.
export function tx(fn) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const r = fn(db);
    db.exec("COMMIT");
    return r;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
const filas = db.prepare("SELECT id, total, estado, pagado_en FROM pedidos").all();
console.log("=== LISTA DE PEDIDOS EN BD ===");
console.table(filas);
