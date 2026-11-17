// =========================================================
// REGLA "venta_directa_pacs"
// -----------------------------------------------------
// Total = pago por uso (exámenes × precio de su tramo)
//       + servidor compartido (mensual × 12) + instalación (única)
//       + almacenamiento opcional (mensual × 12)
//       − código de descuento (porcentaje o monto) sobre ese total.
// Mínimo: 200 estudios entre todas las modalidades del plan.
// =========================================================
import { aCent, fallo, leerCantidad, leerItems, redondear } from "./comun.js";

const indiceTramo = (q) => (q >= 2500 ? 3 : q >= 1000 ? 2 : q >= 500 ? 1 : 0);

export function calcularVentaDirectaPacs({ calc, productos, items, cupon, opciones }) {
  const p = calc.params;
  const lista = leerItems(items, productos, ["token"]);

  const lineas = lista.map(({ producto, cantidad }) => {
    const q = leerCantidad(cantidad, { min: 1, max: p.maxPorExamen }, producto.nombre);
    const unitCent = aCent(producto.datos.precios[indiceTramo(q)]);
    return {
      productoId: producto.id,
      titulo: `${producto.nombre} x${q} exámenes`,
      cantidad: q,
      subtotalCent: q * unitCent,
    };
  });

  const totalEstudios = lineas.reduce((t, l) => t + l.cantidad, 0);
  if (totalEstudios < p.minimoEstudios) {
    throw fallo(`El plan necesita al menos ${p.minimoEstudios} estudios (faltan ${p.minimoEstudios - totalEstudios}).`);
  }

  // Cargos obligatorios
  const servidor = productos.get("servidor");
  const instalacion = productos.get("instalacion");
  if (!servidor || !instalacion) throw fallo("Catálogo incompleto.", 500);

  lineas.push({
    productoId: "servidor",
    titulo: `${servidor.nombre} (${p.mesesAnio} meses)`,
    cantidad: p.mesesAnio,
    subtotalCent: aCent(servidor.datos.mensual) * p.mesesAnio,
  });
  lineas.push({
    productoId: "instalacion",
    titulo: "Instalación (pago único)",
    cantidad: 1,
    subtotalCent: aCent(instalacion.datos.unico),
  });

  // Almacenamiento opcional
  const tipo = opciones?.almacenamiento ?? null;
  if (tipo !== null) {
    const almacenamiento = productos.get(`storage-${tipo}`);
    if (!["hot", "cold"].includes(tipo) || !almacenamiento) throw fallo("Tipo de almacenamiento no válido.");

    lineas.push({
      productoId: almacenamiento.id,
      titulo: `${almacenamiento.nombre} (${p.mesesAnio} meses)`,
      cantidad: p.mesesAnio,
      subtotalCent: aCent(almacenamiento.datos.mensual) * p.mesesAnio,
    });
  }

  const subtotalCent = lineas.reduce((t, l) => t + l.subtotalCent, 0);

  let descuentoCent = 0;
  if (cupon) {
    const bruto = cupon.tipo === "porcentaje" ? (subtotalCent * cupon.valor) / 100 : aCent(cupon.valor);
    descuentoCent = redondear(Math.min(bruto, subtotalCent)); // nunca más de lo que se cobra
  }

  return {
    lineas,
    subtotalCent,
    descuentoCent,
    totalCent: subtotalCent - descuentoCent,
    cuponAplicado: cupon?.codigo ?? null,
  };
}
