import express from "express";
import cors from "cors";

import { config } from "./config.js";
import crypto from "node:crypto";
import { db, tx } from "./db.js";
import { calcularPedido, validarItems } from "./pricing.js";
import { crearPreferencia, firmaValida } from "./mercadopago.js";
import { procesarPago } from "./pagos.js";

export const app = express();

app.use(cors({ origin: config.frontendUrl }));
app.use(express.json({ limit: "50kb" }));

const asyncH = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const esEmail = (s) => typeof s === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 254;


// ---------------------------------------------------------
// Catálogo: exámenes con sus precios por tramo
// ---------------------------------------------------------
app.get("/api/catalogo", (_req, res) => {
  const examenes = db.prepare(
    "SELECT id, codigo, nombre FROM examenes WHERE activo = 1 ORDER BY nombre"
  ).all();
  const precios = db.prepare(
    "SELECT precio FROM precios_tramo WHERE examen_id = ? ORDER BY tramo"
  );

  res.json(examenes.map((e) => ({
    ...e,
    precios_por_tramo: precios.all(e.id).map((p) => p.precio),
  })));
});


// ---------------------------------------------------------
// Validar cupón
// ---------------------------------------------------------
function buscarCupon(codigo) {
  const limpio = String(codigo ?? "").trim().toUpperCase();
  if (!limpio) return null;

  const fila = db.prepare(
    `SELECT codigo, porcentaje FROM cupones
      WHERE codigo = ? AND activo = 1
        AND (vence_en IS NULL OR vence_en > strftime('%Y-%m-%dT%H:%M:%fZ','now'))`
  ).get(limpio);

  return fila ? { codigo: fila.codigo, porcentaje: Number(fila.porcentaje) } : null;
}

app.post("/api/cupones/validar", (req, res) => {
  const cupon = buscarCupon(req.body?.codigo);
  if (!cupon) return res.status(404).json({ valido: false });
  res.json({ valido: true, ...cupon });
});


