import test from "node:test";
import assert from "node:assert/strict";

Object.assign(process.env, {
  DATABASE_FILE: ":memory:", MP_ACCESS_TOKEN: "TEST-x", MP_WEBHOOK_SECRET: "x",
  PUBLIC_API_URL: "https://api.ejemplo.pe", FRONTEND_URL: "https://front.ejemplo.pe",
  MP_COBRAR_EN_USD: "true",
});

const { db, inicializar } = await import("../src/db.js");
const { obtenerCalculadora } = await import("../src/reglas/index.js");
const { crearPedido } = await import("../src/pedidos.js");
inicializar();

let ultimaLlamada;
globalThis.fetch = async (url, opciones) => {
  ultimaLlamada = { url, body: JSON.parse(opciones.body), headers: opciones.headers };
  return { ok: true, json: async () => ({ id: "pref-1", init_point: "https://mp/real", sandbox_init_point: "https://mp/sandbox" }) };
};

const cliente = { nombre: "Clínica Sur", email: "sur@clinica.pe" };
const origenRetorno = "https://front.ejemplo.pe";

test("PACS distribuidor: guarda pedido, ítems y manda UN ítem a Mercado Pago en soles", async () => {
  const r = await crearPedido({
    calc: obtenerCalculadora("pacs-distribuidor"), cliente, cupon: "cupon30", origenRetorno,
    items: [{ productoId: "petct", cantidad: 600 }],
  });

  assert.equal(r.total, 1398.6);
  assert.equal(r.subtotal, 1998);
  assert.equal(r.descuento, 599.4);
  assert.equal(r.estado, "pendiente");
  assert.match(r.codigo, /^PACS-[0-9A-F]{8}$/);
  assert.equal(r.initPoint, "https://mp/sandbox"); // token TEST-

  const mp = ultimaLlamada.body;
  assert.equal(mp.items.length, 1);
  assert.equal(mp.items[0].unit_price, 1398.6);
  assert.equal(mp.items[0].currency_id, "PEN");
  assert.equal(mp.external_reference, r.pedidoId);
  assert.equal(mp.notification_url, "https://api.ejemplo.pe/api/mercadopago/webhook");
  assert.equal(mp.back_urls.success, `https://front.ejemplo.pe/pago/resultado?pedido=${r.pedidoId}`);
  assert.equal(ultimaLlamada.headers["X-Idempotency-Key"], r.pedidoId);

  const fila = db.prepare("SELECT * FROM pedidos WHERE id = ?").get(r.pedidoId);
  assert.equal(fila.total_cent, 139860);
  assert.equal(fila.cupon_codigo, "CUPON30");
  assert.equal(fila.mp_preference_id, "pref-1");
  assert.equal(db.prepare("SELECT count(*) c FROM pedido_items WHERE pedido_id = ?").get(r.pedidoId).c, 1);
});

test("GPhantom: se cobra en USD", async () => {
  const r = await crearPedido({
    calc: obtenerCalculadora("gphantom-distribuidor"), cliente, origenRetorno,
    items: [{ productoId: "gphantom-breast", cantidad: 2 }],
  });
  assert.equal(r.total, 969.2);
  assert.equal(r.monedaCobro, "USD");
  assert.equal(ultimaLlamada.body.items[0].currency_id, "USD");
  assert.equal(ultimaLlamada.body.items[0].unit_price, 969.2);
  assert.match(r.codigo, /^GPHANTOM-/);
});

test("PACS venta directa: el descuento queda dentro del único ítem", async () => {
  const r = await crearPedido({
    calc: obtenerCalculadora("pacs-venta-directa"), cliente, cupon: "PACS5", origenRetorno,
    items: [{ productoId: "petct", cantidad: 300 }],
  });
  assert.equal(r.total, 3447.55);
  assert.equal(r.descuento, 181.45);
  assert.equal(ultimaLlamada.body.items[0].unit_price, 3447.55);
  assert.equal(r.lineas.length, 3); // exámenes + servidor + instalación
});

test("si Mercado Pago falla, el pedido queda en 'error'", async () => {
  globalThis.fetch = async () => ({ ok: false, status: 400, json: async () => ({ message: "currency not supported" }) });
  await assert.rejects(
    crearPedido({
      calc: obtenerCalculadora("gphantom-vendedor"), cliente, origenRetorno,
      items: [{ productoId: "gphantom-breast", cantidad: 1 }],
    }),
    /Mercado Pago 400/
  );
  const ultimo = db.prepare("SELECT estado FROM pedidos ORDER BY rowid DESC LIMIT 1").get();
  assert.equal(ultimo.estado, "error");
});
