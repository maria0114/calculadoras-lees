// =========================================================
// DATOS — CALCULADORA HADRIA PARA VENDEDORES INDEPENDIENTES
// Precios, tramos, paquetes y cupones se editan solo aquí.
// Moneda: soles (S/).
// =========================================================

// Cantidad de exámenes al mes que se puede vender (el deslizador va de MIN a MAX)
export const CANTIDAD_MINIMA = 200;
export const CANTIDAD_MAXIMA = 99999;

// Tramos de cantidad (exámenes al mes), iguales para todos los exámenes
export const tramos = [
  { min: 200, max: 499, etiqueta: "200 - 499 exámenes" },
  { min: 500, max: 999, etiqueta: "500 - 999 exámenes" },
  { min: 1000, max: 2499, etiqueta: "1,000 - 2,499 exámenes" },
  { min: 2500, max: CANTIDAD_MAXIMA, etiqueta: "2,500 - 99,999 exámenes" },
];

// preciosPorTramoB2B = precio sugerido de venta al cliente, uno por tramo.
// El precio que paga el vendedor a Lees (sin cupón) es el del último tramo.
export const modalidadesTokens = [
  { id: "petscan", nombre: "PET Scan", codigo: "PET", preciosPorTramoB2B: [1.65, 1.5, 1.35, 1.2] },
  { id: "mr", nombre: "Resonancias Magnéticas", codigo: "MR", preciosPorTramoB2B: [1.25, 1.15, 1.05, 0.95] },
  { id: "tc", nombre: "Tomografías Computarizadas", codigo: "TC", preciosPorTramoB2B: [1.1, 1.05, 0.95, 0.85] },
  { id: "mg", nombre: "Mamografías", codigo: "MG", preciosPorTramoB2B: [1.05, 0.95, 0.85, 0.75] },
  { id: "eco", nombre: "Ecografías", codigo: "ECO", preciosPorTramoB2B: [0.55, 0.45, 0.35, 0.25] },
  { id: "rx", nombre: "Rayos X", codigo: "RX", preciosPorTramoB2B: [0.55, 0.45, 0.35, 0.25] },
];

// El vendedor DEBE escribir el cupón. Para vendedores independientes
// el descuento llega solo hasta el 15%.
export const cupones = {
  CUPON10: 10,
  CUPON15: 15,
};

// mensual = precio al cliente final por mes
export const paquetes = [
  {
    id: "basico", nombre: "Paquete Básico", usuarios: 1, mensual: 2388,
    descripcion: "Hasta 150 exámenes al mes entre Tomografía y Resonancia, y hasta 500 entre Rayos X, Mamografía y Ecografías.",
  },
  {
    id: "intermedio", nombre: "Paquete Intermedio", usuarios: 2, mensual: 3432,
    descripcion: "Hasta 300 exámenes al mes entre Tomografía y Resonancia, y hasta 1,000 entre Rayos X, Mamografía y Ecografías.",
  },
  {
    id: "avanzado", nombre: "Paquete Avanzado", usuarios: 4, mensual: 4608,
    descripcion: "Hasta 700 exámenes al mes entre Tomografía y Resonancia, y hasta 2,500 entre Rayos X, Mamografía y Ecografías.",
  },
];
