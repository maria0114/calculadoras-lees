import express from "express";
import cors from "cors";

import { config } from "./config.js";
import { db } from "./db.js";
import { obtenerCalculadora, obtenerProductos, buscarCupon } from "./reglas/index.js";
import { firmaValida } from "./mercadopago.js";
import { crearPedido } from "./pedidos.js";
import { procesarPago } from "./pagos.js";

export const app = express();

app.use(cors({ origin: config.frontendUrls }));
app.use(express.json({ limit: "50kb" }));

const asyncH = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const esEmail = (s) => typeof s === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 254;
const aUnidades = (cent) => cent / 100;


// ---------------------------------------------------------
// Lista de calculadoras
// ---------------------------------------------------------
app.get("/api/calculadoras", (_req, res) => {
  res.json(db.prepare("SELECT id, marca, nombre, moneda FROM calculadoras WHERE activo = 1 ORDER BY marca, nombre").all());
});


// ---------------------------------------------------------
// Catálogo de una calculadora
// ---------------------------------------------------------
app.get("/api/calculadoras/:calc/catalogo", (req, res) => {
  const calc = obtenerCalculadora(req.params.calc);
  const productos = [...obtenerProductos(calc.id).values()].map((p) => ({
    id: p.id, categoria: p.categoria, nombre: p.nombre, ...p.datos,
  }));
  res.json({ calculadora: { id: calc.id, nombre: calc.nombre, moneda: calc.moneda }, productos });
});


// ---------------------------------------------------------
// Validar cupón
// ---------------------------------------------------------
app.post("/api/calculadoras/:calc/cupones/validar", (req, res) => {
  const calc = obtenerCalculadora(req.params.calc);
  const cupon = buscarCupon(calc.id, req.body?.codigo);
  if (!cupon) return res.status(404).json({ valido: false });
  res.json({ valido: true, ...cupon });
});


// ---------------------------------------------------------
// Crear pedido + preferencia de Mercado Pago ("Pagar ahora")
// body: { cliente: {nombre, email}, cupon?, items: [{productoId, cantidad}],
//         opciones?: { almacenamiento: 'hot'|'cold' }, origen?: "https://mi-front" }
// respuesta: { pedidoId, codigo, moneda, subtotal, descuento, total, estado, initPoint, ... }
// ---------------------------------------------------------
app.post("/api/calculadoras/:calc/pedidos", asyncH(async (req, res) => {
  const calc = obtenerCalculadora(req.params.calc);
  const { cliente, cupon, items, opciones, origen } = req.body ?? {};

  const nombre = String(cliente?.nombre ?? "").trim();
  const email = String(cliente?.email ?? "").trim().toLowerCase();
  if (nombre.length < 2 || nombre.length > 120) return res.status(400).json({ error: "Nombre no válido." });
  if (!esEmail(email)) return res.status(400).json({ error: "Email no válido." });

  // A dónde vuelve el usuario: solo orígenes permitidos (evita redirecciones a sitios ajenos).
  const origenRetorno = origen ? String(origen).replace(/\/$/, "") : config.frontendUrls[0];
  if (!config.frontendUrls.includes(origenRetorno)) return res.status(400).json({ error: "Origen no permitido." });

  const respuesta = await crearPedido({ calc, cliente: { nombre, email }, cupon, items, opciones, origenRetorno });
  res.status(201).json(respuesta);
}));


// ---------------------------------------------------------
// Estado de un pedido (la página de resultado lo consulta al volver de MP)
// ---------------------------------------------------------
app.get("/api/pedidos/:id", (req, res) => {
  if (!/^[0-9a-f-]{36}$/i.test(req.params.id)) return res.status(404).json({ error: "No encontrado." });

  const f = db.prepare(
    `SELECT id, calculadora_id, estado, moneda, total_cent, moneda_cobro, total_cobro_cent, creado_en, pagado_en
       FROM pedidos WHERE id = ?`
  ).get(req.params.id);
  if (!f) return res.status(404).json({ error: "No encontrado." });

  res.json({
    id: f.id, calculadora: f.calculadora_id, estado: f.estado,
    moneda: f.moneda, total: aUnidades(f.total_cent),
    monedaCobro: f.moneda_cobro, totalCobro: aUnidades(f.total_cobro_cent),
    creado_en: f.creado_en, pagado_en: f.pagado_en,
  });
});


// ---------------------------------------------------------
// Webhook de Mercado Pago (una sola URL para las 9 calculadoras)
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
