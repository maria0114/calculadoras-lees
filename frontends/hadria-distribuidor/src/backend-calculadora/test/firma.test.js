import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

process.env.DATABASE_URL = "x"; process.env.MP_ACCESS_TOKEN = "x"; process.env.MP_WEBHOOK_SECRET = "x";
process.env.PUBLIC_API_URL = "https://x"; process.env.FRONTEND_URL = "https://x";
const { firmaValida } = await import("../src/mercadopago.js");

const secreto = "clave-secreta";
const firmar = (dataId, reqId, ts) =>
  crypto.createHmac("sha256", secreto).update(`id:${dataId};request-id:${reqId};ts:${ts};`).digest("hex");

test("firma correcta", () => {
  const v1 = firmar("123456", "req-1", "1700000000");
  assert.ok(firmaValida({ xSignature: `ts=1700000000,v1=${v1}`, xRequestId: "req-1", dataId: "123456", secreto }));
});

test("rechaza firma alterada, otro id o sin cabecera", () => {
  const v1 = firmar("123456", "req-1", "1700000000");
  assert.ok(!firmaValida({ xSignature: `ts=1700000000,v1=${v1}`, xRequestId: "req-1", dataId: "999", secreto }));
  assert.ok(!firmaValida({ xSignature: `ts=1700000000,v1=${"0".repeat(64)}`, xRequestId: "req-1", dataId: "123456", secreto }));
  assert.ok(!firmaValida({ xSignature: undefined, xRequestId: "req-1", dataId: "123456", secreto }));
});
