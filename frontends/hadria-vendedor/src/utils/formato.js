// Redondeo "como Excel" (medio centavo hacia arriba)
export const redondear2 = (v) => Math.round((Number(v) + 1e-9) * 100) / 100;

export const sol = (v) =>
  "S/ " +
  redondear2(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Devuelve el % del cupón, o null si está vacío o no existe
export function buscarCupon(codigo, cupones) {
  const limpio = (codigo || "").trim().toUpperCase();
  if (!limpio) return null;
  return Object.prototype.hasOwnProperty.call(cupones, limpio) ? cupones[limpio] : null;
}

export function indiceTramo(cantidad, tramos) {
  const i = tramos.findIndex((t) => cantidad >= t.min && cantidad <= t.max);
  if (i !== -1) return i;
  return cantidad > tramos[tramos.length - 1].max ? tramos.length - 1 : 0;
}

// Lo que paga el vendedor por examen: mejor precio B2B menos el cupón
export const costoExamen = (modalidad, pct) => {
  const p = modalidad.preciosPorTramoB2B;
  return redondear2(p[p.length - 1] * (1 - pct / 100));
};

// Una línea de tokens (un tipo de examen)
export function lineaToken(m, cantidad, precioElegido, tramos, pct) {
  const cant = Number(cantidad) || 0;
  const i = indiceTramo(cant, tramos);
  const sugerido = m.preciosPorTramoB2B[i];
  const elegido = parseFloat(precioElegido);
  const precio = Number.isFinite(elegido) && elegido >= 0 ? elegido : sugerido;
  const costo = costoExamen(m, pct);
  const gUnidad = redondear2(precio - costo);
  return {
    id: m.id,
    concepto: `${m.nombre} · tramo ${tramos[i].etiqueta}`,
    cantidad: cant, unidad: "exámenes/mes",
    precio, total: precio * cant,
    costo: costo * cant, gMes: gUnidad * cant,
  };
}

// Una línea de paquetes: la ganancia es el % del cupón sobre el precio
export function lineaPaquete(p, clientes, pct) {
  const n = Number(clientes) || 0;
  const g = redondear2((p.mensual * pct) / 100);
  return {
    id: p.id,
    concepto: `${p.nombre} · ${p.usuarios} usuario${p.usuarios > 1 ? "s" : ""}`,
    cantidad: n, unidad: "clientes",
    precio: p.mensual, total: p.mensual * n,
    costo: (p.mensual - g) * n, gMes: g * n,
  };
}
