import test from "node:test";
import assert from "node:assert/strict";

Object.assign(process.env, {
  DATABASE_FILE: ":memory:", MP_ACCESS_TOKEN: "TEST-x", MP_WEBHOOK_SECRET: "x",
  PUBLIC_API_URL: "https://x", FRONTEND_URL: "https://x",
});

const { inicializar, db } = await import("../src/db.js");
const { obtenerCalculadora, calcularPedido, buscarCupon } = await import("../src/reglas/index.js");
inicializar();
inicializar(); // repetirlo no duplica nada

const total = (calcId, entrada) => calcularPedido(obtenerCalculadora(calcId), entrada).totalCent / 100;
const error = (calcId, entrada) => assert.throws(() => calcularPedido(obtenerCalculadora(calcId), entrada), (e) => e.status === 400);

test("carga: 9 calculadoras, catálogos y cupones", () => {
  const n = (t) => db.prepare(`SELECT count(*) c FROM ${t}`).get().c;
  assert.equal(n("calculadoras"), 9);
  assert.equal(db.prepare("SELECT count(*) c FROM productos WHERE calculadora_id='gphantom-distribuidor'").get().c, 25);
  assert.equal(db.prepare("SELECT count(*) c FROM productos WHERE calculadora_id='pacs-distribuidor'").get().c, 8);
});

test("PACS distribuidor: PET/CT 600 con CUPON30 = 600 × 3.33 × 0.70", () => {
  assert.equal(total("pacs-distribuidor", { items: [{ productoId: "petct", cantidad: 600 }], cupon: "cupon30" }), 1398.6);
});

test("PACS distribuidor: sin cupón paga la lista del tramo 1", () => {
  assert.equal(total("pacs-distribuidor", { items: [{ productoId: "petct", cantidad: 200 }] }), 666);
});

test("PACS vendedor: 15% por defecto (precio del último tramo)", () => {
  assert.equal(total("pacs-vendedor", { items: [{ productoId: "pet", cantidad: 200 }] }), 377.4);
  assert.equal(total("pacs-vendedor", { items: [{ productoId: "pet", cantidad: 200 }], cupon: "CUPON15" }), 377.4);
});

test("PACS venta directa: pago por uso + servidor×12 + instalación − código", () => {
  const items = [{ productoId: "petct", cantidad: 300 }];
  assert.equal(total("pacs-venta-directa", { items }), 999 + 2280 + 350);
  assert.equal(total("pacs-venta-directa", { items, cupon: "PACS5" }), 3447.55);
  assert.equal(total("pacs-venta-directa", { items, opciones: { almacenamiento: "hot" } }), 999 + 2280 + 350 + 3120);
});

test("PACS venta directa: mínimo 200 estudios y almacenamiento válido", () => {
  error("pacs-venta-directa", { items: [{ productoId: "petct", cantidad: 150 }] });
  error("pacs-venta-directa", { items: [{ productoId: "petct", cantidad: 300 }], opciones: { almacenamiento: "xx" } });
});

test("cupones: vencimiento y calculadora equivocada", () => {
  assert.ok(buscarCupon("pacs-venta-directa", "PACS10", new Date("2026-12-31T23:00:00-05:00")));
  assert.equal(buscarCupon("pacs-venta-directa", "PACS10", new Date("2027-01-01T00:30:00-05:00")), null);
  assert.equal(buscarCupon("pacs-distribuidor", "PACS5"), null);
  error("pacs-distribuidor", { items: [{ productoId: "petct", cantidad: 200 }], cupon: "NOEXISTE" });
});

test("GPhantom (USD): precio + IGV 18% + envío, el cupón no cambia el total", () => {
  const items = [{ productoId: "gphantom-breast", cantidad: 2 }];
  assert.equal(total("gphantom-distribuidor", { items }), 969.2);
  assert.equal(total("gphantom-vendedor", { items, cupon: "CUPON10" }), 969.2);
  assert.equal(obtenerCalculadora("gphantom-venta-directa").moneda, "USD");
});

