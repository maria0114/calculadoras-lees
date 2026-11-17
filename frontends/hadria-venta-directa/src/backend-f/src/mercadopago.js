// Cliente mínimo de la API de Mercado Pago (sin SDK, solo fetch).
import crypto from "node:crypto";
import { config } from "./config.js";

const API = "https://api.mercadopago.com";

async function mp(path, opciones = {}) {
  const res = await fetch(`${API}${path}`, {
    ...opciones,
    headers: {
      Authorization: `Bearer ${config.mpAccessToken}`,
      "Content-Type": "application/json",
      ...opciones.headers,
    },
  });
  const cuerpo = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(`Mercado Pago ${res.status}: ${JSON.stringify(cuerpo)}`), { status: 502 });
  }
  return cuerpo;
}

// Crea la preferencia de Checkout Pro con UN solo ítem por el total del pedido
// (así los descuentos y cargos cuadran exactos al céntimo).
// Devuelve { id, init_point, sandbox_init_point }.
export function crearPreferencia({ pedido, cliente, titulo, descripcion, origenRetorno }) {
  const https = origenRetorno.startsWith("https://");
  const volver = `${origenRetorno}/pago/resultado?pedido=${pedido.id}`;

  return mp("/checkout/preferences", {
    method: "POST",
    headers: { "X-Idempotency-Key": pedido.id },
    body: JSON.stringify({
      items: [{
        id: pedido.id,
        title: titulo.slice(0, 250),
        description: descripcion.slice(0, 250),
        quantity: 1,
        currency_id: pedido.monedaCobro,
        unit_price: pedido.totalCobroCent / 100,
      }],
      payer: { name: cliente.nombre, email: cliente.email },
      external_reference: pedido.id, // así el webhook sabe a qué pedido pertenece
      notification_url: `${config.publicApiUrl}/api/mercadopago/webhook`,
      back_urls: { success: volver, pending: volver, failure: volver },
      ...(https ? { auto_return: "approved" } : {}),
      statement_descriptor: "LEES",
    }),
  });
}

export function obtenerPago(paymentId) {
  return mp(`/v1/payments/${encodeURIComponent(paymentId)}`);
}

// Verifica la firma del webhook (cabecera x-signature).
// Manifiesto: id:<data.id>;request-id:<x-request-id>;ts:<ts>;
export function firmaValida({ xSignature, xRequestId, dataId, secreto }) {
  if (!xSignature || !dataId) return false;

  const partes = Object.fromEntries(
    xSignature.split(",").map((p) => p.trim().split("=").map((x) => x.trim()))
  );
  const { ts, v1 } = partes;
  if (!ts || !v1) return false;

  const id = /^[a-z0-9]+$/i.test(String(dataId)) ? String(dataId).toLowerCase() : String(dataId);
  const manifiesto = `id:${id};request-id:${xRequestId ?? ""};ts:${ts};`;

  const esperado = crypto.createHmac("sha256", secreto).update(manifiesto).digest("hex");

  const a = Buffer.from(esperado);
  const b = Buffer.from(v1);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
