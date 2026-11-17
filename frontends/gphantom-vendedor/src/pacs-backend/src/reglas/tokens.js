// =========================================================
// REGLA "tokens" y "tokens_paquetes"
// -----------------------------------------------------
// Lo que se paga a LEES:
//  - Tokens:   cantidad × (precio base × (1 − %cupón))
//              base = precio del primer tramo ('tramo1') o del último ('ultimo')
//  - Paquetes: clientes × (precio mensual − ganancia), ganancia = mensual × %cupón
// Un pedido es de tokens O de paquetes, no mezcla.
// =========================================================
import { aCent, fallo, leerCantidad, leerItems, porcentajeDe, redondear } from "./comun.js";

export function calcularTokensPaquetes({ calc, productos, items, cupon }) {
  const p = calc.params;
  const permitePaquetes = calc.regla === "tokens_paquetes";
  const pct = porcentajeDe(cupon, p.descuentoDefecto ?? 0);

  const lista = leerItems(items, productos, permitePaquetes ? ["token", "paquete"] : ["token"]);

  const categorias = new Set(lista.map((l) => l.producto.categoria));
  if (categorias.size > 1) throw fallo("No puedes mezclar exámenes (tokens) con paquetes en el mismo pedido.");

  const lineas = lista.map(({ producto, cantidad }) => {
    if (producto.categoria === "token") {
      const q = leerCantidad(cantidad, p.tokens, producto.nombre);
      const precios = producto.datos.precios;
      const baseCent = aCent(p.base === "tramo1" ? precios[0] : precios[precios.length - 1]);

      let unitCent = (baseCent * (100 - pct)) / 100;
      if (p.redondeoUnitario) unitCent = redondear(unitCent);

      return {
        productoId: producto.id,
        titulo: `${producto.nombre} x${q} exámenes`,
        cantidad: q,
        subtotalCent: redondear(q * unitCent),
        listaCent: q * baseCent,
      };
    }

    // Paquete
    const n = leerCantidad(cantidad, p.paquetes, producto.nombre);
    const mensualCent = aCent(producto.datos.mensual);

    let gananciaCent = (mensualCent * pct) / 100;
    if (p.redondeoUnitario) gananciaCent = redondear(gananciaCent);

    return {
      productoId: producto.id,
      titulo: `${producto.nombre} x${n} cliente${n > 1 ? "s" : ""} (mensual)`,
      cantidad: n,
      subtotalCent: redondear(n * (mensualCent - gananciaCent)),
      listaCent: n * mensualCent,
    };
  });

  const totalCent = lineas.reduce((t, l) => t + l.subtotalCent, 0);
  const subtotalCent = lineas.reduce((t, l) => t + l.listaCent, 0);

  return {
    lineas,
    subtotalCent,
    descuentoCent: subtotalCent - totalCent,
    totalCent,
    cuponAplicado: cupon?.codigo ?? null,
  };
}