test("Hadria distribuidor: tokens y paquetes", () => {
  assert.equal(total("hadria-distribuidor", { items: [{ productoId: "petscan", cantidad: 300 }], cupon: "CUPON30" }), 252);
  const paq = (id, periodo, cupon) => ({ items: [{ productoId: id, cantidad: 1 }], opciones: { periodo }, cupon });
  assert.equal(total("hadria-distribuidor", paq("basico", "semestral")), 1194);
  assert.equal(total("hadria-distribuidor", paq("basico", "semestral", "CUPON10")), 1074.6);
  assert.equal(total("hadria-distribuidor", paq("intermedio", "anual", "CUPON20")), 2745.6);
  assert.equal(total("hadria-distribuidor", paq("avanzado", "anual")), 4608);
  error("hadria-distribuidor", paq("basico", "semestral", "CUPON20")); // semestral solo 10%
  error("hadria-distribuidor", paq("basico", "anual", "CUPON10"));     // anual solo 20%
  error("hadria-distribuidor", paq("basico", "anual", "CUPON30"));
  error("hadria-distribuidor", paq("basico", undefined));
  error("hadria-distribuidor", { items: [{ productoId: "basico", cantidad: 2 }], opciones: { periodo: "anual" } });
});

test("Hadria venta directa: precio por tramo + instalación S/ 190 (sin cupón)", () => {
  // PET Scan 600 → tramo 500-999 a 1.50 = 900 + 190
  assert.equal(total("hadria-venta-directa", { items: [{ productoId: "petscan", cantidad: 600 }] }), 1090);
  // Paquete Básico × 2 clientes = 4776 + 190
  assert.equal(total("hadria-venta-directa", { items: [{ productoId: "basico", cantidad: 2 }] }), 4966);
  // el cupón se ignora: esta calculadora no tiene cupones
  assert.equal(total("hadria-venta-directa", { items: [{ productoId: "petscan", cantidad: 600 }], cupon: "CUPON30" }), 1090);
  error("hadria-venta-directa", { items: [{ productoId: "petscan", cantidad: 100 }] });
  error("hadria-venta-directa", { items: [{ productoId: "petscan", cantidad: 10000 }] });
});

test("Hadria vendedor independiente: costo por examen redondeado a céntimos", () => {
  assert.equal(total("hadria-vendedor", { items: [{ productoId: "petscan", cantidad: 200 }], cupon: "CUPON15" }), 204);
  error("hadria-vendedor", { items: [{ productoId: "petscan", cantidad: 200 }], cupon: "CUPON30" }); // solo hasta 15%
  assert.equal(total("hadria-vendedor", { items: [{ productoId: "mr", cantidad: 200 }], cupon: "CUPON15" }), 162); // 0.81 por examen
  assert.equal(total("hadria-vendedor", { items: [{ productoId: "basico", cantidad: 1 }], cupon: "CUPON15" }), 2029.8); // 2,388 − 358.20
  error("hadria-vendedor", { items: [{ productoId: "petscan", cantidad: 100000 }] }); // máximo 99,999
});

test("validaciones: mezclar tokens y paquetes, cantidades, repetidos, producto ajeno", () => {
  error("hadria-distribuidor", { items: [{ productoId: "petscan", cantidad: 300 }, { productoId: "basico", cantidad: 1 }] });
  error("pacs-distribuidor", { items: [{ productoId: "petct", cantidad: 100 }] });
  error("pacs-distribuidor", { items: [{ productoId: "petct", cantidad: 300.5 }] });
  error("pacs-distribuidor", { items: [{ productoId: "petct", cantidad: 300 }, { productoId: "petct", cantidad: 300 }] });
  error("pacs-distribuidor", { items: [{ productoId: "gphantom-breast", cantidad: 300 }] });
  error("pacs-distribuidor", { items: [] });
});
