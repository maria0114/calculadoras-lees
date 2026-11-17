import test from "node:test";
import assert from "node:assert/strict";
import { calcularLinea, calcularPedido, validarItems } from "../src/pricing.js";

test("PET/CT 600 exámenes con 30%: 2.331 c/u = 1398.60", () => {
  const l = calcularLinea(3.33, 600, 30);
  assert.equal(l.precioUnitario, 2.331);
  assert.equal(l.subtotal, 1398.6);
});

test("sin cupón se cobra la lista del tramo 1", () => {
  assert.equal(calcularLinea(3.33, 200, 0).subtotal, 666);
});

test("total = suma de subtotales", () => {
  const cat = new Map([["petct", 3.33], ["rx", 0.9]]);
  const r = calcularPedido([{ examenId: "petct", cantidad: 600 }, { examenId: "rx", cantidad: 200 }], cat, 30);
  assert.equal(r.total, 1398.6 + 126);
});

test("valida cantidades y exámenes", () => {
  const ok = new Set(["petct"]);
  assert.throws(() => validarItems([], ok), /al menos un examen/);
  assert.throws(() => validarItems([{ examenId: "x", cantidad: 300 }], ok), /no válido/);
  assert.throws(() => validarItems([{ examenId: "petct", cantidad: 100 }], ok), /entre 200 y 5000/);
  assert.throws(() => validarItems([{ examenId: "petct", cantidad: 300.5 }], ok), /entero/);
  assert.throws(() => validarItems([{ examenId: "petct", cantidad: 300 }, { examenId: "petct", cantidad: 300 }], ok), /repetido/);
  assert.deepEqual(validarItems([{ examenId: "petct", cantidad: "300" }], ok), [{ examenId: "petct", cantidad: 300 }]);
});

test("subtotal a precio de lista y descuento del cupón", () => {
  const cat = new Map([["petct", 3.33]]);
  const r = calcularPedido([{ examenId: "petct", cantidad: 600 }], cat, 30);
  assert.equal(r.subtotal, 1998);
  assert.equal(r.total, 1398.6);
  assert.equal(r.descuento, 599.4);
});
