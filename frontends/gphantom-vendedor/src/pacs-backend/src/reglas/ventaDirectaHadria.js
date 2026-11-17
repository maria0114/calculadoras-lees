// =========================================================
// REGLA "hadria_venta_directa" (sin cupón)
// -----------------------------------------------------
// Tokens:   cantidad × precio del tramo de esa cantidad (redondeado a céntimos por línea)
// Paquetes: clientes × precio mensual
// Primer pago = total mensual + instalación (pago único).
// Un pedido es de tokens O de paquetes, no mezcla.
// =========================================================
import { aCent, fallo, leerCantidad, leerItems, redondear } from "./comun.js";

const indiceTramo = (q) => (q >= 2500 ? 3 : q >= 1000 ? 2 : q >= 500 ? 1 : 0);

export function calcularHadriaVentaDirecta({ calc, productos, items }) {
  const p = calc.params;
  const lista = leerItems(items, productos, ["token", "paquete"]);

  if (new Set(lista.map((l) => l.producto.categoria)).size > 1) {
    throw fallo("No puedes mezclar exámenes (tokens) con paquetes en el mismo pedido.");
  }

  const lineas = lista.map(({ producto, cantidad }) => {
    if (producto.categoria === "token") {
      const q = leerCantidad(cantidad, p.tokens, producto.nombre);
      const unitCent = aCent(producto.datos.precios[indiceTramo(q)]);
      return {
        productoId: producto.id,
        titulo: `${producto.nombre} x${q} exámenes (mensual)`,
        cantidad: q,
        subtotalCent: redondear(q * unitCent),
      };
    }

    const n = leerCantidad(cantidad, p.paquetes, producto.nombre);
    return {
      productoId: producto.id,
      titulo: `${producto.nombre} x${n} cliente${n > 1 ? "s" : ""} (mensual)`,
      cantidad: n,
      subtotalCent: n * aCent(producto.datos.mensual),
    };
  });

  const instalacion = productos.get("instalacion");
  if (!instalacion) throw fallo("Catálogo incompleto.", 500);

  lineas.push({
    productoId: "instalacion",
    titulo: "Instalación (pago único)",
    cantidad: 1,
    subtotalCent: aCent(instalacion.datos.unico),
  });

  const totalCent = lineas.reduce((t, l) => t + l.subtotalCent, 0);

  return { lineas, subtotalCent: totalCent, descuentoCent: 0, totalCent, cuponAplicado: null };
}
