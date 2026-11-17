// =========================================================
// DATOS — CALCULADORA PACS PARA DISTRIBUIDORES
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
  { id: "petct", nombre: "PET/CT", codigo: "PET/CT",
    preciosPorTramoB2B: [3.33, 2.96, 2.59, 2.22] },
  { id: "mn", nombre: "Medicina Nuclear", codigo: "MN",
    preciosPorTramoB2B: [2.90, 2.55, 2.25, 1.95] },
  { id: "mr", nombre: "Resonancia Magnética", codigo: "MR",
    preciosPorTramoB2B: [2.70, 2.40, 2.10, 1.80] },
  { id: "tc", nombre: "Tomografía Computarizada", codigo: "TC",
    preciosPorTramoB2B: [2.25, 2.00, 1.75, 1.50] },
  { id: "mg", nombre: "Mamografía", codigo: "MG",
    preciosPorTramoB2B: [2.20, 2.00, 1.80, 1.60] },
  { id: "eco", nombre: "Ecografía", codigo: "ECO",
    preciosPorTramoB2B: [1.12, 1.00, 0.87, 0.74] },
  { id: "rx", nombre: "Rayos X", codigo: "RX",
    preciosPorTramoB2B: [0.90, 0.80, 0.70, 0.60] },
  { id: "otros", nombre: "Otros", codigo: "OTROS",
    preciosPorTramoB2B: [0.85, 0.76, 0.66, 0.56] },
];


// =========================================================
// DESCUENTO / MARGEN DEL DISTRIBUIDOR — POR CUPÓN
// -----------------------------------------------------
// El porcentaje ya no es fijo: depende del cupón que ingrese
// el distribuidor (10%, 20% o 30%).
//
//  - Es el descuento sobre el precio del PRIMER tramo (200 - 499
//    exámenes) de cada examen: ese es el "Precio Distribuidor"
//    (lo que te cuesta). Ej. PET/CT: 3.33 con 30% → 2.331.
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


// Tamaños de cartera (cantidad de clientes) para las
// proyecciones de "El poder del ingreso recurrente".
export const nivelesCartera = [10, 25, 50, 100];
