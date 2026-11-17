// =========================================================
// PRECIOS — misma regla que la calculadora del frontend
// El costo del distribuidor = precio del PRIMER tramo (200-499)
// menos el descuento del cupón. El servidor SIEMPRE recalcula
// el total: nunca se confía en montos que manda el navegador.
// =========================================================

export const MIN_EXAMENES = 200;
export const MAX_EXAMENES = 5000;

// Todo en céntimos enteros para no arrastrar errores de decimales.
export function calcularLinea(precioListaTramo1, cantidad, descuentoPct) {
  const listaCent = Math.round(Number(precioListaTramo1) * 100);
  const unitarioCent = (listaCent * (100 - descuentoPct)) / 100; // puede tener fracción
  const subtotalCent = Math.round(cantidad * unitarioCent + 1e-9);

  return {
    precioLista: listaCent / 100,
    precioUnitario: unitarioCent / 100,   // ej. 2.331
    subtotal: subtotalCent / 100,         // ej. 1398.60 (600 × 2.331)
    subtotalCent,
  };
}

// items: [{ examenId, cantidad }]  catalogo: Map(examenId -> precioTramo1)
export function calcularPedido(items, catalogo, descuentoPct) {
  const lineas = items.map((it) => {
    const precio = catalogo.get(it.examenId);
    return { examenId: it.examenId, cantidad: it.cantidad, ...calcularLinea(precio, it.cantidad, descuentoPct) };
  });

  const totalCent = lineas.reduce((t, l) => t + l.subtotalCent, 0);

  // Subtotal a precio de lista (sin cupón) y descuento = subtotal − total.
  const subtotalCent = lineas.reduce(
    (t, l) => t + Math.round(l.cantidad * l.precioLista * 100 + 1e-9), 0
  );

  return {
    lineas,
    total: totalCent / 100,
    totalCent,
    subtotal: subtotalCent / 100,
    descuento: (subtotalCent - totalCent) / 100,
  };
}

// Valida y normaliza el cuerpo recibido. Lanza Error con .status = 400.
export function validarItems(items, examenesValidos) {
  const fallo = (msg) => Object.assign(new Error(msg), { status: 400 });

  if (!Array.isArray(items) || items.length === 0) throw fallo("Debes elegir al menos un examen.");

  const vistos = new Set();
  return items.map((it) => {
    const examenId = String(it?.examenId ?? "");
    const cantidad = Number(it?.cantidad);

    if (!examenesValidos.has(examenId)) throw fallo(`Examen no válido: ${examenId}`);
    if (vistos.has(examenId)) throw fallo(`Examen repetido: ${examenId}`);
    vistos.add(examenId);

    if (!Number.isInteger(cantidad) || cantidad < MIN_EXAMENES || cantidad > MAX_EXAMENES) {
      throw fallo(`La cantidad de ${examenId} debe ser un entero entre ${MIN_EXAMENES} y ${MAX_EXAMENES}.`);
    }
    return { examenId, cantidad };
  });
}
