// Crea un pedido: calcula el total en el servidor, lo guarda y genera el pago en Mercado Pago.
import crypto from "node:crypto";

import { config } from "./config.js";
import { db, tx } from "./db.js";
import { calcularPedido } from "./reglas/index.js";
import { resolverCobro } from "./cobro.js";
import { crearPreferencia } from "./mercadopago.js";

const aUnidades = (cent) => cent / 100;

export async function crearPedido({ calc, cliente, cupon, items, opciones, origenRetorno }) {

  // El total SIEMPRE lo calcula el servidor con el catálogo de la BD.
  const r = calcularPedido(calc, { items, cupon, opciones });
  const cobro = resolverCobro(calc.moneda, r.totalCent);

  const pedidoId = crypto.randomUUID();

  tx((c) => {
    c.prepare(
      `INSERT INTO clientes (nombre, email) VALUES (?, ?)
       ON CONFLICT (email) DO UPDATE SET nombre = excluded.nombre`
    ).run(cliente.nombre, cliente.email);
    const cli = c.prepare("SELECT id FROM clientes WHERE email = ?").get(cliente.email);

    c.prepare(
      `INSERT INTO pedidos (id, calculadora_id, cliente_id, cupon_codigo, moneda, subtotal_cent, descuento_cent,
                            total_cent, moneda_cobro, total_cobro_cent, tipo_cambio)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`
    ).run(pedidoId, calc.id, cli.id, r.cuponAplicado, calc.moneda, r.subtotalCent, r.descuentoCent,
          r.totalCent, cobro.monedaCobro, cobro.totalCobroCent, cobro.tipoCambio);

    const ins = c.prepare(
      "INSERT INTO pedido_items (pedido_id, producto_id, titulo, cantidad, subtotal_cent) VALUES (?,?,?,?,?)"
    );
    for (const l of r.lineas) ins.run(pedidoId, l.productoId, l.titulo, l.cantidad, l.subtotalCent);
  });

  const codigo = `${calc.marca.toUpperCase()}-${pedidoId.slice(0, 8).toUpperCase()}`;

  let pref;
  try {
    pref = await crearPreferencia({
      pedido: { id: pedidoId, monedaCobro: cobro.monedaCobro, totalCobroCent: cobro.totalCobroCent },
      cliente,
      titulo: `${calc.nombre} - Pedido ${codigo}`,
      descripcion: r.lineas.map((l) => l.titulo).join("; "),
      origenRetorno,
    });
  } catch (e) {
    db.prepare("UPDATE pedidos SET estado = 'error' WHERE id = ?").run(pedidoId);
    throw e;
  }

  db.prepare("UPDATE pedidos SET mp_preference_id = ? WHERE id = ?").run(pref.id, pedidoId);

  // En pruebas (token TEST-) Mercado Pago devuelve también sandbox_init_point.
  const initPoint = config.mpAccessToken.startsWith("TEST-") && pref.sandbox_init_point
    ? pref.sandbox_init_point
    : pref.init_point;

  return {
    pedidoId,
    codigo,
    calculadora: calc.id,
    moneda: calc.moneda,
    subtotal: aUnidades(r.subtotalCent),
    descuento: aUnidades(r.descuentoCent),
    total: aUnidades(r.totalCent),
    monedaCobro: cobro.monedaCobro,
    totalCobro: aUnidades(cobro.totalCobroCent),
    estado: "pendiente",
    lineas: r.lineas.map((l) => ({
      productoId: l.productoId, titulo: l.titulo, cantidad: l.cantidad, subtotal: aUnidades(l.subtotalCent),
    })),
    initPoint,
  };
}
