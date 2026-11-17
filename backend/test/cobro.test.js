import test from "node:test";
import assert from "node:assert/strict";

Object.assign(process.env, {
  DATABASE_FILE: ":memory:", MP_ACCESS_TOKEN: "TEST-x", MP_WEBHOOK_SECRET: "x",
  PUBLIC_API_URL: "https://x", FRONTEND_URL: "https://x",
  MP_COBRAR_EN_USD: "false", TIPO_CAMBIO_USD_PEN: "3.75",
});

const { resolverCobro } = await import("../src/cobro.js");

test("USD se convierte a soles con el tipo de cambio configurado", () => {
  assert.deepEqual(resolverCobro("USD", 96920), { monedaCobro: "PEN", totalCobroCent: 363450, tipoCambio: 3.75 });
});

test("PEN no se toca", () => {
  assert.deepEqual(resolverCobro("PEN", 12345), { monedaCobro: "PEN", totalCobroCent: 12345, tipoCambio: null });
});