// ---------------------------------------------------------
// Crear pedido + preferencia de Mercado Pago ("Pagar ahora")
// body: { distribuidor: {nombre, email}, cupon?, items: [{examenId, cantidad}] }
// respuesta: { pedidoId, total, initPoint }  → redirigir al usuario a initPoint
// ---------------------------------------------------------
app.post("/api/pedidos", asyncH(async (req, res) => {
  const { distribuidor, cupon: codigoCupon, items } = req.body ?? {};

  const nombre = String(distribuidor?.nombre ?? "").trim();
  const email = String(distribuidor?.email ?? "").trim().toLowerCase();
  if (nombre.length < 2 || nombre.length > 120) return res.status(400).json({ error: "Nombre no válido." });
  if (!esEmail(email)) return res.status(400).json({ error: "Email no válido." });

  // Catálogo y cupón se leen de la BD: el precio NUNCA viene del navegador.
  const cat = db.prepare(
    `SELECT e.id, e.nombre, p.precio
       FROM examenes e JOIN precios_tramo p ON p.examen_id = e.id AND p.tramo = 1
      WHERE e.activo = 1`
  ).all();
  const catalogo = new Map(cat.map((r) => [r.id, Number(r.precio)]));
  const nombres = new Map(cat.map((r) => [r.id, r.nombre]));

  const itemsOk = validarItems(items, new Set(catalogo.keys()));

  let cupon = null;
  if (String(codigoCupon ?? "").trim() !== "") {
    cupon = buscarCupon(codigoCupon);
    if (!cupon) return res.status(400).json({ error: "Cupón no válido o vencido." });
  }
  const descuentoPct = cupon?.porcentaje ?? 0;

  const calculo = calcularPedido(itemsOk, catalogo, descuentoPct);
  if (calculo.total <= 0) return res.status(400).json({ error: "Total no válido." });

  // 1) Guardar pedido (pendiente) y sus ítems
  const pedidoId = crypto.randomUUID();

  tx((c) => {
    c.prepare(
      `INSERT INTO distribuidores (nombre, email) VALUES (?, ?)
       ON CONFLICT (email) DO UPDATE SET nombre = excluded.nombre`
    ).run(nombre, email);
    const d = c.prepare("SELECT id FROM distribuidores WHERE email = ?").get(email);

    c.prepare(
      `INSERT INTO pedidos (id, distribuidor_id, cupon_codigo, descuento_pct, total)
       VALUES (?,?,?,?,?)`
    ).run(pedidoId, d.id, cupon?.codigo ?? null, descuentoPct, calculo.total);

    const ins = c.prepare(
      `INSERT INTO pedido_items (pedido_id, examen_id, cantidad, precio_lista, precio_unitario, subtotal)
       VALUES (?,?,?,?,?,?)`
    );
    for (const l of calculo.lineas) {
      ins.run(pedidoId, l.examenId, l.cantidad, l.precioLista, l.precioUnitario, l.subtotal);
    }
  });
  const pedido = { id: pedidoId };

  // 2) Crear la preferencia en Mercado Pago
  let pref;
  try {
    pref = await crearPreferencia({
      pedido,
      distribuidor: { nombre, email },
      lineas: calculo.lineas,
      nombresExamen: nombres,
    });
  } catch (e) {
    db.prepare("UPDATE pedidos SET estado = 'error' WHERE id = ?").run(pedido.id);
    throw e;
  }

  db.prepare("UPDATE pedidos SET mp_preference_id = ? WHERE id = ?").run(pref.id, pedido.id);

  // En pruebas (token TEST-) Mercado Pago devuelve también sandbox_init_point.
  const initPoint = config.mpAccessToken.startsWith("TEST-") && pref.sandbox_init_point
    ? pref.sandbox_init_point
    : pref.init_point;

  res.status(201).json({
    pedidoId: pedido.id,
    codigo: `PACS-${pedido.id.slice(0, 8).toUpperCase()}`,
    subtotal: calculo.subtotal,
    descuento: calculo.descuento,
    total: calculo.total,
    estado: "pendiente",
    initPoint,
  });
}));


// ---------------------------------------------------------
// Estado de un pedido (la página de resultado lo consulta al volver de MP)
// El id es un UUID imposible de adivinar.
// ---------------------------------------------------------
app.get("/api/pedidos/:id", asyncH(async (req, res) => {
  if (!/^[0-9a-f-]{36}$/i.test(req.params.id)) return res.status(404).json({ error: "No encontrado." });

  const fila = db.prepare(
    "SELECT id, estado, total, moneda, creado_en, pagado_en FROM pedidos WHERE id = ?"
  ).get(req.params.id);
  if (!fila) return res.status(404).json({ error: "No encontrado." });
  res.json({ ...fila, total: Number(fila.total) });
}));


// ---------------------------------------------------------
// Webhook de Mercado Pago
// ---------------------------------------------------------
app.post("/api/mercadopago/webhook", asyncH(async (req, res) => {
  const dataId = req.query["data.id"] ?? req.body?.data?.id;

  const ok = firmaValida({
    xSignature: req.get("x-signature"),
    xRequestId: req.get("x-request-id"),
    dataId,
    secreto: config.mpWebhookSecret,
  });
  if (!ok) return res.sendStatus(401);

  const tipo = req.query.type ?? req.body?.type;
  if (tipo === "payment" && dataId) {
    await procesarPago(dataId); // si falla, responde 500 y MP reintenta
  }
  res.sendStatus(200);
}));


// ---------------------------------------------------------
// Errores
// ---------------------------------------------------------
app.use((err, _req, res, _next) => {
  const status = err.status && err.status < 600 ? err.status : 500;
  if (status >= 500) console.error(err);
  res.status(status === 502 ? 502 : status).json({
    error: status >= 500 ? "Error interno. Intenta de nuevo." : err.message,
  });
});
