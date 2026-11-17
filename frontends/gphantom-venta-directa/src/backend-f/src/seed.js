// Carga calculadoras, productos y cupones desde src/catalogo/. Es repetible:
// actualiza lo que cambió y desactiva lo que ya no está.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { calculadoras } from "./catalogo/calculadoras.js";

const aqui = path.dirname(fileURLToPath(import.meta.url));

export function sembrar(db) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const upCalc = db.prepare(
      `INSERT INTO calculadoras (id, marca, nombre, moneda, regla, params) VALUES (?,?,?,?,?,?)
       ON CONFLICT (id) DO UPDATE SET marca=excluded.marca, nombre=excluded.nombre,
         moneda=excluded.moneda, regla=excluded.regla, params=excluded.params, activo=1`
    );
    const upProd = db.prepare(
      `INSERT INTO productos (calculadora_id, id, categoria, nombre, datos, activo) VALUES (?,?,?,?,?,1)
       ON CONFLICT (calculadora_id, id) DO UPDATE SET categoria=excluded.categoria,
         nombre=excluded.nombre, datos=excluded.datos, activo=1`
    );
    const upCupon = db.prepare(
      `INSERT INTO cupones (calculadora_id, codigo, tipo, valor, vence_en, activo) VALUES (?,?,?,?,?,1)
       ON CONFLICT (calculadora_id, codigo) DO UPDATE SET tipo=excluded.tipo, valor=excluded.valor,
         vence_en=excluded.vence_en, activo=1`
    );

    for (const c of calculadoras) {
      const cat = JSON.parse(fs.readFileSync(path.join(aqui, "catalogo", `${c.id}.json`), "utf8"));

      const params = { ...c.params };
      if (cat.descuentoDefecto !== undefined) params.descuentoDefecto = cat.descuentoDefecto;
      if (cat.igvPct !== undefined) params.igvPct = cat.igvPct;

      upCalc.run(c.id, c.marca, c.nombre, c.moneda, c.regla, JSON.stringify(params));

      db.prepare("UPDATE productos SET activo = 0 WHERE calculadora_id = ?").run(c.id);
      for (const { id, categoria, nombre, ...datos } of cat.productos) {
        upProd.run(c.id, id, categoria, nombre, JSON.stringify(datos));
      }

      db.prepare("UPDATE cupones SET activo = 0 WHERE calculadora_id = ?").run(c.id);
      for (const [codigo, pct] of Object.entries(cat.cupones ?? {})) {
        upCupon.run(c.id, codigo.toUpperCase(), "porcentaje", pct, null);
      }
      for (const k of cat.cuponesDetalle ?? []) {
        upCupon.run(c.id, k.codigo.toUpperCase(), k.tipo, k.valor, k.vence);
      }
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
