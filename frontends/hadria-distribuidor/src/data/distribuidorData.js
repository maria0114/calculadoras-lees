// =========================================================
// DATOS — CALCULADORA HADRIA PARA DISTRIBUIDORES
// -----------------------------------------------------
// Precios y reglas de negocio. Lo que cambie (cupones,
// precios, paquetes) se edita solo en este archivo.
// =========================================================


// =========================================================
// TRAMOS DE CANTIDAD (los mismos 4 para todos los exámenes)
// =========================================================

export const tramos = [
  { min: 200, max: 499, etiqueta: "200 - 499 exámenes" },
  { min: 500, max: 999, etiqueta: "500 - 999 exámenes" },
  { min: 1000, max: 2499, etiqueta: "1,000 - 2,499 exámenes" },
  { min: 2500, max: 5000, etiqueta: "2,500 - 5,000 exámenes" },
];


// =========================================================
// EXÁMENES (TOKENS)
// -----------------------------------------------------
// "preciosPorTramoB2B" = precio público B2B por examen (lo
// que paga el cliente final), un valor por cada tramo de
// arriba, en el mismo orden.
// =========================================================

export const modalidadesTokens = [
  {
    id: "petscan",
    nombre: "PET Scan",
    codigo: "PET",
    preciosPorTramoB2B: [1.65, 1.50, 1.35, 1.20],
  },
  {
    id: "mr",
    nombre: "Resonancias Magnéticas",
    codigo: "MR",
    preciosPorTramoB2B: [1.25, 1.15, 1.05, 0.95],
  },
  {
    id: "tc",
    nombre: "Tomografías Computarizadas",
    codigo: "TC",
    preciosPorTramoB2B: [1.10, 1.05, 0.95, 0.85],
  },
  {
    id: "mg",
    nombre: "Mamografías",
    codigo: "MG",
    preciosPorTramoB2B: [1.05, 0.95, 0.85, 0.75],
  },
  {
    id: "eco",
    nombre: "Ecografías",
    codigo: "ECO",
    preciosPorTramoB2B: [0.55, 0.45, 0.35, 0.25],
  },
  {
    id: "rx",
    nombre: "Rayos X",
    codigo: "RX",
    preciosPorTramoB2B: [0.55, 0.45, 0.35, 0.25],
  },
];


// =========================================================
// DESCUENTO / MARGEN DEL DISTRIBUIDOR — POR CUPÓN
// -----------------------------------------------------
// El porcentaje ya no es fijo: depende del cupón que ingrese
// el distribuidor (10%, 20% o 30%).
//
//  - En TOKENS es el descuento sobre el mejor precio B2B de
//    cada examen (el del último tramo): ese es el "Precio
//    Distribuidor". Ej. PET Scan: 1.20 con 10% → 1.08.
//  - En PAQUETES es el margen sobre el precio del paquete.
//
// Para agregar otro porcentaje en el futuro, solo agrega una
// línea nueva en "cuponesDistribuidor". Ejemplo:
//     CUPON15: 15,
//
// Sin cupón (o con un código no válido) NO se aplica descuento:
// los precios quedan como la lista base. Si algún día debe
// aplicarse un porcentaje por defecto, cámbialo en
// "descuentoBaseDistribuidorPct".
// =========================================================

export const descuentoBaseDistribuidorPct = 0;

export const cuponesDistribuidor = {
  CUPON10: 10,
  CUPON20: 20,
  CUPON30: 30,
};


// =========================================================
// PAQUETES — "Suscripción Multiespecialidad"
// -----------------------------------------------------
// "mensual" = precio al cliente final por mes.
// =========================================================

// Cupón válido por periodo de pago: semestral solo 10 %, anual solo 20 %.
export const cuponPorPeriodo = { semestral: 10, anual: 20 };

export const paquetes = [
  {
    id: "basico",
    nombre: "Paquete Básico",
    usuarios: 1,
    descripcion:
      "Hasta 150 exámenes al mes entre Tomografía y " +
      "Resonancia, y hasta 500 exámenes al mes entre " +
      "Rayos X, Mamografía y Ecografías.",
    mensual: 2388.00,
    precios: { semestral: 1194.00, anual: 2388.00 },
  },
  {
    id: "intermedio",
    nombre: "Paquete Intermedio",
    usuarios: 2,
    descripcion:
      "Hasta 300 exámenes al mes entre Tomografía y " +
      "Resonancia, y hasta 1,000 exámenes al mes entre " +
      "Rayos X, Mamografía y Ecografías.",
    mensual: 3432.00,
    precios: { semestral: 1716.00, anual: 3432.00 },
  },
  {
    id: "avanzado",
    nombre: "Paquete Avanzado",
    usuarios: 4,
    descripcion:
      "Hasta 700 exámenes al mes entre Tomografía y " +
      "Resonancia, y hasta 2,500 exámenes al mes entre " +
      "Rayos X, Mamografía y Ecografías.",
    mensual: 4608.00,
    precios: { semestral: 2304.00, anual: 4608.00 },
  },
];


// Tamaños de cartera (cantidad de clientes) para las
// proyecciones de "El poder del ingreso recurrente".
export const nivelesCartera = [10, 25, 50, 100];
