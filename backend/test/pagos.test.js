import test from "node:test";
import assert from "node:assert/strict";

Object.assign(process.env, {
  DATABASE_FILE: ":memory:", MP_ACCESS_TOKEN: "TEST-x", MP_WEBHOOK_SECRET: "x",
  PUBLIC_API_URL: "https://x", FRONTEND_URL: "https://x",
});

const { db, inicializar } = await import("../src/db.js");
const { procesarPago } = await import("../src/pagos.js");
inicializar();

db.prepare("INSERT INTO clientes (nombre,email) VALUES ('A','a@a.pe')").run();

function nuevoPedido(id, totalCent, moneda = "PEN") {
  db.prepare(
    `INSERT INTO pedidos (id, calculadora_id, cliente_id, moneda, subtotal_cent, total_cent, moneda_cobro, total_cobro_cent)
     VALUES (?, 'pacs-distribuidor', 1, ?, ?, ?, ?, ?)`
  ).run(id, moneda, totalCent, totalCent, moneda, totalCent);
}
const mockPago = (pago) => { globalThis.fetch = async () => ({ ok: true, json: async () => pago }); };
const estado = (id) => db.prepare("SELECT estado, pagado_en FROM pedidos WHERE id=?").get(id);

test("aprobado con monto y moneda correctos → pagado (idempotente)", async () => {
  nuevoPedido("p1", 139860);
  mockPago({ id: 111, status: "approved", external_reference: "p1", transaction_amount: 1398.6, currency_id: "PEN" });
  await procesarPago(111);
  await procesarPago(111);
  assert.equal(estado("p1").estado, "pagado");
  assert.ok(estado("p1").pagado_en);
  assert.equal(db.prepare("SELECT count(*) c FROM pagos WHERE pedido_id='p1'").get().c, 1);
});

test("pedido en USD: solo se acepta si el pago llega en USD", async () => {
  nuevoPedido("u1", 96920, "USD");
  mockPago({ id: 222, status: "approved", external_reference: "u1", transaction_amount: 969.2, currency_id: "PEN" });
  await procesarPago(222);
  assert.equal(estado("u1").estado, "revision");

  nuevoPedido("u2", 96920, "USD");
  mockPago({ id: 223, status: "approved", external_reference: "u2", transaction_amount: 969.2, currency_id: "USD" });
  await procesarPago(223);
  assert.equal(estado("u2").estado, "pagado");
});

test("monto distinto → revision", async () => {
  nuevoPedido("p2", 10000);
  mockPago({ id: 333, status: "approved", external_reference: "p2", transaction_amount: 1, currency_id: "PEN" });
  await procesarPago(333);
  assert.equal(estado("p2").estado, "revision");
});

test("pagado no pasa a rechazado, pero sí a reembolsado", async () => {
  mockPago({ id: 444, status: "rejected", external_reference: "p1", transaction_amount: 1398.6, currency_id: "PEN" });
  await procesarPago(444);
  assert.equal(estado("p1").estado, "pagado");

  mockPago({ id: 111, status: "refunded", external_reference: "p1", transaction_amount: 1398.6, currency_id: "PEN" });
  await procesarPago(111);
  assert.equal(estado("p1").estado, "reembolsado");
});

test("pendiente se queda pendiente; pedido inexistente se ignora", async () => {
  nuevoPedido("p3", 5000);
  mockPago({ id: 555, status: "in_process", external_reference: "p3", transaction_amount: 50, currency_id: "PEN" });
  await procesarPago(555);
  assert.equal(estado("p3").estado, "pendiente");

  mockPago({ id: 666, status: "approved", external_reference: "nada", transaction_amount: 5, currency_id: "PEN" });
  assert.deepEqual(await procesarPago(666), { ignorado: "pedido inexistente" });
});
