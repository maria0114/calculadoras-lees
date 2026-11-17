// =========================================================
// FORMATO Y CÁLCULO — CALCULADORA VENTA DIRECTA
// =========================================================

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

export function obtenerTramo(cantidad, tramos) {
  return tramos[obtenerIndiceTramo(cantidad, tramos)];
}

// Una línea de tokens: precio por examen según el tramo de la cantidad
export function calcularLineaToken(modalidad, cantidadMensual, tramos) {
  const cantidad = Number(cantidadMensual) || 0;
  const indiceTramo = obtenerIndiceTramo(cantidad, tramos);
  const precioExamen = modalidad.preciosPorTramo[indiceTramo];
  return {
    cantidad,
    indiceTramo,
    precioExamen,
    importeMensual: redondear2(cantidad * precioExamen),
  };
}

// Una línea de paquetes
export function calcularLineaPaquete(paquete, cantidad) {
  const n = Number(cantidad) || 0;
  return { cantidad: n, importeMensual: redondear2(paquete.mensual * n) };
}
