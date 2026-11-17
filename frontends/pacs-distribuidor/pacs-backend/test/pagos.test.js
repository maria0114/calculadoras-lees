import test from "node:test";
import assert from "node:assert/strict";

Object.assign(process.env, {
  DATABASE_FILE: ":memory:", MP_ACCESS_TOKEN: "TEST-x", MP_WEBHOOK_SECRET: "x",
  PUBLIC_API_URL: "https://x", FRONTEND_URL: "https://x",
});

const { db, inicializar } = await import("../src/db.js");
const { procesarPago } = await import("../src/pagos.js");

inicializar();
inicializar(); // repetirlo no debe fallar ni duplicar

function nuevoPedido(id, total) {
  db.prepare("INSERT OR IGNORE INTO distribuidores (nombre,email) VALUES ('A','a@a.pe')").run();
  db.prepare("INSERT INTO pedidos (id, distribuidor_id, total) VALUES (?,1,?)").run(id, total);
}
function mockPago(pago) {
  globalThis.fetch = async () => ({ ok: true, json: async () => pago });
}
const estado = (id) => db.prepare("SELECT estado, pagado_en FROM pedidos WHERE id=?").get(id);

test("seed: 8 exámenes, 32 precios, 3 cupones, sin duplicados", () => {
  const n = (t) => db.prepare(`SELECT count(*) c FROM ${t}`).get().c;
  assert.equal(n("examenes"), 8);
  assert.equal(n("precios_tramo"), 32);
  assert.equal(n("cupones"), 3);
});

test("pago aprobado con monto correcto → pagado (e idempotente)", async () => {
  nuevoPedido("p1", 1398.6);
  mockPago({ id: 111, status: "approved", external_reference: "p1", transaction_amount: 1398.6, currency_id: "PEN" });
  await procesarPago(111);
  await procesarPago(111);
  assert.equal(estado("p1").estado, "pagado");
  assert.ok(estado("p1").pagado_en);
  assert.equal(db.prepare("SELECT count(*) c FROM pagos WHERE pedido_id='p1'").get().c, 1);
});

test("monto distinto → revision", async () => {
  nuevoPedido("p2", 100);
  mockPago({ id: 222, status: "approved", external_reference: "p2", transaction_amount: 1, currency_id: "PEN" });
  await procesarPago(222);
  assert.equal(estado("p2").estado, "revision");
});

test("pedido pagado no pasa a rechazado, pero sí a reembolsado", async () => {
  mockPago({ id: 333, status: "rejected", external_reference: "p1", transaction_amount: 1398.6, currency_id: "PEN" });
  await procesarPago(333);
  assert.equal(estado("p1").estado, "pagado");

  mockPago({ id: 111, status: "refunded", external_reference: "p1", transaction_amount: 1398.6, currency_id: "PEN" });
  await procesarPago(111);
  assert.equal(estado("p1").estado, "reembolsado");
});

test("pago pendiente deja el pedido pendiente; pedido inexistente se ignora", async () => {
  nuevoPedido("p3", 50);
  mockPago({ id: 444, status: "in_process", external_reference: "p3", transaction_amount: 50, currency_id: "PEN" });
  await procesarPago(444);
  assert.equal(estado("p3").estado, "pendiente");

  mockPago({ id: 555, status: "approved", external_reference: "no-existe", transaction_amount: 5, currency_id: "PEN" });
  assert.deepEqual(await procesarPago(555), { ignorado: "pedido inexistente" });
});
