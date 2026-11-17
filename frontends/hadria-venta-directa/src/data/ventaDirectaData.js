// =========================================================
// DATOS — CALCULADORA HADRIA · VENTA DIRECTA
// -----------------------------------------------------
// Precios, tramos, paquetes e instalación se editan solo
// en este archivo. Moneda: soles (S/).
// =========================================================

// Instalación: pago único (se suma una sola vez al primer pago)
export const INSTALACION = 190;

// Cantidad máxima de exámenes al mes que se puede comprar.
// Desde el último tramo en adelante el precio se mantiene.
export const CANTIDAD_MINIMA = 200;
export const CANTIDAD_MAXIMA = 9999;

// Tramos de cantidad (los mismos 4 para todos los exámenes)
export const tramos = [
  { min: 200, max: 499, etiqueta: "200 - 499 exámenes" },
  { min: 500, max: 999, etiqueta: "500 - 999 exámenes" },
  { min: 1000, max: 2499, etiqueta: "1,000 - 2,499 exámenes" },
  { min: 2500, max: CANTIDAD_MAXIMA, etiqueta: "2,500 - 9,999 exámenes" },
];

// preciosPorTramo = precio por examen, uno por cada tramo de arriba
export const modalidadesTokens = [
  { id: "petscan", nombre: "PET Scan", codigo: "PET", preciosPorTramo: [1.65, 1.5, 1.35, 1.2] },
  { id: "mr", nombre: "Resonancias Magnéticas", codigo: "MR", preciosPorTramo: [1.25, 1.15, 1.05, 0.95] },
  { id: "tc", nombre: "Tomografías Computarizadas", codigo: "TC", preciosPorTramo: [1.1, 1.05, 0.95, 0.85] },
  { id: "mg", nombre: "Mamografías", codigo: "MG", preciosPorTramo: [1.05, 0.95, 0.85, 0.75] },
  { id: "eco", nombre: "Ecografías", codigo: "ECO", preciosPorTramo: [0.55, 0.45, 0.35, 0.25] },
  { id: "rx", nombre: "Rayos X", codigo: "RX", preciosPorTramo: [0.55, 0.45, 0.35, 0.25] },
];

// PAQUETES — "Suscripción Multiespecialidad"
// mensual = precio por mes
export const paquetes = [
  {
    id: "basico",
    nombre: "Paquete Básico",
    usuarios: 1,
    descripcion:
      "Hasta 150 exámenes al mes entre Tomografía y Resonancia, y hasta 500 exámenes al mes entre Rayos X, Mamografía y Ecografías.",
    mensual: 2388.0,
  },
  {
    id: "intermedio",
    nombre: "Paquete Intermedio",
    usuarios: 2,
    descripcion:
      "Hasta 300 exámenes al mes entre Tomografía y Resonancia, y hasta 1,000 exámenes al mes entre Rayos X, Mamografía y Ecografías.",
    mensual: 3432.0,
  },
  {
    id: "avanzado",
    nombre: "Paquete Avanzado",
    usuarios: 4,
    descripcion:
      "Hasta 700 exámenes al mes entre Tomografía y Resonancia, y hasta 2,500 exámenes al mes entre Rayos X, Mamografía y Ecografías.",
    mensual: 4608.0,
  },
];
