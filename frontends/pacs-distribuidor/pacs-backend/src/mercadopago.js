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

// Crea la preferencia de Checkout Pro. Devuelve { id, init_point, sandbox_init_point }.
export function crearPreferencia({ pedido, distribuidor, lineas, nombresExamen }) {
  const https = config.frontendUrl.startsWith("https://");

  return mp("/checkout/preferences", {
    method: "POST",
    headers: { "X-Idempotency-Key": pedido.id },
    body: JSON.stringify({
      items: lineas.map((l) => ({
        id: l.examenId,
        title: `${nombresExamen.get(l.examenId)} x${l.cantidad} exámenes`,
        quantity: 1,
        currency_id: "PEN",
        unit_price: l.subtotal, // total de la línea (cantidad × precio unitario), 2 decimales
      })),
      payer: { name: distribuidor.nombre, email: distribuidor.email },
      external_reference: pedido.id, // así el webhook sabe a qué pedido pertenece
      notification_url: `${config.publicApiUrl}/api/mercadopago/webhook`,
      back_urls: {
        success: `${config.frontendUrl}/pago/resultado?pedido=${pedido.id}`,
        pending: `${config.frontendUrl}/pago/resultado?pedido=${pedido.id}`,
        failure: `${config.frontendUrl}/pago/resultado?pedido=${pedido.id}`,
      },
      ...(https ? { auto_return: "approved" } : {}),
      statement_descriptor: "PACS",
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
