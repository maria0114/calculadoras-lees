// Redondeo "como Excel" (medio centavo hacia arriba)
export function redondear2(valor) {
  return Math.round((Number(valor) + 1e-9) * 100) / 100;
}

export function formatoMoneda(valor) {
  return redondear2(valor).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function obtenerIndiceTramo(cantidad, tramos) {
  if (cantidad <= 0) return 0;
  const i = tramos.findIndex((t) => cantidad >= t.min && cantidad <= t.max);
  if (i !== -1) return i;
  return cantidad > tramos[tramos.length - 1].max ? tramos.length - 1 : 0;
}

export function buscarCupon(codigo, cupones) {
  const limpio = (codigo || "").trim().toUpperCase();
  if (!limpio) return null;
  return Object.prototype.hasOwnProperty.call(cupones, limpio)
    ? cupones[limpio]
    : null;
}

// Precio que paga el vendedor a LEES = precio de lista − descuento.
// Sin redondear (igual que el PDF): 2.22 × 0.85 = 1.887 → se muestra 1.89
export function calcularPrecioVendedor(examen, descuentoPct) {
  return (Math.round(examen.precioLees * 100) * (100 - descuentoPct)) / 10000;
}

// Una línea (un tipo de examen)
export function calcularLinea(examen, cantidadMensual, tramos, descuentoPct, precioVentaElegido) {
  const cantidad = Number(cantidadMensual) || 0;
  const indiceTramo = obtenerIndiceTramo(cantidad, tramos);
  const precioSugerido = examen.preciosSugeridos[indiceTramo];

  const elegido = parseFloat(precioVentaElegido);
  const precioVenta =
    Number.isFinite(elegido) && elegido >= 0 ? elegido : precioSugerido;

  const precioVendedor = calcularPrecioVendedor(examen, descuentoPct);
  const gananciaPorExamen = precioVenta - precioVendedor;

  return {
    cantidad,
    indiceTramo,
    precioSugerido,
    precioVenta,
    precioVendedor,
    gananciaPorExamen,
    ingresoClienteMensual: cantidad * precioVenta,
    costoMensual: cantidad * precioVendedor,
    gananciaMensual: cantidad * gananciaPorExamen,
    gananciaAnual: cantidad * gananciaPorExamen * 12,
  };
}
