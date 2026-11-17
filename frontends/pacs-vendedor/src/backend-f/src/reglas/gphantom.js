// =========================================================
// REGLA "gphantom" (en dólares)
// -----------------------------------------------------
// Por unidad: precio sin IGV + IGV (18%, redondeado a céntimos) + envío.
// Los cupones de GPhantom solo reparten márgenes de ganancia: NO cambian
// lo que se paga, por eso no se aplican aquí.
// =========================================================
import { aCent, leerCantidad, leerItems, redondear } from "./comun.js";

export function calcularGphantom({ calc, productos, items }) {
  const p = calc.params;
  const lista = leerItems(items, productos, ["modelo"]);

  const lineas = lista.map(({ producto, cantidad }) => {
    const q = leerCantidad(cantidad, { min: 1, max: p.maxUnidades }, producto.nombre);

    const precioCent = aCent(producto.datos.precio);
    const conIgvCent = redondear((precioCent * (100 + p.igvPct)) / 100);
    const unitCent = conIgvCent + aCent(producto.datos.envio);

    return {
      productoId: producto.id,
      titulo: `${producto.nombre} x${q} (incl. IGV y envío)`,
      cantidad: q,
      subtotalCent: q * unitCent,
    };
  });

  const totalCent = lineas.reduce((t, l) => t + l.subtotalCent, 0);

  return { lineas, subtotalCent: totalCent, descuentoCent: 0, totalCent, cuponAplicado: null };
}
