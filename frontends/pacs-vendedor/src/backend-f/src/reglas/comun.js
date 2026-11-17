// Utilidades comunes de las reglas. Todo el dinero se maneja en CÉNTIMOS enteros.

export const fallo = (msg, status = 400) => Object.assign(new Error(msg), { status });

// Redondeo "como Excel": medio céntimo se aleja de cero.
export const redondear = (v) => {
  const n = Number(v) || 0;
  return (n < 0 ? -1 : 1) * Math.round(Math.abs(n) + 1e-9);
};

export const aCent = (soles) => Math.round(Number(soles) * 100 + 1e-9);

// Lee y valida una cantidad entera dentro de [min, max].
export function leerCantidad(valor, { min, max }, nombre) {
  const n = Number(valor);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw fallo(`La cantidad de ${nombre} debe ser un entero entre ${min} y ${max}.`);
  }
  return n;
}

// Valida la lista de ítems [{ productoId, cantidad }] y los cruza con el catálogo.
export function leerItems(items, productos, categoriasValidas) {
  if (!Array.isArray(items) || items.length === 0) throw fallo("Debes elegir al menos un producto.");
  if (items.length > 100) throw fallo("Demasiados productos en el pedido.");

  const vistos = new Set();
  return items.map((it) => {
    const id = String(it?.productoId ?? "");
    const producto = productos.get(id);

    if (!producto || !categoriasValidas.includes(producto.categoria)) {
      throw fallo(`Producto no válido: ${id}`);
    }
    if (vistos.has(id)) throw fallo(`Producto repetido: ${id}`);
    vistos.add(id);

    return { producto, cantidad: it.cantidad };
  });
}

// Descuento por cupón de porcentaje: devuelve el % (o el defecto si no hay cupón).
export function porcentajeDe(cupon, defecto = 0) {
  if (!cupon) return defecto;
  if (cupon.tipo !== "porcentaje") throw fallo("Este cupón no aplica a esta calculadora.");
  return cupon.valor;
}
