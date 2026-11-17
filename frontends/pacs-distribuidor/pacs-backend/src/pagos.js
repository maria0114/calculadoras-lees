// Procesa un pago de Mercado Pago y actualiza el pedido.
// Es idempotente: se puede llamar varias veces con el mismo pago.
import { tx } from "./db.js";
import { obtenerPago } from "./mercadopago.js";

const ESTADO_PEDIDO = {
  approved: "pagado",
  authorized: "pagado",
  rejected: "rechazado",
  cancelled: "rechazado",
  refunded: "reembolsado",
  charged_back: "reembolsado",
  // pending, in_process, in_mediation → el pedido sigue "pendiente"
};

export async function procesarPago(paymentId) {
  // Siempre se consulta el pago a Mercado Pago (no se confía en el cuerpo del webhook).
  const pago = await obtenerPago(paymentId);
  const pedidoId = pago.external_reference;
  if (!pedidoId) return { ignorado: "sin external_reference" };

  return tx((c) => {
    // BEGIN IMMEDIATE ya bloquea la escritura: nadie más modifica el pedido en paralelo.
    const pedido = c.prepare("SELECT * FROM pedidos WHERE id = ?").get(pedidoId);
    if (!pedido) return { ignorado: "pedido inexistente" };

    c.prepare(
      `INSERT INTO pagos (pedido_id, mp_payment_id, estado_mp, detalle_mp, monto, moneda, respuesta)
       VALUES (?,?,?,?,?,?,?)
       ON CONFLICT (mp_payment_id) DO UPDATE
         SET estado_mp = excluded.estado_mp, detalle_mp = excluded.detalle_mp,
             respuesta = excluded.respuesta,
             actualizado_en = strftime('%Y-%m-%dT%H:%M:%fZ','now')`
    ).run(
      pedido.id, String(pago.id), pago.status, pago.status_detail ?? null,
      Number(pago.transaction_amount), pago.currency_id ?? null, JSON.stringify(pago)
    );

    let nuevo = ESTADO_PEDIDO[pago.status];
    if (!nuevo) return { pedido: pedido.id, estado: pedido.estado };

    // Un pago aprobado debe coincidir con el monto y la moneda del pedido.
    if (nuevo === "pagado") {
      const montoOk = Math.round(Number(pago.transaction_amount) * 100) === Math.round(Number(pedido.total) * 100);
      if (!montoOk || pago.currency_id !== pedido.moneda) nuevo = "revision";
    }

    // Un pedido ya pagado solo puede pasar a reembolsado/revisión, nunca a rechazado.
    if (pedido.estado === "pagado" && !["reembolsado", "revision"].includes(nuevo)) {
      return { pedido: pedido.id, estado: pedido.estado };
    }

    c.prepare(
      `UPDATE pedidos
          SET estado = ?1,
              pagado_en = CASE WHEN ?1 = 'pagado'
                               THEN COALESCE(pagado_en, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
                               ELSE pagado_en END
        WHERE id = ?2`
    ).run(nuevo, pedido.id);

    return { pedido: pedido.id, estado: nuevo };
  });
}
