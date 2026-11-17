// =========================================================
// DEFINICIÓN DE LAS 9 CALCULADORAS
// -----------------------------------------------------
// regla:  cómo se calcula el total a pagar (ver src/reglas/)
// params: opciones de esa regla
//   base              'tramo1' | 'ultimo'  → precio sobre el que se aplica el descuento
//   redondeoUnitario  true → el costo por unidad se redondea a céntimos (Hadria vendedor)
//   tokens / paquetes { min, max } cantidades permitidas
// Los precios y cupones viven en src/catalogo/<id>.json
// =========================================================

export const calculadoras = [
  {
    id: "pacs-distribuidor", marca: "PACS", nombre: "PACS Distribuidor", moneda: "PEN",
    regla: "tokens", params: { base: "tramo1", tokens: { min: 200, max: 5000 } },
  },
  {
    id: "pacs-vendedor", marca: "PACS", nombre: "PACS Vendedor", moneda: "PEN",
    regla: "tokens", params: { base: "ultimo", tokens: { min: 200, max: 5000 } },
  },
  {
    id: "pacs-venta-directa", marca: "PACS", nombre: "PACS Venta Directa", moneda: "PEN",
    regla: "venta_directa_pacs",
    params: { minimoEstudios: 200, maxPorExamen: 50000, mesesAnio: 12 },
  },

  {
    id: "gphantom-distribuidor", marca: "GPhantom", nombre: "GPhantom Distribuidor", moneda: "USD",
    regla: "gphantom", params: { maxUnidades: 999 },
  },
  {
    id: "gphantom-vendedor", marca: "GPhantom", nombre: "GPhantom Vendedor", moneda: "USD",
    regla: "gphantom", params: { maxUnidades: 999 },
  },
  {
    id: "gphantom-venta-directa", marca: "GPhantom", nombre: "GPhantom Venta Directa", moneda: "USD",
    regla: "gphantom", params: { maxUnidades: 999 },
  },

  {
    id: "hadria-distribuidor", marca: "Hadria", nombre: "Hadria Distribuidor", moneda: "PEN",
    regla: "tokens_paquetes",
    params: { base: "ultimo", redondeoUnitario: false, tokens: { min: 200, max: 5000 }, paquetes: { min: 1, max: 9999 }, paquetesPorPeriodo: { semestral: 10, anual: 20 } },
  },
  {
    id: "hadria-vendedor", marca: "Hadria", nombre: "Hadria Vendedor Independiente", moneda: "PEN",
    regla: "tokens_paquetes",
    params: { base: "ultimo", redondeoUnitario: true, tokens: { min: 1, max: 99999 }, paquetes: { min: 1, max: 999 } },
  },
  {
    // Sin cupón: precio por tramo según la cantidad + instalación única en el primer pago.
    id: "hadria-venta-directa", marca: "Hadria", nombre: "Hadria Venta Directa", moneda: "PEN",
    regla: "hadria_venta_directa",
    params: { tokens: { min: 200, max: 9999 }, paquetes: { min: 1, max: 9999 } },
  },
];

