// =========================================================
// DATOS — CALCULADORA PACS PARA VENDEDORES (solo tokens)
// Todo precio / regla se edita únicamente en este archivo.
// =========================================================

// Tramos de cantidad (exámenes al mes de tu cliente)
export const tramos = [
  { min: 200, max: 499, etiqueta: "200 - 499 exámenes" },
  { min: 500, max: 999, etiqueta: "500 - 999 exámenes" },
  { min: 1000, max: 2499, etiqueta: "1,000 - 2,499 exámenes" },
  { min: 2500, max: 5000, etiqueta: "2,500 - 5,000 exámenes" },
];

// "precioLees" = precio de lista que da LEES (antes del cupón).
// "preciosSugeridos" = precio recomendado para vender al cliente,
//                      uno por tramo (mismo orden que "tramos").
export const examenes = [
  { id: "pet", nombre: "PET/CT", codigo: "PET", precioLees: 2.22, preciosSugeridos: [3.33, 2.96, 2.59, 2.22] },
  { id: "mn", nombre: "Medicina Nuclear", codigo: "MN", precioLees: 1.95, preciosSugeridos: [2.90, 2.55, 2.25, 1.95] },
  { id: "rm", nombre: "Resonancia Magnética", codigo: "RM", precioLees: 1.80, preciosSugeridos: [2.70, 2.40, 2.10, 1.80] },
  { id: "tc", nombre: "Tomografía Computarizada", codigo: "TC", precioLees: 1.50, preciosSugeridos: [2.25, 2.00, 1.75, 1.50] },
  { id: "mg", nombre: "Mamografía", codigo: "MG", precioLees: 1.60, preciosSugeridos: [2.20, 2.00, 1.80, 1.60] },
  { id: "eco", nombre: "Ecografía", codigo: "ECO", precioLees: 0.74, preciosSugeridos: [1.12, 1.00, 0.87, 0.74] },
  { id: "rx", nombre: "Rayos X", codigo: "RX", precioLees: 0.60, preciosSugeridos: [0.90, 0.80, 0.70, 0.60] },
  { id: "otros", nombre: "Otros", codigo: "OTR", precioLees: 0.56, preciosSugeridos: [0.85, 0.76, 0.66, 0.56] },
];

// Descuento del vendedor. Por defecto 15% (como en el PDF).
// Si ingresa un cupón válido se usa el % del cupón.
export const descuentoBaseVendedorPct = 15;

export const cuponesVendedor = {
  CUPON15: 15,
  // CUPON20: 20,   ← agrega más aquí
};
